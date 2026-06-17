import { ArrowLeft, Keyboard, Palette, RotateCcw, Save } from 'lucide-react'
import { useState } from 'react'
import { formatShortcut } from '../lib/settings'
import type { AccentColor, AppSettings, ShortcutAction, ThemeMode } from '../types/settings'
import { DEFAULT_SETTINGS, SHORTCUT_LABELS } from '../types/settings'

interface SettingsPageProps {
  settings: AppSettings
  onChange: (updater: (current: AppSettings) => AppSettings) => void
  onBack: () => void
}

type SettingsTab = 'appearance' | 'shortcuts'

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string; description: string }> = [
  { id: 'light', label: 'ライト', description: '明るくクリーンな外観' },
  { id: 'dark', label: 'ダーク', description: '目に優しい暗色テーマ' },
  { id: 'system', label: 'システム', description: 'OS の設定に合わせる' },
]

const ACCENT_OPTIONS: Array<{ id: AccentColor; label: string; color: string }> = [
  { id: 'sky', label: 'スカイ', color: '#0ea5e9' },
  { id: 'blue', label: 'ブルー', color: '#3b82f6' },
  { id: 'violet', label: 'バイオレット', color: '#8b5cf6' },
  { id: 'emerald', label: 'エメラルド', color: '#10b981' },
  { id: 'rose', label: 'ローズ', color: '#f43f5e' },
  { id: 'custom', label: 'カスタム', color: '' },
]

