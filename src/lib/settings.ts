import {
  DEFAULT_SETTINGS,
  type AccentColor,
  type AppSettings,
  type ThemeMode,
} from '../types/settings'

const STORAGE_KEY = 'clipcanvas-settings'

const ACCENT_VARS: Record<Exclude<AccentColor, 'custom'>, Record<string, string>> = {
  sky: {
    '--color-canvas-accent': '#0ea5e9',
    '--color-canvas-accent-hover': '#0284c7',
    '--color-canvas-accent-light': '#e0f2fe',
  },
  blue: {
    '--color-canvas-accent': '#3b82f6',
    '--color-canvas-accent-hover': '#2563eb',
    '--color-canvas-accent-light': '#dbeafe',
  },
  violet: {
    '--color-canvas-accent': '#8b5cf6',
    '--color-canvas-accent-hover': '#7c3aed',
    '--color-canvas-accent-light': '#ede9fe',
  },
  emerald: {
    '--color-canvas-accent': '#10b981',
    '--color-canvas-accent-hover': '#059669',
    '--color-canvas-accent-light': '#d1fae5',
  },
  rose: {
    '--color-canvas-accent': '#f43f5e',
    '--color-canvas-accent-hover': '#e11d48',
    '--color-canvas-accent-light': '#ffe4e6',
  },
}

const LIGHT_VARS: Record<string, string> = {
  '--color-canvas-bg': '#f8fafc',
  '--color-canvas-surface': '#ffffff',
  '--color-canvas-border': '#e2e8f0',
  '--color-canvas-muted': '#64748b',
  '--color-canvas-text': '#0f172a',
  '--color-canvas-text-secondary': '#334155',
  '--color-canvas-subtle': '#f1f5f9',
}

const DARK_VARS: Record<string, string> = {
  '--color-canvas-bg': '#0f172a',
  '--color-canvas-surface': '#1e293b',
  '--color-canvas-border': '#334155',
  '--color-canvas-muted': '#94a3b8',
  '--color-canvas-text': '#f8fafc',
  '--color-canvas-text-secondary': '#cbd5e1',
  '--color-canvas-subtle': '#334155',
}

function normalizeHexColor(value: string): string {
  const trimmed = value.trim()
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toLowerCase()
  }
  return DEFAULT_SETTINGS.appearance.customAccentColor
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const normalized = normalizeHexColor(hex).slice(1)
  const value = Number.parseInt(normalized, 16)
  if (Number.isNaN(value)) return null
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  }
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (channel: number) => channel.toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function mixHex(base: string, target: { r: number; g: number; b: number }, amount: number): string {
  const rgb = hexToRgb(base)
  if (!rgb) return base
  const ratio = Math.min(Math.max(amount, 0), 1)
  return rgbToHex(
    Math.round(rgb.r + (target.r - rgb.r) * ratio),
    Math.round(rgb.g + (target.g - rgb.g) * ratio),
    Math.round(rgb.b + (target.b - rgb.b) * ratio),
  )
}

export function buildCustomAccentVars(hex: string): Record<string, string> {
  const color = normalizeHexColor(hex)
  return {
    '--color-canvas-accent': color,
    '--color-canvas-accent-hover': mixHex(color, { r: 0, g: 0, b: 0 }, 0.18),
    '--color-canvas-accent-light': mixHex(color, { r: 255, g: 255, b: 255 }, 0.82),
  }
}

function mergeSettings(partial?: Partial<AppSettings>): AppSettings {
  return {
    appearance: {
      ...DEFAULT_SETTINGS.appearance,
      ...partial?.appearance,
      customAccentColor: normalizeHexColor(
        partial?.appearance?.customAccentColor ?? DEFAULT_SETTINGS.appearance.customAccentColor,
      ),
    },
    shortcuts: { ...DEFAULT_SETTINGS.shortcuts, ...partial?.shortcuts },
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return mergeSettings(JSON.parse(raw) as Partial<AppSettings>)
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}

function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return mode
}

function resolveAccentVars(appearance: AppSettings['appearance']): Record<string, string> {
  if (appearance.accent === 'custom') {
    return buildCustomAccentVars(appearance.customAccentColor)
  }
  return ACCENT_VARS[appearance.accent]
}

export function applyAppearance(appearance: AppSettings['appearance']): void {
  const root = document.documentElement
  const resolved = resolveTheme(appearance.theme)
  const themeVars = resolved === 'dark' ? DARK_VARS : LIGHT_VARS
  const accentVars = resolveAccentVars(appearance)

  root.dataset.theme = resolved
  root.dataset.accent = appearance.accent
  if (appearance.compactList) {
    root.dataset.density = 'compact'
  } else {
    delete root.dataset.density
  }

  for (const [key, value] of Object.entries({ ...themeVars, ...accentVars })) {
    root.style.setProperty(key, value)
  }
}

export function formatShortcut(event: KeyboardEvent): string | null {
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) {
    return null
  }

  const parts: string[] = []
  if (event.ctrlKey || event.metaKey) parts.push('Ctrl')
  if (event.shiftKey) parts.push('Shift')
  if (event.altKey) parts.push('Alt')

  let key = event.key
  if (key === ' ') key = 'Space'
  if (key.length === 1) key = key.toUpperCase()
  parts.push(key)

  return parts.join('+')
}

export function matchesShortcut(event: KeyboardEvent, shortcut: string): boolean {
  const parts = shortcut.split('+').map((part) => part.trim())
  const key = parts[parts.length - 1]
  const needsCtrl = parts.includes('Ctrl')
  const needsShift = parts.includes('Shift')
  const needsAlt = parts.includes('Alt')

  const ctrlOrMeta = event.ctrlKey || event.metaKey
  if (needsCtrl !== ctrlOrMeta) return false
  if (needsShift !== event.shiftKey) return false
  if (needsAlt !== event.altKey) return false

  const eventKey = event.key === ' ' ? 'Space' : event.key.length === 1 ? event.key.toUpperCase() : event.key
  return eventKey === key
}

export function subscribeSystemTheme(callback: () => void): () => void {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const handler = () => callback()
  media.addEventListener('change', handler)
  return () => media.removeEventListener('change', handler)
}
