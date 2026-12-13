[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$ProjectPath
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$bundleRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$targetRoot = (Resolve-Path -LiteralPath $ProjectPath).Path
$packagePath = Join-Path $targetRoot 'package.json'
if (-not (Test-Path -LiteralPath $packagePath -PathType Leaf)) {
    throw 'Choose the existing IftarBalance project folder containing package.json.'
}
$package = Get-Content -LiteralPath $packagePath -Raw | ConvertFrom-Json
if ($package.name -ne 'iftarbalance') { throw 'Target package is not IftarBalance. No files were copied.' }
$null = Get-Command node -ErrorAction Stop
$null = Get-Command npm.cmd -ErrorAction Stop
$nodeMajor = [int]((& node --version).TrimStart('v').Split('.')[0])
if ($nodeMajor -lt 22) { throw 'Node.js 22.13 or later is required.' }
$version = (& node -p 'process.versions.node').Split('.')
if ($nodeMajor -eq 22 -and [int]$version[1] -lt 13) { throw 'Upgrade Node.js to 22.13 or later.' }

if ($bundleRoot -ne $targetRoot) {
    # A sibling backup preserves the files to be overwritten. No deletion or Git command runs.
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $backupRoot = Join-Path (Split-Path $targetRoot -Parent) ('IftarBalance-backup-' + $stamp + '-' + [guid]::NewGuid().ToString('N').Substring(0, 6))
    New-Item -ItemType Directory -Path $backupRoot | Out-Null
    $files = Get-ChildItem -LiteralPath $bundleRoot -Recurse -File -Force | Where-Object {
        $relative = $_.FullName.Substring($bundleRoot.Length + 1)
        $relative -notmatch '(^|[\\/])(\.git|\.data|node_modules|\.env(?:\..*)?)([\\/]|$)'
    }
    foreach ($file in $files) {
        $relative = $file.FullName.Substring($bundleRoot.Length + 1)
        $existing = Join-Path $targetRoot $relative
        if (Test-Path -LiteralPath $existing -PathType Leaf) {
            $saved = Join-Path $backupRoot $relative
            New-Item -ItemType Directory -Path (Split-Path $saved -Parent) -Force | Out-Null
            Copy-Item -LiteralPath $existing -Destination $saved
        }
    }
    Push-Location $targetRoot
    try {
        $databasePath = if ($env:DB_PATH) { $env:DB_PATH } else { Join-Path $targetRoot '.data\iftarbalance.sqlite' }
        if (Test-Path -LiteralPath $databasePath -PathType Leaf) {
            & node (Join-Path $bundleRoot 'scripts\backup.mjs') (Join-Path $backupRoot 'database.sqlite')
            if ($LASTEXITCODE -ne 0) { throw 'Database backup failed. No release files were copied.' }
        }
    } finally { Pop-Location }
    foreach ($file in $files) {
        $relative = $file.FullName.Substring($bundleRoot.Length + 1)
        $destination = Join-Path $targetRoot $relative
        New-Item -ItemType Directory -Path (Split-Path $destination -Parent) -Force | Out-Null
        Copy-Item -LiteralPath $file.FullName -Destination $destination -Force
    }
    Write-Host ('Previous source backup: ' + $backupRoot)
}
Push-Location $targetRoot
try {
    & npm.cmd ci
    if ($LASTEXITCODE -ne 0) { throw 'Dependency check failed. Review the output before starting the server.' }
    & npm.cmd test
    if ($LASTEXITCODE -ne 0) { throw 'Verification failed. Review the output and source backup before publishing.' }
} finally { Pop-Location }
Write-Host 'Update verified. Review git diff, then start the server and check /demo. Nothing was pushed or deployed.'
