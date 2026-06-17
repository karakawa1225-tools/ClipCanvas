import { useCallback, useEffect, useState } from 'react'
import { getElectronAPI } from './electron'

interface ContextMenuState {
  x: number
  y: number
  target: HTMLTextAreaElement | HTMLInputElement
}

export function useContextPaste(
  value: string,
  onValueChange: (value: string) => void,
) {
  const [menu, setMenu] = useState<ContextMenuState | null>(null)

  const handleContextMenu = useCallback(
    (event: React.MouseEvent, target: HTMLTextAreaElement | HTMLInputElement) => {
      event.preventDefault()
      setMenu({ x: event.clientX, y: event.clientY, target })
    },
    [],
  )

  const pasteFromClipboard = useCallback(async () => {
    if (!menu) return

    const api = getElectronAPI()
    const text = api ? await api.readSystemClipboardText() : ''
    if (!text) {
      setMenu(null)
      return
    }

    const { target } = menu
    const start = target.selectionStart ?? value.length
    const end = target.selectionEnd ?? value.length
    const next = value.slice(0, start) + text + value.slice(end)
    onValueChange(next)
    setMenu(null)

    requestAnimationFrame(() => {
      const cursor = start + text.length
      target.focus()
      target.setSelectionRange(cursor, cursor)
    })
  }, [menu, onValueChange, value])

  useEffect(() => {
    if (!menu) return

    const close = () => setMenu(null)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    window.addEventListener('click', close)
    window.addEventListener('scroll', close, true)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('click', close)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menu])

  return { menu, handleContextMenu, pasteFromClipboard }
}

interface ContextPasteMenuProps {
  x: number
  y: number
  onPaste: () => void
}

export function ContextPasteMenu({ x, y, onPaste }: ContextPasteMenuProps) {
  return (
    <div
      className="fixed z-50 min-w-32 rounded-xl border border-canvas-border bg-canvas-surface py-1 shadow-lg"
      style={{ left: x, top: y }}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => void onPaste()}
        className="flex w-full items-center px-4 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-canvas-accent-light hover:text-canvas-accent"
      >
        貼り付け
      </button>
    </div>
  )
}
