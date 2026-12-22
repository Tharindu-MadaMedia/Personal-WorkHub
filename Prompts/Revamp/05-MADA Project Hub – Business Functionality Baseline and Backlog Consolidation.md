# MADA Project Hub – Business Functionality Baseline and Backlog Consolidation

Continue with the existing Node.js Project Hub implementation.

The owner has revised the operating model. The immediate priority is to establish a comprehensive historical business functionality register covering all MADA solutions developed during the last two and a half months.

SIMPLICITY IS THE PRIMARY REQUIREMENT.

Do not rebuild the existing application. Make only the changes required below.

## 1. Revised data ownership

Each individual MADA solution will maintain:

- Existing PROJECT_STATUS.json.
- Application-owned Business Functionality Inventory CSV.
- Application-owned BACKLOG.csv.
- Existing build and release history.

The Project Hub will read and consolidate these files.

Individual solutions must not need write access to the central Project Hub.

Replace the previously proposed central writable backlog architecture with application-owned backlog files and read-only central consolidation.

## 2. Business functionality CSV contract

Retain the existing source file location:

reports/management/<SolutionName>_BusinessFunctionalityInventory.csv

Extend the existing CSV contract to use exactly these columns in this order:

```csv
Solution,Application,FeatureID,ParentFeatureID,Level,MainFunction,SubFunction,BusinessDescription,BusinessBenefit,Status,CompletedDate,DeploymentStatus,ProductionDate,TargetDate,DisplayOrder,EvidenceReference,DEVBuildVersion,DEVBuildDate,DEVDeploymentDate,DEVDeploymentDateBasis,PRODBuildVersion,PRODBuildDate,PRODDeploymentDateBasis
```

Preserve the existing first 16 columns.

ProductionDate represents the actual or assumed production deployment date.

DEVBuildVersion and PRODBuildVersion represent the first verified packages containing the functionality.

Support main functions, sub-functions and detailed business capabilities using the existing three-level hierarchy.

Use existing stable FeatureIDs.

Allowed implementation statuses:

- Completed
- In Progress
- Awaiting Review
- Planned
- On Hold
- Blocked
- Cancelled
- Unknown

Allowed deployment statuses:

- Production
- DEV
- Not Deployed
- Unknown
- Not Applicable

Allowed deployment date basis values:

- Actual
- Package Build Date
- Unknown
- Not Applicable

Use YYYY-MM-DD for dates.

Where an actual deployment date is unavailable, the package build date may be used as an assumed deployment date, following the owner's historical reporting convention.

Clearly distinguish assumed deployment dates from confirmed deployments.

If evidence explicitly indicates that a package was not deployed, do not treat its build date as an actual or assumed deployment date.

Do not invent functionality-to-build relationships.

Leave unavailable information blank or Unknown as appropriate.

Support existing 16-column inventories during the transition, with the additional build fields left blank.

## 3. Standard application-owned backlog contract

Each solution will maintain the following file at its repository root:

BACKLOG.csv

Use exactly these columns:

```csv
BacklogID,Solution,Application,Title,Description,Priority,Status,CreatedDate,StartDate,CompletedDate,ClosedDate,TargetDate,Remarks
```

Backlog identifiers must be stable and unique within the owning solution.

Example identifiers:

- LETTER-BL-00001
- COMMON-BL-00001
- ACTION-BL-00001

Use the existing approved project identifiers.

Allowed statuses:

- Backlog
- In Progress
- Awaiting Review
- Blocked
- On Hold
- Closed
- Cancelled

Allowed priorities:

- Low
- Normal
- High
- Critical

Use YYYY-MM-DD for dates.

Closed records must be retained.

The individual solution owns all backlog updates.

Codex will ask the owner before recording implementation start, completion and closure unless that specific transition has already been explicitly approved.

The Project Hub must not automatically close or modify application-owned backlog records.

## 4. Existing historical backlog

The existing 17 imported backlog records are historical snapshots and may be outdated.

Preserve them in:

data/LegacyBacklog.csv

Exclude them from the active backlog by default.

Provide a simple way to view legacy records separately.

Do not delete them or automatically merge them with the new application-owned backlogs.

The owner will review them later.

## 5. Synchronization

Update the existing sync.js utility.

Read from approved registered repositories only.

Collect:

- PROJECT_STATUS.json.
- Business Functionality Inventory CSV.
- BACKLOG.csv.
- Existing build history.

Generate or refresh:

- data/BusinessFunctions.csv
- data/Backlog.csv
- data/BuildHistory.csv

These consolidated files are generated outputs, not authoritative application-owned records.

