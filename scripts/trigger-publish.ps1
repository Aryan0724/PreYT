# Dispatches the "Publish queued post" workflow.
#
# Why this exists: GitHub's cron scheduler is unreliable for private repos
# (ticks are dropped or arrive hours late, and a dropped tick leaves no run
# record). workflow_dispatch is synchronous, so a local Windows scheduled task
# calling this script is the dependable trigger. The workflow's own gate makes
# extra dispatches free: if no post is due, nothing is installed or built.
#
# Register the task with scripts/register-publish-task.ps1.

$ErrorActionPreference = 'Stop'

$repo = 'Aryan0724/yt-ml'
$workflow = 'publish-queued.yml'
$logDir = Join-Path $env:LOCALAPPDATA 'preyt-publisher'
$log = Join-Path $logDir 'trigger.log'

New-Item -ItemType Directory -Force -Path $logDir | Out-Null

$gh = 'C:\Program Files\GitHub CLI\gh.exe'
if (-not (Test-Path $gh)) {
  $cmd = Get-Command gh -ErrorAction SilentlyContinue
  if (-not $cmd) {
    Add-Content $log "$(Get-Date -Format s) ERROR gh not found on PATH"
    exit 1
  }
  $gh = $cmd.Source
}

# After a cold boot the network can take a minute. Waiting here is what turns a
# logon catch-up into a real dispatch instead of a logged ERROR.
for ($i = 0; $i -lt 12; $i++) {
  try {
    [void][System.Net.Dns]::GetHostAddresses('api.github.com')
    break
  } catch {
    Start-Sleep -Seconds 10
  }
}

$stamp = Get-Date -Format s

try {
  $out = & $gh workflow run $workflow --repo $repo --ref main 2>&1
  if ($LASTEXITCODE -ne 0) {
    Add-Content $log "$stamp ERROR exit=$LASTEXITCODE $out"
    exit $LASTEXITCODE
  }
  Add-Content $log "$stamp OK dispatched $out"
} catch {
  Add-Content $log "$stamp ERROR $($_.Exception.Message)"
  exit 1
}
