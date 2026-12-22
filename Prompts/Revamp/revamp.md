# MADA Project Hub – Complete Simplification and Revamp

## 1. Objective

Revamp the existing Personal Work Hub / Project Tracking solution into a simple, lightweight local project tracking and management reporting platform named MADA Project Hub.

The existing solution has become more complicated than required.

The objective is to simplify its architecture, data storage, configuration, synchronization, user interface and reporting processes while preserving useful existing data and functionality.

The solution owner primarily manages development through natural-language instructions to Codex within individual MADA solution repositories.

The Project Hub must support this operating model rather than introduce another complicated application requiring continuous maintenance.

## 2. Mandatory simplicity rule

SIMPLICITY IS THE PRIMARY ARCHITECTURAL REQUIREMENT.

Use the simplest practical implementation for every requirement.

Prefer:

- Python.
- Flask for a lightweight localhost interface.
- Plain HTML.
- CSS.
- Minimal vanilla JavaScript.
- CSV files.
- Reusable HTML templates.
- Existing PowerShell and PnP PowerShell integration.
- Standard validation.
- Straightforward exception handling.
- Manual refresh and publication.
- Existing MADA styling.

Do not introduce:

- React.
- Angular.
- Vue.
- Complex frontend build systems.
- Databases.
- ORMs.
- Microservices.
- Complex API layers.
- Background job frameworks.
- Workflow engines.
- Event-sourcing mechanisms.
- Complex synchronization frameworks.
- Unnecessary configuration files.
- Unnecessary abstraction layers.
- Automatic uncertain-write retries.
- Additional infrastructure.

The Project Hub must not become another major software development project.

Use Python standard-library capabilities wherever practical.

Flask and its existing dependencies are acceptable for the local interface.

Do not introduce additional dependencies without a demonstrated requirement.

## 3. Existing solution assessment

Work within the existing Personal Work Hub / Project Tracking repository.

Before implementation, inspect:

- AGENTS.md.
- README.
- Existing project tracking implementation.
- Existing local interface.
- Project master records.
- Existing SharePoint project and task data references.
- Existing local data files.
- Existing project status synchronization.
- Existing approved solution registry.
- Existing PROJECT_STATUS.json integration.
- Existing business functionality inventory integration.
- Existing backlog data.
- Existing PowerShell scripts.
- Existing authentication mechanisms.
- Existing MADA styling.
- Existing report generation functionality.
- Existing configuration.
- Git status and uncommitted changes.

Identify which existing components can be reused, simplified or retired.

Do not blindly rebuild everything.

Preserve existing valid project records, tasks, backlog items, historical information and reporting data.

Do not delete existing SharePoint lists or records.

Do not delete existing local implementation files or data until a safe migration and preservation approach has been established.

Do not automatically commit or push changes.

## 4. Target architecture

The revamped solution should consist of:

1. A small Python localhost application.
2. Four primary CSV datasets.
3. A shared backlog management utility.
4. A simple synchronization utility.
5. A report generation utility.
6. A SharePoint report publishing script.
7. A small set of HTML templates.
8. One centralized MADA stylesheet.

The local application should start using a simple command such as:

```powershell
python app.py
```

Suggested URL:

http://localhost:5050

Bind to 127.0.0.1 by default.

Do not expose the local application to the network.

Disable production-inappropriate debug behaviour by default.

The localhost interface is primarily for reviewing data and generating reports.

Codex remains the primary mechanism for maintaining backlog and development information.

## 5. Data ownership

Establish the following authoritative sources.

### Central Project Hub

Owns:

- Central project master.
- Central backlog.
- Consolidated reporting datasets.
- Report generation.
- Local technical reporting.

### Individual MADA solutions

Own:

- Application implementation.
- PROJECT_STATUS.json.
- Business functionality inventory.
- Existing local build history.
- Existing release documentation.
- Package archives.
- Application Knowledge Base feeds.

### SharePoint

Owns:

- Published management report snapshots.
- Historical published management reports.

