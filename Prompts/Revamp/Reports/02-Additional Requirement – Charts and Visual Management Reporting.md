# Additional Requirement – Charts and Visual Management Reporting

Enhance the existing report generator with professional data-driven charts and visual summaries.

The objective is to allow management to understand business delivery, operational progress and quality assurance quickly, before reviewing detailed functionality descriptions.

SIMPLICITY IS THE PRIMARY REQUIREMENT.

## 1. Chart implementation

Use inline SVG and simple HTML/CSS charts.

Do not introduce:

- Charting frameworks.
- External CDN dependencies.
- JavaScript chart rendering dependencies.
- Additional frontend build processes.
- New data contracts.
- New configuration files.

Charts must be generated dynamically from the existing consolidated datasets.

Do not hardcode Letter Management values.

## 2. Management report charts

Include the following charts where relevant data is available.

### Business functionality status

Use a doughnut or pie chart showing:

- Completed.
- In Progress.
- Awaiting Review.
- Planned.
- Blocked.
- On Hold.

Count individual business capabilities without double-counting grouping records.

### Deployment status

Use a doughnut chart showing:

- Production.
- DEV.
- Not Deployed.
- Unknown.

Clearly distinguish confirmed deployment information from historical assumptions.

Do not represent unknown deployment status as Not Deployed.

### Business capabilities by main function

Use horizontal stacked bar charts showing the number of business capabilities within each major business function.

Distinguish completed capabilities from pending or planned capabilities.

Use the existing FeatureID and ParentFeatureID hierarchy.

### Business delivery by application

For multi-application reports, display horizontal stacked bar charts comparing:

- Completed business capabilities.
- Current development.
- Planned business capabilities.

Do not include this comparison unnecessarily in single-application reports.

### Delivery timeline

Where verified dates are available, generate monthly or quarterly bar charts showing:

- Implementation completion.
- Production delivery.

Clearly identify historical assumed deployment dates.

Do not assign unknown dates to reporting periods.

Display undated achievements separately.

### Quality assurance

Show:

- Distinct test cases built, where known.
- Tests executed.
- Tests passed.
- Tests failed.
- Tests skipped, where known.
- Latest verified test date.
- Business capabilities linked to test suites.

Use a doughnut chart for pass and failure outcomes where the denominator is supported by the same execution scope.

Do not display execution coverage percentages unless built and executed counts refer to a comparable test inventory.

Do not treat test suite mapping as proof of successful execution.

### Development pipeline

Use a horizontal bar chart showing current backlog by status.

Use the application-owned backlog records.

Exclude legacy archived backlog records.

Avoid double-counting requirements represented in both backlog and business inventory.

## 3. Technical report charts

Include relevant private technical charts for:

- DEV and PROD package builds.
- Package builds by solution.
- Deployment status.
- Build history over time.
- Testing statistics by application.
- Testing statistics by business functionality.
- Test failures and skipped tests.
- Functionality-to-build mapping availability.

Keep technical charts out of management-facing reports.

## 4. Summary cards

At the beginning of each management report, display compact summary cards showing relevant verified metrics.

Possible metrics:

- Applications included.
- Main business functions.
- Business capabilities.
- Completed capabilities.
- Production capabilities.
- Active backlog.
- Tests passed.

Select metrics appropriate to the report type.

Do not overwhelm the report with unnecessary cards.

## 5. Visual design

Use the existing MADA theme.

Use a consistent colour convention:

- MADA teal for primary business information.
- Green for completed or passed.
- Amber for awaiting review.
- Red for failed or blocked.
- Neutral grey for unknown information.

Provide clear chart titles, legends, labels and actual values.

Do not rely on colour alone to communicate status.

Use professional spacing and readable typography.

Keep charts compact and suitable for desktop viewing, printing and management presentations.

## 6. Static HTML compatibility

Management and technical report charts must render without external scripts or an active localhost connection.

Use self-contained static HTML and inline SVG where appropriate.

Include accessible textual values alongside charts.

For future SharePoint publication, preserve a simple chart representation compatible with the approved report viewer and its HTML sanitization rules.

If SVG is not supported by the future viewer, provide a readable HTML/CSS or table fallback.

Do not introduce SharePoint viewer changes during this task.

## 7. Email compatibility

Do not depend on SVG, JavaScript or modern browser-only chart layouts in the email report.

Use:

- Inline CSS.
- HTML tables.
- Compact summary statistics.
- Simple table-based horizontal bars where practical.

Ensure the email remains readable even if chart styling is not preserved by Outlook.

## 8. Missing data

Never generate misleading charts.

If data is unavailable:

- Display Not Available or Unknown.
- Omit the chart where it would provide no meaningful information.
- Explain relevant limitations.

Do not treat unknown values as zero.

Do not invent historical data to populate charts.

## 9. Report options

Provide a simple Include Charts option, enabled by default.

Support:

- Summary report with charts and key achievements.
- Detailed report with charts and the complete business functionality hierarchy.

Reuse the existing report generation interface.

Do not introduce a complicated report designer.

## 10. Validation

Generate the actual Letter Management management, technical and email reports.

Verify that:

- All chart values match the underlying data.
- Grouping records are not double-counted.
- Unknown dates are handled correctly.
- Testing totals are not duplicated.
- Management reports exclude technical package information.
- Static reports remain readable without the local server.
- Email reports use compatible formatting.

Complete this enhancement together with the previously requested report structure improvements.

Do not modify individual MADA repositories, CSV contracts or SharePoint.

Keep everything simple.