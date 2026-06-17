import { useEffect } from 'react'
import { matchesShortcut } from '../lib/settings'
import { getElectronAPI } from '../lib/electron'
import type { AppSettings, ShortcutAction } from '../types/settings'

const IN_APP_ACTIONS: ShortcutAction[] = [
  'openSettings',
  'openGuide',
  'goBack',
  'newClip',
  'focusSearch',
  'copySelected',
  'pasteFromClipboard',
  'deleteSelected',
  'goHome',
]

const TYPING_ALLOWED_ACTIONS: ShortcutAction[] = ['openSettings']

export function useAppShortcuts(
  shortcuts: AppSettings['shortcuts'],
  onAction: (action: ShortcutAction) => void,
) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const tag = target?.tagName.toLowerCase()
      const isTyping = tag === 'input' || tag === 'textarea' || target?.isContentEditable

      for (const action of IN_APP_ACTIONS) {
        if (!matchesShortcut(event, shortcuts[action])) continue
        if (isTyping && !TYPING_ALLOWED_ACTIONS.includes(action)) return

        event.preventDefault()
        onAction(action)
        return
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onAction, shortcuts])
}

export function useGlobalShortcuts(
  shortcuts: AppSettings['shortcuts'],
  onAction: (action: ShortcutAction) => void,
) {
  useEffect(() => {
    const api = getElectronAPI()
    if (!api?.registerShortcuts) return
    void api.registerShortcuts(shortcuts)
  }, [shortcuts])

  useEffect(() => {
    const api = getElectronAPI()
    if (!api?.onShortcutAction) return
    return api.onShortcutAction((action) => {
      onAction(action as ShortcutAction)
    })
  }, [onAction])
}
