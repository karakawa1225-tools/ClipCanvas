import { randomUUID } from 'node:crypto'
import { getDatabase } from './db'
import type { ClipboardItem, ClipboardItemMetadata, ClipboardItemType } from './types'

export const MAX_CLIPBOARD_ITEMS = 100

export async function isDuplicate(content: string): Promise<boolean> {
  const db = getDatabase()
  const result = await db.execute({
    sql: `SELECT content FROM clipboard_items ORDER BY created_at DESC LIMIT 1`,
  })

  const latest = result.rows[0]?.content
  return typeof latest === 'string' && latest === content
}

export async function trimExcessClipboardItems(): Promise<string[]> {
  const db = getDatabase()
  const countResult = await db.execute({
    sql: `SELECT COUNT(*) AS count FROM clipboard_items`,
  })
  const count = Number(countResult.rows[0]?.count ?? 0)
  if (count <= MAX_CLIPBOARD_ITEMS) {
    return []
  }

  const excess = count - MAX_CLIPBOARD_ITEMS
  const oldResult = await db.execute({
    sql: `SELECT id FROM clipboard_items ORDER BY created_at ASC LIMIT ?`,
    args: [excess],
  })
  const ids = oldResult.rows.map((row) => String(row.id))
  if (ids.length === 0) {
    return []
  }

  const placeholders = ids.map(() => '?').join(', ')
  await db.execute({
    sql: `DELETE FROM clipboard_items WHERE id IN (${placeholders})`,
    args: ids,
  })

  return ids
}

export async function saveClipboardItem(
  content: string,
  type: ClipboardItemType,
  metadata: ClipboardItemMetadata,
  title = '',
): Promise<{ item: ClipboardItem; deletedIds: string[] }> {
  const db = getDatabase()
  const item: ClipboardItem = {
    id: randomUUID(),
    title,
    content,
    type,
    metadata: JSON.stringify(metadata),
    created_at: Date.now(),
  }

  await db.execute({
    sql: `INSERT INTO clipboard_items (id, title, content, type, metadata, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    args: [item.id, item.title, item.content, item.type, item.metadata, item.created_at],
  })

  const deletedIds = await trimExcessClipboardItems()
  return { item, deletedIds }
}
