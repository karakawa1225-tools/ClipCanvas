import { LogOut } from 'lucide-react'
import { getElectronAPI } from '../lib/electron'

export function AppHeader() {
  const handleExit = () => {
    const api = getElectronAPI()
    if (api?.quitApp) {
      void api.quitApp()
      return
    }
    window.close()
  }

  return (
    <header className="relative shrink-0 border-b border-canvas-border bg-canvas-surface px-6 py-5">
      <div className="mx-auto flex max-w-3xl items-center justify-center gap-6 pr-28">
        <img
          src="/icon.png"
          alt="ClipCanvas"
          className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-2xl object-cover shadow-md ring-1 ring-canvas-border"
        />
        <div className="flex flex-col items-center gap-1 sm:flex-row sm:items-baseline sm:gap-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">ClipCanvas</h1>
          <p className="text-sm font-normal leading-snug text-canvas-muted">
            直感操作のコピペワークスペース
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleExit}
        className="absolute right-6 top-1/2 inline-flex -translate-y-1/2 items-center gap-2 rounded-xl border border-canvas-border bg-canvas-surface px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        title="アプリを終了"
      >
        <LogOut className="h-4 w-4" />
        EXIT
      </button>
    </header>
  )
}
