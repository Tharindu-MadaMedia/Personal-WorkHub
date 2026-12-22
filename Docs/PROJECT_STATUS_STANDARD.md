# Personal Work Hub — status reporting standard v1

## Location and ownership
Each approved repository maintains a root-level `PROJECT_STATUS.json`, UTF-8 JSON.
The central registry explicitly maps each project key to one repository. Never scan
unregistered folders. A repository may contain multiple entries, each with a unique
projectKey (e.g. ACTION, WORKDASH and ROADWORKS in one repository). During the pilot,
only LETTER is enabled. No status file is required for disabled or manual projects.

## Contract
Root properties: schemaVersion (integer 1), repository (registered name), projects
(array of entries). All entry properties below are required strings. No secrets,
customer data, letter bodies, tokens or credentials are permitted.

| JSON property | SharePoint field | Rule |
|---|---|---|
| projectKey | ProjectKey (match only) | Exact registered key |
| currentStage | CurrentStage | <=255 characters; evidence-based |
| technicalStatus | TechnicalStatus | Planned, In Progress, Awaiting Review, On Hold, Blocked, Completed, Cancelled, or Unknown |
| lastCompleted | LastCompleted | Factual verified work, with test/verification limits |
| suggestedNextAction | SuggestedNextAction | Concrete next action |
| blockers | Blockers | Genuine blockers; empty if none known |
| devVersion | DevVersion | <=255 characters; verified version or empty |
| prodVersion | ProdVersion | <=255 characters; verified deployed version or empty |
| lastDevelopmentUpdate | LastDevelopmentUpdate | UTC ISO 8601, whole seconds, e.g. 2026-12-17T09:00:00Z |

Single-line fields must not contain newlines. Stage and suggested next action must be nonblank. Each multiline text field is limited to 8000 characters for this pilot.

Empty optional text means unknown/not applicable; the sync may clear the corresponding
technical field. Never infer a production version from a built package. A technical
status of Unknown is preferable to inventing progress. The first timestamp is the
actual time of the assessment if historical completion times are unknown; don't
backdate it. Preserve unrelated workstreams. Change the timestamp only when
meaningful technical content changes; it must be strictly newer than its previous
value. Do not advance the timestamp for formatting-only edits or repeat summaries.
Record a failed validation honestly, and keep tested, packaged and deployed distinct.
Write valid JSON atomically (temporary file then replace); follow existing repo rules.

## Field boundaries
Sync may write only CurrentStage, TechnicalStatus, LastCompleted, SuggestedNextAction,
Blockers, DevVersion, ProdVersion, LastDevelopmentUpdate and LastSynced on Projects.
It never changes manual Status, Priority, NextAction, Title, ProjectKey, TargetDate,
PersonalNotes, LastReviewed, repository links, task records or MADA production data.
Codex does not authenticate to SharePoint. It reports status locally.

## History
Projects-Updates receives a Progress entry with source Codex, parent lookup, source
timestamp and the technical snapshot. SyncUpdateKey is a unique indexed optional
text field (set only on synchronized history); its value is projectKey plus UTC
timestamp. History is created before updating the parent; a subsequent run can
resume an interrupted operation with the same snapshot. Never edit/delete synced
history or reuse a timestamp with different content. A failed or ambiguous write
stops the run; inspect the site, then rerun the same snapshot. No automatic retry.
No changes means no new history or LastSynced update.

This is latest-snapshot synchronization, not an event queue. If Codex makes several
updates between sync runs, only the latest snapshot is captured. Run after each
meaningful activity if each snapshot must be retained. Keep one sync operator and
one copy of this hub per site; local lock is not distributed concurrency protection.
