# SharePoint Online list provisioning script
# Generated offline. Review before running; no script is executed by the generator.
# Uses the working reference's -UseWebLogin authentication and legacy-compatible syntax.
# Requires the same installed PnP module/environment as Sample-Script.ps1.
# Existing custom fields are skipped. Title settings are changed only when explicitly enabled.

$SiteUrl = 'https://mmediadxb.sharepoint.com/sites/Personal-WorkHub'
$ListName = 'Projects-Tasks'
$ListTemplate = 'GenericList'
$ListDescription = ''
$ConfigureTitle = $false
$TitleDisplayName = 'Title'
$TitleRequired = $true
$TitleHidden = $false
$Columns = @(
    @{
        DisplayName = 'Project'
        InternalName = 'Project'
        Type = 'Lookup'
        ReferenceList = 'Projects'
        ReferenceColumn = 'Title'
        SchemaXml = '<Field Type="Lookup" Name="Project" StaticName="Project" DisplayName="Project" Required="TRUE" Description="Parent project" ShowField="Title"></Field>'
    }
    @{
        DisplayName = 'Description'
        InternalName = 'Description'
        Type = 'Note'
        ReferenceList = ''
        ReferenceColumn = ''
        SchemaXml = '<Field Type="Note" Name="Description" StaticName="Description" DisplayName="Description" Required="FALSE" Description="Task details" NumLines="6" RichText="FALSE"></Field>'
    }
    @{
        DisplayName = 'Status'
        InternalName = 'Status'
        Type = 'Choice'
        ReferenceList = ''
        ReferenceColumn = ''
        SchemaXml = '<Field Type="Choice" Name="Status" StaticName="Status" DisplayName="Status" Required="TRUE" Description="Task lifecycle" Format="Dropdown" FillInChoice="FALSE"><CHOICES><CHOICE>Not Started</CHOICE><CHOICE>In Progress</CHOICE><CHOICE>Awaiting Review</CHOICE><CHOICE>Blocked</CHOICE><CHOICE>Completed</CHOICE><CHOICE>Cancelled</CHOICE></CHOICES><Default>Not Started</Default></Field>'
    }
    @{
        DisplayName = 'Priority'
        InternalName = 'Priority'
        Type = 'Choice'
        ReferenceList = ''
        ReferenceColumn = ''
        SchemaXml = '<Field Type="Choice" Name="Priority" StaticName="Priority" DisplayName="Priority" Required="TRUE" Description="Task priority" Format="Dropdown" FillInChoice="FALSE"><CHOICES><CHOICE>Low</CHOICE><CHOICE>Normal</CHOICE><CHOICE>High</CHOICE><CHOICE>Critical</CHOICE></CHOICES><Default>Normal</Default></Field>'
    }
    @{
        DisplayName = 'DueDate'
        InternalName = 'DueDate'
        Type = 'DateTime'
        ReferenceList = ''
        ReferenceColumn = ''
        SchemaXml = '<Field Type="DateTime" Name="DueDate" StaticName="DueDate" DisplayName="DueDate" Required="FALSE" Description="Task due date" Format="DateOnly"></Field>'
    }
    @{
        DisplayName = 'TodaysFocus'
        InternalName = 'TodaysFocus'
        Type = 'Boolean'
        ReferenceList = ''
        ReferenceColumn = ''
        SchemaXml = '<Field Type="Boolean" Name="TodaysFocus" StaticName="TodaysFocus" DisplayName="TodaysFocus" Required="FALSE" Description="Include in today focus"><Default>0</Default></Field>'
    }
    @{
        DisplayName = 'CompletedDate'
        InternalName = 'CompletedDate'
        Type = 'DateTime'
        ReferenceList = ''
        ReferenceColumn = ''
        SchemaXml = '<Field Type="DateTime" Name="CompletedDate" StaticName="CompletedDate" DisplayName="CompletedDate" Required="FALSE" Description="Actual completion date" Format="DateOnly"></Field>'
    }
)

