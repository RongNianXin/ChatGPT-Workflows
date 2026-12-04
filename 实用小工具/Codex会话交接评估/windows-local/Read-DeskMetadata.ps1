function Read-SharedText([string]$Path) {
    $stream=[IO.File]::Open($Path,'Open','Read','ReadWrite')
    $reader=[IO.StreamReader]::new($stream,[Text.Encoding]::UTF8,$true)
    try { return $reader.ReadToEnd() } finally { $reader.Dispose() }
}
function Read-DeskProjectState([string]$CodexHome) {
    $database = Join-Path $CodexHome '.codex-global-state.sqlite'
    if (-not (Test-Path -LiteralPath $database -ErrorAction Stop)) {
        return (Read-SharedText (Join-Path $CodexHome '.codex-global-state.json') | ConvertFrom-Json -ErrorAction Stop)
    }

    # Use Windows' SQLite library, including committed WAL updates. One statement
    # reads both maps from the same snapshot. Never substitute stale JSON on error.
    if (-not ('SessionDesk.ProjectStore' -as [type])) {
        Add-Type -ErrorAction Stop -TypeDefinition @'
using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

namespace SessionDesk {
    public static class ProjectStore {
        const string Library = "winsqlite3.dll";
        [DllImport(Library, ExactSpelling=true, CallingConvention=CallingConvention.Cdecl)]
        static extern int sqlite3_open_v2(byte[] path, out IntPtr db, int flags, IntPtr vfs);
        [DllImport(Library, ExactSpelling=true, CallingConvention=CallingConvention.Cdecl, CharSet=CharSet.Unicode)]
        static extern int sqlite3_prepare16_v2(IntPtr db, string sql, int bytes, out IntPtr statement, IntPtr tail);
        [DllImport(Library, ExactSpelling=true, CallingConvention=CallingConvention.Cdecl)]
        static extern int sqlite3_step(IntPtr statement);
        [DllImport(Library, ExactSpelling=true, CallingConvention=CallingConvention.Cdecl)]
        static extern IntPtr sqlite3_column_text16(IntPtr statement, int column);
        [DllImport(Library, ExactSpelling=true, CallingConvention=CallingConvention.Cdecl)]
        static extern int sqlite3_finalize(IntPtr statement);
        [DllImport(Library, ExactSpelling=true, CallingConvention=CallingConvention.Cdecl)]
        static extern int sqlite3_close(IntPtr db);

        public static string[] ReadMaps(string path) {
            const int ReadOnly = 1, Row = 100;
            const string query = "SELECT (SELECT value FROM settings WHERE scope='global' AND key='thread-project-assignments'), " +
                                 "(SELECT value FROM settings WHERE scope='global' AND key='local-projects')";
            IntPtr db = IntPtr.Zero, statement = IntPtr.Zero;
            try {
                if (sqlite3_open_v2(Encoding.UTF8.GetBytes(path + "\0"), out db, ReadOnly, IntPtr.Zero) != 0 ||
                    sqlite3_prepare16_v2(db, query, -1, out statement, IntPtr.Zero) != 0 ||
                    sqlite3_step(statement) != Row)
                    throw new IOException("Project metadata unavailable.");
                return new string[] {
                    Marshal.PtrToStringUni(sqlite3_column_text16(statement, 0)),
                    Marshal.PtrToStringUni(sqlite3_column_text16(statement, 1))
                };
            } finally {
                if (statement != IntPtr.Zero) sqlite3_finalize(statement);
                if (db != IntPtr.Zero) sqlite3_close(db);
            }
        }
    }
}
'@
    }
    $maps = [SessionDesk.ProjectStore]::ReadMaps($database)
    return @{
        'thread-project-assignments' = $maps[0] | ConvertFrom-Json -ErrorAction Stop
        'local-projects' = $maps[1] | ConvertFrom-Json -ErrorAction Stop
    }
}

function Get-DeskMetadata([string]$CodexHome, [string[]]$Ids) {
    $result=@{};$invalid=@{}
    foreach($id in $Ids){$result[$id]=@{name='';project='';projectKey='';nameFound=$false;projectFound=$false}}
    if(-not $Ids.Count){return $result}
    # Local index data is never executed or used as a command/path.
    try {
        $reader=[IO.StreamReader]::new([IO.File]::Open((Join-Path $CodexHome 'session_index.jsonl'),'Open','Read','ReadWrite'),[Text.Encoding]::UTF8,$true)
        try {
            while($null -ne ($line=$reader.ReadLine())) {
                try {$entry=$line|ConvertFrom-Json} catch {foreach($candidate in $Ids){if($line.Contains($candidate)){$invalid[$candidate]=$true}};continue}
                $id=[string]$entry.id
                if(-not $id){$id=[string]$entry.thread_id}
                if(-not $id){$id=[string]$entry.session_id}
                if(-not $result.ContainsKey($id)){continue}
                foreach($key in @('thread_name','title','name')) {
                    $name=([string]$entry.$key -replace '[\x00-\x1f\x7f]',' ').Trim()
                    if($name -and $name.Length -le 4096){$result[$id].name=$name;$result[$id].nameFound=$true;break}
                }
            }
        } finally {$reader.Dispose()}
        foreach($id in $invalid.Keys){$result[$id].nameFound=$false}
    } catch {foreach($id in $Ids){$result[$id].nameFound=$false}}
    try {
        $state=Read-DeskProjectState $CodexHome
        foreach($id in $Ids){
            $assignment=$state.'thread-project-assignments'.$id
            if($assignment.projectKind -ne 'local'){continue}
            $project=$state.'local-projects'.([string]$assignment.projectId)
            if($project.id -ne $assignment.projectId){continue}
            $name=([string]$project.name -replace '[\x00-\x1f\x7f]',' ').Trim()
            if($name -and $name.Length -le 4096){$result[$id].projectKey=[string]$assignment.projectId;$result[$id].project=$name;$result[$id].projectFound=$true}
        }
    } catch {foreach($id in $Ids){$result[$id].projectFound=$false}}
    return $result
}
