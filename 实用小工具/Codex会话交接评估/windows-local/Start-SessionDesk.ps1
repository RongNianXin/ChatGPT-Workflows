[CmdletBinding()]
param([switch]$NoBrowser, [switch]$Synthetic, [ValidatePattern('^[a-zA-Z0-9-]{1,40}$')][string]$Instance = 'main',
      [switch]$Supervise, [switch]$Managed, [switch]$Background)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object Text.UTF8Encoding($false)
$bom = New-Object Text.UTF8Encoding($true)
$data = Join-Path $PSScriptRoot ('.local/' + $Instance)
$startupErrorPath = Join-Path $data 'startup-error.txt'
try {
    [IO.Directory]::CreateDirectory($data) | Out-Null
} catch {
    $message = [string]$_.Exception.Message
    try {
        [IO.Directory]::CreateDirectory($data) | Out-Null
        [IO.File]::WriteAllText($startupErrorPath, $message, $utf8)
    } catch {}
    if (-not $NoBrowser) {
        try {
            Add-Type -AssemblyName System.Windows.Forms
            [Windows.Forms.MessageBox]::Show($message, '本地工作台启动失败') | Out-Null
        } catch {}
    }
    exit 1
}
$connectionPath = Join-Path $data 'connection.json'
$lock = $null
$listener = $null
$jobs = @{}
$pageSockets = @{}
$pageTickets = @{}
$lostPages = @{}
$lockOwned = $false
try {
    . (Join-Path $PSScriptRoot 'Read-DeskMetadata.ps1')
} catch {
    $message = [string]$_.Exception.Message
    try { [IO.File]::WriteAllText($startupErrorPath, $message, $utf8) } catch {}
    if (-not $NoBrowser) {
        try {
            Add-Type -AssemblyName System.Windows.Forms
            [Windows.Forms.MessageBox]::Show($message, '本地工作台启动失败') | Out-Null
        } catch {}
    }
    exit 1
}
$mode=if($Synthetic){'isolated-synthetic'}else{'local-readonly'}
$connectionUrl = $null

