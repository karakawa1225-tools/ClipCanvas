export type ClipboardItemType = 'text' | 'code' | 'image'

export interface ClipboardItem {
  id: string
  title: string
  content: string
  type: ClipboardItemType
  metadata: string
  created_at: number
}

export interface ClipboardItemMetadata {
  language?: string
  mimeType?: string
  preview?: string
  [key: string]: unknown
}

export interface ClipboardItemInput {
  title?: string
  content: string
  copyToClipboard?: boolean
  type?: 'text' | 'code'
}