### MADA_KnowledgeBase

Continues to own consolidated functional and technical documentation.

Do not duplicate the Knowledge Base within Project Hub.

## 6. Approved solution registry

Use one simple project master CSV as the approved solution registry.

Suggested path:

data/Projects.csv

Reuse existing project identifiers and approved repository paths.

Suggested columns:

```csv
ProjectID,Solution,DisplayName,RepositoryPath,Enabled,Description
```

Additional columns may be retained where necessary for compatibility with existing valid project data.

Do not introduce unnecessary project configuration fields.

Only access explicitly registered and enabled repositories.

Do not:

- Enumerate the entire parent SPFx directory.
- Automatically discover repositories using wildcards.
- Access unrelated test solutions.
- Automatically register additional repositories.
- Follow paths or links outside approved repository boundaries.

If an approved repository is unavailable, report the issue and continue processing other approved repositories.

## 7. Primary CSV datasets

Maintain the following four primary CSV datasets:

```text
data/
    Projects.csv
    Backlog.csv
    BusinessFunctions.csv
    BuildHistory.csv
```

Projects.csv is the approved project registry.

Backlog.csv is the authoritative central backlog.

BusinessFunctions.csv is generated from application-owned business inventories.

BuildHistory.csv is generated from verified application-owned build and release records.

Do not maintain multiple competing authoritative copies of the same data.

Use UTF-8 with BOM where appropriate for Excel compatibility.

Use standard CSV parsing and writing.

Preserve existing stable identifiers.

Do not use simple comma splitting.

## 8. Central backlog

Create or migrate to:

data/Backlog.csv

All MADA solutions will eventually maintain their backlog items through this single central file.

Do not introduce separate permanent backlog JSON files in every repository.

If existing application backlog files already contain valid information, prepare a safe migration into the central backlog.

Do not automatically delete or overwrite existing application backlog files.

Record migration results and potential duplicates.

The central backlog should support the following standard columns:

```csv
ID,Solution,Application,Title,Description,Priority,Status,CreatedDate,StartDate,CompletedDate,ClosedDate,TargetDate,Remarks
```

Keep the backlog contract simple.

Use a stable unique backlog identifier such as:

BL-00001

Never reuse an existing identifier.

Generate identifiers safely even if multiple Codex sessions attempt to add backlog items.

Use basic file locking and atomic file replacement to prevent lost updates and partial CSV writes.

Do not introduce a database solely for this purpose.

## 9. Backlog statuses

Use only:

- Backlog
- In Progress
- Awaiting Review
- Blocked
- On Hold
- Closed
- Cancelled

Use priorities:

- Low
- Normal
- High
- Critical

Default priority is Normal.

Use YYYY-MM-DD for dates.

Leave unknown dates blank.

Preserve closed and cancelled items as historical records.

Do not delete completed backlog history.

## 10. Shared backlog utility

Implement a simple shared Python utility.

Suggested path:

scripts/backlog.py

The utility must be usable from any approved MADA solution workspace, subject to filesystem permissions.

Support simple commands for:

- Add backlog item.
- List backlog items.
- Find backlog item.
- Update requirement.
- Change priority.
- Start item.
- Mark implementation complete.
- Close item.
- Block item.
- Put item on hold.
- Reopen item.
- Cancel item.

Provide clear success and error messages.

Support filtering by solution, application and status.

Validate the owning solution against the approved project registry.

Validate item identifiers.

Prevent duplicate identifiers.

Prevent invalid status transitions.

Do not automatically create or close related items.

Do not require the localhost server to be running for the backlog utility to work.

## 11. Natural-language operating model

Prepare the backlog utility so Codex can execute the following operating model.

When the owner says:

"Add this to the backlog."

Codex should:

- Identify the current solution and application.
- Check for duplicate requirements.
- Add the item to the central backlog.
- Record the actual creation date.
- Return the backlog identifier.

Adding a backlog item does not authorize implementation.

When the owner asks to implement an existing backlog item:

