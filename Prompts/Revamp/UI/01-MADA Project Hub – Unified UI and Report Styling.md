# MADA Project Hub – Unified UI and Report Styling

The Project Hub functionality, synchronization, reporting contracts and report generators are established.

Now perform a consolidated UI styling enhancement across the entire Project Hub using the supplied:

CSS Path : D:\Development\SPFx\Personal-WorkHub\Styles\css

- mada-theme.css
- mada-pastel-extension.css

SIMPLICITY AND VISUAL CONSISTENCY ARE THE PRIMARY REQUIREMENTS.

## 1. Shared theme

Use the supplied MADA theme as the authoritative design system.

Preserve both original CSS files.

The main theme already imports the pastel extension. Ensure the relative import resolves correctly and avoid duplicate loading.

Wrap all application pages in the mada-app scope.

Reuse existing MADA classes, CSS variables, components and responsive grid conventions.

Introduce only one small Project Hub-specific stylesheet where additional layouts are necessary.

Do not create another design system.

## 2. Common application layout

Create or reuse one shared page layout across all Project Hub pages.

Include:

- Existing MADA navy application header.
- Yellow application title.
- Consistent subtitle.
- MADA wordmark treatment from the supplied theme.
- Responsive navigation.
- Active navigation highlighting.
- Consistent page headings.
- Consistent content width, margins and spacing.
- Common footer where appropriate.

Use the existing mada-app-header, mada-app-header-inner, mada-app-title, mada-app-subtitle, mada-nav and mada-shell classes.

Avoid duplicated page-specific header and navigation markup where the existing architecture allows simple reuse.

## 3. Apply styling to every page

Update:

- Home.
- Business Functionality Register.
- Testing.
- Backlog.
- Projects.
- Build History.
- Management Reports.
- Architecture.

All pages must look like parts of the same application.

Preserve all existing functionality, routes, filters, calculations and data synchronization.

## 4. Home dashboard

Provide a professional consolidated dashboard using existing data.

Use:

- Compact summary cards.
- Business delivery overview.
- Application-level progress.
- Current development pipeline.
- Testing summary.
- Onboarding and data availability indicators.

Use actual data only.

Keep the dashboard readable without excessive charts or decorative elements.

## 5. Business Functionality Register

Improve the existing register with:

- Friendly application display names.
- Compact filter panel.
- Dropdown filters using actual available values.
- Expandable main functions and nested supporting capabilities.
- Clear visual hierarchy.
- Consistent status badges.
- Readable business descriptions.
- Optional technical and testing details.
- Sticky table headers where appropriate.
- Responsive table containers.

Avoid repeating solution and main function names unnecessarily.

Preserve all underlying records and technical detail access.

## 6. Testing, Backlog, Projects and Build History

Apply consistent:

- Summary cards.
- Filter controls.
- Tables.
- Status and priority badges.
- Application labels.
- Empty states.
- Data limitation messages.
- Date and number formatting.

Use neutral styling for unknown information.

Do not represent missing values as zero.

Do not introduce central backlog editing.

Application-owned files remain the authoritative sources.

## 7. Management Reports page

Replace the current single-row configuration form with a structured report preparation workspace.

Include:

- Report type.
- Project selection.
- Application selection using a readable multi-selection control with Select All.
- From and To dates when applicable.
- Report detail level.
- Report title.
- Optional executive summary using a multiline textarea.
- Include Charts option.
- Generate Reports primary button.

Only display or require date fields where relevant to the selected report type.

Present the generated outputs as three consistent cards:

- Management Report.
- Private Technical Report.
- Email Report.

Each card should provide an existing report preview action.

Clearly identify whether an output is available.

Prevent stale outputs from being mistaken for newly generated reports.

Do not introduce unnecessary report configuration options.

## 8. Report styling

Apply the MADA theme consistently to generated management and technical HTML reports.

Include:

- MADA navy and yellow report header.
- Professional report typography.
- Compact summary cards.
- Consistent chart colours.
- Clear section hierarchy.
- Business functionality groupings.
- Readable tables.
- Appropriate page breaks for printing.
- Consistent report footer.

Use existing report calculations and data.

Preserve distinctions between implementation status, deployment status, owner acceptance and backlog closure.

Management reports must continue excluding private technical information.

Generated management and technical reports must remain self-contained and readable without the local server.

Embed the necessary styles in standalone HTML outputs and resolve the pastel CSS import when embedding.

Do not depend on external CSS, scripts or CDN resources in standalone reports.

## 9. Email report styling

Apply the same MADA visual identity using Outlook-compatible HTML.

Use inline CSS and table-based layouts.

Include a compact branded header, summary statistics, business achievements and current development priorities.

Do not depend on SVG, JavaScript, external CSS or browser-specific layouts.

Do not send email automatically.

## 10. Architecture page

Apply the shared MADA theme to the existing architecture page.

Preserve the existing architecture and data flows.

Keep the diagram suitable for management presentations and screenshots.

Do not introduce new architectural components.

## 11. Future SharePoint publication

Preserve the existing publication preparation and PowerShell publisher.

Prepare the Management Reports page layout for a future publication section.

Clearly identify publication as pending until the SharePoint connection, list schema, permissions, report field capacity and viewer compatibility have been validated.

Do not enable a non-functional Publish button.

Do not create SharePoint lists, deploy web parts or publish reports during this styling task.

## 12. Validation

Verify every Project Hub page.

Check:

- Consistent MADA theme.
- Navigation and active-page highlighting.
- Responsive layouts.
- Filters and existing interactions.
- Hierarchical business functionality display.
- Accurate report calculations.
- Chart readability.
- Standalone HTML report compatibility.
- Print layout.
- Email HTML compatibility.
- No unintended horizontal page overflow.
- Existing synchronization and validation behaviour.

Run existing automated checks and perform practical browser validation where available.

Report any browser or Outlook validation that could not be performed.

## 13. Restrictions

Do not:

- Change CSV contracts.
- Modify application-owned repositories.
- Modify source reporting data.
- Introduce frontend frameworks.
- Introduce unnecessary dependencies.
- Change the Node.js architecture.
- Change report calculations merely for presentation.
- Modify SharePoint.
- Deploy or publish anything.

Complete the consolidated styling enhancement across all pages and report outputs.

Provide a concise completion summary and any remaining limitations.

Keep everything simple.