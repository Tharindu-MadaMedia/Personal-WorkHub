# MADA Project Hub – Final Reporting Contracts and Testing Visibility

## 1. Objective

Extend the existing MADA Project Hub to include functionality-level and solution-level testing statistics.

The existing Node.js Project Hub is operational and supports application-owned business functionality inventories, application-owned backlogs, project status synchronization and build history.

Preserve the existing implementation.

SIMPLICITY IS THE PRIMARY REQUIREMENT.

Do not rebuild the application or introduce unnecessary architecture.

## 2. Existing functionality to preserve

Retain:

- Node.js localhost application.
- Existing MADA styling.
- Approved project registry.
- Existing PROJECT_STATUS.json synchronization.
- Existing 23-column business functionality inventory contract.
- Existing 13-column BACKLOG.csv contract.
- Existing build history synchronization.
- Legacy backlog archive.
- Read-only consolidated application data.
- Automatic refresh on relevant page loads.
- Manual Refresh Data action.
- Existing management, technical and email HTML reports.
- Existing SharePoint publication preparation.

Do not restore the previous central writable backlog architecture.

## 3. Standard application-owned reporting files

Each approved solution will maintain:

- PROJECT_STATUS.json.
- BACKLOG.csv.
- TEST_COVERAGE.csv.
- reports/management/<SolutionName>_BusinessFunctionalityInventory.csv.
- Existing build and release history.
- Existing Knowledge Base feeds where onboarded.

The Project Hub reads these files.

The individual solution owns all updates.

Do not require individual solution workspaces to write into the Project Hub.

## 4. Business functionality inventory contract

Preserve the existing 23-column contract exactly:

```csv
Solution,Application,FeatureID,ParentFeatureID,Level,MainFunction,SubFunction,BusinessDescription,BusinessBenefit,Status,CompletedDate,DeploymentStatus,ProductionDate,TargetDate,DisplayOrder,EvidenceReference,DEVBuildVersion,DEVBuildDate,DEVDeploymentDate,DEVDeploymentDateBasis,PRODBuildVersion,PRODBuildDate,PRODDeploymentDateBasis
```

Continue accepting existing 16-column inventories during transition.

Do not add testing columns to the business functionality inventory.

Testing information will be linked through FeatureID.

## 5. Backlog contract

Preserve the existing application-owned BACKLOG.csv contract exactly:

```csv
BacklogID,Solution,Application,Title,Description,Priority,Status,CreatedDate,StartDate,CompletedDate,ClosedDate,TargetDate,Remarks
```

Do not modify application-owned backlog records.

Continue preserving the historical legacy backlog separately.

## 6. Testing coverage contract

Support a new application-owned file at each approved repository root:

TEST_COVERAGE.csv

Use exactly the following columns:

```csv
Solution,Application,FeatureID,TestType,TestCasesBuilt,TestCasesExecuted,TestCasesPassed,TestCasesFailed,TestCasesSkipped,LastTestDate,TestedBuildVersion,EvidenceReference
```

Use one row per functionality and primary test category.

Support the following TestType values:

- Unit
- Integration
- Functional
- Regression
- E2E
- Manual
- All

Use All for deduplicated solution or application summary rows only.

A test case must have one primary counting category. Do not count the same test separately merely because it also participates in regression testing.

Use non-negative integers for known counts.

Use blank values for unknown counts.

Zero means a verified zero count, not missing information.

Use YYYY-MM-DD for LastTestDate.

TestedBuildVersion may be blank where tests were executed against source code rather than a packaged build.

EvidenceReference must identify the available test inventory, test suite, execution report or other supporting evidence.

## 7. Testing metric definitions

Apply these definitions consistently:

TestCasesBuilt:

Number of distinct implemented test cases in the relevant test inventory.

TestCasesExecuted:

Number of distinct test cases actually executed with a recorded outcome in the latest relevant validation scope.

TestCasesPassed:

Number of executed cases with a passing outcome.

TestCasesFailed:

Number of executed cases with a failing outcome.

TestCasesSkipped:

Number of identified cases explicitly skipped in that validation scope.

Do not include skipped cases in executed counts.

Do not count repeated executions, retries or reruns as additional test cases.

Do not count successful compilation or package generation as executed tests.

Do not treat planned scenarios as implemented test cases.

Do not infer individual functionality results from a solution-wide test pass count.

If an execution result cannot be mapped to a functionality, preserve it only at the supported aggregate level.

## 8. Solution and application totals

Prevent double-counting of tests that validate multiple business functionalities.

Support authoritative summary rows in TEST_COVERAGE.csv.

For a solution-wide summary:

- Solution contains the owning solution identifier.
- Application is blank.
- FeatureID is blank.
- TestType is All.

For an application-wide summary:

