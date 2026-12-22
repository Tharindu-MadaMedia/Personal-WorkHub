# Personal Work Hub v1 — preview by default; -Apply to write.
[CmdletBinding()]
param([switch]$Apply)
Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'
$env:PNPLEGACYMESSAGE = 'false'
$root = Split-Path -Parent $PSScriptRoot
$logDir = Join-Path $root 'Logs'
$null = New-Item -ItemType Directory -Path $logDir -Force
$lock = $null
$transcript = $false

function Require-True([bool]$Condition, [string]$Message) {
    if (-not $Condition) { throw $Message }
}
function Get-Text($Value) {
    if ($null -eq $Value) { return '' }
    return ([string]$Value).Replace("`r`n", "`n").Replace("`r", "`n")
}
function Get-Utc($Value) {
    if ($Value -is [datetime]) {
        if ($Value.Kind -eq [DateTimeKind]::Unspecified) {
            return [datetime]::SpecifyKind($Value, [DateTimeKind]::Utc)
        }
        return $Value.ToUniversalTime()
    }
    return [datetimeoffset]::Parse([string]$Value, [Globalization.CultureInfo]::InvariantCulture).UtcDateTime
}
function Get-Fields([string]$List, [string[]]$Names) {
    $result = @{}
    foreach ($name in $Names) {
        try {
            $field = Get-PnPField -List $List -Identity $name -Includes InternalName,TypeAsString,Required,SchemaXml,Indexed,EnforceUniqueValues -ErrorAction Stop
        } catch {
            throw "Cannot retrieve field '$name' in list '$List': $($_.Exception.Message)"
        }
        if ($null -eq $field -or $null -eq $field.PSObject.Properties['InternalName'] -or $field.InternalName -cne $name) {
            throw "List '$List': expected field '$name'; direct lookup returned an unexpected object or internal name."
        }
        $result[$name] = $field
    }
    return $result
}
function Check-Field($Fields, [string]$Name, [string]$Type) {
    Require-True ($Fields.ContainsKey($Name)) "Field lookup did not return: $Name"
    Require-True ($Fields[$Name].TypeAsString -eq $Type) "Wrong field type: $Name (expected $Type, observed $($Fields[$Name].TypeAsString))"
}
function Check-Choice($Fields, [string]$Name, [string]$Value) {
    $schema = [xml]$Fields[$Name].SchemaXml
    $choices = @($schema.SelectNodes('/Field/CHOICES/CHOICE') | ForEach-Object { $_.InnerText })
    Require-True ($choices -contains $Value) "Choice '$Value' not found on $Name"
}
function Find-ByKey([string]$List, [string]$Field, [string]$Value) {
    $escaped = [Security.SecurityElement]::Escape($Value)
    $query = "<View><Query><Where><Eq><FieldRef Name='$Field'/><Value Type='Text'>$escaped</Value></Eq></Where></Query><RowLimit>2</RowLimit></View>"
    Get-PnPListItem -List $List -Query $query
}
function Check-NoReparse([string]$Path) {
    $item = Get-Item -LiteralPath $Path -Force
    while ($null -ne $item) {
        Require-True (-not ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) "Reparse point refused: $($item.FullName)"
        if ($item -is [IO.FileInfo]) { $item = $item.Directory } else { $item = $item.Parent }
    }
}
function Verify-History($Item, $Plan) {
    Require-True ($null -ne $Item['Project']) "History lookup missing: $($Plan.Key)"
    Require-True ($Item['Project'].LookupId -eq $Plan.Id) "History lookup mismatch: $($Plan.Key)"
    Require-True ((Get-Text $Item['UpdateSource']) -eq 'Codex') "History source mismatch: $($Plan.Key)"
    Require-True ((Get-Text $Item['UpdateType']) -eq 'Progress') "History type mismatch: $($Plan.Key)"
    Require-True ((Get-Text $Item['Details']) -ceq $Plan.Details) "History content differs at the same timestamp: $($Plan.Key)"
    Require-True ($null -ne $Item['UpdateDate']) "History date missing: $($Plan.Key)"
    Require-True ((Get-Utc $Item['UpdateDate']) -eq $Plan.Utc) "History date mismatch: $($Plan.Key)"
}
function Same-Technical($Item, $Values) {
    foreach ($name in $Values.Keys) {
        if ($name -eq 'LastDevelopmentUpdate') { continue }
        if ((Get-Text $Item[$name]) -cne (Get-Text $Values[$name])) { return $false }
    }
    return $true
}

