
# Personal Work Hub - Project Task Views

$SiteUrl = "https://mmediadxb.sharepoint.com/sites/Personal-WorkHub"
$ListName = "Projects-Tasks"

$ErrorActionPreference = "Stop"
$env:PNPLEGACYMESSAGE = "false"

Import-Module SharePointPnPPowerShellOnline -DisableNameChecking

Connect-PnPOnline -Url $SiteUrl -UseWebLogin

$ViewFields = @(
    "Title",
    "Project",
    "TaskType",
    "Status",
    "Priority",
    "DueDate",
    "TodaysFocus"
)

$ActiveFilter = "<And><Neq><FieldRef Name='Status'/><Value Type='Choice'>Completed</Value></Neq><Neq><FieldRef Name='Status'/><Value Type='Choice'>Cancelled</Value></Neq></And>"

$DueDateSort = "<OrderBy><FieldRef Name='DueDate' Ascending='TRUE'/></OrderBy>"

$ReceivedDateSort = "<OrderBy><FieldRef Name='ReceivedDate' Ascending='FALSE'/></OrderBy>"

$CompletedDateSort = "<OrderBy><FieldRef Name='CompletedDate' Ascending='FALSE'/></OrderBy>"

$Views = @(

    @{
        Name = "Incoming Backlog"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>Backlog</Value></Eq></Where>$ReceivedDateSort"
    },

    @{
        Name = "Ready to Start"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>Not Started</Value></Eq></Where>$DueDateSort"
    },

    @{
        Name = "In Progress"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>In Progress</Value></Eq></Where>$DueDateSort"
    },

    @{
        Name = "Awaiting Review"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>Awaiting Review</Value></Eq></Where>$DueDateSort"
    },

    @{
        Name = "Blocked Tasks"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>Blocked</Value></Eq></Where>$DueDateSort"
    },

    @{
        Name = "On Hold"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>On Hold</Value></Eq></Where>$DueDateSort"
    },

    @{
        Name = "High Priority"
        Query = "<Where><And><Or><Eq><FieldRef Name='Priority'/><Value Type='Choice'>High</Value></Eq><Eq><FieldRef Name='Priority'/><Value Type='Choice'>Critical</Value></Eq></Or>$ActiveFilter</And></Where>$DueDateSort"
    },

    @{
        Name = "Today's Focus"
        Query = "<Where><And><Eq><FieldRef Name='TodaysFocus'/><Value Type='Boolean'>1</Value></Eq>$ActiveFilter</And></Where>$DueDateSort"
    },

    @{
        Name = "By Project"
        Query = "<GroupBy Collapse='FALSE'><FieldRef Name='Project'/></GroupBy>$DueDateSort"
    },

    @{
        Name = "Completed Tasks"
        Query = "<Where><Eq><FieldRef Name='Status'/><Value Type='Choice'>Completed</Value></Eq></Where>$CompletedDateSort"
    }
)

# Validate target list and required columns

$Web = Get-PnPWeb -ErrorAction Stop
if ($null -eq $Web -or $Web.Url.TrimEnd('/') -ne $SiteUrl.TrimEnd('/')) {
    throw "Connected SharePoint site does not match: $SiteUrl"
}
$List = Get-PnPList -Identity $ListName -ErrorAction Stop
if ($null -eq $List) {
    throw "SharePoint list '$ListName' was not found at $SiteUrl."
}

foreach ($FieldName in ($ViewFields + @(
    "ReceivedDate",
    "CompletedDate"
))) {
    $Field = Get-PnPField `
        -List $List.Id `
        -Identity $FieldName `
        -Includes InternalName `
        -ErrorAction Stop

    if ($null -eq $Field) {
        throw "Required field '$FieldName' was not found in list '$ListName'. Verify its internal name and list schema."
    }
    if ($Field.InternalName -cne $FieldName) {
        throw "Field lookup for '$FieldName' in '$ListName' returned internal name '$($Field.InternalName)'."
    }
}

$ExistingViews = @(
    Get-PnPView -List $ListName |
    Select-Object -ExpandProperty Title
)

$Created = 0
$Skipped = 0
$Failed = 0

foreach ($View in $Views) {

    if ($ExistingViews -contains $View.Name) {
        Write-Host "SKIPPED: $($View.Name)" -ForegroundColor Yellow
        $Skipped++
        continue
    }

    try {

        $Fields = $ViewFields

        if ($View.Name -eq "Incoming Backlog") {
            $Fields = $ViewFields + "ReceivedDate"
        }

        if ($View.Name -eq "Completed Tasks") {
            $Fields = $ViewFields + "CompletedDate"
        }

        Add-PnPView `
            -List $ListName `
            -Title $View.Name `
            -Fields $Fields `
            -Query $View.Query `
            -RowLimit 50 `
            -ErrorAction Stop | Out-Null

        Write-Host "CREATED: $($View.Name)" -ForegroundColor Green

        $Created++
    }
    catch {
        Write-Host "FAILED: $($View.Name)" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red

        $Failed++
    }
}

Write-Host ""
Write-Host "========================================"
Write-Host "PROJECT TASK VIEW CREATION SUMMARY"
Write-Host "========================================"
Write-Host "Total   : $($Views.Count)"
Write-Host "Created : $Created" -ForegroundColor Green
Write-Host "Skipped : $Skipped" -ForegroundColor Yellow
Write-Host "Failed  : $Failed" -ForegroundColor Red
Write-Host "========================================"

if ($Failed -gt 0) {
    throw "One or more views could not be created."
}
