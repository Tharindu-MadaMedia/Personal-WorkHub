# MADA Project Hub – Improve Management Report Structure

The Letter Management onboarding pilot is complete, and the existing management report generator has been tested using actual inventory data.

The current report generation works, but the output is a flat list of functionality descriptions and does not properly use the existing business hierarchy, testing statistics, backlog or application information.

Improve the existing report generator without introducing additional architecture.

SIMPLICITY IS THE PRIMARY REQUIREMENT.

## 1. Preserve existing functionality

Retain:

- Existing Node.js architecture.
- Existing CSV contracts.
- Existing synchronization.
- Existing application-owned reporting files.
- Existing management, technical and email report generators.
- Existing SharePoint publication preparation.

Do not modify individual MADA repositories.

## 2. Report types

Support the following clearly differentiated report types:

- Overall Business Functionality Report.
- Periodic Achievement Report.
- Development Pipeline Report.
- Technical Report.
- Email Summary.

Default to Overall Business Functionality Report.

The overall report must include all selected completed business functionality regardless of whether historical completion dates are known.

The periodic report must use verified completion dates and actual or clearly identified assumed deployment dates.

Do not assign undated functionality to a reporting period.

## 3. Application selection

Allow selection of one application, multiple applications or all applications.

Use friendly application display names.

Group report content by application.

For a single-application report, include the application name prominently in the report header.

## 4. Management report structure

Generate the management report with the following sections:

1. MADA report header.
2. Report title and selected applications.
3. Reporting period or as-of date.
4. Executive summary.
5. Business delivery statistics.
6. Business functionality delivered.
7. Business benefits.
8. Quality assurance summary.
9. Current development and pipeline.
10. Relevant data limitations.
11. Report footer.

Use actual consolidated data.

Do not invent achievements, benefits or statistics.

Allow an optional owner-entered executive summary.

## 5. Business delivery statistics

Display:

- Main business function count.
- Individual business capability count.
- Completed capability count.
- Capabilities awaiting review.
- Capabilities recorded as production.
- Capabilities recorded as DEV.
- Unknown deployment status.
- Active backlog count.

Count grouping records separately.

Do not count main grouping records as individual completed business capabilities.

Where a main function is a standalone capability without children, count it appropriately.

Distinguish implementation completion from production availability.

## 6. Business functionality hierarchy

This is a mandatory requirement.

Use the existing FeatureID, ParentFeatureID, Level and DisplayOrder fields to render the actual hierarchy.

Display:

Application
    Main Business Function
        Sub-Function
            Detailed Business Capability

Use main business functions as section headings.

Display supporting business capabilities underneath the correct parent.

Do not generate a single flat list of all inventory rows.

Do not display grouping descriptions such as "Organizes letter registration capabilities" as individual achievements.

Preserve meaningful business descriptions.

Avoid repeating the application name and main function name for every supporting capability.

## 7. Business benefits

Generate a concise business benefits section using the existing BusinessBenefit values.

Remove duplicate or substantially identical benefit statements.

Do not invent quantified improvements.

Do not repeat generic benefit descriptions under every functionality.

## 8. Quality assurance

Use the existing TEST_COVERAGE.csv consolidation.

Include a concise management-level quality assurance summary showing verified:

- Distinct test cases built, where known.
- Tests executed.
- Tests passed.
- Tests failed.
- Latest verified test execution date.
- Business capabilities with mapped testing evidence.

Use authoritative summary rows.

Do not add overlapping functionality-level counts.

Distinguish unknown values from zero.

Do not claim that mapped test suites establish successful execution of every individual capability.

Keep detailed testing information in the private technical report.

## 9. Development pipeline

Include relevant current application-owned backlog items and business inventory pipeline functionality.

Group by:

- In Progress.
- Awaiting Review.
- Planned.
- Blocked.
- On Hold.

Avoid duplicating the same requirement when it appears in both sources.

Exclude technical housekeeping and internal debugging details from management-facing reports.

Do not represent unapproved requirements as approved future commitments.

Do not include legacy archived backlog records by default.

## 10. Deployment information

Display known deployment status separately from deployment dates.

A functionality recorded as Production must not disappear from the overall report merely because its production date is unknown.

Clearly distinguish:

- Confirmed deployment.
- Historical assumed deployment date.
- Unknown deployment date.
- Package built but not confirmed deployed.

Do not invent dates.

Do not change application-owned source records.

## 11. Data coverage warnings

Make data coverage warnings specific to the selected applications.

If Letter Management is the only selected application and its inventory is available, do not display a generic warning implying that its inventory is missing because unrelated applications have not been onboarded.

Report actual limitations, such as:

- Historical completion dates unavailable.
- Historical deployment dates unavailable.
- Individual testing counts unavailable.
- Build associations incomplete.

Place detailed limitations near the report footer unless a significant limitation affects interpretation of the entire report.

## 12. Management versus technical information

Management and email reports must exclude:

- DEV and PROD package numbers.
- Git revisions.
- Local filesystem paths.
- Technical evidence references.
- Internal implementation details.
- Debugging information.
- Sensitive configuration.

The private technical report should retain detailed build history, deployment information, test statistics and backlog traceability.

## 13. Email report

Generate a concise email-compatible HTML summary using the same selected business dataset.

Include:

- Application name.
- Business delivery summary.
- Key achievements grouped by major function.
- Relevant business benefits.
- Quality assurance summary.
- Current development priorities.

Use inline CSS and Outlook-compatible formatting.

Do not automatically send email.

## 14. Styling

Make only basic presentation improvements now.

Use existing MADA colours, readable typography, clear headings, compact summary statistics and consistent spacing.

Prioritize correct report content and hierarchy.

Do not undertake a complete UI redesign.

A comprehensive styling exercise will be performed after all solutions have been onboarded.

## 15. Validation using Letter Management

Generate an actual overall business functionality report for Letter Management.

Verify against the available source inventory:

- 10 main business functions.
- 53 supporting capabilities.
- 52 completed supporting capabilities.
- 1 supporting capability awaiting review.
- 3 active backlog items.
- Latest documented regression of 1,372 passed and zero failed.

These figures describe the current pilot data. Calculate them dynamically rather than hardcoding them.

Verify that unknown completion dates do not exclude completed functionality from the overall report.

Verify that grouping rows are not counted as individual achievements.

Generate and validate the management, technical and email reports.

## 16. Restrictions

Do not:

- Modify other MADA repositories.
- Change any CSV contracts.
- Introduce additional configuration files unnecessarily.
- Introduce new dependencies.
- Rebuild the existing application.
- Modify SharePoint.
- Publish reports.
- Invent historical information.

Complete this focused reporting enhancement now.

Provide the generated report paths, validation results and remaining data limitations.

Keep everything simple.