- Identify the correct item.
- Ask whether the item should be marked In Progress and its start date recorded, unless the owner has already explicitly authorized that transition.
- Update the central backlog after approval.
- Proceed with the authorized implementation.

When implementation is completed:

- Explain what was implemented.
- Explain actual validation results.
- Identify remaining limitations.
- Ask whether the backlog should be updated to Awaiting Review and the implementation completion date recorded.
- Update the central backlog after approval.

When the owner confirms acceptance and explicitly approves closure:

- Mark the item Closed.
- Record the actual closure date.
- Preserve the implementation completion date.
- Record the approval in Remarks.

Codex must never automatically close backlog items.

Implementation completion and owner-approved closure are separate events.

If the owner has already explicitly requested a specific backlog status transition, do not ask for redundant confirmation.

## 12. Backlog lifecycle protection

The shared utility must enforce the agreed lifecycle.

Normal lifecycle:

Backlog → In Progress → Awaiting Review → Closed

Additional states:

Blocked, On Hold and Cancelled.

Reopening a closed item must preserve its original identifier and record the previous closure information in Remarks before clearing current closure fields.

Do not create complex history tables or event-sourcing mechanisms.

Use concise remarks to preserve significant lifecycle information.

Do not mark an item as completed if implementation is materially incomplete.

Do not mark an item as closed without explicit owner approval.

Do not assume successful deployment constitutes closure approval.

## 13. Cross-workspace access

Test whether an individual MADA Codex workspace can access the central backlog utility and data files.

Use a controlled local test.

Do not bypass filesystem sandbox restrictions.

Do not automatically request broad access to the parent development directory.

If central access is unavailable, report the exact access requirement and provide the simplest approved solution.

Do not silently create competing backlog files as a workaround.

The target architecture remains one central authoritative backlog.

## 14. Existing project status integration

Preserve the existing PROJECT_STATUS.json contracts maintained by individual MADA solutions.

Do not redesign or replace their schemas.

Read available project status files from approved repositories.

Display:

- Overall project status.
- Latest verified DEV version.
- Latest verified PROD version.
- Recent business functionality changes.
- Pending review.
- Known blockers.
- Last status update.

Do not require a separate complex project status database.

Where practical, read project status directly during synchronization or local page loading.

Do not infer deployment status from package version alone.

## 15. Business functionality inventory

Continue using the approved application-owned business functionality inventory.

Source path:

reports/management/<SolutionName>_BusinessFunctionalityInventory.csv

Use the existing common 16-column CSV contract:

```csv
Solution,Application,FeatureID,ParentFeatureID,Level,MainFunction,SubFunction,BusinessDescription,BusinessBenefit,Status,CompletedDate,DeploymentStatus,ProductionDate,TargetDate,DisplayOrder,EvidenceReference
```

Do not modify this contract.

Read inventories from approved repositories.

Generate:

data/BusinessFunctions.csv

Preserve main and sub-function hierarchies.

Support multiple applications within one solution.

Validate identifiers, parent references, statuses and dates.

Report missing or invalid inventories.

Do not silently omit invalid data.

Keep previously valid consolidated data where appropriate and clearly identify stale information.

Do not invent business functionality or completion dates.

Do not independently scan application source code to reconstruct business functionality when an application-owned inventory is available.

## 16. Build and release history

This is a private technical capability for the solution owner.

Inspect existing local build history formats and release documentation within approved repositories.

Reuse existing:

- Package version history.
- Release notes.
- Changelogs.
- Build registers.
- Package archive records.
- Existing version management documentation.
- PROJECT_STATUS.json version information.

Do not replace existing package versioning standards.

Do not introduce a new local build record format unnecessarily where a suitable authoritative record already exists.

Prepare simple adapters to read existing formats.

Generate:

data/BuildHistory.csv

Suggested standard columns:

```csv
BuildID,Solution,Environment,Version,BuildDate,PackageName,PackagePath,GitCommit,BuildStatus,IncludedBacklogIDs,ChangesIncluded,CommonVersion,DeploymentStatus,DeploymentDate,Remarks
```

