# Import missing projects only. Run from PowerShell with the CSV beside this file.
$SiteUrl = 'https://mmediadxb.sharepoint.com/sites/Personal-WorkHub'
$ListName = 'Projects'
$CsvPath = Join-Path $PSScriptRoot 'PersonalWorkHub_Projects_InitialData.csv'
$ClientId = '' # Optional: approved Entra application ID for modern PnP interactive login
$PreviewOnly = $false # Set to $true to validate and preview without creating items
$ErrorActionPreference = 'Stop'
$env:PNPLEGACYMESSAGE = 'false'

if ($SiteUrl -match 'YOURTENANT') { throw 'Set $SiteUrl before running.' }
if (!(Test-Path -LiteralPath $CsvPath -PathType Leaf)) { throw "CSV not found: $CsvPath" }
$rows = @(Import-Csv -LiteralPath $CsvPath -Encoding UTF8)
if ($rows.Count -eq 0) { throw 'CSV is empty.' }
$keys = @{}
foreach ($row in $rows) {
    $key = ([string]$row.ProjectKey).Trim()
    if (!$key -or !([string]$row.Title).Trim()) { throw 'Every row requires ProjectKey and Title.' }
    if ($keys.ContainsKey($key)) { throw "Duplicate CSV ProjectKey: $key" }
    $keys[$key] = $true
}

# Use whichever PnP module is installed. Legacy login is not supported in all tenants.
if ($ClientId) {
    Import-Module PnP.PowerShell -ErrorAction Stop
    Connect-PnPOnline -Url $SiteUrl -Interactive -ClientId $ClientId
} else {
    Import-Module SharePointPnPPowerShellOnline -ErrorAction Stop
    Connect-PnPOnline -Url $SiteUrl -UseWebLogin
}

$list = Get-PnPList -Identity $ListName
$fields = @{}
Get-PnPField -List $list | ForEach-Object { $fields[$_.InternalName] = $_ }
$headers = @($rows[0].PSObject.Properties.Name)
foreach ($name in $headers) {
    if (!$fields.ContainsKey($name)) { throw "Missing SharePoint internal column: $name" }
}
foreach ($name in @('Title','ProjectKey','ProjectType','Status','Priority')) {
    if ($headers -notcontains $name) { throw "Missing CSV column: $name" }
}
if (!$fields['ProjectKey'].Indexed -or !$fields['ProjectKey'].EnforceUniqueValues) {
    throw 'Configure ProjectKey as indexed and unique before importing.'
}

# Prepare and validate every row before any writes.
$prepared = @()
foreach ($row in $rows) {
    $values = @{}
    foreach ($name in $headers) {
        $value = [string]$row.$name
        if ([string]::IsNullOrWhiteSpace($value)) {
            if ($fields[$name].Required) { throw "Required value missing: $($row.ProjectKey) / $name" }
            continue
        }
        switch ($fields[$name].TypeAsString) {
            'Choice' {
                $choiceField = Get-PnPField -List $list -Identity $name
                $schema = [xml]$choiceField.SchemaXml
                $allowedChoices = @($schema.SelectNodes('/Field/CHOICES/CHOICE') | ForEach-Object { $_.InnerText })
                if ($allowedChoices.Count -eq 0) { throw "No choices returned from SchemaXml: $name" }
                $value = $value.Trim()
                if ($allowedChoices -notcontains $value) { throw "Invalid choice: $($row.ProjectKey) / $name / $value. Allowed: $($allowedChoices -join ', ')" }
            }
            'DateTime' { $value = [datetime]::ParseExact($value, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture) }
            'URL' {
                $uri = $null
                if (![uri]::TryCreate($value,[UriKind]::Absolute,[ref]$uri) -or $uri.Scheme -notin @('http','https')) { throw "Invalid URL: $name / $value" }
            }
            'Text' { if ($value.Length -gt 255) { throw "Text exceeds 255 characters: $name" } }
            'Note' { }
            default { throw "Unsupported populated field type: $name / $($fields[$name].TypeAsString)" }
        }
        if ($name -eq 'ProjectKey') { $value = $value.Trim() }
        $values[$name] = $value
    }
    $prepared += [pscustomobject]@{ Key = $row.ProjectKey.Trim(); Values = $values }
}
$existing = @{}
Get-PnPListItem -List $list -PageSize 200 -Fields 'ProjectKey' | ForEach-Object {
    $key = ([string]$_['ProjectKey']).Trim()
    if ($key) { $existing[$key] = $true }
}
$created = 0; $skipped = 0; $failed = 0; $planned = 0
foreach ($entry in $prepared) {
    if ($existing.ContainsKey($entry.Key)) { Write-Host "SKIP $($entry.Key) (already exists)"; $skipped++; continue }
    if ($PreviewOnly) { Write-Host "WOULD CREATE $($entry.Key)"; $planned++; continue }
    try {
        $item = Add-PnPListItem -List $list -Values $entry.Values -ErrorAction Stop
        if (!$item -or !$item.Id) { throw 'No item ID returned; verify SharePoint before rerunning.' }
        $existing[$entry.Key] = $true
        $created++
        Write-Host "CREATED $($entry.Key) (ID $($item.Id))" -ForegroundColor Green
    } catch {
        $failed++
        Write-Warning "FAILED $($entry.Key): $($_.Exception.Message). Verify the list before rerunning; no automatic retry."
    }
}
Write-Host "Total: $($rows.Count) | Created: $created | Skipped: $skipped | Failed: $failed | Preview: $planned"
if ($failed -gt 0) { throw 'One or more imports failed. Review the messages above.' }
