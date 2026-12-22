# Offline compatibility test. All PnP commands below are local mocks; no SharePoint writes occur.
Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'
function Connect-PnPOnline { param($Url, [switch]$UseWebLogin) }
function Get-PnPWeb { [pscustomobject]@{ Url = 'https://mmediadxb.sharepoint.com/sites/Personal-WorkHub' } }
function Get-PnPList {
    param($Identity)
    [pscustomobject]@{ Id = [guid]'11111111-1111-1111-1111-111111111111' }
}
function Get-PnPField {
    param($List, $Identity, $Includes)
    $types = @{
        ProjectKey='Text'; CurrentStage='Text'; TechnicalStatus='Text'; DevVersion='Text'; ProdVersion='Text'
        LastCompleted='Note'; SuggestedNextAction='Note'; Blockers='Note'; LastDevelopmentUpdate='DateTime'; LastSynced='DateTime'
        Title='Text'; SyncUpdateKey='Text'; Project='Lookup'; Details='Note'; UpdateDate='DateTime'; UpdateType='Choice'; UpdateSource='Choice'
    }
    if (-not $types.ContainsKey($Identity)) { throw "Unexpected field $List / $Identity" }
    $xml = '<Field />'
    if ($Identity -eq 'Project') { $xml = '<Field List="{11111111-1111-1111-1111-111111111111}" />' }
    if ($Identity -eq 'UpdateType') { $xml = '<Field><CHOICES><CHOICE>Progress</CHOICE></CHOICES></Field>' }
    if ($Identity -eq 'UpdateSource') { $xml = '<Field><CHOICES><CHOICE>Codex</CHOICE></CHOICES></Field>' }
    [pscustomobject]@{ InternalName=$Identity; TypeAsString=$types[$Identity]; SchemaXml=$xml; Indexed=$true; EnforceUniqueValues=$true; Required=$false }
}
function Get-PnPListItem {
    param($List, $Query, $Id)
    if ($List -eq 'Projects-Updates') { return }
    if ($Query) { return @{ Id=3 } }
    return @{ Id=3; ProjectKey='LETTER'; LastDevelopmentUpdate=$null }
}
function Add-PnPListItem { throw 'Unexpected write during preview.' }
function Set-PnPListItem { throw 'Unexpected write during preview.' }
& (Join-Path $PSScriptRoot 'Sync-ProjectStatus.ps1')
