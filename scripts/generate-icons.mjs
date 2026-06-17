import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pngToIco from 'png-to-ico'
import sharp from 'sharp'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const buildDir = path.join(rootDir, 'build')
const publicDir = path.join(rootDir, 'public')
const sourceIcon = path.join(buildDir, 'icon.png')
const normalizedIcon = path.join(buildDir, 'icon-normalized.png')
const icoPath = path.join(buildDir, 'icon.ico')

if (!fs.existsSync(sourceIcon)) {
  console.error(`[ClipCanvas] Icon source not found: ${sourceIcon}`)
  process.exit(1)
}

fs.mkdirSync(buildDir, { recursive: true })
fs.mkdirSync(publicDir, { recursive: true })

await sharp(sourceIcon)
  .resize(512, 512, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
  .png()
  .toFile(normalizedIcon)

fs.copyFileSync(normalizedIcon, path.join(publicDir, 'icon.png'))

const icoBuffer = await pngToIco(normalizedIcon)
fs.writeFileSync(icoPath, icoBuffer)

console.log(`[ClipCanvas] Generated ${icoPath}`)
console.log(`[ClipCanvas] Copied icon to public/icon.png`)
