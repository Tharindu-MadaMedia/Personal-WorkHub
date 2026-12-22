# Personal Work Hub – MADA Work Dashboard Integration

## Objective

Integrate MADA_WorkDashboard with the existing Personal Work Hub status reporting mechanism.

The Letter Management pilot has already been successfully implemented, synchronized to SharePoint and verified for duplicate prevention.

Reuse the established reporting standard. Do not introduce a new architecture or duplicate the synchronization functionality.

## 1. Reference documents

Read the existing repository AGENTS.md and relevant implementation documentation.

Read the common reporting standard and template:

- D:\Development\SPFx\Personal-WorkHub\Docs\PROJECT_STATUS_STANDARD.md
- D:\Development\SPFx\Personal-WorkHub\Templates\PROJECT_STATUS.json

For reference, inspect the successfully implemented Letter Management reporting files:

- D:\Development\SPFx\MADA_LetterManagement\PROJECT_STATUS.json
- D:\Development\SPFx\MADA_LetterManagement\AGENTS.md

Access to the Letter Management and Personal Work Hub repositories is read-only during this activity.

## 2. Workstreams to report

Unlike Letter Management, MADA_WorkDashboard contains multiple independently tracked workstreams.

Create one PROJECT_STATUS.json file in the root of MADA_WorkDashboard containing three separate project entries:

| ProjectKey | Workstream |
|---|---|
| WORKDASH | Work Dashboard |
| ACTION | Action Tracker |
| ROADWORKS | Road Works Management |

Use MADA_WorkDashboard as the repository identifier and schemaVersion 1.

Each entry must independently report:

- projectKey
- currentStage
- technicalStatus
- lastCompleted
- suggestedNextAction
- blockers
- devVersion
- prodVersion
- lastDevelopmentUpdate

Do not combine the progress of all three workstreams into a single status.

## 3. Assess the actual current status

Review the actual repository, implementation documentation, test results, package records, outstanding requirements and available deployment evidence.

Assess each workstream independently.

Specifically distinguish:

- Implemented functionality.
- Completed validation.
- Outstanding validation.
- Built and packaged versions.
- Verified deployed versions.
- Pending owner decisions.
- Known issues and blockers.
- Next recommended development action.

Do not assume that a successful application build means every workstream has been accepted or deployed.

Because these workstreams share the same SPFx package, version numbers may be identical when supported by evidence, but their functional readiness and acceptance statuses may differ.

Leave unverified version values blank.

## 4. Persistent Codex reporting instructions

Update the existing root AGENTS.md with a clearly identified Personal Work Hub reporting section.

Preserve all existing instructions.

Ensure future Codex activities:

- Update only the relevant project entries after meaningful work.
- Update multiple entries when a shared change genuinely affects multiple workstreams.
- Preserve unaffected entries and their timestamps.
- Use UTC ISO 8601 timestamps with whole seconds.
- Advance timestamps only for meaningful technical changes.
- Report incomplete or failed activities honestly.
- Distinguish built, tested, packaged and deployed states.
- Never connect directly to Personal Work Hub SharePoint lists.

The existing root PROJECT_STATUS.json must remain the single reporting file for all three workstreams.

## 5. Scope restrictions

Only the following repository files may be created or modified:

- PROJECT_STATUS.json
- AGENTS.md

Do not:

- Modify application source code.
- Change existing functionality.
- Modify MADA Common dependencies.
- Change package versions.
- Modify build or deployment configurations.
- Build, package or deploy the application.
- Modify other MADA repositories.
- Modify Personal Work Hub configuration or synchronization scripts.
- Connect to SharePoint.
- Execute synchronization.
- Commit or push changes.

## 6. Validation

Validate the completed reporting file against the common standard.

Confirm:

- Valid JSON syntax.
- Correct repository identifier.
- Supported schema version.
- Exactly three required project keys.
- Unique project keys.
- Required properties and data types.
- Valid technical status values.
- Valid UTC timestamps.
- Required text length limits.
- No unverified claims about deployment.
- Independent reporting for each workstream.
- No unrelated repository changes.

## 7. Completion report

Provide a separate summary for WORKDASH, ACTION and ROADWORKS showing:

- Current stage.
- Technical status.
- Last completed activity.
- Suggested next action.
- Outstanding blockers.
- Verified DEV and PROD versions.
- Validation limitations.

Report the exact files modified and validation results.

Complete this reporting integration and stop. Wait for owner approval before any Personal Work Hub synchronization.