Use Environment values appropriate to the actual solution, such as DEV, PROD or PACKAGE for shared library packages.

Preserve each actual build record.

Do not overwrite historical builds with only the latest version.

Distinguish different build attempts where the same version has been reused.

Record missing information as blank or Unknown.

Do not invent historical build dates, package contents or deployment evidence.

## 17. Build traceability

The Project Hub must allow the owner to identify:

- Which changes were included in a particular DEV build.
- Which changes were included in a particular PROD build.
- Which backlog items were included.
- Which MADA_Common version was used.
- Which package file was generated.
- Which source revision was used.
- Which packages were deployed.
- Which packages are awaiting deployment.
- What changed between builds.

Preserve the existing rule that package filenames remain consistent according to each application's approved package standards.

Do not rename archived packages.

Do not assume every recently completed backlog item was included in a build.

Use actual build records and source revision evidence.

Successful package generation and actual deployment must remain separate.

Deployment confirmation must come from verified evidence or explicit owner confirmation.

## 18. Simple synchronization utility

Implement:

scripts/sync.py

Its responsibilities are:

1. Read Projects.csv.
2. Access only approved repositories.
3. Read existing PROJECT_STATUS.json files.
4. Read business functionality inventory CSV files.
5. Read existing build and release records.
6. Validate source data.
7. Regenerate consolidated BusinessFunctions.csv.
8. Regenerate consolidated BuildHistory.csv.
9. Return a concise synchronization summary.

Backlog.csv is centrally maintained and does not require distributed backlog synchronization after migration.

Do not introduce automatic background synchronization.

Provide one manual Refresh action in the local interface.

Also support direct execution from Codex.

A full refresh of the small local datasets is acceptable.

Do not implement unnecessary incremental synchronization infrastructure.

## 19. Local user interface

Build a clean, compact, MADA-styled local interface.

Reuse existing verified MADA colours, typography and styling.

Keep navigation simple.

Provide:

- Home.
- Backlog.
- Projects.
- Build History.
- Business Achievements.
- Management Reports.

Do not create excessive submenus or configuration screens.

Use a list-first layout.

Provide search and simple filters where useful.

Do not introduce unnecessary charts or animations.

The interface should be useful for daily review but should not replace the natural-language Codex workflow.

## 20. Home page

Show a concise summary of:

- Registered projects.
- Backlog items.
- In-progress items.
- Items awaiting owner review.
- Blocked items.
- Items closed during the current month.
- Packages awaiting deployment.
- Last data refresh.

Provide a prominent section for items requiring owner attention.

Generate all figures from actual local data.

Do not include invented dashboard values.

## 21. Backlog page

Provide a simple table or list showing:

- Backlog ID.
- Solution.
- Application.
- Requirement title.
- Priority.
- Status.
- Created date.
- Start date.
- Completed date.
- Closed date.
- Target date.

Provide filters for:

- Solution.
- Application.
- Status.
- Priority.
- Date range.

Default to active backlog items.

Allow historical closed items to be viewed.

Keep the primary interface read-only initially.

Codex and the shared backlog utility remain the authoritative maintenance mechanism.

Do not create complicated backlog editing forms.

## 22. Projects page

Display approved projects with:

- Project name.
- Overall status.
- Latest DEV version.
- Latest PROD version.
- Active backlog count.
- Items awaiting review.
- Recent business functionality changes.
- Last project status update.

Use existing PROJECT_STATUS.json information.

Allow the owner to select a project and view its related backlog, business functionalities and build history.

## 23. Build History page

Provide a private technical view.

Display:

- Solution.
- Environment.
- Version.
- Build date.
- Build status.
- Deployment status.
- Deployment date.

Allow a build record to be expanded to show:

- Package name.
- Local archive path.
- Source revision.
- Included backlog identifiers.
- Included changes.
- MADA_Common version.
- Validation information.
- Remarks.

