import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const buildDir = path.join(rootDir, 'build')
const iconPng = path.join(buildDir, 'icon.png')
const iconIco = path.join(buildDir, 'icon.ico')
const releaseExe = path.join(rootDir, 'release', 'win-unpacked', 'ClipCanvas.exe')
const launcherPath = path.join(rootDir, 'ClipCanvas-Launcher.cmd')
const desktopDir = path.join(process.env.USERPROFILE ?? '', 'Desktop')
const shortcutPath = path.join(desktopDir, 'ClipCanvas.lnk')

function runGenerateIcons() {
  const result = spawnSync(process.execPath, [path.join(rootDir, 'scripts', 'generate-icons.mjs')], {
    cwd: rootDir,
    stdio: 'inherit',
  })
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

if (!fs.existsSync(iconIco) || !fs.existsSync(iconPng)) {
  runGenerateIcons()
}

const useReleaseBuild = fs.existsSync(releaseExe)
let targetPath = useReleaseBuild ? releaseExe : launcherPath
let argumentsList = ''
let workingDirectory = useReleaseBuild ? path.dirname(releaseExe) : rootDir

if (!useReleaseBuild) {
  const launcherContent = `@echo off\r\nchcp 65001 >nul\r\ncd /d "${rootDir}"\r\nnpm run dev\r\n`
  fs.writeFileSync(launcherPath, launcherContent, 'utf8')
}

if (!fs.existsSync(targetPath)) {
  console.error(`[ClipCanvas] Launch target not found: ${targetPath}`)
  process.exit(1)
}

if (!fs.existsSync(desktopDir)) {
  console.error(`[ClipCanvas] Desktop folder not found: ${desktopDir}`)
  process.exit(1)
}

const psScript = `
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut(${JSON.stringify(shortcutPath)})
$shortcut.TargetPath = ${JSON.stringify(targetPath)}
$shortcut.Arguments = ${JSON.stringify(argumentsList)}
$shortcut.WorkingDirectory = ${JSON.stringify(workingDirectory)}
$shortcut.WindowStyle = 1
$shortcut.Description = 'ClipCanvas - 直感操作のコピペワークスペース'
$shortcut.IconLocation = ${JSON.stringify(`${iconIco},0`)}
$shortcut.Save()
`

const result = spawnSync(
  'powershell',
  ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript],
  { stdio: 'inherit' },
)

if (result.status !== 0) {
  console.error('[ClipCanvas] Failed to create desktop shortcut.')
  process.exit(result.status ?? 1)
}

console.log(`[ClipCanvas] Desktop shortcut created: ${shortcutPath}`)
console.log(
  useReleaseBuild
    ? '[ClipCanvas] Shortcut launches the packaged ClipCanvas app.'
    : '[ClipCanvas] Shortcut launches ClipCanvas in development mode.',
)
