import { ipcMain } from 'electron'
import { saveClipboardItem, trimExcessClipboardItems, MAX_CLIPBOARD_ITEMS } from './clipboard-repository'
import { buildTextMetadata, detectContentType } from './clipboard-utils'
import { getDatabase } from './db'
import {
  startClipboardMonitor,
  stopClipboardMonitor,
  readSystemClipboardText,
  writeImageToClipboard,
  writeTextToClipboard,
} from './clipboard-monitor'
import type {
  ClipboardItem,
  ClipboardItemInput,
  ClipboardItemType,
} from './types'

interface ClipboardServiceEvents {
  onItemAdded?: (item: ClipboardItem) => void
  onItemUpdated?: (item: ClipboardItem) => void
  onItemDeleted?: (id: string) => void
}

function mapRow(row: Record<string, unknown>): ClipboardItem {
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    content: String(row.content),
    type: row.type as ClipboardItemType,
    metadata: String(row.metadata),
    created_at: Number(row.created_at),
  }
}

const SELECT_FIELDS = 'id, title, content, type, metadata, created_at'

export function registerIpcHandlers(events: ClipboardServiceEvents = {}): void {
  ipcMain.handle('clipboard:get-items', async (_event, filterType?: ClipboardItemType | 'all') => {
    const db = getDatabase()
    const sql =
      filterType && filterType !== 'all'
        ? `SELECT ${SELECT_FIELDS}
           FROM clipboard_items
           WHERE type = ?
           ORDER BY created_at DESC
           LIMIT ${MAX_CLIPBOARD_ITEMS}`
        : `SELECT ${SELECT_FIELDS}
           FROM clipboard_items
           ORDER BY created_at DESC
           LIMIT ${MAX_CLIPBOARD_ITEMS}`

    const args = filterType && filterType !== 'all' ? [filterType] : []
    const result = await db.execute({ sql, args })

    return result.rows.map((row) => mapRow(row as Record<string, unknown>)) satisfies ClipboardItem[]
  })

  ipcMain.handle('clipboard:get-item', async (_event, id: string) => {
    const db = getDatabase()
    const result = await db.execute({
      sql: `SELECT ${SELECT_FIELDS} FROM clipboard_items WHERE id = ?`,
      args: [id],
    })

    const row = result.rows[0]
    if (!row) {
      return null
    }

    return mapRow(row as Record<string, unknown>)
  })

  ipcMain.handle('clipboard:create', async (_event, input: ClipboardItemInput) => {
    const trimmed = input.content.trim()
    if (!trimmed) {
      return null
    }

    const title = (input.title ?? '').trim()
    const type = input.type ?? detectContentType(trimmed)
    const metadata = buildTextMetadata(trimmed, type)
    const { item, deletedIds } = await saveClipboardItem(trimmed, type, metadata, title)

    if (input.copyToClipboard !== false) {
      writeTextToClipboard(trimmed)
    }

    for (const id of deletedIds) {
      events.onItemDeleted?.(id)
    }
    events.onItemAdded?.(item)
    return item
  })

  ipcMain.handle('clipboard:update-title', async (_event, id: string, title: string) => {
    const db = getDatabase()
    const existing = await db.execute({
      sql: `SELECT ${SELECT_FIELDS} FROM clipboard_items WHERE id = ?`,
      args: [id],
    })

    const row = existing.rows[0]
    if (!row) {
      return null
    }

    const trimmedTitle = title.trim()

    await db.execute({
      sql: `UPDATE clipboard_items SET title = ? WHERE id = ?`,
      args: [trimmedTitle, id],
    })

    const refreshed = await db.execute({
      sql: `SELECT ${SELECT_FIELDS} FROM clipboard_items WHERE id = ?`,
      args: [id],
    })

    const refreshedRow = refreshed.rows[0]
    if (!refreshedRow) {
      return null
    }

    const updated = mapRow(refreshedRow as Record<string, unknown>)

    events.onItemUpdated?.(updated)
    return updated
  })

  ipcMain.handle('clipboard:update-content', async (_event, id: string, content: string) => {
      const db = getDatabase()
      const existing = await db.execute({
        sql: `SELECT ${SELECT_FIELDS} FROM clipboard_items WHERE id = ?`,
        args: [id],
      })

      const row = existing.rows[0]
      if (!row) {
        return null
      }

      const currentType = String(row.type) as ClipboardItemType
      if (currentType === 'image') {
        return null
      }

      const trimmed = content.trim()
      if (!trimmed) {
        return null
      }

      const title = String(row.title ?? '')
      const type = detectContentType(trimmed)
      const metadata = JSON.stringify(buildTextMetadata(trimmed, type))

      await db.execute({
        sql: `UPDATE clipboard_items SET content = ?, type = ?, metadata = ? WHERE id = ?`,
        args: [trimmed, type, metadata, id],
      })

      const updated: ClipboardItem = {
        id,
        title,
        content: trimmed,
        type,
        metadata,
        created_at: Number(row.created_at),
      }

      events.onItemUpdated?.(updated)
      return updated
    },
  )

  ipcMain.handle('clipboard:read-text', async () => readSystemClipboardText())

  ipcMain.handle('clipboard:copy', async (_event, id: string) => {
    const db = getDatabase()
    const result = await db.execute({
      sql: `SELECT content, type FROM clipboard_items WHERE id = ?`,
      args: [id],
    })

    const row = result.rows[0]
    if (!row) {
      return false
    }

    const content = String(row.content)
    const type = String(row.type)

    if (type === 'image') {
      writeImageToClipboard(content)
    } else {
      writeTextToClipboard(content)
    }

    return true
  })

  ipcMain.handle('clipboard:delete', async (_event, id: string) => {
    const db = getDatabase()
    await db.execute({
      sql: `DELETE FROM clipboard_items WHERE id = ?`,
      args: [id],
    })
    events.onItemDeleted?.(id)
    return true
  })
}

export function startClipboardServices(events: ClipboardServiceEvents = {}): void {
  registerIpcHandlers(events)
  void trimExcessClipboardItems().then((deletedIds) => {
    for (const id of deletedIds) {
      events.onItemDeleted?.(id)
    }
  })
  startClipboardMonitor(events.onItemAdded, events.onItemDeleted)
}

export function stopClipboardServices(): void {
  stopClipboardMonitor()
  ipcMain.removeHandler('clipboard:get-items')
  ipcMain.removeHandler('clipboard:get-item')
  ipcMain.removeHandler('clipboard:create')
  ipcMain.removeHandler('clipboard:update-title')
  ipcMain.removeHandler('clipboard:update-content')
  ipcMain.removeHandler('clipboard:read-text')
  ipcMain.removeHandler('clipboard:copy')
  ipcMain.removeHandler('clipboard:delete')
}
