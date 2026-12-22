$SiteUrl = 'https://mmediadxb.sharepoint.com/sites/Personal-WorkHub'
$ListName = "Projects"

Import-Module SharePointPnPPowerShellOnline

Connect-PnPOnline -Url $SiteUrl -UseWebLogin

foreach ($FieldName in @("ProjectType", "Status", "Priority"))
{
    $Field = Get-PnPField -List $ListName -Identity $FieldName

    $Schema = [xml]$Field.SchemaXml

    Write-Host "`nColumn: $FieldName" -ForegroundColor Cyan

    foreach ($Choice in $Schema.Field.CHOICES.CHOICE)
    {
        Write-Host "[$Choice]"
    }
}