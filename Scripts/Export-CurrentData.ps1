# Read-only export for an owner-run session. This script has not been tested against a live site.
[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$OutputDirectory)
$ErrorActionPreference = 'Stop'
$registry = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot '..\Config\ProjectRegistry.json') | ConvertFrom-Json
$uri = [uri]$registry.siteUrl
if ($uri.Scheme -ne 'https' -or $uri.Host -notlike '*.sharepoint.com' -or $uri.Query -or $uri.Fragment) { throw 'Invalid configured SharePoint site URL.' }
if (-not (Get-Command Connect-PnPOnline -ErrorAction SilentlyContinue) -or -not (Get-Command Get-PnPListItem -ErrorAction SilentlyContinue)) { throw 'The existing legacy PnP PowerShell commands are required.' }
if (-not (Test-Path -LiteralPath $OutputDirectory -PathType Container)) { throw 'Output directory must already exist.' }
$projectFile = Join-Path $OutputDirectory 'Projects-current.csv'
$taskFile = Join-Path $OutputDirectory 'Projects-Tasks-current.csv'
if ((Test-Path -LiteralPath $projectFile) -or (Test-Path -LiteralPath $taskFile)) { throw 'An export already exists; select another directory to avoid overwriting.' }
Connect-PnPOnline -Url $uri.AbsoluteUri -UseWebLogin
foreach ($pair in @(@('Projects',$projectFile),@('Projects-Tasks',$taskFile))) {
    $rows = @(Get-PnPListItem -List $pair[0] -PageSize 500 | ForEach-Object { [pscustomobject]$_.FieldValues })
    $rows | Export-Csv -LiteralPath $pair[1] -NoTypeInformation -Encoding UTF8
}
Write-Host 'Read-only exports created. Review schema, sensitive fields and duplicates before migration.'
