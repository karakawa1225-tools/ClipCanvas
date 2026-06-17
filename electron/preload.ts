import { contextBridge, ipcRenderer } from 'electron'
import type { ClipboardItem, ClipboardItemInput, ClipboardItemType } from './types'

export interface ElectronAPI {
  platform: string
  getClipboardItems: (filterType?: ClipboardItemType | 'all') => Promise<ClipboardItem[]>
  getClipboardItem: (id: string) => Promise<ClipboardItem | null>
  createClipboardItem: (input: ClipboardItemInput) => Promise<ClipboardItem | null>
  updateClipboardTitle: (id: string, title: string) => Promise<ClipboardItem | null>
  updateClipboardContent: (id: string, content: string) => Promise<ClipboardItem | null>
  copyToClipboard: (id: string) => Promise<boolean>
  readSystemClipboardText: () => Promise<string>
  deleteClipboardItem: (id: string) => Promise<boolean>
  onClipboardItemAdded: (callback: (item: ClipboardItem) => void) => () => void
  onClipboardItemUpdated: (callback: (item: ClipboardItem) => void) => () => void
  onClipboardItemDeleted: (callback: (id: string) => void) => () => void
  registerShortcuts: (bindings: Record<string, string>) => Promise<void>
  onShortcutAction: (callback: (action: string) => void) => () => void
  quitApp: () => Promise<void>
}

const electronAPI: ElectronAPI = {
  platform: process.platform,
  getClipboardItems: (filterType) => ipcRenderer.invoke('clipboard:get-items', filterType),
  getClipboardItem: (id) => ipcRenderer.invoke('clipboard:get-item', id),
  createClipboardItem: (input) => ipcRenderer.invoke('clipboard:create', input),
  updateClipboardTitle: (id, title) => ipcRenderer.invoke('clipboard:update-title', id, title),
  updateClipboardContent: (id, content) => ipcRenderer.invoke('clipboard:update-content', id, content),
  copyToClipboard: (id) => ipcRenderer.invoke('clipboard:copy', id),
  readSystemClipboardText: () => ipcRenderer.invoke('clipboard:read-text'),
  deleteClipboardItem: (id) => ipcRenderer.invoke('clipboard:delete', id),
  onClipboardItemAdded: (callback) => {
    const listener = (_event: Electron.IpcRendererEvent, item: ClipboardItem) => {
      callback(item)
    }
    ipcRenderer.on('clipboard:item-added', listener)
    return () => {
      ipcRenderer.removeListener('clipboard:item-added', listener)
    }
  },
  onClipboardItemUpdated: (callback) => {
    const listener = (_event: Electron.IpcRendererEvent, item: ClipboardItem) => {
      callback(item)
    }
    ipcRenderer.on('clipboard:item-updated', listener)
    return () => {
      ipcRenderer.removeListener('clipboard:item-updated', listener)
    }
  },
  onClipboardItemDeleted: (callback) => {
    const listener = (_event: Electron.IpcRendererEvent, id: string) => {
      callback(id)
    }
    ipcRenderer.on('clipboard:item-deleted', listener)
    return () => {
      ipcRenderer.removeListener('clipboard:item-deleted', listener)
    }
  },
  registerShortcuts: (bindings) => ipcRenderer.invoke('shortcuts:register', bindings),
  onShortcutAction: (callback) => {
    const listener = (_event: Electron.IpcRendererEvent, action: string) => {
      callback(action)
    }
    ipcRenderer.on('shortcut:action', listener)
    return () => {
      ipcRenderer.removeListener('shortcut:action', listener)
    }
  },
  quitApp: () => ipcRenderer.invoke('app:quit'),
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)
