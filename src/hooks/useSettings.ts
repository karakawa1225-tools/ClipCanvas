import { useCallback, useEffect, useState } from 'react'
import { applyAppearance, loadSettings, saveSettings, subscribeSystemTheme } from '../lib/settings'
import { DEFAULT_SETTINGS, type AppSettings } from '../types/settings'

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings())

  useEffect(() => {
    applyAppearance(settings.appearance)
  }, [settings.appearance])

  useEffect(() => {
    if (settings.appearance.theme !== 'system') {
      return
    }
    return subscribeSystemTheme(() => {
      applyAppearance(settings.appearance)
    })
  }, [settings.appearance])

  const updateSettings = useCallback((updater: (current: AppSettings) => AppSettings) => {
    setSettings((current) => {
      const next = updater(current)
      saveSettings(next)
      return next
    })
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    saveSettings(DEFAULT_SETTINGS)
    applyAppearance(DEFAULT_SETTINGS.appearance)
  }, [])

  return { settings, updateSettings, resetSettings }
}
