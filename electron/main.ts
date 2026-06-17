import { app, BrowserWindow, ipcMain } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { closeDatabase, getDbPath, initDatabase } from './db'
import { startClipboardServices, stopClipboardServices } from './ipc'
import { registerGlobalShortcuts, unregisterGlobalShortcuts } from './shortcuts'
import type { ClipboardItem } from './types'

const isDev = process.env.NODE_ENV === 'development'

// npm スクリプト経由起動時、Windows では stdin が閉じると Electron が即終了する
if (process.platform === 'win32') {
  process.stdin.resume()
}

let mainWindow: BrowserWindow | null = null

function broadcastClipboardEvent(channel: string, payload: unknown): void {
  for (const window of BrowserWindow.getAllWindows()) {
    window.webContents.send(channel, payload)
  }
}

function notifyClipboardUpdate(item: ClipboardItem): void {
  broadcastClipboardEvent('clipboard:item-added', item)
}

function notifyClipboardItemUpdated(item: ClipboardItem): void {
  broadcastClipboardEvent('clipboard:item-updated', item)
}

function notifyClipboardItemDeleted(id: string): void {
  broadcastClipboardEvent('clipboard:item-deleted', id)
}

function focusMainWindow(): void {
  if (!mainWindow) return
  if (mainWindow.isMinimized()) {
    mainWindow.restore()
  }
  mainWindow.show()
  mainWindow.focus()
}

function registerShortcutIpc(): void {
  ipcMain.handle('app:quit', () => {
    app.quit()
  })

  ipcMain.handle('shortcuts:register', (_event, bindings: Record<string, string>) => {
    registerGlobalShortcuts(bindings, (action) => {
      if (action === 'showApp') {
        focusMainWindow()
        return
      }

      focusMainWindow()
      mainWindow?.webContents.send('shortcut:action', action)
    })
  })
}

function unregisterShortcutIpc(): void {
  ipcMain.removeHandler('app:quit')
  ipcMain.removeHandler('shortcuts:register')
}

function getAppIconPath(): string {
  const devIcon = path.join(process.cwd(), 'build', 'icon.png')
  const packagedIcon = path.join(process.resourcesPath, 'build', 'icon.png')
  if (isDev && fs.existsSync(devIcon)) {
    return devIcon
  }
  if (fs.existsSync(packagedIcon)) {
    return packagedIcon
  }
  return devIcon
}
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    title: 'ClipCanvas',
    icon: getAppIconPath(),
    backgroundColor: '#f8fafc',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    const devUrl = 'http://localhost:5173'
    const loadDevUrl = (attempt = 1) => {
      void mainWindow?.loadURL(devUrl).catch(() => {
        if (attempt < 10) {
          setTimeout(() => loadDevUrl(attempt + 1), 500)
        }
      })
    }
    loadDevUrl()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(async () => {
  const dbPath = getDbPath(isDev ? process.cwd() : path.dirname(app.getPath('exe')))
  await initDatabase(dbPath)
  console.log(`[ClipCanvas] Database ready: ${dbPath}`)

  startClipboardServices({
    onItemAdded: notifyClipboardUpdate,
    onItemUpdated: notifyClipboardItemUpdated,
    onItemDeleted: notifyClipboardItemDeleted,
  })
  registerShortcutIpc()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('will-quit', () => {
  unregisterGlobalShortcuts()
  unregisterShortcutIpc()
  stopClipboardServices()
  closeDatabase()
})
