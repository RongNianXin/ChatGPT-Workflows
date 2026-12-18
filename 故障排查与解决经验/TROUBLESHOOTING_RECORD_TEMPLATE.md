# Troubleshooting record template

Follow [Recording and reviewing incidents](README.en.md#recording-and-reviewing-incidents) first. Append observations to an existing case or copy this template for a new case. Remove guidance and unfilled placeholders before publication. Keep reports that lack evidence as local drafts.

Naming convention: `TRB-xxx` is a stable troubleshooting-record ID, not a severity level or an error code. HTTP cases use `HTTP-<three-digit status>-TRB-<three-digit case ID>-topic.md`; other system/protocol signatures use `ERR-...` or `SYS-...`. Sort multiple codes numerically and omit unconfirmed codes.

| Field | Record |
| --- | --- |
| Case ID | `TRB-<three digits>` |
| Resolution | **Resolved / Partially resolved / Unresolved / Retired** |
| Tool status | No tool / Read-only diagnostic / Available / Suspended / Retired |
| Last verified | `YYYY-MM-DD` |
| Evidence boundary | State the samples, platforms, versions, and limits of the conclusion |
| Review evidence | Give the date, target, original failure, result of the same operation after intervention, control and evidence reference. Distinguish a historical review from a new test. |
| Untested scope | Describe missing checks, recurrence risk and conditions for another review. |

> Safe first action: state what the reader should do first and which actions must stop.

## Symptom in one sentence

Include the error signature, visible behavior, and failure stage.

## Current resolution status

Before marking a case resolved, check the original success criteria, counterexamples and side effects. Complete both review fields above. Keep the original criteria intact. For partial results, specify what worked and what remains open. For unresolved cases, say explicitly that no verified solution is currently available.

## Environment and error signature

- Operating system:
- Product and version:
- Authentication, network, or deployment mode:
- Searchable error code or exact short phrase:
- First recorded / last reproduced:

## Confirmed facts, inference, and open questions

Separate facts supported by logs, code, tests, official documentation, or stable reproduction from reasonable inferences and unresolved questions.

## Investigation

Record each action, its purpose, expected result, and observed result. Preserve failed approaches and explain why they are no longer recommended.

## Fix or workaround

Give the shortest safe path. For file, database, remote, cost-bearing, or irreversible changes, include prerequisites, backup, stop conditions, and rollback.

## Validation and rollback

- Validation command or action:
- Pass criteria:
- Items not validated:
- Rollback entry and conditions:

## Evidence register

| ID | Source type | Date | Claim supported | Visibility | Pointer or sanitized hash |
| --- | --- | --- | --- | --- | --- |
| `E01` | Log / code / test / official source / observation |  |  | Public / local private |  |

Raw conversations, databases, credentials, full logs, real task IDs, and absolute paths stay in the local private evidence area. Public notes use placeholders and minimal sanitized excerpts.

## Companion tool

Keep source, tests, build instructions, and executables with this case. Record the tool state, platforms, dependencies, entry point, build provenance or hash, and known limitations. Update both the case and root index whenever the tool state changes.

## Revalidation conditions

List product, data-format, configuration, environment, or evidence changes that invalidate the conclusion.

## Revision history

| Date | Change | Basis |
| --- | --- | --- |
|  | Initial record |  |
