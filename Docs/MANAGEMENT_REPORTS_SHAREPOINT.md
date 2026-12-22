# Management report publication preparation

Use the existing Personal Work Hub site in `Config/ProjectRegistry.json`. Before creating anything, an administrator should check whether a suitable list already exists. Do not create or change the list as part of local implementation.

If needed, create `Management-Reports` with Title (single line), ReportType (Choice, including `Business delivery`), PeriodFrom and PeriodTo (date only), ReportHTML (multiple lines of **plain text**, append changes disabled), and PublishedDate (date and time). SharePoint supplies ID, Created and Created By. Verify internal names, supported content capacity, PnP commands and the existing authentication method before first publication. No permission changes are requested.

The future viewer is separately implemented at the approved `SitePages/Management-Reports.aspx` when configured. It must sanitize the scoped report fragment before rendering, treat all stored markup as untrusted, and support `reportId` selection. Do not render script or event handlers. Every approved publication creates a new item; previous items remain unchanged.

`Scripts/Publish-Report.ps1 -ValidateOnly` validates the generated fragment locally without connecting. The publication path has not been tested against the tenant; it verifies required fields, requires an exposed field capacity and explicit confirmation, inserts a new item and checks it by ID. If SharePoint does not expose the capacity as `MaxLength`, the script stops until the actual field capacity can be verified and the check adapted. An uncertain write requires manual inspection before any further attempt. Do not treat a generated file as a published report. Reports currently have incomplete inventory coverage and require owner review before any publication.
