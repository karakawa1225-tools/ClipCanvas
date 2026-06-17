export type NavFilter = 'home' | 'text' | 'media' | 'code'

export function navFilterToType(filter: NavFilter): 'all' | 'text' | 'code' | 'image' {
  switch (filter) {
    case 'text':
      return 'text'
    case 'code':
      return 'code'
    case 'media':
      return 'image'
    default:
      return 'all'
  }
}

export function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp
  const minutes = Math.floor(diff / 60000)

  if (minutes < 1) return 'たった今'
  if (minutes < 60) return `${minutes}分前`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}時間前`

  const days = Math.floor(hours / 24)
  return `${days}日前`
}

export function parseMetadata(metadata: string): { preview?: string; language?: string; mimeType?: string } {
  try {
    return JSON.parse(metadata) as { preview?: string; language?: string; mimeType?: string }
  } catch {
    return {}
  }
}

export function getItemPreview(item: { content: string; type: string; metadata: string; title?: string }): string {
  const meta = parseMetadata(item.metadata)
  if (meta.preview) return meta.preview

  if (item.type === 'image') return '画像クリップ'
  return item.content.replace(/\s+/g, ' ').slice(0, 80)
}

export function filterItemsBySearch<T extends { content: string; type: string; metadata: string; title?: string }>(
  items: T[],
  query: string,
): T[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return items

  return items.filter((item) => {
    const meta = parseMetadata(item.metadata)
    const haystack = [
      item.title,
      item.content,
      item.type,
      meta.preview,
      meta.language,
      meta.mimeType,
      getItemPreview(item),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return haystack.includes(normalized)
  })
}
