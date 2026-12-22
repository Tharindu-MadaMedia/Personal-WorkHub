# MADA Project Hub – Continue Revamp Using Node.js

The owner has reviewed the initial assessment and decided to use Node.js instead of Python and Flask.

Python availability is no longer a requirement or blocker.

Continue from the existing IMPLEMENTATION_PROGRESS.md. Preserve the assessment findings and proceed with the complete local revamp.

## 1. Technology override

Replace all previous Python and Flask requirements with:

- Existing installed Node.js and npm.
- Express or the existing lightweight Node.js server.
- Plain HTML, CSS and minimal vanilla JavaScript.
- CSV-based data storage.
- Node.js utilities for backlog management, synchronization and report generation.
- Existing PowerShell integration for SharePoint publication.
- Node.js built-in testing capabilities where practical.

Do not install Python or Flask.

Do not modify the global Node.js installation.

Do not introduce databases, React, TypeScript compilation, frontend build frameworks or unnecessary dependencies.

Simplicity remains the primary requirement.

## 2. Continue from assessment findings

Do not repeat the entire assessment.

Address the identified findings as follows.

### Existing project and task records

The 13 initial project records and 17 initial task records are historical import snapshots.

Preserve these records.

Do not represent them as the current SharePoint data.

Reuse the existing approved SharePoint read mechanism to prepare a simple current-data export script.

Do not perform live SharePoint operations during this implementation.

The owner can execute the export separately when required.

Continue implementing the local solution without waiting for this export.

### Project without repository path

Preserve the project record.

A project may exist without a local development repository.

Allow such projects to participate in backlog tracking and reporting.

Skip repository synchronization for projects without a configured repository path.

Do not treat this as a blocking configuration error.

### Multiple projects sharing one repository

This is expected.

A single repository can contain multiple business applications or projects.

For example, MADA_WorkDashboard contains multiple functional modules.

Support multiple project records referencing the same repository.

Read each unique repository once during synchronization.

Associate the resulting information with the relevant applications and projects using verified identifiers.

Do not duplicate build records or business functionality because several projects share the same repository.

### Missing business functionality inventories

Missing business inventories are expected at this stage.

We have not yet rolled out the new common reporting instructions to individual MADA solutions.

Report missing inventories as Not Available or Pending Onboarding.

Do not treat missing inventories as implementation blockers.

Do not create inventory files in other repositories.

Do not modify other solution AGENTS.md files.

Continue processing available PROJECT_STATUS.json files and existing build records.

### Git metadata unavailable

Record Git status as unavailable.

Do not treat missing Git metadata as a blocker.

Do not initialize a new Git repository without owner approval.

Preserve existing files and data.

## 3. Implement the simplified local architecture

Maintain four primary CSV datasets:

- data/Projects.csv
- data/Backlog.csv
- data/BusinessFunctions.csv
- data/BuildHistory.csv

Implement the following primary components:

- server.js
- scripts/backlog.js
- scripts/sync.js
- scripts/generate-report.js
- scripts/Publish-Report.ps1
- Start-ProjectHub.bat

Provide the following npm commands:

- npm start
- npm run sync
- npm run backlog
- npm run report
- npm test

Use the existing MADA theme.

Bind the local server to 127.0.0.1 with port 5050 as the default.

The backlog utility must work independently of the local server.

## 4. Functional scope

Complete the previously agreed Project Hub requirements:

- Centralized backlog.
- Owner-approved backlog start, completion and closure.
- Project status overview.
- Existing build and release history synchronization.
- DEV and PROD package traceability.
- Business functionality consolidation.
- Business achievements.
- Development pipeline.
- Management HTML report.
- Private technical HTML report.
- Outlook-compatible email HTML report.
- SharePoint list-based management report publication preparation.

Keep technical build information separate from management-facing reports.

Use the existing SharePoint site for future management report publication.

Every approved report publication will create a new historical record in the Management-Reports list.

Do not create or modify SharePoint records during this implementation.

## 5. Data availability must not block implementation

The Project Hub must operate correctly even when:

- A project has no repository path.
- Several projects share one repository.
- A repository has no business inventory.
- Historical build information is incomplete.
- Current SharePoint task data has not been exported.
- Git metadata is unavailable.
- Some reporting dates are unknown.

Display unavailable information accurately.

Do not invent data.

Use isolated synthetic fixtures for automated testing where required.

Never include synthetic data in actual management reports.

## 6. Common solution instructions

Prepare the future common AGENTS.md integration instructions for individual MADA solutions.

Do not distribute or apply them yet.

The owner will review the completed Project Hub before onboarding other solutions.

## 7. Execution

Update IMPLEMENTATION_PROGRESS.md to reflect the approved Node.js architecture.

Remove Python and Flask from the outstanding prerequisites.

Verify the existing Node.js and npm environment.

Proceed with the actual implementation immediately.

Complete each implementation step, validate it and automatically proceed to the next step.

Do not stop after another assessment or planning exercise.

If a nonessential data source is unavailable, continue implementing independent functionality.

Only stop when a genuine technical blocker prevents further meaningful implementation.

Work exclusively within Personal-WorkHub.

Other approved solution repositories remain read-only.

Do not perform live SharePoint operations.

Do not automatically commit or push changes.

At completion, provide:

- Implementation status.
- Data migration results.
- Localhost URL.
- Startup command.
- Backlog utility commands.
- Synchronization results.
- Build history availability.
- Generated report paths.
- Test results.
- Remaining genuine blockers.
- Exact next steps.

Proceed now.

The primary requirement is a simple, functional Project Hub, not another complicated development platform.