# Additional Requirement – MADA Project Hub Architecture Page

Add a new navigation item named "Architecture" to the existing local MADA Project Hub.

The purpose is to provide a professional visual representation of the complete MADA solution ecosystem, reporting architecture and information flow.

The page must be suitable for capturing screenshots for internal documentation and management presentations.

## 1. Technology

Use the existing Node.js, HTML, CSS and vanilla JavaScript implementation.

Use inline SVG or simple HTML/CSS for the architecture diagram.

Do not introduce:

- Diagramming libraries.
- Additional frontend frameworks.
- External CDN dependencies.
- Image generation dependencies.
- Additional configuration files.

Reuse the existing MADA theme.

## 2. Architecture diagram

Create a professional top-to-bottom architecture diagram with the following layers.

### Layer 1 – MADA Application Ecosystem

Display the registered MADA solutions and business applications.

Read names from the existing approved project registry wherever practical.

Support multiple applications belonging to the same repository.

Do not hardcode project counts.

### Layer 2 – Application-Owned Reporting Sources

Display:

- PROJECT_STATUS.json – Project status and progress.
- Business Functionality Inventory CSV – Business capabilities and build traceability.
- BACKLOG.csv – Development requirements and owner-approved closure.
- TEST_COVERAGE.csv – Testing and quality assurance.
- Existing Build History – DEV and PROD package records.
- Existing Knowledge Base – Functional and technical documentation.

Clearly indicate that these records are maintained by Codex within individual application repositories.

The Knowledge Base remains a separate documentation integration and is not a Project Hub data dependency.

### Layer 3 – Data Consolidation

Display:

- Approved repository access.
- Read-only synchronization.
- Automatic refresh on relevant page loads.
- Manual Refresh Data action.

Show the direction of information flow from individual solutions to the Project Hub.

Do not imply that the Project Hub modifies application-owned files.

### Layer 4 – MADA Project Hub

Display the central platform with the following capabilities:

- Project Overview.
- Business Functionality Register.
- Consolidated Backlog.
- Build and Release History.
- Testing and Quality.
- Management Report Generation.

Include a small technology label:

Node.js | CSV | HTML | Localhost

### Layer 5 – Reporting Outputs

Display three separate reporting destinations.

Private Technical Reports:

- Build history.
- DEV and PROD versions.
- Testing statistics.
- Deployment traceability.

Management Reports:

- Business achievements.
- Business benefits.
- Development pipeline.
- SharePoint publication.
- Historical published reports.

Email Reports:

- Outlook-compatible HTML.
- Management summaries.
- Manual email distribution.

Clearly distinguish private technical reporting from management-facing information.

Mark SharePoint publication and the report viewer as planned or pending validation until they are operational.

## 3. Visual design

Use:

- Existing MADA colours.
- Clean rectangular architecture components.
- Consistent spacing.
- Clear directional arrows.
- Professional typography.
- Restrained borders.
- Readable labels.
- A white or light neutral presentation background.
- Landscape-friendly proportions.

Avoid excessive gradients, shadows, animations and decorative elements.

The diagram should fit comfortably on a desktop screen at 1920 × 1080 resolution.

Ensure it remains readable when captured as a screenshot.

## 4. Display modes

Provide two simple display modes.

Architecture View:

- Clean architecture diagram.
- No operational statistics.
- Suitable for documentation and presentations.

Live Overview:

- Same architecture.
- Actual registered solution count.
- Available business inventory count.
- Business functionality count.
- Active backlog count.
- Build history count.
- Verified testing totals where available.
- Pending onboarding indicators.

Do not invent statistics.

Distinguish unavailable data from zero values.

Use the existing consolidated datasets.

## 5. Screenshot and printing

Provide a simple "Presentation View" action.

When activated:

- Hide the application navigation.
- Hide unnecessary controls.
- Display the architecture diagram prominently.
- Preserve the MADA header.
- Use the available browser width.
- Provide a simple way to exit presentation mode.

Add basic print CSS so the architecture can also be printed or saved as PDF using the browser.

Do not implement a custom screenshot engine.

## 6. Restrictions

This is a small visual enhancement.

Do not modify the reporting data contracts.

Do not introduce new data sources.

Do not modify other MADA repositories.

Do not modify SharePoint.

Do not rebuild the existing Project Hub.

Complete the Architecture page as part of the current Project Hub enhancement.

Keep the implementation simple, professional and easy to maintain.


Update--
Enhance the existing Architecture page into a professional visual architecture diagram suitable for screenshots and management presentations.

Use inline SVG and existing MADA styling.

Show five connected layers:

1. MADA application ecosystem — registered solutions and applications.
2. Application-owned reporting sources — project status, business functionality inventory, backlog, testing coverage and existing build history. Show Knowledge Base as a separate documentation integration.
3. Read-only consolidation — automatic page refresh and manual synchronization.
4. MADA Project Hub — project overview, business functionality, backlog, build history, testing and reporting.
5. Reporting outputs — private technical reports, SharePoint management reports and Outlook-compatible email reports.

Provide clear directional arrows, consistent rectangular components, professional typography and a landscape-friendly layout.

Provide two modes: clean Architecture View and Live Overview with actual available statistics.

Provide Presentation View to hide navigation and unnecessary controls for screenshots.

Mark SharePoint publication and report viewer as pending validation.

Do not introduce new libraries, dependencies, configuration files or data contracts.

Preserve the existing implementation and keep this enhancement simple.