Provide simple solution, environment and deployment filters.

Do not include this technical information in management-facing reports.

## 24. Business Achievements page

Display business functionalities grouped by:

Solution → Application → Main Function → Sub-Function → Detailed Capability

Use the existing FeatureID and ParentFeatureID hierarchy.

Provide filters for:

- Completed functionality.
- Production functionality.
- In-progress functionality.
- Awaiting review.
- Planned functionality.
- Reporting period.

Keep descriptions concise and business-friendly.

Count major functions separately from individual business capabilities.

Avoid double-counting parent grouping rows and child functionality.

Use verified completion and production dates.

Display unknown dates separately.

## 25. Management report generation

Implement:

scripts/generate_report.py

Generate reports from the four primary datasets and available project status information.

Support:

- Overall business delivery report.
- Monthly achievements report.
- Quarterly achievements report.
- Annual achievements report.
- Application-specific report.
- Current development pipeline.
- Private technical release report.
- Email summary.

Allow simple selection of:

- Reporting period.
- Applications.
- Report type.
- Report title.
- Optional executive summary.

Avoid excessive report configuration options.

Use sensible defaults.

The current development pipeline should be presented as of the report generation date.

Completed achievements should be filtered using verified completion dates.

Production achievements should use verified production dates.

Do not substitute synchronization dates for completion dates.

## 26. Management report content

Management-facing reports should contain:

- MADA branding.
- Report title.
- Reporting period.
- Executive summary.
- Business achievements.
- Main and sub-functions.
- Business benefits.
- Current development activities.
- Upcoming approved pipeline.
- Relevant business blockers.
- Report generation date.

Use simple, professional business language.

Exclude:

- Package versions.
- Git commits.
- Source code references.
- EvidenceReference values.
- Local filesystem paths.
- Technical dependencies.
- Debugging details.
- Internal technical logs.
- Personal notes.
- Unapproved development plans.
- Credentials or sensitive configuration.

Use an explicit allowlist of management-facing fields.

Do not render all CSV columns automatically.

Do not invent business benefits or quantified productivity improvements.

## 27. Private technical report

Generate a separate technical report for the owner.

Include:

- Project status.
- Backlog progress.
- Latest DEV and PROD builds.
- Historical builds.
- Included changes.
- Included backlog identifiers.
- Deployment status.
- Package archive paths.
- MADA_Common versions.
- Pending deployments.
- Technical verification gaps.

The technical report must remain local.

Do not allow the technical report to be published through the management report publication script.

## 28. HTML report generation

Generate professionally formatted static HTML.

Use reusable templates.

Suggested templates:

```text
templates/
    management_report.html
    technical_report.html
    email_report.html
```

Suggested output:

```text
output/
    ManagementReport.html
    TechnicalReport.html
    EmailReport.html
```

Use verified MADA styling.

Make local reports:

- Self-contained.
- Readable without the localhost server.
- Responsive.
- Print-friendly.
- Easy to save as PDF using browser printing.

Avoid external CDN dependencies.

Escape report content safely.

Do not allow HTML or script injection through CSV fields.

## 29. Email HTML generation

Generate a separate email-compatible HTML report from the same selected business dataset.

The email report should be more concise than the detailed management report.

Include:

- MADA header.
- Reporting period.
- Key achievements.
- Current development activities.
- Upcoming pipeline.
- Optional link to the published SharePoint report.

Use:

- Inline CSS.
- Email-compatible table layouts.
- Simple fonts.
- Clear headings.
- Compact spacing.

Avoid JavaScript, modern browser-only layouts and unsupported email styling.

Allow the owner to open the HTML and copy its formatted content into Outlook.

Do not implement automatic email sending.

Do not require Outlook authentication.

The owner will send the email manually.

## 30. SharePoint publication architecture

Use the existing SharePoint site associated with the Personal Work Hub / Project Tracking solution.

Do not create another SharePoint site.

Identify the existing approved site URL from current configuration.

Do not invent the URL.

