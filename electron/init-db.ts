import path from 'node:path'
import { closeDatabase, getDbPath, initDatabase, SCHEMA_SQL, toFileUrl } from './db'

const isDev = process.env.NODE_ENV === 'development'

async function main() {
  const dbPath = path.join(process.cwd(), 'local.db')

  console.log('ClipCanvas DB init')
  console.log('------------------')
  console.log(`Target: ${dbPath}`)
  console.log(`URL:    ${toFileUrl(dbPath)}`)
  console.log('')
  console.log('Schema:')
  console.log(SCHEMA_SQL.trim())
  console.log('')

  const db = await initDatabase(dbPath)
  const tables = await db.execute(
    "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
  )

  console.log('Tables created:')
  for (const row of tables.rows) {
    console.log(`  - ${row.name}`)
  }

  const columns = await db.execute('PRAGMA table_info(clipboard_items)')
  console.log('')
  console.log('clipboard_items columns:')
  for (const row of columns.rows) {
    console.log(`  - ${row.name} (${row.type})`)
  }

  closeDatabase()
  console.log('')
  console.log('Done.')
}

main().catch((error) => {
  console.error('Failed to initialize database:', error)
  process.exit(1)
})
