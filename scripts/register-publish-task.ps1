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

# Offset from the workflow's :07 UTC cron so the two triggers interleave and the
# gate is checked roughly every two hours.
$start = (Get-Date).Date.AddHours(2).AddMinutes(37)
$trigger = New-ScheduledTaskTrigger -Once -At $start -RepetitionInterval (New-TimeSpan -Hours 4)

$settings = New-ScheduledTaskSettingsSet `
  -StartWhenAvailable `
  -RunOnlyIfNetworkAvailable `
  -MultipleInstances IgnoreNew `
  -ExecutionTimeLimit (New-TimeSpan -Minutes 10)

Register-ScheduledTask `
  -TaskName $taskName `
  -Action $action `
  -Trigger $trigger `
  -Settings $settings `
  -Description 'Dispatches the PreYT publish workflow; GitHub cron drops ticks in private repos.' `
  -Force | Out-Null

$info = Get-ScheduledTask -TaskName $taskName
"Registered '$($info.TaskName)' state=$($info.State) next=$((Get-ScheduledTaskInfo -TaskName $taskName).NextRunTime)"