If the site cannot be established reliably, leave the publication configuration disabled and report the missing value.

Use a SharePoint list to store published management report snapshots.

Suggested list name:

Management-Reports

Every approved publication creates one new list item.

Historical reports remain as separate records.

Do not update the content of previous published reports.

Do not repeatedly create or modify SharePoint pages.

Do not store unpublished drafts in the SharePoint reporting list.

Draft reports remain local.

## 31. SharePoint list schema

Prepare a simple proposed list schema:

| Column | Type |
|---|---|
| Title | Single line of text |
| ReportType | Choice |
| PeriodFrom | Date only |
| PeriodTo | Date only |
| ReportHTML | Multiple lines of text, plain text |
| PublishedDate | Date and time |

Use existing SharePoint system fields:

- ID.
- Created.
- Created By.

Do not duplicate system metadata unnecessarily.

ReportHTML must use plain text rather than rich text.

Disable append changes for the ReportHTML field.

The HTML will be stored as markup and rendered by the separately implemented report viewer.

Prepare a list provisioning script or concise manual creation instructions.

Do not execute provisioning against SharePoint during this local implementation.

If a suitable list already exists, assess its schema before proposing another list.

## 32. SharePoint report HTML

Generate a controlled SharePoint report HTML fragment separately from the standalone local HTML document.

Do not include:

- Script tags.
- Executable content.
- Event handlers.
- External scripts.
- Unsafe links.
- Unrestricted global styles.

Use a predictable set of report markup and scoped styling classes.

The future SharePoint report viewer will sanitize the HTML before rendering it.

Validate report size before publication against the actual supported SharePoint field capacity.

If the generated report exceeds the field limit, stop and report the issue.

Do not silently truncate report content.

Do not introduce document library storage or attachments unless the size limitation demonstrates a genuine requirement.

## 33. SharePoint publication script

Implement:

scripts/Publish-Report.ps1

Reuse the existing approved PnP PowerShell authentication mechanism.

Verify installed PnP PowerShell command compatibility.

Do not automatically install or upgrade modules.

The script must:

1. Read the approved generated management report.
2. Validate the report type and content.
3. Validate the configured target site.
4. Validate the target list and required internal column names.
5. Check report size.
6. Request explicit publication confirmation.
7. Insert one new SharePoint list item.
8. Verify the saved item.
9. Return the SharePoint item ID.
10. Return the report-specific page URL where configured.

Use standard exception handling.

Do not automatically retry uncertain SharePoint writes.

If the write outcome is uncertain, require verification before another publication attempt.

Do not modify existing report records.

Do not change permissions.

Do not publish technical reports.

Do not automatically publish during local report generation or synchronization.

Prepare and validate the script locally only.

## 34. Future SharePoint report viewer

The SharePoint viewer will be implemented separately after the local Project Hub is ready.

The intended viewer is a small read-only web part hosted within an existing approved MADA SPFx solution.

Its responsibilities will be limited to:

- Load the latest published report.
- Select historical reports.
- Support a reportId query parameter.
- Safely render the selected HTML.
- Display publication date.
- Provide print and report link options.

Do not implement the SPFx viewer during this local Project Hub revamp.

Do not modify MADA_WorkDashboard or another SPFx repository.

Prepare only the report content contract and integration notes required by the future viewer.

The expected permanent page is:

SitePages/Management-Reports.aspx

The exact page URL must be configured after approval.

## 35. Published report history

SharePoint list items are the authoritative published report history.

Do not create a complex duplicate local report history database.

The local solution may retain generated HTML files and simple publication results.

Do not maintain unnecessary publication workflow states.

A report is either generated locally or confirmed as published to SharePoint.

Do not claim publication success without verification.

Prepare a simple read-only script for listing historical published reports if the existing integration supports it.

This is optional and must not delay the core local implementation.

## 36. Minimal configuration

Keep configuration to an absolute minimum.

Use Projects.csv for the approved project registry.

Use one small configuration file only if required for:

