import { globalShortcut } from 'electron'

export type GlobalShortcutAction = 'showApp' | 'copySelected'

const GLOBAL_ACTIONS: GlobalShortcutAction[] = ['showApp', 'copySelected']

export function toElectronAccelerator(shortcut: string): string {
  return shortcut
    .split('+')
    .map((part) => part.trim())
    .map((part) => {
      if (part === 'Ctrl') return 'CommandOrControl'
      if (part === 'Shift') return 'Shift'
      if (part === 'Alt') return 'Alt'
      if (part === 'Space') return 'Space'
      if (part.length === 1) return part.toUpperCase()
      return part
    })
    .join('+')
}

export function unregisterGlobalShortcuts(): void {
  globalShortcut.unregisterAll()
}

export function registerGlobalShortcuts(
  bindings: Record<string, string>,
  onAction: (action: GlobalShortcutAction) => void,
): void {
  unregisterGlobalShortcuts()

  for (const action of GLOBAL_ACTIONS) {
    const shortcut = bindings[action]
    if (!shortcut) continue

    const accelerator = toElectronAccelerator(shortcut)
    const registered = globalShortcut.register(accelerator, () => {
      onAction(action)
    })

    if (!registered) {
      console.warn(`[ClipCanvas] Failed to register global shortcut: ${action} (${accelerator})`)
    }
  }
}