function Initialize-ListDefinition {
    [CmdletBinding()]
    param (
        [Parameter(Mandatory = $true)]
        [string]$DestinationListName,
        [Parameter(Mandatory = $true)]
        [AllowEmptyCollection()]
        [array]$Definitions
    )

    process {
        Write-Host "Checking destination list '$DestinationListName'..." -ForegroundColor Cyan
        # Fetching lists with terminating errors prevents permission/connection failures
        # from being treated as proof that a list is missing.
        $allLists = @(Get-PnPList -ErrorAction Stop)
        $list = $allLists | Where-Object { $_.Title -eq $DestinationListName } | Select-Object -First 1
        if ($null -eq $list) {
            Write-Host "Creating list '$DestinationListName'..." -ForegroundColor Cyan
            # Legacy PnP versions can return a GUID rather than a list object.
            # Retrieve the created list explicitly instead of relying on that return type.
            New-PnPList -Title $DestinationListName -Template $ListTemplate -ErrorAction Stop | Out-Null
            $list = @(Get-PnPList -ErrorAction Stop) | Where-Object { $_.Title -eq $DestinationListName } | Select-Object -First 1
            if ($null -eq $list -or $null -eq $list.Id -or $list.Id -eq [guid]::Empty) {
                throw "List '$DestinationListName' was created but could not be retrieved with a valid ID. No fields were created."
            }
            if (-not [string]::IsNullOrEmpty($ListDescription)) {
                Set-PnPList -Identity $list.Id -Description $ListDescription -ErrorAction Stop
            }
            Write-Host 'List created successfully.' -ForegroundColor Green
        }
        else {
            $expectedTemplate = if ($ListTemplate -eq 'DocumentLibrary') { 101 } else { 100 }
            if ($null -ne $list.BaseTemplate -and [int]$list.BaseTemplate -ne $expectedTemplate) { throw "An existing list with this name has a different template than the selected destination type." }
            Write-Host 'List already exists; preserving its configuration.' -ForegroundColor Yellow
        }

        $existingFields = @(Get-PnPField -List $list.Id -ErrorAction Stop)
        if ($ConfigureTitle) {
            $titleField = $existingFields | Where-Object { $_.InternalName -ceq 'Title' } | Select-Object -First 1
            if ($null -eq $titleField) { throw "The destination list has no built-in Title field." }
            Write-Host 'Applying explicitly requested Title settings...' -ForegroundColor Cyan
            Set-PnPField -List $list.Id -Identity $titleField.Id -Values @{
                Title = $TitleDisplayName
                Required = $TitleRequired
                Hidden = $TitleHidden
            } -ErrorAction Stop
        }

        foreach ($column in $Definitions) {
            $existing = $existingFields | Where-Object { $_.InternalName -ieq $column.InternalName } | Select-Object -First 1
            if ($null -ne $existing) {
                Write-Host "Field '$($column.InternalName)' already exists; skipping." -ForegroundColor Yellow
                continue
            }
            # XML DOM assigns lookup identifiers without interpolating user input into XML.
            [xml]$schema = $column.SchemaXml
            if ($column.Type -eq 'Lookup') {
                $reference = @(Get-PnPList -ErrorAction Stop) | Where-Object { $_.Title -eq $column.ReferenceList } | Select-Object -First 1
                if ($null -eq $reference) {
                    throw "Lookup field '$($column.DisplayName)': reference list '$($column.ReferenceList)' does not exist in this site."
                }
                $referenceField = @(Get-PnPField -List $reference.Id -ErrorAction Stop) | Where-Object { $_.InternalName -ceq $column.ReferenceColumn } | Select-Object -First 1
                if ($null -eq $referenceField) {
                    throw "Lookup field '$($column.DisplayName)': reference column '$($column.ReferenceColumn)' does not exist in '$($column.ReferenceList)'. Use its exact internal name."
                }
                $schema.DocumentElement.SetAttribute('List', ('{' + $reference.Id.ToString() + '}'))
                $schema.DocumentElement.SetAttribute('ShowField', $referenceField.InternalName)
            }
            $schema.DocumentElement.SetAttribute('ID', ('{' + [guid]::NewGuid().ToString() + '}'))
            Write-Host "Creating field '$($column.DisplayName)' ($($column.InternalName))..." -ForegroundColor Cyan
            Add-PnPFieldFromXml -List $list.Id -FieldXml $schema.OuterXml -ErrorAction Stop | Out-Null
            Write-Host "Field '$($column.InternalName)' created successfully." -ForegroundColor Green
        }
        Write-Host 'List definition completed successfully.' -ForegroundColor Green
    }
}

$connected = $false
try {
    Connect-PnPOnline -Url $SiteUrl -UseWebLogin -ErrorAction Stop
    $connected = $true
    Initialize-ListDefinition -DestinationListName $ListName -Definitions $Columns -ErrorAction Stop
}
catch {
    Write-Error "Provisioning failed: $_" -ErrorAction Continue
    throw
}
finally {
    if ($connected) {
        Disconnect-PnPOnline -ErrorAction Stop
        Write-Host 'SharePoint session disconnected.' -ForegroundColor Cyan
    }
}