function Get-ProjectTaskOrder($items) {
    # Only an unambiguous topic + number pair changes position. Titles are labels, not authority.
    $pairs=[Collections.Generic.Dictionary[string,object]]::new([StringComparer]::Ordinal)
    $pairKeys=@{}
    foreach($task in $items){
        if([string]$task.name -match '^\s*[【\[]([^】\]]+)[】\]]\s*专项(审查者|执行者)\s*([0-9]+)号\s*$'){
            $key=$Matches[1].Trim()+'|'+$Matches[3]
            if(-not $pairs.ContainsKey($key)){$pairs[$key]=[Collections.Generic.List[object]]::new()}
            $pairs[$key].Add(@{task=$task;role=$Matches[2]});$pairKeys[$task.id]=$key
        }
    }
    $valid=[Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
    foreach($key in $pairs.Keys){if($pairs[$key].Count -eq 2 -and $pairs[$key][0].role -ne $pairs[$key][1].role){[void]$valid.Add($key)}}
    $leaders=[Collections.Generic.List[object]]::new();$ordinary=[Collections.Generic.List[object]]::new()
    $orderedPairs=[Collections.Generic.List[string]]::new()
    foreach($task in $items){
        $key=$pairKeys[$task.id]
        if($key -and $valid.Contains($key)){if(-not $orderedPairs.Contains($key)){$orderedPairs.Add($key)}}
        elseif(-not $key -and [string]$task.name -match '总指挥|\bcommander\b'){$leaders.Add($task)}
        else{$ordinary.Add($task)}
    }
    foreach($task in $leaders){$task}
    foreach($task in $ordinary){$task}
    foreach($key in $orderedPairs){foreach($member in $pairs[$key]){$member.task}}
}
function Sync-Metadata {
    $found=Get-DeskMetadata $codexData @($script:taskList | ForEach-Object {$_.id})
    $changed=$false
    foreach($task in $script:taskList){
        $value=$found[$task.id]
        if($task.projectKey -cne $value.projectKey){$task.projectKey=$value.projectKey;$changed=$true}
        foreach($key in @('name','project')){
            $available=[bool]$value[($key+'Found')]
            if($task[($key+'Found')] -ne $available){$task[($key+'Found')]=$available;$changed=$true}
            if($available -and $task[$key] -cne $value[$key]){$task[$key]=$value[$key];$changed=$true}
        }
    }
    if($changed){Save-Tasks}
}
$script:language = 'zh-CN'
$script:requestLanguage = 'zh-CN'
function Error-Text([string]$Message) {
    if ($script:requestLanguage -ne 'en-US') { return $Message }
    $translations = @{
        '请求格式或大小无效。'='Invalid request format or size.'
        '仅允许本机访问。'='Only local access is allowed.'
        '请求来源不匹配。'='Request origin does not match.'
        '连接凭证无效，请双击启动入口重新打开。'='Invalid connection token. Double-click the launcher to reopen.'
        '请输入标准格式的任务 ID。'='Enter a valid task ID in UUID format.'
        '名称和项目最多各 80 个字符，且不含控制字符。'='Name and project may each contain up to 80 characters, without control characters.'
        '此 ID 已保存，请点击对应任务的编辑按钮。'='This ID is already saved. Use Edit on that task.'
        '待编辑任务不存在，请重新加载页面。'='The task being edited no longer exists. Reload the page.'
        '该任务正在查询，请稍后删除。'='This task is running. Wait before deleting it.'
        '不支持的清单操作。'='Unsupported list action.'
        '清单未保存。请检查清单和备份是否只读或被占用，再重试。'='List not saved. Check whether the list or backup is read-only or in use, then retry.'
        '清除历史失败，已恢复原清单。'='Could not clear history. The original list was restored.'
        '清除历史和恢复清单都失败。请检查本地清单和备份，勿重复删除。'='History cleanup and list recovery both failed. Check the local list and backup before retrying.'
        '查询进行中，请稍后排序。'='A query is running. Wait before sorting.'
        '请先保存该任务。'='Save this task first.'
        '本首版固定隔离验证模式：该 ID 没有虚构输入，不会读取真实会话。'='This build only uses isolated synthetic data. This ID has no fixture; real sessions will not be read.'
        '已有两个查询正在运行，请稍后重试。'='Two queries are already running. Try again shortly.'
        '尚无本次运行的查询。'='No query is available for this service run.'
        '当前查询没有可用报告。'='No report is available for the current query.'
        '接口不存在。'='Endpoint not found.'
        '语言无效。'='Invalid language.'
        '查询进行中，请结束后切换语言。'='Wait for running queries to finish before changing language.'
    }
    if ($translations.ContainsKey($Message)) { return $translations[$Message] }
    return 'The local operation failed. No successful save is confirmed. Check local file access and retry.'
}
function Test-ExistingDeskHealthy([string]$ConnectionText) {
    if ([string]::IsNullOrWhiteSpace($ConnectionText)) { return $false }
    $response = $null
    $responseStream = $null
    $bodyBuffer = $null
    try {
        $connection = $ConnectionText | ConvertFrom-Json -ErrorAction Stop
        if ($connection.url -isnot [string] -or $connection.mode -isnot [string]) { return $false }
        $rawUrl = $connection.url
        $match = [regex]::Match($rawUrl, '^http://127\.0\.0\.1:(\d{1,5})/#([a-f0-9]{64})$')
        $processId = 0
        if (-not $match.Success -or -not [int]::TryParse([string]$connection.pid, [ref]$processId) -or $processId -le 0) { return $false }
        if ($connection.mode -cne $mode) { return $false }
        $process = Get-Process -Id $processId -ErrorAction Stop
        if ($process.HasExited -or $process.ProcessName -notin @('powershell', 'pwsh')) { return $false }
        $port = [int]$match.Groups[1].Value
        $recordedPort = 0
        if ($port -lt 1 -or $port -gt 65535 -or
            -not [int]::TryParse([string]$connection.port, [ref]$recordedPort) -or $recordedPort -ne $port) { return $false }
        $request = [Net.HttpWebRequest]::Create("http://127.0.0.1:$port/api/health")
        $request.Method = 'GET'
        $request.Proxy = $null
        $request.AllowAutoRedirect = $false
        $request.Timeout = 750
        $request.ReadWriteTimeout = 200
        $request.Headers['X-SessionDesk'] = $match.Groups[2].Value
        if (-not $NoBrowser) { $request.Headers['X-Desk-Reopen'] = '1' }
        $deadlineMilliseconds = 1500
        $stopwatch = [Diagnostics.Stopwatch]::StartNew()
        $legacy = $false
        try {
            $response = $request.GetResponse()
        } catch [Net.WebException] {
            $failedResponse = $_.Exception.Response
            if ($null -eq $failedResponse) { return $false }
            $missingHealthRoute = [int]$failedResponse.StatusCode -eq 404
            $failedResponse.Dispose()
            if (-not $missingHealthRoute) { return $false }
            # The invalid ID exits before job updates or metadata reads. This
            # authenticated capability probe stays small for any task count.
            $legacy = $true
            $request = [Net.HttpWebRequest]::Create("http://127.0.0.1:$port/api/job?id=sessiondesk-startup-probe")
            $request.Method = 'GET'
            $request.Proxy = $null
            $request.AllowAutoRedirect = $false
            $request.Timeout = 750
            $request.ReadWriteTimeout = 200
            $request.Headers['X-SessionDesk'] = $match.Groups[2].Value
            try {
                $response = $request.GetResponse()
            } catch [Net.WebException] {
                $response = $_.Exception.Response
                if ($null -eq $response) { return $false }
            }
        }
        $expectedStatus = if ($legacy) { 404 } else { 200 }
        if ([int]$response.StatusCode -ne $expectedStatus) { return $false }
        if ($response.ContentType -notmatch '^application/json(?:\s*;|\s*$)') { return $false }
        $maxBodyBytes = 4096
        if ($response.ContentLength -lt 1 -or $response.ContentLength -gt $maxBodyBytes) { return $false }
        $responseStream = $response.GetResponseStream()
        $bodyBuffer = New-Object IO.MemoryStream
        $buffer = New-Object byte[] 1024
        while ($bodyBuffer.Length -lt $response.ContentLength) {
            if ($stopwatch.ElapsedMilliseconds -ge $deadlineMilliseconds) { $request.Abort(); return $false }
            $remainingBytes = [int]($response.ContentLength - $bodyBuffer.Length)
            $read = $responseStream.Read($buffer, 0, [Math]::Min($buffer.Length, $remainingBytes))
            if ($read -le 0) { return $false }
            $bodyBuffer.Write($buffer, 0, $read)
        }
        if ($bodyBuffer.Length -ne $response.ContentLength -or $stopwatch.ElapsedMilliseconds -gt $deadlineMilliseconds) { $request.Abort(); return $false }
        $bodyText = [Text.Encoding]::UTF8.GetString($bodyBuffer.ToArray())
        if ($bodyText -notmatch '^\s*\{') { return $false }
        $payload = $bodyText | ConvertFrom-Json -ErrorAction Stop
        if ($legacy) {
            return ($null -ne $payload -and @($payload.PSObject.Properties).Count -eq 1 -and
                $payload.error -is [string] -and $payload.error -cin @(
                    '尚无本次运行的查询。', 'No query is available for this service run.'))
        }
        return ($null -ne $payload -and $payload.service -is [string] -and $payload.service -ceq 'codex-session-desk' -and
            ($payload.api_version -is [int] -or $payload.api_version -is [long]) -and $payload.api_version -eq 1)
    }
    catch {
        return $false
    }
    finally {
        if ($null -ne $responseStream) { $responseStream.Dispose() }
        if ($null -ne $bodyBuffer) { $bodyBuffer.Dispose() }
        if ($null -ne $response) { $response.Dispose() }
    }
}
function Clear-StartupError {
    try {
        if ([IO.File]::Exists($startupErrorPath)) { [IO.File]::Delete($startupErrorPath) }
    } catch {}
}
function Write-StartupError([string]$Message) {
    try { [IO.File]::WriteAllText($startupErrorPath, $Message, $utf8) } catch {}
}
function Show-StartupError([string]$Message) {
    try {
        Add-Type -AssemblyName System.Windows.Forms
        [Windows.Forms.MessageBox]::Show($Message, '本地工作台启动失败') | Out-Null
    } catch {}
}
function Write-Atomic([string]$Path, [string]$Text) {
    # A stale or locked scratch file must not block every list action.
    $temp = if ($Path -eq $tasksPath) { $Path + '.' + [guid]::NewGuid().ToString('N') + '.pending' } else { $Path + '.pending' }
    try {
        for ($attempt = 0; $attempt -lt 8; $attempt++) {
            try {
                [IO.File]::WriteAllText($temp, $Text, $utf8)
                break
            } catch [IO.IOException] {
                if ($attempt -eq 7) { throw }
                Start-Sleep -Milliseconds (100 * ($attempt + 1))
            }
        }
        for ($attempt = 0; $attempt -lt 8; $attempt++) {
            try {
                if ([IO.File]::Exists($Path)) { [IO.File]::Replace($temp, $Path, $Path + '.bak') }
                else { [IO.File]::Move($temp, $Path) }
                return
            } catch [IO.IOException] {
                if ($attempt -eq 7) { throw }
                Start-Sleep -Milliseconds (100 * ($attempt + 1))
            }
        }
    } finally {
        if ($Path -eq $tasksPath -and [IO.File]::Exists($temp)) {
            try { [IO.File]::Delete($temp) } catch { Write-Warning 'Could not remove the temporary task list.' }
        }
    }
}
function Valid-Id([string]$Id) { return $Id -cmatch '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' }
function Save-Tasks {
    Write-Atomic $tasksPath (@{schema=2;language=$script:language;tasks=@($script:taskList)} | ConvertTo-Json -Depth 5)
}
function Send-Body($Context, [int]$Status, [string]$Text, [string]$Type = 'application/json; charset=utf-8') {
    $response = $Context.Response
    $response.StatusCode = $Status
    $response.ContentType = $Type
    $response.Headers['Cache-Control'] = 'no-store'
    $response.Headers['X-Content-Type-Options'] = 'nosniff'
    $response.Headers['Referrer-Policy'] = 'no-referrer'
    $response.Headers['Content-Security-Policy'] = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self' ws://127.0.0.1:$port; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
    $bytes = $utf8.GetBytes($Text)
    $response.ContentLength64 = $bytes.Length
    try { $response.OutputStream.Write($bytes, 0, $bytes.Length) } finally { $response.Close() }
}
function Send-Json($Context, $Value, [int]$Status = 200) {
    if ($Status -ge 400 -and $Value.error) { $Value.error = Error-Text $Value.error }
    Send-Body $Context $Status ($Value | ConvertTo-Json -Depth 8 -Compress)
}
function Read-Body($Request) {
    if ($Request.ContentType -notmatch '^application/json' -or $Request.ContentLength64 -lt 0 -or $Request.ContentLength64 -gt 32768) { throw '请求格式或大小无效。' }
    $reader = New-Object IO.StreamReader($Request.InputStream, $utf8)
    try { return ($reader.ReadToEnd() | ConvertFrom-Json) } finally { $reader.Dispose() }
}

function Get-ValidDeskScore($Value) {
    if ($null -eq $Value -or $Value -is [bool] -or $Value -is [string]) { return $null }
    $n = [double]0
    if (-not [double]::TryParse([string]$Value, [Globalization.NumberStyles]::Float,
        [Globalization.CultureInfo]::InvariantCulture, [ref]$n) -or
        [double]::IsNaN($n) -or [double]::IsInfinity($n) -or $n -lt 0 -or $n -gt 10 -or [Math]::Floor($n) -ne $n) { return $null }
    return [int]$n
}
function Get-DeskScoreLevel($Score) {
    if ($null -eq $Score) { return 'unknown' }
    if ($Score -ge 8) { return 'required' }
    if ($Score -ge 3) { return 'recommended' }
    return 'continue'
}
function Test-SnapshotSource([string]$Source) {
    # Identity remains strict across modes/data roots. An analyzer update only marks history stale.
    $prefix=$snapshotSource.Substring(0,$snapshotSource.LastIndexOf('|')+1)
    return $Source.StartsWith($prefix,[StringComparison]::Ordinal) -and
        $Source.Substring($prefix.Length) -cmatch '^([A-F0-9]{2}-){31}[A-F0-9]{2}$'
}
function Read-Snapshot([string]$Id) {
    $file=Join-Path $snapshots ($Id+'.json')
    if(-not [IO.File]::Exists($file)){return @()}
    try {
        if((Get-Item -LiteralPath $file).Length -gt 16777216){throw 'Snapshot too large'}
        $saved=[IO.File]::ReadAllText($file)|ConvertFrom-Json
        if($saved.schema -ne 1 -or $saved.id -cne $Id -or -not (Test-SnapshotSource ([string]$saved.source))){throw 'Snapshot source changed'}
        $items=@($saved.items)
        if($items.Count -gt 2){throw 'Invalid snapshot count'}
        $seen=@{}
        foreach($item in $items){
            if($item.id -cne $Id -or $item.state -ne 'done' -or $item.language -notin @('zh-CN','en-US') -or $seen.ContainsKey($item.language) -or $item.output -isnot [string] -or $item.reportText -isnot [string] -or -not $item.run){throw 'Invalid snapshot'}
            $validatedScore=Get-ValidDeskScore $item.score
            $item | Add-Member -NotePropertyName score -NotePropertyValue $validatedScore -Force
            $item | Add-Member -NotePropertyName level -NotePropertyValue (Get-DeskScoreLevel $validatedScore) -Force
            $itemSource=if($item.sourceFingerprint){[string]$item.sourceFingerprint}else{[string]$saved.source}
            if(-not (Test-SnapshotSource $itemSource)){throw 'Snapshot item source changed'}
            $item | Add-Member -NotePropertyName sourceFingerprint -NotePropertyValue $itemSource -Force
            $item | Add-Member -NotePropertyName sourceChanged -NotePropertyValue ($itemSource -cne $snapshotSource) -Force
            [void][DateTime]::Parse([string]$item.finished);$seen[$item.language]=$true
        }
        return $items
    } catch {throw 'History is unavailable for this task; query again. / 该任务历史不可用，请重新查询。'}
}
function Write-Snapshot([string]$Id, $Items) {
    $text=@{schema=1;id=$Id;source=$snapshotSource;items=@($Items)}|ConvertTo-Json -Depth 8 -Compress
    if([Text.Encoding]::UTF8.GetByteCount($text) -gt 16777216){throw 'Snapshot too large'}
    Write-Atomic (Join-Path $snapshots ($Id+'.json')) $text
}
function Persist-Job($Job) {
    try {
        $previous=@();try{$previous=@(Read-Snapshot $Job.id)}catch{}
        $item=@{id=$Job.id;run=$Job.run;language=$Job.language;state='done';output=$Job.output;error='';finished=$Job.finished;reportText=[IO.File]::ReadAllText($Job.report);level=$Job.level;score=$Job.score;contextPercent=$Job.contextPercent;contextInputTokens=$Job.contextInputTokens;contextObservedAt=$Job.contextObservedAt;assessmentVersion=$Job.assessmentVersion;contextGrowth=$Job.contextGrowth;roundsToObservation=$Job.roundsToObservation;scoreBasis=$Job.scoreBasis;sourceFingerprint=$snapshotSource;sourceChanged=$false;restored=$true}
        Write-Snapshot $Job.id (@($previous|Where-Object {$_.language -ne $Job.language})+@($item))
        $Job.historySaved=$true
    } catch {$Job.historySaved=$false}
}

function Stop-DeskQueryProcess($Job) {
    if (-not $Job.process.HasExited) { $Job.process.Kill() }
    if (-not $Job.process.WaitForExit(5000)) {
        throw 'Query process exit is unconfirmed; the service remains active. / 查询进程退出尚未确认，工作台保持运行。'
    }
}

function Update-Job($Job) {
    if ($Job.state -eq 'running') {
        if (-not $Job.process.HasExited -and (([DateTime]::UtcNow - $Job.started).TotalSeconds -gt 120) -and
            (-not $Job.stopRetryAfter -or [DateTime]::UtcNow -ge $Job.stopRetryAfter)) {
            $Job.timedOut = $true
            try { Stop-DeskQueryProcess $Job }
            catch {
                $Job.error = $_.Exception.Message
                $Job.stopRetryAfter = [DateTime]::UtcNow.AddSeconds(5)
            }
        }
        if ($Job.process.HasExited) {
            try {
                if (-not $Job.process.WaitForExit(5000)) { throw 'Query process completion was not confirmed.' }
                if (-not $Job.stdout.Wait(5000) -or -not $Job.stderr.Wait(5000)) { throw 'Query output did not close before the deadline.' }
                $Job.output = $Job.stdout.GetAwaiter().GetResult()
                $errorText = $Job.stderr.GetAwaiter().GetResult()
                $Job.state = if ($Job.process.ExitCode -eq 0 -and -not $Job.timedOut) { 'done' } else { 'failed' }
                $Job.error = if ($Job.timedOut) { '查询超过 120 秒，已终止。' } else { $errorText.Trim() }
            } catch {
                $Job.state = 'failed'
                $Job.output = ''
                $Job.error = 'Query output could not be read completely. / 查询输出未能完整读取：' + $_.Exception.Message
            }
            $Job.finished = [DateTime]::UtcNow.ToString('o')
            $Job.process.Dispose()
            if($Job.state -eq 'done'){
                try {
                    $analysisMetadata=[IO.File]::ReadAllText($Job.metadata)|ConvertFrom-Json
                    $Job.score=Get-ValidDeskScore $analysisMetadata.score
                    $Job.level=Get-DeskScoreLevel $Job.score
                    if (($null -ne $analysisMetadata.score -and $null -eq $Job.score) -or $analysisMetadata.level -cne $Job.level) { $Job.metadataWarning=$true }
                    if ($null -ne $analysisMetadata.contextPercent) { $Job.contextPercent=[double]$analysisMetadata.contextPercent }
                    $inputValue=$analysisMetadata.contextInputTokens
                    if ($null -ne $inputValue -and $inputValue -isnot [bool] -and $inputValue -isnot [string]) {
                        $numericInput=[double]$inputValue
                        if (-not [double]::IsNaN($numericInput) -and -not [double]::IsInfinity($numericInput) -and $numericInput -ge 0 -and $numericInput -le 9007199254740991 -and [Math]::Floor($numericInput) -eq $numericInput) { $Job.contextInputTokens=$numericInput }
                    }
                    $Job.contextObservedAt=[string]$analysisMetadata.contextObservedAt
                    $Job.assessmentVersion=[string]$analysisMetadata.assessmentVersion
                    $Job.contextGrowth=$analysisMetadata.contextGrowth
                    $Job.roundsToObservation=$analysisMetadata.roundsToObservation
                    $Job.scoreBasis=if($analysisMetadata.scoreBasis -in @('current-only','forecast','traditional')){[string]$analysisMetadata.scoreBasis}else{$null}
                } catch { $Job.metadataWarning=$true }
                Persist-Job $Job
            }
            if ($Job.timedOut -and $Job.language -eq 'en-US') { $Job.error='Query exceeded 120 seconds and was stopped.' }

        }
    }
    return @{id=$Job.id;run=$Job.run;language=$Job.language;state=$Job.state;output=$Job.output;error=$Job.error;finished=$Job.finished;nameChange=$Job.nameChange;metadataWarning=$Job.metadataWarning;level=$Job.level;score=$Job.score;contextPercent=$Job.contextPercent;contextInputTokens=$Job.contextInputTokens;contextObservedAt=$Job.contextObservedAt;assessmentVersion=$Job.assessmentVersion;contextGrowth=$Job.contextGrowth;roundsToObservation=$Job.roundsToObservation;scoreBasis=$Job.scoreBasis;sourceChanged=$false;historySaved=$Job.historySaved;reportAvailable=($Job.state -eq 'done')}
}
# A page owns a socket, not a JavaScript timer. Chromium can suspend timers
# in hidden tabs. The OS closes the socket even if the renderer crashes.
function Update-DeskPages($Now) {
    # A suspended host cannot run either endpoint. Give any interrupted page
    # a fresh recovery window on resume, even if it disconnected before sleep.
    foreach ($id in @($lostPages.Keys)) {
        if ($listenerResumed) { $lostPages[$id] = $Now + 90 }
        if ($lostPages[$id] -le $Now) { $lostPages.Remove($id) }
    }
    foreach ($key in @($pageTickets.Keys)) {
        if ($pageTickets[$key].expires -le $Now) { $pageTickets.Remove($key) }
    }
    foreach ($key in @($pageSockets.Keys)) {
        $page = $pageSockets[$key]
        if (-not $page.read.IsCompleted) { continue }
        # No application messages are expected. Observe faults on abrupt close.
        $closed = $false
        try {
            $result = $page.read.GetAwaiter().GetResult()
            $closed = $result.CloseStatusDescription -ceq 'pagehide'
        } catch {}
        if (-not $closed) { $lostPages[$page.id] = $Now + 90 }
        $page.socket.Dispose()
        $pageSockets.Remove($key)
        if (-not $pageSockets.Count) { $script:exitAfter = $Now + 5 }
    }
}
function New-DeskEndpoint {
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    $random = New-Object byte[] 32
    try { $rng.GetBytes($random) } finally { $rng.Dispose() }
    $probe = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0)
    $probe.Start()
    try {
        return @{port=$probe.LocalEndpoint.Port;token=([BitConverter]::ToString($random)).Replace('-','').ToLowerInvariant();prior=0}
    } finally { $probe.Stop() }
}