function ShortcutInput({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const [recording, setRecording] = useState(false)

  return (
    <button
      type="button"
      onClick={() => setRecording(true)}
      onBlur={() => setRecording(false)}
      onKeyDown={(event) => {
        event.preventDefault()
        event.stopPropagation()
        const formatted = formatShortcut(event.nativeEvent)
        if (!formatted) return
        onChange(formatted)
        setRecording(false)
      }}
      className={[
        'min-w-36 rounded-xl border px-3 py-2 text-sm font-medium transition-colors',
        recording
          ? 'border-canvas-accent bg-canvas-accent-light text-canvas-accent'
          : 'border-canvas-border bg-canvas-surface text-slate-700 hover:border-canvas-accent/40',
      ].join(' ')}
    >
      {recording ? 'キーを入力...' : value}
    </button>
  )
}

export function SettingsPage({ settings, onChange, onBack }: SettingsPageProps) {
  const [saved, setSaved] = useState(false)
  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance')

  const handleReset = () => {
    onChange(() => DEFAULT_SETTINGS)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  const handleSaveNotice = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-canvas-bg">
      <header className="border-b border-canvas-border bg-canvas-surface px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-canvas-border bg-canvas-surface text-slate-600 transition-colors hover:bg-slate-50"
              aria-label="戻る"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">設定</h2>
              <p className="text-sm text-canvas-muted">外観とショートカットをカスタマイズ</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {saved && (
              <span className="inline-flex items-center gap-1 text-sm text-canvas-accent">
                <Save className="h-4 w-4" />
                保存しました
              </span>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-canvas-border bg-canvas-surface px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              初期値に戻す
            </button>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('appearance')}
            className={[
              'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
              activeTab === 'appearance'
                ? 'bg-canvas-accent-light text-canvas-accent'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
            ].join(' ')}
          >
            <Palette className="h-4 w-4" />
            外観
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('shortcuts')}
            className={[
              'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
              activeTab === 'shortcuts'
                ? 'bg-canvas-accent-light text-canvas-accent'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
            ].join(' ')}
          >
            <Keyboard className="h-4 w-4" />
            ショートカット
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl">
          {activeTab === 'appearance' ? (
            <section className="rounded-2xl border border-canvas-border bg-canvas-surface p-6 shadow-sm">
              <div className="space-y-6">
                <div>
                  <p className="mb-3 text-sm font-medium text-slate-700">テーマ</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {THEME_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          onChange((current) => ({
                            ...current,
                            appearance: { ...current.appearance, theme: option.id },
                          }))
                          handleSaveNotice()
                        }}
                        className={[
                          'rounded-xl border px-4 py-3 text-left transition-all',
                          settings.appearance.theme === option.id
                            ? 'border-canvas-accent bg-canvas-accent-light shadow-sm'
                            : 'border-canvas-border bg-canvas-surface hover:border-canvas-accent/30',
                        ].join(' ')}
                      >
                        <p className="text-sm font-semibold text-slate-900">{option.label}</p>
                        <p className="mt-1 text-xs text-canvas-muted">{option.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-sm font-medium text-slate-700">アクセントカラー</p>
                  <div className="flex flex-wrap gap-3">
                    {ACCENT_OPTIONS.map((option) => {
                      const swatchColor =
                        option.id === 'custom'
                          ? settings.appearance.customAccentColor
                          : option.color

                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => {
                            onChange((current) => ({
                              ...current,
                              appearance: { ...current.appearance, accent: option.id },
                            }))
                            handleSaveNotice()
                          }}
                          className={[
                            'inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all',
                            settings.appearance.accent === option.id
                              ? 'border-canvas-accent bg-canvas-accent-light text-canvas-accent'
                              : 'border-canvas-border bg-canvas-surface text-slate-700 hover:border-canvas-accent/30',
                          ].join(' ')}
                        >
                          <span
                            className={[
                              'h-4 w-4 rounded-full ring-1 ring-black/10',
                              option.id === 'custom' ? 'bg-gradient-to-br from-slate-200 to-slate-400' : '',
                            ].join(' ')}
                            style={option.id === 'custom' ? undefined : { backgroundColor: swatchColor }}
                          >
                            {option.id === 'custom' && (
                              <span
                                className="block h-full w-full rounded-full"
                                style={{ backgroundColor: swatchColor }}
                              />
                            )}
                          </span>
                          {option.label}
                        </button>
                      )
                    })}
                  </div>

                  {settings.appearance.accent === 'custom' && (
                    <div className="mt-4 rounded-xl border border-canvas-border bg-canvas-bg px-4 py-4">
                      <p className="mb-3 text-sm font-medium text-slate-700">カスタムカラー</p>
                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          type="color"
                          value={settings.appearance.customAccentColor}
                          onChange={(event) => {
                            onChange((current) => ({
                              ...current,
                              appearance: {
                                ...current.appearance,
                                accent: 'custom',
                                customAccentColor: event.target.value,
                              },
                            }))
                            handleSaveNotice()
                          }}
                          className="h-10 w-14 cursor-pointer rounded-lg border border-canvas-border bg-canvas-surface p-1"
                          aria-label="カスタムアクセントカラー"
                        />
                        <input
                          type="text"
                          value={settings.appearance.customAccentColor}
                          onChange={(event) => {
                            const value = event.target.value
                            if (!/^#[0-9a-fA-F]{0,6}$/.test(value)) return
                            onChange((current) => ({
                              ...current,
                              appearance: {
                                ...current.appearance,
                                accent: 'custom',
                                customAccentColor: value,
                              },
                            }))
                            if (/^#[0-9a-fA-F]{6}$/.test(value)) {
                              handleSaveNotice()
                            }
                          }}
                          placeholder="#f43f5e"
                          className="w-28 rounded-xl border border-canvas-border bg-canvas-surface px-3 py-2 text-sm text-slate-800 outline-none focus:border-canvas-accent focus:ring-2 focus:ring-canvas-accent/20"
                        />
                        <span
                          className="inline-flex items-center gap-2 rounded-xl border border-canvas-border px-3 py-2 text-sm text-slate-600"
                          style={{ borderColor: settings.appearance.customAccentColor }}
                        >
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: settings.appearance.customAccentColor }}
                          />
                          プレビュー
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <label className="flex items-center justify-between rounded-xl border border-canvas-border bg-canvas-bg px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">コンパクトリスト</p>
                    <p className="text-xs text-canvas-muted">履歴リストの行間を狭く表示</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.appearance.compactList}
                    onChange={(event) => {
                      onChange((current) => ({
                        ...current,
                        appearance: { ...current.appearance, compactList: event.target.checked },
                      }))
                      handleSaveNotice()
                    }}
                    className="h-5 w-5 rounded border-canvas-border text-canvas-accent focus:ring-canvas-accent/30"
                  />
                </label>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl border border-canvas-border bg-canvas-surface p-6 shadow-sm">
              <p className="mb-2 text-sm text-canvas-muted">ボタンをクリックして新しいキーを入力</p>
              <p className="mb-5 text-xs text-canvas-muted">
                「アプリを表示」「選択中をコピー」は、他のアプリを使用中でも反応するグローバルショートカットです。
              </p>
              <div className="space-y-3">
                {(Object.keys(SHORTCUT_LABELS) as ShortcutAction[]).map((action) => (
                  <div
                    key={action}
                    className="flex flex-col gap-3 rounded-xl border border-canvas-border bg-canvas-bg px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{SHORTCUT_LABELS[action]}</p>
                      <p className="text-xs text-canvas-muted">{action}</p>
                    </div>
                    <ShortcutInput
                      value={settings.shortcuts[action] ?? ''}
                      onChange={(value) => {
                        onChange((current) => ({
                          ...current,
                          shortcuts: { ...current.shortcuts, [action]: value },
                        }))
                        handleSaveNotice()
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </section>
  )
}