- SharePoint site URL.
- Management reports list name.
- Report viewer page URL.
- Local server port.
- Existing authentication configuration reference.

Reuse existing approved authentication settings.

Do not store credentials, access tokens or client secrets.

Do not create separate configuration files for every feature.

Avoid configuration screens in the local interface.

## 37. Suggested folder structure

Adapt the existing solution to a structure similar to:

```text
Personal-WorkHub/
    AGENTS.md
    README.md
    app.py
    requirements.txt

    data/
        Projects.csv
        Backlog.csv
        BusinessFunctions.csv
        BuildHistory.csv

    scripts/
        backlog.py
        sync.py
        generate_report.py
        Publish-Report.ps1

    templates/
        dashboard.html
        backlog.html
        projects.html
        builds.html
        achievements.html
        reports.html
        management_report.html
        technical_report.html
        email_report.html

    static/
        mada.css
        app.js

    output/

    tests/
```

This is a proposed lightweight structure.

Reuse existing suitable files and directories.

Do not create duplicate implementations merely to match the suggested structure.

Keep the total number of files and modules reasonable.

## 38. Common AGENTS.md instructions for other solutions

Prepare a concise common integration instruction within the Project Hub.

This instruction will later be distributed to every MADA solution.

It must establish:

- Central backlog utility location.
- Natural-language backlog commands.
- Owner approval before starting backlog tracking.
- Owner approval before recording implementation completion.
- Mandatory explicit approval before closure.
- Existing PROJECT_STATUS.json maintenance.
- Existing business functionality inventory maintenance.
- Existing local build history maintenance.
- DEV and PROD build traceability.
- Deployment confirmation requirements.
- Knowledge Base maintenance where already onboarded.

The common instruction must replace the earlier proposed distributed BACKLOG.json architecture.

Do not modify other solution AGENTS.md files during this implementation.

Prepare the instruction for review and pilot testing.

Do not roll it out until the central backlog utility has been validated.

## 39. Existing data migration

Assess existing Project Hub data and any existing application backlog files.

Prepare a straightforward migration.

Preserve:

- Project identifiers.
- Project names.
- Existing task descriptions.
- Existing backlog items.
- Existing priorities.
- Existing statuses.
- Verified dates.
- Existing closure information.
- Existing project status records.
- Existing business inventory records.
- Existing build history.

Identify duplicate or conflicting records.

Do not automatically merge ambiguous records.

Report items requiring owner decisions.

Do not invent missing historical dates.

Keep a backup of existing local data before migration.

Do not delete existing SharePoint data.

Do not remove legacy local data until migration has been reviewed.

## 40. Testing

Implement practical automated tests using Python standard-library testing capabilities where appropriate.

Test:

- CSV reading and writing.
- Unique backlog identifier generation.
- Duplicate backlog detection.
- Concurrent backlog updates.
- Valid status transitions.
- Owner-controlled closure behaviour.
- Date handling.
- Approved repository restrictions.
- Business inventory consolidation.
- Build history consolidation.
- Missing source records.
- Report calculations.
- Main and sub-function counting.
- Management field filtering.
- HTML escaping.
- Email HTML generation.
- Technical information exclusion.
- Localhost page rendering.
- Publication script input validation.

Use synthetic data where required.

Do not include synthetic data in the actual management report.

Validate PowerShell syntax locally.

Do not perform actual SharePoint writes during testing.

Avoid excessive testing frameworks or unnecessary test infrastructure.

## 41. Sequential implementation plan

Complete each step before proceeding to the next.

### Step 01 – Existing solution assessment

Inspect the current implementation, existing data and configuration.

Identify what should be reused, migrated or retired.

### Step 02 – Simplified data foundation

Establish the four primary CSV datasets.

Preserve existing project information.

Prepare safe migration of existing backlog and task records.

### Step 03 – Central backlog utility

Implement and validate the shared Python backlog utility.

Test the complete backlog lifecycle.

### Step 04 – Synchronization