# Start both long-lived processes without a console. Hiding an existing
# console window can leave a terminal tab tied to the supervisor.
function New-DeskProcessInfo([ValidateSet('Supervise','Managed')]$Role, [bool]$Recovering = $false) {
    $info = [Diagnostics.ProcessStartInfo]::new()
    $info.FileName = Join-Path $env:SystemRoot 'System32/WindowsPowerShell/v1.0/powershell.exe'
    $info.Arguments = '-NoProfile -NonInteractive -ExecutionPolicy Bypass -File "' + $PSCommandPath + '" -' + $Role + ' -Instance ' + $Instance
    if ($Synthetic) { $info.Arguments += ' -Synthetic' }
    if ($NoBrowser -or $Recovering) { $info.Arguments += ' -NoBrowser' }
    $info.UseShellExecute = $false
    $info.CreateNoWindow = $true
    return $info
}

# The double-click launcher waits for its own worker only. The endpoint stays
# in memory and travels over a private stdin pipe, never on the command line.
# No service installation, background scheduling or restart loop.
function Start-GuardedDesk {
    $endpoint = New-DeskEndpoint
    for ($run = 0; $run -lt 2; $run++) {
        $info = New-DeskProcessInfo -Role Managed -Recovering ($run -gt 0)
        $info.RedirectStandardInput = $true
        $info.RedirectStandardOutput = $true
        $worker = [Diagnostics.Process]::Start($info)
        try {
            $queries = @{}
            $connected = $false
            $intentional = $false
            $worker.StandardInput.WriteLine(($endpoint | ConvertTo-Json -Compress))
            # Retain an OS handle for each live query before allowing it to
            # write. PID reuse cannot redirect cleanup to another process.
            while ($true) {
                # Descendants may inherit a copy of the output pipe. The
                # worker handle, not pipe EOF, determines when to clean up.
                $incoming = $worker.StandardOutput.ReadLineAsync()
                while (-not $incoming.Wait(500) -and -not $worker.HasExited) {}
                if (-not $incoming.IsCompleted) { break }
                $line = $incoming.GetAwaiter().GetResult()
                if ($null -eq $line) { break }
                if ($line -ceq 'DESK_PAGE_CONNECTED') { $connected = $true }
                if ($line -ceq 'DESK_STOP') { $intentional = $true }
                if ($line -cmatch '^DESK_QUERY ([0-9]+) ([0-9]+)$') {
                    $queryId = [int]$Matches[1]
                    $startedAt = [long]$Matches[2]
                    foreach ($key in @($queries.Keys)) {
                        if ($queries[$key].HasExited) { $queries[$key].Dispose();$queries.Remove($key) }
                    }
                    $answer = 'DENIED'
                    try {
                        $query = [Diagnostics.Process]::GetProcessById($queryId)
                        [void]$query.Handle
                        if ($query.StartTime.ToFileTimeUtc() -eq $startedAt) {
                            $queries[$queryId] = $query
                            $answer = 'READY'
                        } else { $query.Dispose() }
                    } catch {}
                    try { $worker.StandardInput.WriteLine($answer) } catch {}
                }
            }
            $worker.WaitForExit()
            $unconfirmed = [Collections.Generic.List[Exception]]::new()
            foreach ($query in $queries.Values) {
                try {
                    if (-not $query.HasExited) {
                        try { $query.Kill() } catch { if (-not $query.HasExited) { throw } }
                        if (-not $query.WaitForExit(5000)) { throw 'Previous query cleanup not confirmed.' }
                    }
                } catch { $unconfirmed.Add($_.Exception) }
            }
            if ($unconfirmed.Count) {
                $message = '旧查询未能全部确认退出，已停止自动恢复。 / Previous query cleanup incomplete. Recovery stopped.'
                Write-StartupError $message
                throw [AggregateException]::new($message,[Exception[]]$unconfirmed.ToArray())
            }
            if ($run -or -not $connected -or $intentional -or -not [IO.File]::Exists($connectionPath)) {
                return $worker.ExitCode
            }
            $endpoint.prior = $worker.Id
        } finally {
            foreach ($query in $queries.Values) { $query.Dispose() }
            $worker.Dispose()
        }
    }
}
if ($Background -and -not $Supervise) { throw 'Invalid launcher mode.' }
if ($Supervise) {
    if ($Managed) { throw 'Invalid launcher mode.' }
    if ($Background) {
        # Only this short-lived bootstrap belongs to the calling .cmd.
        try {
            $guard = [Diagnostics.Process]::Start((New-DeskProcessInfo -Role Supervise))
            $guard.Dispose()
            exit 0
        } catch {
            Write-StartupError $_.Exception.Message
            if (-not $NoBrowser) { Show-StartupError $_.Exception.Message }
            exit 1
        }
    }
    exit (Start-GuardedDesk)
}
$endpoint = $null
$hadPage = $false
$deskPrimaryFailure = $null
try {
    try {
        if ($Managed) {
            if (-not [Console]::IsInputRedirected) { throw 'Missing launcher pipe.' }
            $endpoint = [Console]::ReadLine() | ConvertFrom-Json
            if ($endpoint.token -cnotmatch '^[a-f0-9]{64}$' -or [int]$endpoint.port -lt 1024 -or [int]$endpoint.port -gt 65535) { throw 'Invalid launcher endpoint.' }
        }
        $lockPath = Join-Path $data 'server.lock'
        $lastTestedConnection = $null
        for ($attempt = 0; $attempt -lt 40; $attempt++) {
            try {
                $lock = [IO.File]::Open($lockPath, 'OpenOrCreate', 'ReadWrite', 'None')
                $lockOwned=$true
                break
            } catch [IO.IOException] {
                if ($endpoint.prior) { exit 0 }
                $currentConnection = $null
                if ([IO.File]::Exists($connectionPath)) {
                    try { $currentConnection = [IO.File]::ReadAllText($connectionPath) } catch {}
                }
                # Avoid repeating a slow health probe for unchanged stale connection data.
                if ($currentConnection -and $currentConnection -cne $lastTestedConnection) {
                    $lastTestedConnection = $currentConnection
                    if (Test-ExistingDeskHealthy $currentConnection) {
                        if (-not $NoBrowser) {
                            $existing = $currentConnection | ConvertFrom-Json
                            Start-Process ([string]$existing.url) | Out-Null
                        }
                        Clear-StartupError
                        Write-Output 'The local desk is already running.'
                        exit 0
                    }
                }
                if ($attempt -eq 39) { throw }
                Start-Sleep -Milliseconds 250
            }
        }
    }
    catch {
        # Only report an existing instance after PID, token, port and a local
        # identity response all agree. A stale or forged lock must fail closed.
        $finalConnectionText = $null
        if ([IO.File]::Exists($connectionPath)) {
            try { $finalConnectionText = [IO.File]::ReadAllText($connectionPath) } catch {}
        }
        if (Test-ExistingDeskHealthy $finalConnectionText) {
            if (-not $NoBrowser) {
                $existing = $finalConnectionText | ConvertFrom-Json
                Start-Process ([string]$existing.url) | Out-Null
            }
            Clear-StartupError
            Write-Output 'The local desk is already running.'
            exit 0
        }
        throw '本地工作台锁已被占用，但连接文件或健康检查无效；为避免误报“已启动”，已停止。 / The desk lock is held, but its connection or health check is invalid; startup stopped to avoid a false success.'
    }
    if ($endpoint.prior) {
        # Recheck under the writer lock. Never adopt an endpoint from disk,
        # revive a clean shutdown, or overwrite a replacement instance.
        if (-not [IO.File]::Exists($connectionPath)) { exit 0 }
        $prior = [IO.File]::ReadAllText($connectionPath) | ConvertFrom-Json
        $expected = 'http://127.0.0.1:' + $endpoint.port + '/#' + $endpoint.token
        if ($prior.pid -ne $endpoint.prior -or $prior.url -cne $expected -or $prior.mode -cne $mode) { exit 0 }
    }
    $tasksPath = Join-Path $data 'tasks.json'
    $script:taskList = @()
    if ([IO.File]::Exists($tasksPath)) {
        $saved = [IO.File]::ReadAllText($tasksPath) | ConvertFrom-Json
        if ($saved.schema -notin @(1,2)) { throw '任务清单版本无效。原文件已保留，请勿覆盖。 / Unsupported task-list version. Original file preserved.' }
        if ($saved.schema -eq 2) {
            if ($saved.language -notin @('zh-CN','en-US')) { throw '语言配置无效。 / Invalid language setting.' }
            $script:language=$saved.language
        }
        $seen = @{}
        foreach ($task in @($saved.tasks)) {
            if (-not (Valid-Id $task.id) -or $seen.ContainsKey($task.id) -or $task.name.Length -gt 4096 -or $task.project.Length -gt 4096 -or ([string]$task.name + [string]$task.project) -match '[\x00-\x1f]') { throw '任务清单内容无效。原文件已保留。 / Invalid task list. Original file preserved.' }
            $seen[$task.id]=$true
            $script:taskList += @{id=[string]$task.id;name=[string]$task.name;project=[string]$task.project;previousName=[string]$task.previousName;nameFound=$false;projectFound=$false}
        }
        if ($saved.schema -eq 1) {
            [IO.File]::Copy($tasksPath, (Join-Path $data ('tasks.schema1.'+[guid]::NewGuid().ToString('N')+'.bak')))
            Save-Tasks
        }
    } else { Save-Tasks }

    $profile = Join-Path $data 'fixtures'
    $sessions = Join-Path $profile '.codex/sessions'
    $runtime = Join-Path $data 'runtime'
    $reports = Join-Path $data 'reports'
    $snapshots=Join-Path $data 'snapshots'
    [IO.Directory]::CreateDirectory($snapshots)|Out-Null
    foreach ($directory in @($sessions,$runtime,$reports)) { [IO.Directory]::CreateDirectory($directory) | Out-Null }
    if($Synthetic) {
    # Generate only synthetic session data. The third sample ID deliberately has no log.
    $indexLines = @()
    foreach ($number in @(1,2)) {
        $id = '00000000-0000-0000-0000-' + $number.ToString('000000000000')
        $records = @(
            @{timestamp='2025-01-01T00:00:00Z';type='session_meta';payload=@{id=$id;synthetic_test=$true;originator='fixture';source='fixture';model_provider='fixture'}},
            @{timestamp='2025-01-01T00:00:01Z';type='turn_context';payload=@{turn_id='fictional-turn';model='fixture-model'}},
            @{timestamp='2025-01-01T00:00:02Z';type='event_msg';payload=@{type='user_message';turn_id='fictional-turn';message='这是隔离的虚构测试输入。'}},
            @{timestamp='2025-01-01T00:00:03Z';type='event_msg';payload=@{type='token_count';info=@{total_token_usage=@{input_tokens=(100*$number);output_tokens=30;total_tokens=(100*$number+30)}}}},
            @{timestamp='2025-01-01T00:00:04Z';type='event_msg';payload=@{type='task_complete';turn_id='fictional-turn'}}
        )
        if ($number -eq 2) {
            for ($compact=1;$compact -le 10;$compact++) { $records += @{timestamp=('2025-01-01T00:00:{0:D2}Z' -f (4+$compact));type='compacted';payload=@{synthetic_test=$true}} }
        }
        # Six completed turns exercise independent context-trend diagnostics.
        # Keep fixtures representative of that contract rather than inventing a score from one sample.
        for ($turn=1; $turn -le 6; $turn++) {
            $turnId='fixture-'+$number+'-'+$turn
            $inputValue=if ($number -eq 2) { 440+10*$turn } else { 10+$turn }
            $time='2025-01-01T00:00:{0:D2}Z' -f (20+3*$turn)
            $records += @{timestamp=$time;type='turn_context';payload=@{turn_id=$turnId;model='fixture-model'}}
            $records += @{timestamp=$time;type='event_msg';payload=@{type='token_count';info=@{last_token_usage=@{input_tokens=$inputValue;cached_input_tokens=0};model_context_window=1000;total_token_usage=@{total_tokens=(1000*$turn)}}}}
            $records += @{timestamp=$time;type='event_msg';payload=@{type='task_complete';turn_id=$turnId}}
        }
        $lines = @($records | ForEach-Object { $_ | ConvertTo-Json -Depth 10 -Compress })
        [IO.File]::WriteAllText((Join-Path $sessions ('fictional-' + $id + '.jsonl')), ($lines -join "`n")+"`n", $utf8)
        $indexLines += (@{id=$id;thread_name=('虚构会话 '+$number);updated_at='2025-01-01T00:01:00Z'} | ConvertTo-Json -Compress)
    }
    [IO.File]::WriteAllText((Join-Path $profile '.codex/session_index.jsonl'),($indexLines -join "`n")+"`n",$utf8)
    $fakeProjects=@{'fixture-project'=@{id='fixture-project';name='虚构项目';rootPaths=@()}}
    $assignments=@{}
    foreach($n in @(1,2)){$assignments[('00000000-0000-0000-0000-'+$n.ToString('000000000000'))]=@{projectKind='local';projectId='fixture-project'}}
    [IO.File]::WriteAllText((Join-Path $profile '.codex/.codex-global-state.json'),(@{'thread-project-assignments'=$assignments;'local-projects'=$fakeProjects}|ConvertTo-Json -Depth 6),$utf8)
    }
    $codexData=if($Synthetic){Join-Path $profile '.codex'}elseif($env:CODEX_HOME){[IO.Path]::GetFullPath($env:CODEX_HOME)}else{Join-Path $env:USERPROFILE '.codex'}
    $sourcePath = Join-Path $PSScriptRoot '../check-codex-session.ps1'
    $source = [IO.File]::ReadAllText($sourcePath)
    $snapshotHash=[Security.Cryptography.SHA256]::Create()
    try{$snapshotSource=$mode+'|'+$codexData+'|'+[BitConverter]::ToString($snapshotHash.ComputeHash([IO.File]::ReadAllBytes($sourcePath)))}finally{$snapshotHash.Dispose()}
    if ($source -notmatch '(?m)^\s*\[string\]\$CodexHome\s*,?\s*$') {
        throw '分析器缺少显式 CodexHome 参数，停止启动。'
    }
    # The child receives the already resolved root as data. Keeping the
    # analyzer source unchanged avoids brittle path-literal rewriting.
    $isolated = $source
    [IO.File]::WriteAllText((Join-Path $runtime 'isolated-analyzer.ps1'),$isolated,$bom)
    [IO.File]::WriteAllText((Join-Path $runtime 'Invoke-IsolatedAnalyzer.ps1'),[IO.File]::ReadAllText((Join-Path $PSScriptRoot 'Invoke-IsolatedAnalyzer.ps1')),$bom)
    $powershell = Join-Path $env:SystemRoot 'System32/WindowsPowerShell/v1.0/powershell.exe'
    if (-not $Managed) { $endpoint = New-DeskEndpoint }
    $port = [int]$endpoint.port
    $token = [string]$endpoint.token
    $base="http://127.0.0.1:$port"
    $listener=New-Object Net.HttpListener;$listener.Prefixes.Add($base+'/');$listener.Start()
    $connectionUrl = $base+'/#'+$token
    Write-Atomic $connectionPath (@{url=$connectionUrl;port=$port;mode=$mode;pid=$PID;recovered=[bool]$endpoint.prior} | ConvertTo-Json)
    Clear-StartupError
    if (-not $NoBrowser) { Start-Process $connectionUrl | Out-Null }
    $clock = [Diagnostics.Stopwatch]::StartNew()
    $nextTick = 0
    $listenerResumed = $false
    $reopenUntil = 0
    # A headless API client may never open a page.
    $exitAfter = if ($NoBrowser -and -not $endpoint.prior) { $null } else { 120 }
    $stopping=$false
    $waiting=$listener.BeginGetContext($null,$null)
    while (-not $stopping) {
        $now = $clock.Elapsed.TotalSeconds
        if ($now -ge $nextTick) {
            Update-DeskPages $now
            $listenerResumed = $false
            $nextTick = $now + 0.2
            $busy = $false
            foreach ($job in @($jobs.Values)) {
                if ($job.state -ne 'running') { continue }
                Update-Job $job | Out-Null
                if ($job.state -eq 'running') { $busy = $true }
            }
            # Finish accepted work before closing. If a child cannot be
            # stopped, fall through to bounded cleanup and retain evidence.
            if (-not $lostPages.Count -and $null -ne $exitAfter -and $now -ge $exitAfter -and $now -ge $reopenUntil -and
                (-not $busy -or $now -ge $exitAfter + 135)) { break }
        }
        # Only a pause during this bounded listener wait indicates suspension.
        # Slow query cleanup or file operations must not renew lost pages.
        $waitStart = $clock.Elapsed.TotalSeconds
        $received = $waiting.AsyncWaitHandle.WaitOne(250)
        if ($clock.Elapsed.TotalSeconds - $waitStart -gt 3) { $listenerResumed = $true }
        if (-not $received) { continue }
        $context=$listener.EndGetContext($waiting)
        $waiting=$listener.BeginGetContext($null,$null)
        $request=$context.Request
        $script:requestLanguage = if ($request.Headers['Accept-Language'] -match '^en') { 'en-US' } else { 'zh-CN' }
        try {
            if ($request.UserHostName -ne "127.0.0.1:$port" -or -not [Net.IPAddress]::IsLoopback($request.RemoteEndPoint.Address)) { Send-Json $context @{error='仅允许本机访问。'} 403;continue }
            $origin=$request.Headers['Origin']
            if ($origin -and $origin -ne $base) { Send-Json $context @{error='请求来源不匹配。'} 403;continue }
            $route=$request.Url.AbsolutePath
            if ($route -eq '/' -and $request.HttpMethod -eq 'GET') { Send-Body $context 200 ([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'desk.html'))) 'text/html; charset=utf-8';continue }
            if ($route -eq '/api/page' -and $request.IsWebSocketRequest) {
                $key = $request.Headers['Sec-WebSocket-Protocol']
                if ($origin -cne $base -or $key -cnotmatch '^desk[.][a-f0-9]{32}$' -or
                    -not $pageTickets.ContainsKey($key) -or $pageTickets[$key].expires -le $clock.Elapsed.TotalSeconds) {
                    Send-Json $context @{error='Invalid page ticket.'} 403;continue
                }
                $pageId = $pageTickets[$key].id
                $pageTickets.Remove($key)
                $socket = $context.AcceptWebSocketAsync($key).GetAwaiter().GetResult().WebSocket
                try {
                    $buffer = [ArraySegment[byte]]::new([byte[]]::new(16))
                    $read = $socket.ReceiveAsync($buffer,[Threading.CancellationToken]::None)
                    # A delayed close from an old socket cannot evict its replacement.
                    foreach ($old in @($pageSockets.Keys)) {
                        if ($pageSockets[$old].id -ceq $pageId) {
                            $pageSockets[$old].socket.Dispose()
                            $pageSockets.Remove($old)
                        }
                    }
                    if ($Managed -and -not $hadPage) {
                        $hadPage = $true
                        try { [Console]::WriteLine('DESK_PAGE_CONNECTED') } catch {}
                    }
                    $lostPages.Remove($pageId)
                    $pageSockets[$key] = @{socket=$socket;read=$read;id=$pageId}
                    $exitAfter = $null
                    $reopenUntil = 0
                } catch { $socket.Dispose();throw }
                continue
            }
            if ($request.Headers['X-SessionDesk'] -cne $token) { Send-Json $context @{error='连接凭证无效，请双击启动入口重新打开。'} 403;continue }
            if ($request.HttpMethod -eq 'POST' -and $route -eq '/api/page-release') {
                $body = Read-Body $request
                $key = [string]$body.ticket
                $pageId = [string]$body.pageId
                if ($pageId -cmatch '^[a-f0-9]{32}$') {
                    $lostPages.Remove($pageId)
                    if ($pageSockets.ContainsKey($key) -and $pageSockets[$key].id -ceq $pageId) {
                        $pageSockets[$key].socket.Dispose()
                        $pageSockets.Remove($key)
                    }
                    if (-not $pageSockets.Count) { $exitAfter = $clock.Elapsed.TotalSeconds + 5 }
                }
                Send-Json $context @{released=$true};continue
            }
            if ($request.HttpMethod -eq 'POST' -and $route -eq '/api/page-ticket') {
                # Only a short-lived, single-use ticket travels in the upgrade.
                $body = Read-Body $request
                $ticket = 'desk.' + [guid]::NewGuid().ToString('N')
                $pageId = if ($body.pageId -cmatch '^[a-f0-9]{32}$') { [string]$body.pageId } else { $ticket }
                $pageTickets[$ticket] = @{expires=$clock.Elapsed.TotalSeconds + 10;id=$pageId}
                if ($null -ne $exitAfter) { $exitAfter = [Math]::Max([double]$exitAfter, $clock.Elapsed.TotalSeconds + 5) }
                elseif (-not $pageSockets.Count) { $exitAfter = $clock.Elapsed.TotalSeconds + 15 }
                Send-Json $context @{ticket=$ticket};continue
            }
            if ($request.HttpMethod -eq 'GET' -and $route -eq '/api/health') {
                # Only a verified launcher opening a browser reserves time.
                # Ordinary probes must never prevent orphan cleanup.
                if ($request.Headers['X-Desk-Reopen'] -ceq '1') { $reopenUntil = $clock.Elapsed.TotalSeconds + 10 }
                Send-Json $context @{service='codex-session-desk';api_version=1};continue
            }
            if ($request.HttpMethod -eq 'GET' -and $route -eq '/api/tasks') { Sync-Metadata;Send-Json $context @{tasks=@($script:taskList);language=$script:language;mode=$mode;version='0.2.0-dev.10'};continue }
            if ($request.HttpMethod -eq 'GET' -and $route -eq '/api/history') {
                $id=$request.QueryString['id']
                if(-not (Valid-Id $id) -or -not @($script:taskList|Where-Object {$_.id -eq $id}).Count){Send-Json $context @{error='请先保存该任务。'} 404;continue}
                try{Send-Json $context @{items=@(Read-Snapshot $id);unavailable=$false}}catch{Send-Json $context @{items=@();unavailable=$true}}
                continue
            }
            if ($request.HttpMethod -eq 'POST' -and $route -eq '/api/settings') {
                $body=Read-Body $request
                if ($body.language -notin @('zh-CN','en-US')) { throw '语言无效。' }
                foreach ($job in @($jobs.Values)) { if ((Update-Job $job).state -eq 'running') { throw '查询进行中，请结束后切换语言。' } }
                $oldLanguage=$script:language;$script:language=$body.language
                try { Save-Tasks } catch { $script:language=$oldLanguage;throw }
                Send-Json $context @{language=$script:language};continue
            }
            if ($request.HttpMethod -eq 'POST' -and $route -eq '/api/tasks') {
                $body=Read-Body $request;$id=([string]$body.id).Trim().ToLowerInvariant()
                if ($body.action -notin @('group','urgency') -and -not (Valid-Id $id)) { throw '请输入标准格式的任务 ID。' }
                if ($body.action -in @('add','save')) {
                    $name=''
                    $project=''
                    if ($name.Length -gt 80 -or $project.Length -gt 80 -or ($name+$project) -match '[\x00-\x1f]') { throw '名称和项目最多各 80 个字符，且不含控制字符。' }
                    $existing=@($script:taskList | Where-Object { $_.id -eq $id })
                    if ($body.action -ne 'edit' -and $existing.Count) { throw '此 ID 已保存，请点击对应任务的编辑按钮。' }
                    if ($body.action -eq 'edit' -and -not $existing.Count) { throw '待编辑任务不存在，请重新加载页面。' }
                    $replacement=@{id=$id;name=$name;project=$project;previousName=if($existing.Count){$existing[0].previousName}else{''}}
                    if ($body.action -eq 'edit') { $newList=@($script:taskList | ForEach-Object { if ($_.id -eq $id) {$replacement} else {$_} }) }
                    else { $newList=@($script:taskList)+@($replacement) }
                } elseif ($body.action -eq 'delete') {
                    if ($jobs.ContainsKey($id) -and (Update-Job $jobs[$id]).state -eq 'running') { throw '该任务正在查询，请稍后删除。' }
                    $newList=@($script:taskList | Where-Object { $_.id -ne $id })
                    if ($newList.Count -eq $script:taskList.Count) { throw '请先保存该任务。' }
                } elseif ($body.action -eq 'move') {
                    $newList=@($script:taskList);$index=-1
                    for($i=0;$i -lt $newList.Count;$i++){if($newList[$i].id -eq $id){$index=$i;break}}
                    if($index -lt 0){throw '请先保存该任务。'}
                    if($body.direction -notin @('up','down')){throw '不支持的清单操作。'}
                    $target=$index+$(if($body.direction -eq 'up'){-1}else{1})
                    if($target -ge 0 -and $target -lt $newList.Count){$swap=$newList[$target];$newList[$target]=$newList[$index];$newList[$index]=$swap}
                } elseif ($body.action -eq 'top') {
                    $newList=@($script:taskList);$index=-1
                    for($i=0;$i -lt $newList.Count;$i++){if($newList[$i].id -eq $id){$index=$i;break}}
                    if($index -lt 0){throw '请先保存该任务。'}
                    if($index -gt 0){$item=$newList[$index];$newList=@($item)+@($newList | Where-Object {$_.id -ne $id})}
                } elseif ($body.action -eq 'urgency') {
                    # Read trusted latest results; never accept scores supplied by the browser.
                    $ranked=@();$position=0
                    foreach($task in $script:taskList){
                        $candidates=@();try{$candidates=@(Read-Snapshot $task.id)}catch{}
                        if($jobs.ContainsKey($task.id)){
                            $current=Update-Job $jobs[$task.id]
                            if($current.state -eq 'running'){throw '查询进行中，请稍后排序。'}
                            if($current.state -eq 'done'){$candidates+=@($current)}
                        }
                        $latest=$candidates|Sort-Object { [DateTimeOffset]::Parse([string]$_.finished).UtcDateTime.Ticks } -Descending|Select-Object -First 1
                        $score=$null
                        if($latest -and $latest.assessmentVersion -ceq 'handoff-score-v6-traditional' -and -not $latest.sourceChanged){$score=Get-ValidDeskScore $latest.score}
                        $priority=if($null -ne $score -and $score -ge 3){$score}else{-1}
                        $ranked+=@([pscustomobject]@{task=$task;priority=$priority;position=$position});$position++
                    }
                    $newList=@($ranked|Sort-Object @{Expression='priority';Descending=$true},@{Expression='position';Descending=$false}|ForEach-Object {$_.task})
                } elseif ($body.action -eq 'group') {
                    Sync-Metadata
                    $groups=[Collections.Generic.Dictionary[string,object]]::new([StringComparer]::Ordinal)
                    $keys=[Collections.Generic.List[string]]::new()
                    foreach($task in $script:taskList){
                        $key=if($task.projectFound -and $task.projectKey){'project:'+$task.projectKey}else{'task:'+$task.id}
                        if(-not $groups.ContainsKey($key)){$groups[$key]=[Collections.Generic.List[object]]::new();$keys.Add($key)}
                        $groups[$key].Add($task)
                    }
                    $newList=@(foreach($key in $keys){Get-ProjectTaskOrder $groups[$key]})
                } else { throw '不支持的清单操作。' }
                $old=$script:taskList;$script:taskList=$newList
                try { Save-Tasks } catch {
                    $script:taskList=$old
                    throw '清单未保存。请检查清单和备份是否只读或被占用，再重试。'
                }
                if ($body.action -eq 'delete') {
                    # Preserve the last successful result until list persistence succeeds.
                    try { Write-Snapshot $id @() } catch {
                        $script:taskList=$old
                        try { Save-Tasks } catch {
                            $script:taskList=$newList
                            throw '清除历史和恢复清单都失败。请检查本地清单和备份，勿重复删除。'
                        }
                        throw '清除历史失败，已恢复原清单。'
                    }
                    if ($jobs.ContainsKey($id)) { $jobs.Remove($id) }
                }
                Send-Json $context @{tasks=@($script:taskList)};continue
            }
            if ($request.HttpMethod -eq 'POST' -and $route -eq '/api/query') {
                $body=Read-Body $request;$id=([string]$body.id).Trim().ToLowerInvariant()
                $queryLanguage=if ($body.language) { [string]$body.language } else { $script:language }
                if ($queryLanguage -notin @('zh-CN','en-US')) { throw '语言无效。' }
                if (-not (Valid-Id $id) -or -not @($script:taskList | Where-Object { $_.id -eq $id }).Count) { throw '请先保存该任务。' }
                if ($Synthetic -and $id -notmatch '^00000000-0000-0000-0000-00000000000[1-3]$') { throw '本首版固定隔离验证模式：该 ID 没有虚构输入，不会读取真实会话。' }
                if ($jobs.ContainsKey($id) -and (Update-Job $jobs[$id]).state -eq 'running') {
                    if ($jobs[$id].language -ne $queryLanguage) { throw '查询进行中，请结束后切换语言。' }
                    Send-Json $context (Update-Job $jobs[$id]);continue
                }
                $active=0;foreach ($job in @($jobs.Values)) { if ((Update-Job $job).state -eq 'running') { $active++ } }
                if ($active -ge 2) { Send-Json $context @{error='已有两个查询正在运行，请稍后重试。'} 409;continue }
                $report=Join-Path $reports ($id+'.md')
                $metadata=Join-Path $reports ($id+'.metadata.json')
                if ([IO.File]::Exists($metadata)) { [IO.File]::Delete($metadata) }
                $info=New-Object Diagnostics.ProcessStartInfo
                $info.FileName=$powershell
                $info.Arguments='-NoProfile -NonInteractive -ExecutionPolicy Bypass -File "'+(Join-Path $runtime 'Invoke-IsolatedAnalyzer.ps1')+'" -TaskId "'+$id+'" -ReportPath "'+$report+'" -CodexHome "'+$codexData+'"'
                $info.Arguments+=' -Language "'+$queryLanguage+'" -MetadataPath "'+$metadata+'"'
                $info.UseShellExecute=$false;$info.CreateNoWindow=$true;$info.RedirectStandardOutput=$true;$info.RedirectStandardError=$true
                $info.StandardOutputEncoding=$utf8;$info.StandardErrorEncoding=$utf8
                if ($Managed) { $info.RedirectStandardInput=$true;$info.Arguments+=' -WaitForDesk' }
                $process=New-Object Diagnostics.Process;$process.StartInfo=$info;[void]$process.Start()
                if ($Managed) {
                    try {
                        [Console]::WriteLine(('DESK_QUERY {0} {1}' -f $process.Id,$process.StartTime.ToFileTimeUtc()))
                        if ([Console]::ReadLine() -cne 'READY') { throw 'Query ownership not confirmed.' }
                        $process.StandardInput.WriteLine('START')
                    } catch {
                        $process.StandardInput.Close()
                        $process.Dispose()
                        throw
                    }
                    $process.StandardInput.Close()
                }
                $job=@{id=$id;run=[guid]::NewGuid().ToString();state='running';output='';error='';finished=$null;started=[DateTime]::UtcNow;process=$process;stdout=$process.StandardOutput.ReadToEndAsync();stderr=$process.StandardError.ReadToEndAsync();report=$report;timedOut=$false}
                $job.language=$queryLanguage;$job.metadata=$metadata;$job.nameChange=$null;$job.metadataWarning=$false;$job.level='unknown';$job.score=$null;$job.contextPercent=$null;$job.contextInputTokens=$null;$job.contextObservedAt=$null;$job.assessmentVersion=$null;$job.contextGrowth=$null;$job.roundsToObservation=$null;$job.scoreBasis=$null
                $jobs[$id]=$job;Send-Json $context (Update-Job $job);continue
            }
            if ($request.HttpMethod -eq 'GET' -and $route -eq '/api/job') {
                $id=$request.QueryString['id'];if (-not (Valid-Id $id) -or -not $jobs.ContainsKey($id)) { Send-Json $context @{error='尚无本次运行的查询。'} 404;continue }
                Send-Json $context (Update-Job $jobs[$id]);continue
            }
            if ($request.HttpMethod -eq 'GET' -and $route -eq '/api/report') {
                $id=$request.QueryString['id'];if (-not (Valid-Id $id) -or -not $jobs.ContainsKey($id) -or (Update-Job $jobs[$id]).state -ne 'done') { Send-Json $context @{error='当前查询没有可用报告。'} 404;continue }
                Send-Json $context @{text=[IO.File]::ReadAllText($jobs[$id].report)};continue
            }
            if ($request.HttpMethod -eq 'POST' -and $route -eq '/api/shutdown') {
                foreach($job in @($jobs.Values)) {
                    Update-Job $job|Out-Null
                    if ($job.state -eq 'running') {
                        Stop-DeskQueryProcess $job
                        $job.state='failed';$job.error='Query cancelled by tool shutdown.'
                        $job.finished=[DateTime]::UtcNow.ToString('o')
                        $job.process.Dispose()
                    }
                }
                if ($Managed) { try { [Console]::WriteLine('DESK_STOP') } catch {} }
                $stopping=$true
                Send-Json $context @{stopped=$true};continue
            }
            Send-Json $context @{error='接口不存在。'} 404
        } catch { try { Send-Json $context @{error=$_.Exception.Message} 400 } catch {} }
    }
} catch {
    $deskPrimaryFailure = $_.Exception
    Write-StartupError $_.Exception.Message
    if (-not $NoBrowser) { Show-StartupError $_.Exception.Message }
    throw
} finally {
    if ($Managed) { try { [Console]::WriteLine('DESK_STOP') } catch {} }
    $cleanupErrors = [Collections.Generic.List[Exception]]::new()
    foreach ($job in @($jobs.Values)) {
        if ($job.state -eq 'running') {
            try { Stop-DeskQueryProcess $job; $job.process.Dispose() }
            catch { $cleanupErrors.Add($_.Exception) }
        }
    }
    foreach ($page in $pageSockets.Values) { $page.socket.Dispose() }
    if ($listener) { $listener.Close() }
    if ($cleanupErrors.Count -eq 0 -and $lockOwned -and $connectionUrl -and [IO.File]::Exists($connectionPath)) {
        try {
            $currentConnection = [IO.File]::ReadAllText($connectionPath) | ConvertFrom-Json
            if ([string]$currentConnection.pid -ceq [string]$PID -and
                [string]$currentConnection.url -ceq $connectionUrl) {
                [IO.File]::Delete($connectionPath)
            }
        } catch {}
    }
    if ($lock) { $lock.Dispose() }
    if ($cleanupErrors.Count) {
        $message='Query process cleanup failed; connection evidence was retained. / 查询进程清理未确认，已保留连接证据。'
        Write-StartupError $message
        if ($deskPrimaryFailure) { $cleanupErrors.Insert(0, $deskPrimaryFailure) }
        throw [AggregateException]::new($message, [Exception[]]$cleanupErrors.ToArray())
    }
}