try {
    $lock = [IO.File]::Open((Join-Path $logDir 'sync.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
    $log = Join-Path $logDir ("Sync-{0}.log" -f (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
    Start-Transcript -Path $log | Out-Null
    $transcript = $true
    $registry = Get-Content -LiteralPath (Join-Path $root 'Config\ProjectRegistry.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    Require-True ($registry.schemaVersion -eq 1) 'Unsupported registry schema.'
    $siteUri = [uri]$registry.siteUrl
    Require-True ($siteUri.IsAbsoluteUri -and $siteUri.Scheme -eq 'https' -and $siteUri.Host -like '*.sharepoint.com' -and $registry.siteUrl -notmatch 'YOURTENANT' -and -not $siteUri.Query -and -not $siteUri.Fragment) 'Set the exact Personal Work Hub HTTPS site URL in the registry.'
    $projectList = [string]$registry.projectsList
    $updatesList = [string]$registry.updatesList
    Require-True ($projectList -eq 'Projects' -and $updatesList -eq 'Projects-Updates') 'Unexpected list names; pilot must target Personal Work Hub.'
    $seen = @{}
    $snapshots = @()
    $mapping = [ordered]@{
        currentStage='CurrentStage'; technicalStatus='TechnicalStatus'
        lastCompleted='LastCompleted'; suggestedNextAction='SuggestedNextAction'
        blockers='Blockers'; devVersion='DevVersion'; prodVersion='ProdVersion'
    }
    foreach ($entry in $registry.projects) {
        $key = [string]$entry.projectKey
        Require-True ($key -cmatch '^[A-Z][A-Z0-9_-]{0,49}$') "Invalid registry key: $key"
        Require-True (-not $seen.ContainsKey($key)) "Duplicate registry key: $key"
        $seen[$key] = $true
        Require-True ($entry.enabled -is [bool]) "enabled must be boolean: $key"
        if (-not $entry.enabled) { continue }
        Require-True ([IO.Path]::IsPathRooted([string]$entry.repositoryPath) -and [string]$entry.repositoryPath -match '^[A-Za-z]:\\') "Expected local absolute Windows path: $key"
        $repo = [IO.Path]::GetFullPath([string]$entry.repositoryPath)
        $path = Join-Path $repo 'PROJECT_STATUS.json'
        Require-True (Test-Path -LiteralPath $path -PathType Leaf) "Status file missing: $path"
        Check-NoReparse $path
        Require-True ((Get-Item -LiteralPath $path).Length -le 1048576) "Status file exceeds 1 MB: $path"
        #$doc = Get-Content -LiteralPath $path -Raw -Encoding UTF8 | ConvertFrom-Json
        $rawJson = Get-Content -LiteralPath $path -Raw -Encoding UTF8

            if ((Get-Command ConvertFrom-Json).Parameters.ContainsKey('DateKind')) {
                $doc = $rawJson | ConvertFrom-Json -DateKind String
            }
            else {
                $doc = $rawJson | ConvertFrom-Json
            }
        Require-True ($doc.schemaVersion -eq 1 -and $doc.repository -ceq $entry.repository) "Repository or schema mismatch: $key"
        $matching = @($doc.projects | Where-Object { $_.projectKey -ceq $key })
        Require-True ($matching.Count -eq 1) "Expected exactly one entry for $key in $path"
        $s = $matching[0]
        $values = @{}
        $lines = @("ProjectKey: $key")
        foreach ($name in $mapping.Keys) {
            Require-True ($s.PSObject.Properties.Name -contains $name) "Missing property: $key / $name"
            Require-True ($s.$name -is [string]) "Expected string: $key / $name"
            $v = Get-Text $s.$name
            if ($name -in @('currentStage','technicalStatus','devVersion','prodVersion')) {
                Require-True ($v.Length -le 255 -and $v -notmatch '[\r\n]') "Invalid single-line text: $key / $name"
            } else {
                Require-True ($v.Length -le 8000) "Note exceeds pilot limit (8000): $key / $name"
            }
            $values[$mapping[$name]] = $v
            $lines += "$($mapping[$name]): $v"
        }
        Require-True ($s.technicalStatus -cin @('Planned','In Progress','Awaiting Review','On Hold','Blocked','Completed','Cancelled','Unknown')) "Invalid technical status: $key"
        Require-True (-not [string]::IsNullOrWhiteSpace($s.currentStage) -and -not [string]::IsNullOrWhiteSpace($s.suggestedNextAction)) "Stage and suggested next action are required: $key"
        $stamp = [string]$s.lastDevelopmentUpdate
        Require-True ($stamp -cmatch '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$') "Use UTC timestamp with seconds: $key"
        $utc = [datetime]::ParseExact($stamp, "yyyy-MM-dd'T'HH:mm:ss'Z'", [Globalization.CultureInfo]::InvariantCulture, ([Globalization.DateTimeStyles]::AssumeUniversal -bor [Globalization.DateTimeStyles]::AdjustToUniversal))
        Require-True ($utc -le [datetime]::UtcNow.AddMinutes(5)) "Future timestamp: $key"
        $values['LastDevelopmentUpdate'] = $utc
        $lines += "LastDevelopmentUpdate: $stamp"
        $snapshots += [pscustomobject]@{Key=$key; Utc=$utc; Values=$values; Details=($lines -join "`n"); HistoryKey=("$key/$stamp")}
    }
    Require-True ($snapshots.Count -gt 0) 'No enabled projects.'
    Write-Host "Target: $($registry.siteUrl)"
    Write-Host "Enabled projects: $($snapshots.Key -join ', ')"
    $SiteUrl = [string]$registry.siteUrl
    Connect-PnPOnline -Url $SiteUrl -UseWebLogin
    $web = Get-PnPWeb
    Require-True ($web.Url.TrimEnd('/') -eq $SiteUrl.TrimEnd('/')) 'Connected web does not match registry site.'
    $pl = Get-PnPList -Identity $projectList -ErrorAction Stop
    Require-True ($null -ne $pl) "List '$projectList' was not returned by SharePoint."
    $ul = Get-PnPList -Identity $updatesList -ErrorAction Stop
    Require-True ($null -ne $ul) "List '$updatesList' was not returned by SharePoint. Run Inspect-SyncSchema.ps1 to see available list titles."
    $pf = Get-Fields $projectList @('ProjectKey','CurrentStage','TechnicalStatus','DevVersion','ProdVersion','LastCompleted','SuggestedNextAction','Blockers','LastDevelopmentUpdate','LastSynced')
    $uf = Get-Fields $updatesList @('Title','SyncUpdateKey','Project','Details','UpdateDate','UpdateType','UpdateSource')
    foreach ($name in @('ProjectKey','CurrentStage','TechnicalStatus','DevVersion','ProdVersion')) { Check-Field $pf $name 'Text' }
    foreach ($name in @('LastCompleted','SuggestedNextAction','Blockers')) { Check-Field $pf $name 'Note' }
    foreach ($name in @('LastDevelopmentUpdate','LastSynced')) { Check-Field $pf $name 'DateTime' }
    Check-Field $uf 'Title' 'Text'
    Check-Field $uf 'SyncUpdateKey' 'Text'
    Check-Field $uf 'Project' 'Lookup'
    Check-Field $uf 'Details' 'Note'
    Check-Field $uf 'UpdateDate' 'DateTime'
    Check-Field $uf 'UpdateType' 'Choice'
    Check-Field $uf 'UpdateSource' 'Choice'
    Check-Choice $uf 'UpdateType' 'Progress'
    Check-Choice $uf 'UpdateSource' 'Codex'
    Require-True ($pf['ProjectKey'].Indexed -and $pf['ProjectKey'].EnforceUniqueValues) 'ProjectKey must be indexed and unique.'
    Require-True ($uf['SyncUpdateKey'].Indexed -and $uf['SyncUpdateKey'].EnforceUniqueValues -and -not $uf['SyncUpdateKey'].Required) 'SyncUpdateKey must be optional, indexed and unique.'
    $lookupSchema = [xml]$uf['Project'].SchemaXml
    Require-True ([guid]$lookupSchema.Field.List -eq $pl.Id) 'Project lookup does not target Projects.'
    $plans = @()
    foreach ($s in $snapshots) {
        $matches = @(Find-ByKey $projectList 'ProjectKey' $s.Key)
        Require-True ($matches.Count -eq 1) "Expected exactly one Projects item for $($s.Key)"
        $item = Get-PnPListItem -List $projectList -Id $matches[0].Id
        $history = @(Find-ByKey $updatesList 'SyncUpdateKey' $s.HistoryKey)
        Require-True ($history.Count -le 1) "Duplicate history key: $($s.HistoryKey)"
        $plan = [pscustomobject]@{ Key=$s.Key; Id=$item.Id; Utc=$s.Utc; Values=$s.Values; Details=$s.Details; HistoryKey=$s.HistoryKey; HasHistory=($history.Count -eq 1); OldDate=$item['LastDevelopmentUpdate'] }
        if ($plan.HasHistory) {
            Verify-History (Get-PnPListItem -List $updatesList -Id $history[0].Id) $plan
        }
        if ($null -ne $plan.OldDate) {
            $old = Get-Utc $plan.OldDate
            Require-True ($s.Utc -ge $old) "Stale source timestamp: $($s.Key)"
            if ($s.Utc -eq $old) {
                Require-True (Same-Technical $item $s.Values) "Same timestamp but changed technical fields: $($s.Key)"
                Require-True ($plan.HasHistory) "Parent already synced but matching history missing: $($s.Key)"
                Write-Host "SKIP $($s.Key): unchanged"
                continue
            }
            if (Same-Technical $item $s.Values) {
                Require-True (-not $plan.HasHistory) "History exists for newer identical snapshot: $($s.Key); inspect before continuing."
                Write-Host "SKIP $($s.Key): no meaningful content change"
                continue
            }
        }
        $plans += $plan
        Write-Host "PLAN $($plan.Key) (ID $($plan.Id)): $(if ($plan.HasHistory) {'reuse history'} else {'create history'}); update technical fields only."
        Write-Host $plan.Details
    }
    if (-not $Apply) {
        Write-Host "PREVIEW: $($plans.Count) planned; zero writes."
        return
    }
    if ($plans.Count -eq 0) { Write-Host 'Nothing to sync.'; return }
    Require-True ((Read-Host 'Type SYNC to apply these changes to Personal Work Hub') -ceq 'SYNC') 'Apply cancelled; no writes.'
    foreach ($plan in $plans) {
        # Recheck after confirmation; single local operator only.
        $current = Get-PnPListItem -List $projectList -Id $plan.Id
        Require-True ((Get-Text $current['ProjectKey']) -ceq $plan.Key) 'Project identity changed.'
        Require-True ((Get-Text $current['LastDevelopmentUpdate']) -eq (Get-Text $plan.OldDate)) "Parent timestamp changed; preview again: $($plan.Key)"
        $existing = @(Find-ByKey $updatesList 'SyncUpdateKey' $plan.HistoryKey)
        Require-True ($existing.Count -le 1) 'Duplicate history key.'
        if ($existing.Count -eq 0) {
            $new = Add-PnPListItem -List $updatesList -Values @{
                Title="Technical update - $($plan.Key)"; Project=$plan.Id
                UpdateType='Progress'; UpdateSource='Codex'; Details=$plan.Details
                UpdateDate=$plan.Utc; SyncUpdateKey=$plan.HistoryKey
            }
            Require-True ($null -ne $new -and $new.Id -gt 0) 'History create outcome uncertain; inspect site.'
            $existing = @(Find-ByKey $updatesList 'SyncUpdateKey' $plan.HistoryKey)
            Require-True ($existing.Count -eq 1) 'History not verified; inspect site.'
        }
        Verify-History (Get-PnPListItem -List $updatesList -Id $existing[0].Id) $plan
        $write = @{}
        foreach ($name in $plan.Values.Keys) { $write[$name] = $plan.Values[$name] }
        $write['LastSynced'] = [datetime]::UtcNow
        $null = Set-PnPListItem -List $projectList -Identity $plan.Id -Values $write
        $after = Get-PnPListItem -List $projectList -Id $plan.Id
        Require-True ((Get-Utc $after['LastDevelopmentUpdate']) -eq $plan.Utc -and (Same-Technical $after $plan.Values) -and $null -ne $after['LastSynced']) "Parent verification failed: $($plan.Key); inspect site."
        Write-Host "SYNCED $($plan.Key) (ID $($plan.Id)); history verified." -ForegroundColor Green
    }
    Write-Host "Completed: $($plans.Count) synchronized."
} catch {
    Write-Warning "STOPPED: $($_.Exception.Message). No automatic write retry. Inspect the hub and retain the source snapshot."
    throw
} finally {
    if ($transcript) { Stop-Transcript | Out-Null }
    if ($null -ne $lock) { $lock.Dispose() }
}
