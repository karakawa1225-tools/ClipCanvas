import { createClient, type Client } from '@libsql/client'
import path from 'node:path'

let client: Client | null = null

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS clipboard_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('text', 'code', 'image')),
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_clipboard_items_created_at
  ON clipboard_items (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_clipboard_items_type
  ON clipboard_items (type);
`

async function runMigrations(db: Client): Promise<void> {
  const columns = await db.execute('PRAGMA table_info(clipboard_items)')
  const hasTitle = columns.rows.some((row) => row.name === 'title')

  if (!hasTitle) {
    await db.execute(`ALTER TABLE clipboard_items ADD COLUMN title TEXT NOT NULL DEFAULT ''`)
  }
}

export function getDbPath(rootDir: string = process.cwd()): string {
  return path.join(rootDir, 'local.db')
}

export function toFileUrl(dbPath: string): string {
  const normalized = dbPath.replace(/\\/g, '/')
  return normalized.startsWith('/') ? `file:${normalized}` : `file:${normalized}`
}

export function createDbClient(dbPath: string): Client {
  return createClient({ url: toFileUrl(dbPath) })
}

export async function initDatabase(dbPath?: string): Promise<Client> {
  if (client) {
    return client
  }

  const resolvedPath = dbPath ?? getDbPath()
  client = createDbClient(resolvedPath)
  await client.executeMultiple(SCHEMA_SQL)
  await runMigrations(client)

  return client
}

export function getDatabase(): Client {
  if (!client) {
    throw new Error('Database is not initialized. Call initDatabase() first.')
  }
  return client
}

export function closeDatabase(): void {
  client?.close()
  client = null
}
