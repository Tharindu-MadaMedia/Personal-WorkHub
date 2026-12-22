# Personal Work Hub - one-time backlog import (Windows PowerShell / legacy PnP)
# Preview is the default. Use -Apply to create missing tasks after confirmation.
[CmdletBinding()]
param([switch]$Apply)

$ErrorActionPreference = 'Stop'
$env:PNPLEGACYMESSAGE = 'false'
$SiteUrl = 'https://mmediadxb.sharepoint.com/sites/Personal-WorkHub'
$ProjectsList = 'Projects'
$TasksList = 'Projects-Tasks'
$CsvPath = Join-Path (Split-Path -Parent $PSScriptRoot) 'Data\PersonalWorkHub_ProjectTasks_InitialBacklog.csv'

function Get-FieldSchema {
    param([string]$List, [string]$Name, [string]$ExpectedType)
    # Retrieve a field directly, rather than depending on field enumeration.
    $field = Get-PnPField -List $List -Identity $Name -Includes SchemaXml -ErrorAction Stop
    if ($null -eq $field) { throw "Missing field: $List / $Name" }
    $xml = [xml]$field.SchemaXml
    $node = $xml.DocumentElement
    if ($node.GetAttribute('Name') -ne $Name) {
        throw "Unexpected internal field name: $List / $Name"
    }
    if ($node.GetAttribute('Type') -ne $ExpectedType) {
        throw "Unexpected field type: $List / $Name; expected $ExpectedType; actual $($node.GetAttribute('Type'))"
    }
    return $xml
}

function Get-TaskKey {
    param([int]$ProjectId, [string]$Title)
    return ('{0}|{1}' -f $ProjectId, $Title.Trim())
}

function Read-ExistingTasks {
    $keys = @{}
    foreach ($item in @(Get-PnPListItem -List $TasksList -PageSize 200 -Fields 'Title','Project')) {
        $title = [string]$item['Title']
        $lookup = $item['Project']
        if ($lookup -and $title.Trim()) {
            if (-not $lookup.LookupId) { throw "Cannot resolve Project lookup in task ID $($item.Id)" }
            $key = Get-TaskKey -ProjectId $lookup.LookupId -Title $title
            if ($keys.ContainsKey($key)) {
                Write-Warning "Existing tasks share the same project/title: $key"
            }
            $keys[$key] = $item.Id
        }
    }
    return $keys
}

