# Builds every generated page (index.html, product/, customers/, resources/, security/) on Windows without Node.
# Runs the same renderer Netlify uses (build/render.mjs) inside headless Chrome or Edge.
# Usage:  powershell -ExecutionPolicy Bypass -File build\build.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$browsers = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
)
$browser = $browsers | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw 'Chrome or Edge is needed to build without Node.' }

$page = 'file:///' + ((Join-Path $PSScriptRoot 'build.html') -replace '\\', '/')
$tmpProfile = Join-Path $env:TEMP ('midas-build-' + [guid]::NewGuid())
# The browser logs harmless warnings on stderr; PowerShell 5.1 would treat them as fatal under 'Stop'.
$ErrorActionPreference = 'Continue'
$dom = & $browser --headless=new --disable-gpu --no-first-run --allow-file-access-from-files "--user-data-dir=$tmpProfile" --virtual-time-budget=15000 --dump-dom $page 2>$null | Out-String
$ErrorActionPreference = 'Stop'
Remove-Item -Recurse -Force $tmpProfile -ErrorAction SilentlyContinue

if ($dom -match 'id="out">ERROR:([^<]*)') { throw ('Build failed: ' + [System.Net.WebUtility]::HtmlDecode($Matches[1].Trim())) }
if ($dom -notmatch '(?s)id="out">OK\r?\n(.*?)</pre>') { throw 'Build failed: the renderer produced no output.' }
foreach ($line in ($Matches[1] -split "`n")) {
  $parts = $line.Trim() -split "`t"
  if ($parts.Count -ne 2) { continue }
  $dest = Join-Path $root ($parts[0] -replace '/', '\')
  New-Item -ItemType Directory -Force (Split-Path -Parent $dest) | Out-Null
  $bytes = [Convert]::FromBase64String($parts[1])
  [IO.File]::WriteAllBytes($dest, $bytes)
  Write-Output ($parts[0] + " written (" + $bytes.Length + " bytes)")
}
