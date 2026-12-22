[CmdletBinding()]
param([switch]$ValidateOnly)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$fragmentPath = Join-Path $root 'output\ManagementFragment.html'
$manifestPath = Join-Path $root 'output\ManagementFragment.json'
if (-not (Test-Path -LiteralPath $fragmentPath) -or -not (Test-Path -LiteralPath $manifestPath)) { throw 'Generate a management report first.' }
$html = [IO.File]::ReadAllText($fragmentPath, [Text.Encoding]::UTF8)
$meta = Get-Content -Raw -Encoding UTF8 -LiteralPath $manifestPath | ConvertFrom-Json
if ($meta.kind -cne 'management' -or $meta.type -cne 'Business delivery' -or [string]::IsNullOrWhiteSpace($meta.title)) { throw 'Invalid management report metadata.' }
$hash = (Get-FileHash -LiteralPath $fragmentPath -Algorithm SHA256).Hash
if ($hash -ine $meta.sha256) { throw 'Fragment differs from generated metadata; regenerate the report.' }
if ($html -notmatch '^<div class="mada-report">' -or $html -match '(?i)<\s*(script|style|iframe|object|embed|svg|link|img|a)\b|\son\w+\s*=|javascript\s*:') { throw 'Unsafe or unexpected report content.' }
$tags = [regex]::Matches($html, '<\s*/?\s*([a-zA-Z0-9]+)\b[^>]*>')
foreach ($tag in $tags) { if ($tag.Groups[1].Value -notin @('div','h1','h2','p','strong','ul','li','em')) { throw "Unexpected HTML tag: $($tag.Value)" } }
if ($ValidateOnly) { Write-Host "Local validation passed: $($html.Length) characters. Live schema and size limits not checked."; return }
if (-not $meta.periodFrom -or -not $meta.periodTo) { throw 'Specify both report period dates before publishing.' }
foreach ($date in @($meta.periodFrom,$meta.periodTo)) { $parsed=[datetime]::MinValue; if (-not [datetime]::TryParseExact($date,'yyyy-MM-dd',[Globalization.CultureInfo]::InvariantCulture,[Globalization.DateTimeStyles]::None,[ref]$parsed)) { throw 'Invalid period date.' } }
if ($meta.periodFrom -gt $meta.periodTo) { throw 'Invalid period bounds.' }
$registry = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $root 'Config\ProjectRegistry.json') | ConvertFrom-Json
$uri = [uri]$registry.siteUrl
if ($uri.Scheme -ne 'https' -or $uri.Host -notlike '*.sharepoint.com' -or $uri.Query -or $uri.Fragment) { throw 'Invalid configured site.' }
foreach ($command in @('Connect-PnPOnline','Get-PnPField','Get-PnPList','Add-PnPListItem','Get-PnPListItem')) { if (-not (Get-Command $command -ErrorAction SilentlyContinue)) { throw "Missing PnP command: $command" } }
Connect-PnPOnline -Url $uri.AbsoluteUri -UseWebLogin
$list = 'Management-Reports'
$null = Get-PnPList -Identity $list -ErrorAction Stop
$types = @{Title='Text';ReportType='Choice';PeriodFrom='DateTime';PeriodTo='DateTime';ReportHTML='Note';PublishedDate='DateTime'}
foreach ($name in $types.Keys) {
  $field = Get-PnPField -List $list -Identity $name -Includes InternalName,TypeAsString,SchemaXml -ErrorAction Stop
  if ($field.InternalName -cne $name -or $field.TypeAsString -ne $types[$name]) { throw "Invalid field $name." }
  if ($name -eq 'ReportHTML') {
    $schema = [xml]$field.SchemaXml
    if ($schema.Field.RichText -eq 'TRUE' -or $schema.Field.AppendOnly -eq 'TRUE') { throw 'ReportHTML must be plain text without append changes.' }
    $capacity=0
    if (-not [int]::TryParse([string]$schema.Field.MaxLength,[ref]$capacity) -or $capacity -le 0) { throw 'Actual ReportHTML field capacity is not exposed in schema; verify it and adapt the script before publishing.' }
    if ($html.Length -gt $capacity) { throw "Report exceeds the field capacity of $capacity characters." }
  }
}
if ((Read-Host "Publish a NEW report to $($uri.AbsoluteUri), list $list? Type PUBLISH") -cne 'PUBLISH') { throw 'Publication cancelled.' }
try {
  $values=@{Title=[string]$meta.title;ReportType=[string]$meta.type;PeriodFrom=[datetime]$meta.periodFrom;PeriodTo=[datetime]$meta.periodTo;ReportHTML=$html;PublishedDate=[datetime]::UtcNow}
  $created=Add-PnPListItem -List $list -Values $values -ErrorAction Stop
  $saved=Get-PnPListItem -List $list -Id $created.Id -ErrorAction Stop
  if ([string]$saved['ReportHTML'] -cne $html -or [string]$saved['Title'] -cne [string]$meta.title) { throw 'Read-back differs from submitted report.' }
  Write-Host "Published and verified item ID: $($saved.Id). Viewer page URL is not configured."
} catch { throw "Publication outcome may be uncertain. Inspect the SharePoint list before attempting another publication. $($_.Exception.Message)" }
