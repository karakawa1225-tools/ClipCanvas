# ClipCanvas を GitHub に公開するスクリプト
# 事前に一度だけ: gh auth login

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$gh = Get-Command gh -ErrorAction SilentlyContinue
if (-not $gh) {
  Write-Error 'GitHub CLI (gh) が見つかりません。winget install GitHub.cli でインストールしてください。'
}

gh auth status 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host 'GitHub にログインしてください:'
  gh auth login -h github.com -p https -w
}

$repoName = 'ClipCanvas'
$exists = gh repo view "karakawa1225-tools/$repoName" 2>$null
if ($LASTEXITCODE -eq 0) {
  Write-Host "リポジトリは既に存在します: https://github.com/karakawa1225-tools/$repoName"
  git remote get-url origin 2>$null
  if ($LASTEXITCODE -ne 0) {
    git remote add origin "https://github.com/karakawa1225-tools/$repoName.git"
  }
} else {
  gh repo create $repoName --public --source=. --remote=origin --description "直感操作のコピペワークスペース - Electron clipboard manager"
}

git push -u origin main
Write-Host ""
Write-Host "完了: https://github.com/karakawa1225-tools/$repoName"
