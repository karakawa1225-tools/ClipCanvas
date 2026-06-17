import { BookOpen, Code2, Home, Image, LayoutDashboard, Settings, Type } from 'lucide-react'
import type { AppPage } from '../types/settings'
import type { NavFilter } from '../lib/utils'

interface SidebarProps {
  activePage: AppPage
  activeFilter: NavFilter
  onOpenDashboard: () => void
  onFilterChange: (filter: NavFilter) => void
  onOpenGuide: () => void
  onOpenSettings: () => void
}

const NAV_ITEMS: Array<{ id: NavFilter; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'ホーム', icon: Home },
  { id: 'text', label: 'テキスト', icon: Type },
  { id: 'media', label: 'メディア', icon: Image },
  { id: 'code', label: 'コード', icon: Code2 },
]

export function Sidebar({
  activePage,
  activeFilter,
  onOpenDashboard,
  onFilterChange,
  onOpenGuide,
  onOpenSettings,
}: SidebarProps) {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-canvas-border bg-canvas-surface">
      <nav className="flex flex-1 flex-col gap-1 p-3 pt-4">
        <button
          type="button"
          onClick={onOpenDashboard}
          className={[
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
            activePage === 'dashboard'
              ? 'bg-canvas-accent-light text-canvas-accent'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
          ].join(' ')}
        >
          <LayoutDashboard
            className={['h-5 w-5 shrink-0', activePage === 'dashboard' ? 'text-canvas-accent' : 'text-slate-400'].join(' ')}
          />
          <span>ダッシュボード</span>
        </button>

        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activePage === 'workspace' && activeFilter === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onFilterChange(id)}
              className={[
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
                isActive
                  ? 'bg-canvas-accent-light text-canvas-accent'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              ].join(' ')}
            >
              <Icon className={['h-5 w-5 shrink-0', isActive ? 'text-canvas-accent' : 'text-slate-400'].join(' ')} />
              <span>{label}</span>
            </button>
          )
        })}
      </nav>

      <div className="space-y-1 border-t border-canvas-border p-3">
        <button
          type="button"
          onClick={onOpenGuide}
          className={[
            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
            activePage === 'guide'
              ? 'bg-canvas-accent-light text-canvas-accent'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
          ].join(' ')}
        >
          <BookOpen className={['h-5 w-5 shrink-0', activePage === 'guide' ? 'text-canvas-accent' : 'text-slate-400'].join(' ')} />
          <span>ガイド</span>
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className={[
            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
            activePage === 'settings'
              ? 'bg-canvas-accent-light text-canvas-accent'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
          ].join(' ')}
        >
          <Settings className={['h-5 w-5 shrink-0', activePage === 'settings' ? 'text-canvas-accent' : 'text-slate-400'].join(' ')} />
          <span>設定</span>
        </button>
      </div>

      <div className="border-t border-canvas-border p-4">
        <div className="rounded-xl bg-gradient-to-br from-canvas-accent-light to-white p-3 ring-1 ring-canvas-accent/20">
          <p className="text-xs font-medium text-canvas-accent">ローカル保存</p>
          <p className="mt-1 text-[11px] leading-relaxed text-canvas-muted">
            クリップボード履歴は端末内の SQLite に安全に保存されます。
          </p>
        </div>
      </div>
    </aside>
  )
}