Read each unique repository once.

Support multiple applications within one repository.

Validate required columns, identifiers, hierarchy, statuses and dates.

Report missing or invalid source files.

Do not modify source files.

Do not scan unregistered repositories.

Do not introduce a database, background service or file watcher.

Refresh relevant consolidated data when opening the corresponding local page, provided this remains lightweight.

Retain the existing manual Refresh Data button and npm run sync command.

## 6. Business Functionality page

Make the Business Functionality Register the primary business view.

Display functionality grouped by:

Solution → Application → Main Function → Sub-Function → Detailed Capability

Provide simple filters for:

- Solution.
- Application.
- Implementation status.
- Deployment status.
- Completion date range.
- Production date range.

Display:

- Business functionality.
- Business description.
- Business benefit.
- Implementation status.
- Completion date.

Provide a Show Technical Details option displaying:

- DEV build version.
- DEV build date.
- DEV deployment date.
- PROD build version.
- PROD build date.
- Production deployment date.
- Deployment date basis.

Clearly identify dates assumed from package builds.

Keep technical details hidden from management-facing outputs.

Do not double-count parent grouping rows and child capabilities.

## 7. Home page

Simplify the home page to show:

- Registered projects.
- Solutions with available business inventories.
- Main business functions.
- Completed business capabilities.
- Production capabilities, distinguishing confirmed and assumed deployment information.
- Active backlog items.
- In-progress items.
- Items awaiting owner review.
- Last refresh.

Use actual data.

Missing inventories and backlog files should be shown as Pending Onboarding, not as zero delivered functionality.

Do not prioritize visual redesign at this stage.

## 8. Backlog page

Display the consolidated application-owned backlog.

Provide filters for solution, application, priority and status.

Retain historical closed records.

Exclude legacy imported records by default.

Keep the consolidated backlog read-only.

The owner will maintain individual backlog files through Codex within each solution.

Retire the central backlog write operations from normal use without deleting existing utilities until migration has been reviewed.

## 9. Build history

Preserve the existing Build History functionality.

Where available, associate build records with business FeatureIDs and backlog identifiers.

Do not undertake another extensive historical build reconstruction exercise.

The individual solutions will provide functionality-to-build mappings during onboarding.

## 10. Reporting

Preserve the existing report generation and SharePoint publishing functionality.

Make only the compatibility changes required for the revised CSV contracts.

Do not redesign management reports now.

Do not publish reports.

We will finalize reporting after the historical business functionality baseline has been collected.

## 11. Common integration instructions

Update the existing common solution instructions draft to reflect the revised architecture.

Prepare one common onboarding prompt that can later be given to every MADA solution.

The future prompt must instruct each solution to:

- Assess its entire implemented business functionality.
- Review source code, documentation, release history and package records.
- Generate the standardized business functionality inventory.
- Associate functionalities with DEV and PROD builds wherever supported by evidence.
- Apply the approved package build date convention.
- Identify genuine current outstanding requirements.
- Create the standardized local BACKLOG.csv.
- Update AGENTS.md with permanent maintenance instructions.
- Maintain the inventory and backlog during future development.
- Request owner approval before recording backlog start, completion and closure.
- Record every future package build and included functionality.

Prepare this prompt locally but do not execute it against other repositories.

## 12. Validation

Perform focused local tests for:

- Revised business inventory CSV contract.
- Backward compatibility with existing inventories.
- Application-owned backlog consolidation.
- Unique identifiers.
- Multiple applications sharing a repository.
- Main and sub-function hierarchy.
- Build mapping fields.
- Actual versus assumed deployment dates.
- Legacy backlog preservation.
- Local interface rendering.
- Manual and page-load refresh.

Use synthetic fixtures only for testing.

Do not insert synthetic records into actual reporting datasets.

## 13. Restrictions

Work exclusively within Personal-WorkHub.

Do not modify other MADA repositories.

Do not create their inventory or backlog files.

Do not modify SharePoint records.

Do not introduce new frameworks or dependencies unnecessarily.

Do not rebuild existing working components.

Do not invent historical functionality or deployment information.

## 14. Completion

Complete these changes in one implementation session.

Update IMPLEMENTATION_PROGRESS.md.

Provide:

- Revised data contracts.
- Synchronization results.
- Legacy backlog archive location.
- Updated local interface status.
- Common onboarding prompt location.
- Test results.
- Remaining limitations.

The next milestone is readiness to onboard the first MADA solution.

Missing application-owned inventories and backlog files are expected at this stage and must not block completion.

Proceed now. Keep everything simple.