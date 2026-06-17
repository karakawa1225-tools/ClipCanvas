# Publish ClipCanvas to GitHub (requires: gh auth login)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$ghExe = 'C:\Program Files\GitHub CLI\gh.exe'
if (-not (Test-Path $ghExe)) {
  $ghCmd = Get-Command gh -ErrorAction SilentlyContinue
  if ($ghCmd) { $ghExe = $ghCmd.Source } else {
    throw 'GitHub CLI not found. Install with: winget install GitHub.cli'
  }
}

& $ghExe auth status 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host 'GitHub CLI login required:'
  & $ghExe auth login -h github.com -p https -w
}

$owner = 'karakawa1225-tools'
$repoName = 'ClipCanvas'
$fullName = "$owner/$repoName"

& $ghExe repo view $fullName 2>$null
if ($LASTEXITCODE -eq 0) {
  Write-Host "Repository exists: https://github.com/$fullName"
  git remote get-url origin 2>$null
  if ($LASTEXITCODE -ne 0) {
    git remote add origin "https://github.com/$fullName.git"
  }
} else {
  & $ghExe repo create $repoName --public --source=. --remote=origin --description 'ClipCanvas - clipboard manager'
}

git push -u origin main
Write-Host ''
Write-Host "Done: https://github.com/$fullName"
