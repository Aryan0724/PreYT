# Registers the local fallback trigger for the publish workflow.
# Run once:  powershell -ExecutionPolicy Bypass -File scripts/register-publish-task.ps1
# Remove with:  Unregister-ScheduledTask -TaskName 'PreYT publish trigger' -Confirm:$false

$ErrorActionPreference = 'Stop'

$taskName = 'PreYT publish trigger'
$script = Join-Path $PSScriptRoot 'trigger-publish.ps1'
if (-not (Test-Path $script)) { throw "missing $script" }

$action = New-ScheduledTaskAction `
  -Execute 'powershell.exe' `
  -Argument "-NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"$script`""

# Runs every two hours so a dropped GitHub cron tick is recovered quickly.
# Anchored to :37 on even hours, and repeated indefinitely. The start is the
# next such slot, not "now + 2h", so re-registering does not shift the cadence.
$now = Get-Date
$start = $now.Date.AddMinutes(37)
while ($start -lt $now) { $start = $start.AddHours(2) }
$trigger = New-ScheduledTaskTrigger -Once -At $start -RepetitionInterval (New-TimeSpan -Hours 2)

# A machine that was off overnight misses every repetition. Logging in is the
# one event we can rely on, and the workflow gate makes the extra dispatch
# free: if no post is due, nothing is built or published.
$logon = New-ScheduledTaskTrigger -AtLogOn

$settings = New-ScheduledTaskSettingsSet `
  -StartWhenAvailable `
  -RunOnlyIfNetworkAvailable `
  -MultipleInstances IgnoreNew `
  -ExecutionTimeLimit (New-TimeSpan -Minutes 10)

Register-ScheduledTask `
  -TaskName $taskName `
  -Action $action `
  -Trigger @($trigger, $logon) `
  -Settings $settings `
  -Description 'Dispatches the PreYT publish workflow; GitHub cron drops ticks in private repos.' `
  -Force | Out-Null

$info = Get-ScheduledTask -TaskName $taskName
"Registered '$($info.TaskName)' state=$($info.State) next=$((Get-ScheduledTaskInfo -TaskName $taskName).NextRunTime)"