$created = 0
$skipped = 0
try {
    if (-not (Test-Path -LiteralPath $CsvPath -PathType Leaf)) {
        throw "CSV not found: $CsvPath"
    }
    $rows = @(Import-Csv -LiteralPath $CsvPath -Encoding UTF8)
    if ($rows.Count -eq 0) { throw 'CSV contains no records.' }
    $headers = @($rows[0].PSObject.Properties.Name)
    foreach ($name in @('ProjectKey','Title','Description','TaskType','Status','Priority','DueDate','TodaysFocus','CompletedDate','ReceivedDate','ReferenceURL')) {
        if ($headers -notcontains $name) { throw "Missing CSV header: $name" }
    }
    Import-Module SharePointPnPPowerShellOnline -DisableNameChecking -ErrorAction Stop
    Connect-PnPOnline -Url $SiteUrl -UseWebLogin
    $web = Get-PnPWeb
    if ($web.Url.TrimEnd('/') -ne $SiteUrl.TrimEnd('/')) {
        throw 'Connected to an unexpected SharePoint web.'
    }
    $projects = Get-PnPList -Identity $ProjectsList -ErrorAction Stop
    if ($null -eq $projects) { throw "List not found: $ProjectsList at $SiteUrl" }
    $tasks = Get-PnPList -Identity $TasksList -ErrorAction Stop
    if ($null -eq $tasks) { throw "List not found: $TasksList at $SiteUrl" }
    $null = Get-FieldSchema $ProjectsList 'ProjectKey' 'Text'
    $null = Get-FieldSchema $TasksList 'Title' 'Text'
    $projectSchema = Get-FieldSchema $TasksList 'Project' 'Lookup'
    if ([guid]$projectSchema.DocumentElement.GetAttribute('List') -ne $projects.Id) {
        throw 'Project lookup does not point to the expected Projects list.'
    }
    $null = Get-FieldSchema $TasksList 'Description' 'Note'
    $null = Get-FieldSchema $TasksList 'TodaysFocus' 'Boolean'
    $dateFields = @('DueDate','CompletedDate','ReceivedDate')
    foreach ($name in $dateFields) {
        $null = Get-FieldSchema $TasksList $name 'DateTime'
    }
    $null = Get-FieldSchema $TasksList 'ReferenceURL' 'URL'
    $choices = @{}
    foreach ($name in @('TaskType','Status','Priority')) {
        $xml = Get-FieldSchema $TasksList $name 'Choice'
        $choices[$name] = @($xml.SelectNodes('/Field/CHOICES/CHOICE') | ForEach-Object { $_.InnerText })
        if ($choices[$name].Count -eq 0) { throw "No choice values returned: $name" }
    }

    # Read actual project IDs; do not hard-code imported IDs.
    $projectIds = @{}
    foreach ($item in @(Get-PnPListItem -List $ProjectsList -PageSize 200 -Fields 'ProjectKey')) {
        $key = ([string]$item['ProjectKey']).Trim()
        if (-not $key) { continue }
        if ($projectIds.ContainsKey($key)) { throw "Duplicate Projects key: $key" }
        $projectIds[$key] = [int]$item.Id
    }

    $existing = Read-ExistingTasks
    $seen = @{}
    $planned = @()

    # Validate the entire CSV and build the plan before any writes.
    foreach ($row in $rows) {
        $projectKey = ([string]$row.ProjectKey).Trim()
        $title = ([string]$row.Title).Trim()
        if (-not $projectKey -or -not $projectIds.ContainsKey($projectKey)) {
            throw "Unknown ProjectKey: $projectKey"
        }
        if (-not $title -or $title.Length -gt 255) { throw "Invalid title: $projectKey / $title" }
        $id = $projectIds[$projectKey]
        $key = Get-TaskKey -ProjectId $id -Title $title
        if ($seen.ContainsKey($key)) { throw "Duplicate CSV task: $projectKey / $title" }
        $seen[$key] = $true

        $values = @{
            Title = $title
            Project = [int]$id
            Description = [string]$row.Description
        }
        foreach ($name in @('TaskType','Status','Priority')) {
            $value = ([string]$row.$name).Trim()
            if ($choices[$name] -cnotcontains $value) {
                throw "Invalid $name for $projectKey / $title : '$value'. Allowed: $($choices[$name] -join ', ')"
            }
            $values[$name] = $value
        }
        switch (([string]$row.TodaysFocus).Trim().ToLowerInvariant()) {
            'yes' { $values['TodaysFocus'] = $true }
            'no' { $values['TodaysFocus'] = $false }
            default { throw "TodaysFocus must be Yes or No: $title" }
        }
        # Blank dates and links are omitted, so list defaults apply.
        foreach ($name in $dateFields) {
            $value = ([string]$row.$name).Trim()
            if ($value) {
                $values[$name] = [datetime]::ParseExact($value, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture)
            }
        }
        $url = ([string]$row.ReferenceURL).Trim()
        if ($url) {
            $uri = $null
            if (-not [uri]::TryCreate($url, [UriKind]::Absolute, [ref]$uri) -or $uri.Scheme -notin @('http','https')) {
                throw "Invalid ReferenceURL: $title"
            }
            $values['ReferenceURL'] = $url
        }
        if ($existing.ContainsKey($key)) {
            Write-Host "SKIP [$projectKey] $title (existing ID $($existing[$key]))" -ForegroundColor Yellow
            $skipped++
            continue
        }
        $planned += [pscustomobject]@{ Key=$key; ProjectKey=$projectKey; Title=$title; ProjectId=$id; Values=$values }
        Write-Host "PLAN [$projectKey] $title | $($values['Status']) | $($values['Priority'])"
    }

    Write-Host ""
    Write-Host "Target: $SiteUrl"
    Write-Host "CSV rows: $($rows.Count) | Planned: $($planned.Count) | Skipped: $skipped"
    if (-not $Apply) {
        Write-Host "PREVIEW COMPLETE: zero SharePoint writes." -ForegroundColor Cyan
        return
    }
    if ($planned.Count -eq 0) {
        Write-Host 'Nothing to import.'
        return
    }
    if ((Read-Host 'Type IMPORT to create the planned tasks') -cne 'IMPORT') {
        Write-Host 'Cancelled. No writes.'
        return
    }

    # Re-read after approval. Run only one importer at a time.
    $existing = Read-ExistingTasks
    foreach ($entry in $planned) {
        if ($existing.ContainsKey($entry.Key)) {
            Write-Host "SKIP [$($entry.ProjectKey)] $($entry.Title) (now exists)" -ForegroundColor Yellow
            $skipped++
            continue
        }
        $new = Add-PnPListItem -List $TasksList -Values $entry.Values -ErrorAction Stop
        if ($null -eq $new -or -not $new.Id) {
            throw "Create outcome uncertain for $($entry.Title). Inspect SharePoint before rerunning."
        }
        $saved = Get-PnPListItem -List $TasksList -Id $new.Id
        if ([string]$saved['Title'] -ne $entry.Title -or $saved['Project'].LookupId -ne $entry.ProjectId) {
            throw "Created task verification failed; inspect ID $($new.Id)."
        }
        foreach ($name in @('TaskType','Status','Priority')) {
            if ([string]$saved[$name] -ne [string]$entry.Values[$name]) {
                throw "Created task field mismatch: ID $($new.Id) / $name"
            }
        }
        $existing[$entry.Key] = $new.Id
        $created++
        Write-Host "CREATED [$($entry.ProjectKey)] $($entry.Title) (ID $($new.Id))" -ForegroundColor Green
    }
    Write-Host "IMPORT COMPLETE | Total: $($rows.Count) | Created: $created | Skipped: $skipped"
}
catch {
    Write-Warning "STOPPED: $($_.Exception.Message)"
    Write-Warning "Verified creates: $created. Skipped: $skipped. Inspect the list before rerunning. No automatic write retry."
    throw
}