Implement project status, business functionality and build history synchronization.

Reuse existing application records.

### Step 05 – Localhost application

Implement the simple Flask interface.

Build the MADA-styled navigation and primary views.

### Step 06 – Management reports

Implement management report generation from actual consolidated data.

### Step 07 – Technical reports

Implement private technical reporting and build traceability.

### Step 08 – Email reports

Implement Outlook-compatible email HTML generation.

### Step 09 – SharePoint publication preparation

Prepare the simple list schema, SharePoint HTML content and PowerShell publishing script.

Do not execute live SharePoint writes.

### Step 10 – Common application instructions

Prepare the concise common AGENTS.md integration prompt for all MADA solutions.

### Step 11 – Local acceptance

Execute automated tests.

Validate local scripts.

Start the localhost application.

Review actual generated reports.

Verify existing data preservation.

### Step 12 – Final handover

Provide startup instructions, backlog utility commands, report generation commands and future SharePoint publication steps.

Stop before modifying other application repositories or SharePoint.

## 42. Execution control

Maintain one concise implementation progress file.

Suggested name:

IMPLEMENTATION_PROGRESS.md

Record:

- Current step.
- Completed steps.
- Validation results.
- Remaining work.
- Genuine blockers.
- Continuation point.

Complete the current step, validate it and automatically proceed to the next step.

Do not stop after every individual milestone.

Do not return a planning-only response.

Do not create a complicated execution framework for this revamp.

If an execution limit is reached, preserve the completed implementation and record the exact continuation point.

If one component is blocked, continue with independent work where safe.

## 43. Restrictions

Do not:

- Create another Project Hub repository.
- Create another SharePoint site.
- Introduce another SPFx solution.
- Introduce a database.
- Introduce unnecessary frameworks.
- Scan unapproved repositories.
- Modify other MADA application repositories.
- Change existing application package standards.
- Delete existing project data.
- Delete existing SharePoint lists.
- Create or modify SharePoint records during local implementation.
- Change SharePoint permissions.
- Automatically publish reports.
- Automatically send emails.
- Automatically close backlog items.
- Invent completion or deployment dates.
- Automatically commit or push changes.

## 44. Local acceptance criteria

The revamp is acceptable when:

- Existing project information is preserved.
- The central backlog works.
- Backlog identifiers are unique.
- Owner-controlled status transitions are supported.
- Owner-controlled closure is enforced.
- Approved solution records can be synchronized.
- Existing build history can be consolidated.
- DEV and PROD builds are traceable to their included changes.
- Business functionality inventories are consolidated.
- The localhost interface is operational.
- The interface follows MADA styling.
- Management reports can be generated.
- Technical reports remain private.
- Email HTML reports can be generated.
- SharePoint publication scripts are prepared.
- Existing SharePoint site configuration is reused where verified.
- Local tests pass.
- No unauthorized repositories are accessed.
- No SharePoint writes are performed.
- No other application repositories are modified.

## 45. Final implementation report

Provide a concise final report containing:

- Overall implementation status.
- Existing functionality retained.
- Existing complexity removed or retired.
- Data migration results.
- Central backlog status.
- Project registry status.
- Business inventory synchronization results.
- Build history synchronization results.
- Localhost URL.
- Management report output.
- Technical report output.
- Email report output.
- SharePoint publishing script status.
- Existing SharePoint site configuration status.
- Automated test results.
- Local interface validation results.
- Remaining blockers.
- Files created or modified.
- Git working-tree status.
- Exact startup commands.
- Exact backlog utility commands.
- Exact report generation commands.
- Next steps for pilot integration with one MADA solution.

Explicitly confirm whether any SharePoint records or other application repositories were modified.

Proceed with the complete local revamp now.

Complete each implementation step, validate it and automatically proceed to the next step.

The final solution must be significantly simpler than the existing implementation.

The permanent operating principle is:

Codex manages development information, the Project Hub consolidates it, the owner controls backlog closure and publication, and management receives only business-facing reports.