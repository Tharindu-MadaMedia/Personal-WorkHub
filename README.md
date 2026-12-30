# MADA Project Hub — local owner testing

Start the read-only local interface with `npm start`, then open http://127.0.0.1:5050. Run `npm run sync` to refresh approved local repository sources, `npm run backlog -- list` to inspect the central backlog, and `npm run report -- --from 2026-01-01 --to 2026-12-31` to generate local HTML files in `output`. Run `npm test` for the current automated checks.

The backlog, business functionality register and testing statistics are read-only consolidations of application-owned files. Maintain each solution's root `BACKLOG.csv` and `TEST_COVERAGE.csv` within that solution; the hub's previous backlog writer is retired. Testing totals use source-provided deduplicated summary rows and are never derived by adding functionality counts. Imported historical tasks are preserved in `Data/LegacyBacklog.csv` and can be viewed separately on the Backlog page. Business inventory and testing coverage are incomplete. Build manifest deployment statements can be superseded; verify source evidence. Reports are not comprehensive. See `IMPLEMENTATION_PROGRESS.md` for pilot limitations and `Docs/MANAGEMENT_REPORTS_SHAREPOINT.md` for publication preparation. `Scripts/Publish-Report.ps1 -ValidateOnly` performs local validation without connecting. Select report type, project, application and dates on the Reports page; the Home page has a manual refresh action.

Reports support multiple application selections, summary or detailed hierarchy and an Include Charts option. For example, `npm run report -- --type overall --application LETTER` generates the local Letter Management reports; `--type periodic --from 2026-01-01 --to 2026-12-31` selects dated achievements. Add `--charts no` or `--detail summary` to adjust the output. Application-owned source records are not changed.

## Legacy SharePoint synchronization pilot

Extract the ZIP contents directly into:
`D:\Development\SPFx\Personal-WorkHub\`
Merge folders; keep your existing Data folder and import script. Do not extract
the bundle inside Letter Management or overwrite any pre-existing unrelated files.
There is no installation, npm package, SPFx, app build, or deployment.

## One-time setup (complete in order)

1. Edit Config\ProjectRegistry.json. Paste your actual Personal Work Hub site
   URL in siteUrl (not the Letter Management production site). Confirm the LETTER
   repositoryPath. Leave other entries disabled; their paths are suggestions only.
   The sync uses the legacy UseWebLogin connection; clientId is not used.
2. On the Personal Work Hub site, open Projects-Updates > List settings.
   Create a single line of text column named exactly **SyncUpdateKey** (no spaces).
   Require information: No; enforce unique values: Yes; maximum 255. Confirm it
   is indexed. Hide it from normal views. Manual updates can leave it blank.
   This is the only additional schema needed. SharePoint enforces uniqueness on
   synchronized keys; if it refuses setup because of existing data, stop and inspect.
   Ensure ProjectKey on Projects remains unique and indexed.
3. In the Letter Management Codex session, give the file
   Prompts\01_LETTER_MANAGEMENT_PILOT.md as the implementation instruction.
   Wait for Codex to complete the assessment and create the real repository-root
   PROJECT_STATUS.json. Do NOT copy the empty template into the repository yourself.
   Verify Codex changed only AGENTS.md and PROJECT_STATUS.json.
4. Open the same PowerShell environment in which SPListStructure's
   UseWebLogin connection works, with the legacy PnP commands available.
   The sync connects to the Personal Work Hub with legacy UseWebLogin, as in
   the other scripts. This may open the legacy login window.
   From your hub root, run:
   ```powershell
   .\Scripts\Sync-ProjectStatus.ps1
   ```
   Default execution is read-only PREVIEW; it connects and checks the site and
   schemas, shows a plan and never writes list items.
5. When preview has no errors and shows only LETTER, apply:
   ```powershell
   .\Scripts\Sync-ProjectStatus.ps1 -Apply
   ```
   Confirm the URL and planned changes at the prompt.
6. Verify Letter Management in Projects (ID 3 in your original import, but the
   script resolves by ProjectKey rather than assuming an ID). Verify one Codex
   history item in Projects-Updates and check the home page. Manual fields should
   not change. TechnicalStatus and LastCompleted can optionally be added to a view.
7. Rerun the preview and apply commands: unchanged status should be skipped;
   no duplicate history and no LastSynced churn. Stop after pilot verification.
   Do not enable other repositories until the owner approves.

## Normal use
After Codex completes meaningful work, run the apply command again. The script
uses only registered root files, local lock and timestamp checks. Logs go in
Logs (created automatically). Do not edit synced fields by hand or run multiple
copies against the site. Manual project status and planning are independent.
This pilot is manual one-click/command sync, not a scheduled or unattended service.
The sync uses legacy PnP authentication and does not use a client ID.

The sync retrieves each required field by internal name, including the built-in
Title field. If schema validation fails, connect to Personal Work Hub in the
same legacy PowerShell session and run `.\Scripts\Inspect-SyncSchema.ps1`.
It reads both lists' field metadata and performs no SharePoint writes. The
offline mock preview can be run with `.\Scripts\Test-SyncPreviewOffline.ps1`;
it does not verify the live site.

## Recovery
If an error occurs, stop; read the console and Logs, inspect the SharePoint
records, and keep the original snapshot unchanged until it succeeds. If history
was created but parent update failed, the same snapshot can resume using its
unique history key. Do not delete history to force a retry. If a newer snapshot
has overwritten an unsynced local file, that intermediate state is not queued.
No local app or any access to live MADA application sites is needed.

The package was reviewed and JSON/archive checks were performed; PowerShell and
live SharePoint execution were not available in the authoring environment.
