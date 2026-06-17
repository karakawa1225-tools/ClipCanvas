export function formatClipNumber(index: number): string {
  return String(Math.min(index + 1, 100)).padStart(3, '0')
}

export function buildClipNumberMap(items: Array<{ id: string }>): Map<string, string> {
  const map = new Map<string, string>()
  items.slice(0, 100).forEach((item, index) => {
    map.set(item.id, formatClipNumber(index))
  })
  return map
}
