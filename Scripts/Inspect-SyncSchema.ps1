# Read-only field metadata inspection in an existing connected PnP session.
$ErrorActionPreference = 'Stop'
$registry = Get-Content -LiteralPath (Join-Path (Split-Path -Parent $PSScriptRoot) 'Config\ProjectRegistry.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$web = Get-PnPWeb -ErrorAction Stop
if ($web.Url.TrimEnd('/') -ne $registry.siteUrl.TrimEnd('/')) {
    throw "Connected to '$($web.Url)'; connect to '$($registry.siteUrl)' before inspecting."
}
foreach ($listName in @('Projects', 'Projects-Updates')) {
    $list = Get-PnPList -Identity $listName -ErrorAction Stop
    if ($null -eq $list -or $null -eq $list.PSObject.Properties['Id']) {
        Write-Warning "List '$listName' did not return a list object. Available list titles:"
        Get-PnPList -ErrorAction Stop | Select-Object Title, Id | Format-Table -AutoSize | Out-Host
        continue
    }
    Write-Host "`n$listName (ID $($list.Id))"
    $items = @(Get-PnPField -List $listName -Includes SchemaXml,Indexed,EnforceUniqueValues -ErrorAction Stop)
    foreach ($item in $items) {
        $fields = if ($null -ne $item.PSObject.Properties['InternalName']) { @($item) } else { @($item | ForEach-Object { $_ }) }
        foreach ($field in $fields) {
            if ($null -eq $field.PSObject.Properties['InternalName']) {
                Write-Warning "Unexpected field enumeration object: $($field.GetType().FullName)"
                continue
            }
            Write-Host ("{0}: {1}" -f $field.InternalName, $field.SchemaXml)
        }
    }
    $required = if ($listName -eq 'Projects') {
        @('Title','ProjectKey','CurrentStage','TechnicalStatus','DevVersion','ProdVersion','LastCompleted','SuggestedNextAction','Blockers','LastDevelopmentUpdate','LastSynced')
    } else {
        @('Title','SyncUpdateKey','Project','Details','UpdateDate','UpdateType','UpdateSource')
    }
    Write-Host 'Direct field lookups:'
    foreach ($name in $required) {
        try {
            $field = Get-PnPField -List $listName -Identity $name -Includes InternalName,TypeAsString,Required,SchemaXml,Indexed,EnforceUniqueValues -ErrorAction Stop
            Write-Host ("{0}: type={1}; indexed={2}; unique={3}; required={4}; schema={5}" -f $name,$field.TypeAsString,$field.Indexed,$field.EnforceUniqueValues,$field.Required,$field.SchemaXml)
        } catch { Write-Warning "${listName} / ${name}: $($_.Exception.Message)" }
    }
}
