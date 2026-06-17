export type ClipboardItemType = 'text' | 'code' | 'image'

export interface ClipboardItem {
  id: string
  title: string
  content: string
  type: ClipboardItemType
  metadata: string
  created_at: number
}

export interface ClipboardItemInput {
  title?: string
  content: string
  copyToClipboard?: boolean
  type?: 'text' | 'code'
}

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
  registerShortcuts: (bindings: import('./types/settings').ShortcutBindings) => Promise<void>
  onShortcutAction: (callback: (action: string) => void) => () => void
  quitApp: () => Promise<void>
}
