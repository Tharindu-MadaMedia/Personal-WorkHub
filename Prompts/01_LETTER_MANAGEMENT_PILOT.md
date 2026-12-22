# Codex instruction — Letter Management pilot

Work only in D:\Development\SPFx\MADA_LetterManagement.
Read the existing root AGENTS.md and any relevant subordinate instructions first.
Read the common status standard at
D:\Development\SPFx\Personal-WorkHub\Docs\PROJECT_STATUS_STANDARD.md
and the template under Personal-WorkHub\Templates\PROJECT_STATUS.json.
If these paths or instructions are unavailable, stop and ask.

1. Assess the current repository from its actual documentation, current working
   state, change history, package metadata and available validation/deployment
   evidence. Do not assume live DEV or PROD deployment from build artifacts.
2. Create or update the root PROJECT_STATUS.json per the standard, with repository
   MADA_LetterManagement and projectKey LETTER only. Use the real current UTC
   timestamp (whole seconds) for a meaningful new snapshot. Retain other entries
   if present; do not overwrite unrelated changes. No placeholder values or secrets.
3. Append one clearly labeled Personal Work Hub status reporting section to the
   existing root AGENTS.md, preserving prior instructions. Avoid duplicates.
   It must require Codex to maintain the relevant status entry after meaningful
   implementation, validation, decision, blocker or deployment activity, including
   failed or partial outcomes. It must require verified versions only, preservation
   of other workstreams, strictly increasing UTC timestamps on meaningful changes,
   and no timestamp churn on no-change tasks. It must also forbid direct SharePoint
   writes and prohibit adding application runtime dependencies for this feature.
   Refer to the standard path and include enough essential reporting rules locally
   that normal work can continue if the hub is temporarily unavailable.
4. Validate JSON syntax, field names, unique projectKey, field lengths, timestamp,
   and review the diff. Report exact changed files, verified status, unknowns,
   and next action. Do not claim deployment or tests you did not verify.

Scope: only AGENTS.md and PROJECT_STATUS.json may be changed. Do not modify
application code, package versions, config, build/deployment files, production
lists, or existing user changes. No build, package, deployment, commit, push or
SharePoint access is authorized by this prompt. If root instructions conflict,
report the conflict and stop before changes.

Finish this pilot step and stop. The owner will run synchronization separately.
