import { clipboard, nativeImage } from 'electron'
import {
  buildImageMetadata,
  buildTextMetadata,
  detectContentType,
  hashBuffer,
} from './clipboard-utils'
import { isDuplicate, saveClipboardItem } from './clipboard-repository'
import type { ClipboardItem } from './types'

const POLL_INTERVAL_MS = 500

let monitorTimer: NodeJS.Timeout | null = null
let onItemDeletedCallback: ((id: string) => void) | undefined
let lastText = ''
let lastImageHash = ''
let skipNextText = false
let skipNextImage = false

function readClipboardText(): string {
  return clipboard.readText().trim()
}

export function readSystemClipboardText(): string {
  return readClipboardText()
}

function readClipboardImageHash(): string {
  const image = clipboard.readImage()
  if (image.isEmpty()) {
    return ''
  }
  return hashBuffer(image.toPNG())
}

function readClipboardImageBase64(): string {
  const image = clipboard.readImage()
  if (image.isEmpty()) {
    return ''
  }
  return image.toPNG().toString('base64')
}

function notifyTrimmed(deletedIds: string[]): void {
  for (const id of deletedIds) {
    onItemDeletedCallback?.(id)
  }
}

async function handleTextChange(text: string): Promise<ClipboardItem | null> {
  if (!text || text === lastText) {
    return null
  }

  if (skipNextText) {
    skipNextText = false
    lastText = text
    return null
  }

  lastText = text

  if (await isDuplicate(text)) {
    return null
  }

  const type = detectContentType(text)
  const metadata = buildTextMetadata(text, type)
  const { item, deletedIds } = await saveClipboardItem(text, type, metadata)
  notifyTrimmed(deletedIds)

  console.log(`[ClipCanvas] Saved ${type} clip (${text.length} chars)`)
  return item
}

async function handleImageChange(imageHash: string): Promise<ClipboardItem | null> {
  if (!imageHash || imageHash === lastImageHash) {
    return null
  }

  if (skipNextImage) {
    skipNextImage = false
    lastImageHash = imageHash
    return null
  }

  const base64 = readClipboardImageBase64()
  if (!base64) {
    return null
  }

  lastImageHash = imageHash

  if (await isDuplicate(base64)) {
    return null
  }

  const metadata = buildImageMetadata(base64)
  const { item, deletedIds } = await saveClipboardItem(base64, 'image', metadata)
  notifyTrimmed(deletedIds)

  console.log('[ClipCanvas] Saved image clip')
  return item
}

async function pollClipboard(
  onItemSaved?: (item: ClipboardItem) => void,
): Promise<void> {
  const imageHash = readClipboardImageHash()
  if (imageHash) {
    const imageItem = await handleImageChange(imageHash)
    if (imageItem) {
      onItemSaved?.(imageItem)
      return
    }
  }

  const text = readClipboardText()
  if (text) {
    const textItem = await handleTextChange(text)
    if (textItem) {
      onItemSaved?.(textItem)
    }
  }
}

export function seedClipboardState(): void {
  lastText = readClipboardText()
  lastImageHash = readClipboardImageHash()
}

export function startClipboardMonitor(
  onItemSaved?: (item: ClipboardItem) => void,
  onItemDeleted?: (id: string) => void,
): void {
  if (monitorTimer) {
    return
  }

  onItemDeletedCallback = onItemDeleted

  seedClipboardState()
  console.log('[ClipCanvas] Clipboard monitor started')

  monitorTimer = setInterval(() => {
    void pollClipboard(onItemSaved)
  }, POLL_INTERVAL_MS)
}

export function stopClipboardMonitor(): void {
  if (monitorTimer) {
    clearInterval(monitorTimer)
    monitorTimer = null
    console.log('[ClipCanvas] Clipboard monitor stopped')
  }
}

export function ignoreNextClipboardChange(type: 'text' | 'image' = 'text'): void {
  if (type === 'image') {
    skipNextImage = true
    return
  }
  skipNextText = true
}

export function writeTextToClipboard(text: string): void {
  ignoreNextClipboardChange('text')
  clipboard.writeText(text)
  lastText = text.trim()
}

export function writeImageToClipboard(base64: string): void {
  ignoreNextClipboardChange('image')
  const image = nativeImage.createFromBuffer(Buffer.from(base64, 'base64'))
  clipboard.writeImage(image)
  lastImageHash = hashBuffer(image.toPNG())
}