- Solution contains the owning solution identifier.
- Application contains the actual application identifier.
- FeatureID is blank.
- TestType is All.

Summary counts must be calculated by the owning solution from distinct test case identities in the available evidence.

The Project Hub must use authoritative summary rows for solution and application totals.

Do not add functionality-level counts together and present them as unique solution totals.

Do not add solution summary rows to their application summary rows.

If authoritative totals are unavailable, display Unknown or Not Available.

Where tests are maintained in a separate testing repository, avoid counting the same test in both repositories. Attribute tests to the application being validated while retaining the source evidence.

If cross-repository deduplication cannot be established, show separate source totals rather than an unsupported combined total.

## 9. Synchronization

Extend the existing sync.js utility to read TEST_COVERAGE.csv from approved repositories.

Generate:

data/TestCoverage.csv

Retain the existing consolidated datasets.

Read each unique approved repository once.

Support multiple applications within one repository.

Validate:

- Required columns.
- Solution and application identifiers.
- FeatureID references.
- TestType values.
- Numeric counts.
- Date formats.
- Duplicate records.
- Summary row structure.
- Consistency of known execution outcomes.

When counts describe the same complete execution scope, passed plus failed should equal executed.

If evidence is incomplete, preserve unknown fields and report the limitation.

Missing testing files must show Pending Onboarding.

Do not treat missing files as zero tests.

Do not modify source repository files.

## 10. Business Functionality Register

Extend the existing register to display testing information for each functionality.

Show:

- Test cases built.
- Test cases executed.
- Tests passed.
- Tests failed.
- Tests skipped.
- Last test date.
- Tested build version where available.

Keep testing information compact.

Use the existing Show Technical Details option or a simple Show Testing Details option.

Do not redesign the entire page.

Do not aggregate parent and child test counts where this would duplicate tests.

## 11. Testing Overview page

Add one simple Testing page.

Display solution-level and application-level summaries showing:

- Distinct test cases built.
- Distinct test cases executed.
- Passed.
- Failed.
- Skipped.
- Last verified test date.
- Testing information availability.

Provide simple filters for solution, application and test type where supported.

Allow the owner to inspect functionality-level testing information.

Display execution coverage as executed divided by built only where both values refer to the same test inventory and scope.

Display pass rate as passed divided by executed only where the execution outcomes are complete and comparable.

Do not label these metrics as source-code coverage.

Do not imply that all business scenarios are covered merely because all implemented tests passed.

## 12. Home page

Add a compact testing summary to the existing home page.

Show verified totals where available.

Clearly distinguish:

- Testing information unavailable.
- Tests implemented but not executed.
- Tests executed successfully.
- Tests with failures.

Do not introduce excessive dashboard cards.

## 13. Existing reports

Preserve the existing reporting functionality.

Include detailed testing statistics in the private technical report where appropriate.

Keep management and email reporting unchanged for now, apart from necessary compatibility changes.

We will finalize management reporting after collecting actual business functionality and testing data from the individual solutions.

Do not publish reports.

## 14. Common onboarding instructions

Update COMMON_SOLUTION_INSTRUCTIONS_DRAFT.md to include:

- The existing 23-column business inventory contract.
- The existing 13-column backlog contract.
- The new 12-column testing coverage contract.
- Functionality-level testing assessment.
- Deduplicated solution and application test totals.
- Distinction between tests built and executed.
- Existing build traceability.
- Owner-approved backlog lifecycle.
- Permanent AGENTS.md maintenance instructions.

Do not apply the common instructions to other repositories.

## 15. Validation

Perform focused local tests covering:

- Testing CSV validation.
- FeatureID associations.
- Solution and application summary rows.
- Unknown versus zero counts.
- Duplicate test-count prevention.
- Missing testing inventories.
- Multiple applications in one repository.
- Existing business inventory compatibility.
- Testing overview rendering.
- Business functionality testing details.
- Existing report compatibility.

Use synthetic fixtures only for testing.

Do not insert synthetic testing statistics into actual consolidated datasets.

## 16. Restrictions

Work exclusively within Personal-WorkHub.

Do not:

- Modify other MADA repositories.
- Introduce a new testing framework.
- Introduce a database.
- Introduce unnecessary dependencies.
- Rebuild existing working components.
- Invent testing statistics.
- Run live SharePoint tests.
- Modify SharePoint records.
- Publish reports.

## 17. Completion

Complete the enhancement in one implementation session.

Update IMPLEMENTATION_PROGRESS.md.

Provide:

- Final reporting contracts.
- Testing synchronization status.
- Updated local interface status.
- Testing overview availability.
- Validation results.
- Updated common instructions path.
- Known limitations.

Missing application-owned testing files are expected and must not block completion.

The target is readiness to onboard the first MADA solution.

Proceed now. Keep the implementation simple.