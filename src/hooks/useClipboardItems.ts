import { useCallback, useEffect, useState } from 'react'
import { getElectronAPI } from '../lib/electron'
import { navFilterToType, type NavFilter } from '../lib/utils'
import type { ClipboardItem } from '../types'

export function useClipboardItems(activeFilter: NavFilter) {
  const [items, setItems] = useState<ClipboardItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const filterType = navFilterToType(activeFilter)

  const loadItems = useCallback(async () => {
    const api = getElectronAPI()
    if (!api) {
      setError('Electron API が利用できません。npm run dev で起動してください。')
      setItems([])
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const data = await api.getClipboardItems(filterType)
      setItems(data)
      setError(null)
    } catch {
      setError('クリップボード履歴の読み込みに失敗しました。')
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [filterType])

  useEffect(() => {
    void loadItems()
  }, [loadItems])

  useEffect(() => {
    const api = getElectronAPI()
    if (!api) {
      return
    }

    const unsubscribeAdded = api.onClipboardItemAdded((item) => {
      if (filterType !== 'all' && item.type !== filterType) {
        return
      }

      setItems((prev) => {
        if (prev.some((entry) => entry.id === item.id)) {
          return prev
        }
        return [item, ...prev]
      })
    })

    const unsubscribeUpdated = api.onClipboardItemUpdated((item) => {
      setItems((prev) => {
        const index = prev.findIndex((entry) => entry.id === item.id)
        if (index === -1) {
          if (filterType !== 'all' && item.type !== filterType) {
            return prev
          }
          return [item, ...prev]
        }

        if (filterType !== 'all' && item.type !== filterType) {
          return prev.filter((entry) => entry.id !== item.id)
        }

        const next = [...prev]
        next[index] = item
        return next
      })
    })

    const unsubscribeDeleted = api.onClipboardItemDeleted((id) => {
      setItems((prev) => prev.filter((entry) => entry.id !== id))
    })

    return () => {
      unsubscribeAdded()
      unsubscribeUpdated()
      unsubscribeDeleted()
    }
  }, [filterType])

  const updateItem = useCallback((item: ClipboardItem) => {
    setItems((prev) => {
      const index = prev.findIndex((entry) => entry.id === item.id)
      if (index === -1) {
        if (filterType !== 'all' && item.type !== filterType) {
          return prev
        }
        return [item, ...prev]
      }

      if (filterType !== 'all' && item.type !== filterType) {
        return prev.filter((entry) => entry.id !== item.id)
      }

      const next = [...prev]
      next[index] = item
      return next
    })
  }, [filterType])

  return { items, loading, error, reload: loadItems, updateItem }
}
