# Common MADA solution onboarding prompt — owner review before use

Work only in this solution's authorized repository. Assess the entire implemented business functionality using source code, existing documentation, project status, release history and package evidence. Do not invent capabilities, dates, build associations or deployments. Maintain the existing root `PROJECT_STATUS.json` contract and existing Knowledge Base feeds where onboarded.

Create or update `reports/management/<SolutionName>_BusinessFunctionalityInventory.csv` using exactly these columns, in order:

```csv
Solution,Application,FeatureID,ParentFeatureID,Level,MainFunction,SubFunction,BusinessDescription,BusinessBenefit,Status,CompletedDate,DeploymentStatus,ProductionDate,TargetDate,DisplayOrder,EvidenceReference,DEVBuildVersion,DEVBuildDate,DEVDeploymentDate,DEVDeploymentDateBasis,PRODBuildVersion,PRODBuildDate,PRODDeploymentDateBasis
```

Use stable FeatureIDs and a three-level main function → sub-function → capability hierarchy. Implementation statuses: Completed, In Progress, Awaiting Review, Planned, On Hold, Blocked, Cancelled or Unknown. Deployment statuses: Production, DEV, Not Deployed, Unknown or Not Applicable. Dates use YYYY-MM-DD. Record the first verified DEV and PROD package containing each capability. Set date basis to Actual, Package Build Date, Unknown or Not Applicable. When an actual deployment date is unavailable, the owner permits the package build date as an assumed date; clearly label it Package Build Date. Never assume deployment when evidence says the package was not deployed. Preserve unknowns.

Identify genuine outstanding requirements and prepare the application-owned root `BACKLOG.csv` using exactly:

```csv
BacklogID,Solution,Application,Title,Description,Priority,Status,CreatedDate,StartDate,CompletedDate,ClosedDate,TargetDate,Remarks
```

Use stable identifiers prefixed by the approved project key, such as `LETTER-BL-00001`. Priorities are Low, Normal, High, Critical. Statuses are Backlog, In Progress, Awaiting Review, Blocked, On Hold, Closed, Cancelled. Preserve history and use real dates. When asked to add an item, search for duplicates, add it locally and return its identifier; adding does not authorize implementation. Obtain explicit owner approval before recording start, implementation completion or closure unless that transition was already expressly approved. Record closure approval in Remarks; never close automatically.

Update this solution's `AGENTS.md` with permanent instructions to maintain its local inventory and backlog, preserve the approval boundaries, and record each new DEV and PROD package with its included capabilities, backlog IDs, package version, build date, archive, source evidence and MADA_Common version where known. Record actual deployment only when verified or explicitly confirmed; identify assumed historical dates separately. Maintain existing release history and package naming. The Project Hub reads these files; this solution does not need write access to the hub. Report evidence gaps and ask the owner to resolve ambiguous items. Do not publish to SharePoint as part of onboarding.

Assess testing evidence and maintain root `TEST_COVERAGE.csv` with exactly:

```csv
Solution,Application,FeatureID,TestType,TestCasesBuilt,TestCasesExecuted,TestCasesPassed,TestCasesFailed,TestCasesSkipped,LastTestDate,TestedBuildVersion,EvidenceReference
```

Associate functionality-level rows with existing FeatureIDs and the actual application. TestType is Unit, Integration, Functional, Regression, E2E or Manual. Use `All` only for deduplicated authoritative solution summaries (blank Application and FeatureID) or application summaries (Application set, FeatureID blank). Use distinct test identities; do not add functionality counts or repeated runs, and assign each case one primary category. Report tests built separately from tests executed; skipped tests are not executed. Passed plus failed equals executed when all outcomes are known. Use blank for unknown and zero only for a verified zero. Dates use YYYY-MM-DD. EvidenceReference identifies supporting inventory or results. A source-code test may have no tested package version. Do not attribute solution-wide results to individual capabilities. Where external testing overlaps, retain evidence and avoid unsupported cross-repository totals. Add these maintenance rules to the solution's `AGENTS.md` during onboarding.
