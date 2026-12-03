# Lints the homepage and Midas sub-pages (HTML structure + accessibility basics) in headless Chrome or Edge.
# Needs the dev server running (build\serve.ps1).  Usage:  powershell -ExecutionPolicy Bypass -File build\lint.ps1 [-Port 8080]
param([int]$Port = 8080)
$ErrorActionPreference = 'Stop'
$browser = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw 'Chrome or Edge is needed.' }
$tmpProfile = Join-Path $env:TEMP ('midas-lint-' + [guid]::NewGuid())
$ErrorActionPreference = 'Continue'
$dom = & $browser --headless=new --disable-gpu --no-first-run "--user-data-dir=$tmpProfile" --virtual-time-budget=15000 --dump-dom "http://localhost:$Port/build/lint.html" 2>$null | Out-String
$ErrorActionPreference = 'Stop'
Remove-Item -Recurse -Force $tmpProfile -ErrorAction SilentlyContinue
if ($dom -notmatch '(?s)id="out">(DONE.*?)</pre>') { throw 'Lint did not finish. Is the dev server running on port ' + $Port + '?' }
$report = [System.Net.WebUtility]::HtmlDecode($Matches[1])
Write-Output $report
if ($report -notmatch 'NO PROBLEMS') { exit 1 }
