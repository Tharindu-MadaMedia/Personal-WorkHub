
# =====================================================
# Personal Work Hub - Create Project Views
# =====================================================

$SiteUrl = "https://mmediadxb.sharepoint.com/sites/Personal-WorkHub"
$ListName = "Projects"

$ErrorActionPreference = "Stop"
$env:PNPLEGACYMESSAGE = "false"

Import-Module SharePointPnPPowerShellOnline `
    -DisableNameChecking

Connect-PnPOnline -Url $SiteUrl -UseWebLogin

# Common columns for all views
$ViewFields = @(
    "Title",
    "Status",
    "Priority",
    "CurrentStage",
    "NextAction",
    "SuggestedNextAction",
    "Blockers",
    "TargetDate",
    "LastDevelopmentUpdate",
    "LastReviewed"
)

# View definitions
$Views = @(

    @{
        Name = "Active Projects"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>In Progress</Value></Eq></Where>"
    },

    @{
        Name = "Awaiting Review"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>Awaiting Review</Value></Eq></Where>"
    },

    @{
        Name = "High Priority"
        Query = "<Where><Or><Eq><FieldRef Name='Priority'/><Value Type='Choice'>High</Value></Eq><Eq><FieldRef Name='Priority'/><Value Type='Choice'>Critical</Value></Eq></Or></Where>"
    },

    @{
        Name = "Blocked Projects"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>Blocked</Value></Eq></Where>"
    },

    @{
        Name = "Planned Projects"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>Planned</Value></Eq></Where>"
    },

    @{
        Name = "Completed Projects"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>Completed</Value></Eq></Where>"
    },

    @{
        Name = "Development Projects"
        Query = "<Where><Eq><FieldRef Name='ProjectType'/><Value Type='Choice'>Development</Value></Eq></Where>"
    },

    @{
        Name = "Non-Development Projects"
        Query = "<Where><Eq><FieldRef Name='ProjectType'/><Value Type='Choice'>Non-Development</Value></Eq></Where>"
    }
)

# Common sorting
$OrderBy = "<OrderBy><FieldRef Name='Title' Ascending='TRUE'/></OrderBy>"

# Validate list and fields
$null = Get-PnPList -Identity $ListName

$ExistingFields = @(
    Get-PnPField -List $ListName |
    Select-Object -ExpandProperty InternalName
)

foreach ($FieldName in ($ViewFields + "ProjectType"))
{
    if ($ExistingFields -notcontains $FieldName)
    {
        throw "Required field not found: $FieldName"
    }
}

$ExistingViews = @(
    Get-PnPView -List $ListName |
    Select-Object -ExpandProperty Title
)

$Created = 0
$Skipped = 0
$Failed = 0

Write-Host "`nCreating Personal Work Hub views..." `
    -ForegroundColor Cyan

foreach ($View in $Views)
{
    $ViewName = $View.Name

    if ($ExistingViews -contains $ViewName)
    {
        Write-Host "SKIPPED: $ViewName" `
            -ForegroundColor Yellow

        $Skipped++
        continue
    }

    try
    {
        $Query = $View.Query + $OrderBy

        Add-PnPView `
            -List $ListName `
            -Title $ViewName `
            -Fields $ViewFields `
            -Query $Query `
            -RowLimit 50 `
            -ErrorAction Stop | Out-Null

        Write-Host "CREATED: $ViewName" `
            -ForegroundColor Green

        $Created++
    }
    catch
    {
        Write-Host "FAILED: $ViewName" `
            -ForegroundColor Red

        Write-Host $_.Exception.Message `
            -ForegroundColor Red

        $Failed++
    }
}

Write-Host "`n========================================"
Write-Host "VIEW CREATION SUMMARY"
Write-Host "========================================"
Write-Host "Total   : $($Views.Count)"
Write-Host "Created : $Created" -ForegroundColor Green
Write-Host "Skipped : $Skipped" -ForegroundColor Yellow
Write-Host "Failed  : $Failed" -ForegroundColor Red
Write-Host "========================================"

if ($Failed -gt 0)
{
    throw "One or more views could not be created."
}
