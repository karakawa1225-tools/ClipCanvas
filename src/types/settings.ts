export type AppPage = 'dashboard' | 'workspace' | 'settings' | 'guide'

export type ThemeMode = 'light' | 'dark' | 'system'

export type AccentColor = 'sky' | 'blue' | 'violet' | 'emerald' | 'rose' | 'custom'

export type ShortcutAction =
  | 'newClip'
  | 'focusSearch'
  | 'copySelected'
  | 'pasteFromClipboard'
  | 'deleteSelected'
  | 'openSettings'
  | 'openGuide'
  | 'showApp'
  | 'goHome'
  | 'goBack'

export interface ShortcutBindings {
  newClip: string
  focusSearch: string
  copySelected: string
  pasteFromClipboard: string
  deleteSelected: string
  openSettings: string
  openGuide: string
  showApp: string
  goHome: string
  goBack: string
}

export interface AppearanceSettings {
  theme: ThemeMode
  accent: AccentColor
  customAccentColor: string
  compactList: boolean
}

export interface AppSettings {
  appearance: AppearanceSettings
  shortcuts: ShortcutBindings
}

export const SHORTCUT_LABELS: Record<ShortcutAction, string> = {
  newClip: '新規クリップを作成',
  focusSearch: '検索にフォーカス',
  copySelected: '選択中をコピー',
  pasteFromClipboard: 'クリップボードから貼り付け',
  deleteSelected: '選択中を削除',
  openSettings: '設定を開く',
  openGuide: 'ガイドを開く',
  showApp: 'アプリを表示（グローバル）',
  goHome: 'ホームに戻る',
  goBack: 'ワークスペースに戻る',
}

export const DEFAULT_SETTINGS: AppSettings = {
  appearance: {
    theme: 'light',
    accent: 'sky',
    customAccentColor: '#f43f5e',
    compactList: false,
  },
  shortcuts: {
    newClip: 'Ctrl+N',
    focusSearch: 'Ctrl+F',
    copySelected: 'Ctrl+Shift+C',
    pasteFromClipboard: 'Ctrl+V',
    deleteSelected: 'Delete',
    openSettings: 'Ctrl+,',
    openGuide: 'Ctrl+/',
    showApp: 'Ctrl+Shift+V',
    goHome: 'Ctrl+1',
    goBack: 'Escape',
  },
}
