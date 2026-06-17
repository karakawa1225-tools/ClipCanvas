import { type RefObject } from 'react'
import { AlertCircle, Code2, Image, Loader2, Pencil, Plus, Search, Trash2, Type, X } from 'lucide-react'
import type { ClipboardItem } from '../types'
import { formatRelativeTime, getItemPreview } from '../lib/utils'

interface ClipListItemProps {
  item: ClipboardItem
  displayNumber?: string
  isSelected: boolean
  isEditing: boolean
  onSelect: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

function TypeIcon({ type }: { type: ClipboardItem['type'] }) {
  if (type === 'code') return <Code2 className="h-4 w-4 text-violet-500" />
  if (type === 'image') return <Image className="h-4 w-4 text-emerald-500" />
  return <Type className="h-4 w-4 text-canvas-accent" />
}

export function ClipListItem({
  item,
  displayNumber,
  isSelected,
  isEditing,
  onSelect,
  onEdit,
  onDelete,
}: ClipListItemProps) {
  const canEdit = item.type !== 'image'
  const preview = getItemPreview(item)

  return (
    <div
      className={[
        'clip-list-item group rounded-xl border transition-all',
        isSelected
          ? 'border-canvas-accent/40 bg-canvas-accent-light shadow-sm'
          : 'border-transparent bg-white hover:border-canvas-border hover:bg-slate-50',
        isEditing ? 'ring-2 ring-canvas-accent/30' : '',
      ].join(' ')}
    >
      <div className="flex items-start gap-2 p-3">
        {displayNumber && (
          <span className="mt-1 w-7 shrink-0 text-center font-mono text-[10px] font-medium text-canvas-muted">
            {displayNumber}
          </span>
        )}
        <button
          type="button"
          onClick={() => onSelect(item.id)}
          className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
        >
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100">
            <TypeIcon type={item.type} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium capitalize text-slate-500">{item.type}</span>
              <span className="shrink-0 text-[11px] text-canvas-muted">
                {formatRelativeTime(item.created_at)}
              </span>
            </div>
            {item.title ? (
              <>
                <p className="mt-1 line-clamp-1 text-sm font-bold text-slate-900">{item.title}</p>
                <p className="mt-0.5 line-clamp-1 text-xs leading-snug text-slate-600">{preview}</p>
              </>
            ) : (
              <p className="mt-1 line-clamp-2 text-sm leading-snug text-slate-800">{preview}</p>
            )}
          </div>
        </button>

        <div className="flex shrink-0 flex-col gap-1">
          {canEdit && (
            <button
              type="button"
              onClick={() => onEdit(item.id)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-canvas-accent"
              aria-label="編集"
              title="編集"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
            aria-label="削除"
            title="削除"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

interface ClipListProps {
  items: ClipboardItem[]
  selectedId: string | null
  editingId: string | null
  onSelect: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  onCreateNew: () => void
  filterLabel: string
  loading?: boolean
  error?: string | null
  searchQuery: string
  onSearchChange: (query: string) => void
  totalCount?: number
  searchInputRef?: RefObject<HTMLInputElement | null>
  clipNumbers?: Map<string, string>
}

export function ClipList({
  items,
  selectedId,
  editingId,
  onSelect,
  onEdit,
  onDelete,
  onCreateNew,
  filterLabel,
  loading,
  error,
  searchQuery,
  onSearchChange,
  totalCount,
  searchInputRef,
  clipNumbers,
}: ClipListProps) {
  const countLabel =
    totalCount !== undefined && searchQuery.trim() && totalCount !== items.length
      ? `${items.length} / ${totalCount} 件`
      : `${items.length} 件`

  return (
    <section className="flex w-[380px] shrink-0 flex-col border-r border-canvas-border bg-canvas-bg/60">
      <header className="border-b border-canvas-border bg-canvas-surface/80 px-4 py-4 backdrop-blur-sm">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">クリップボード履歴</h2>
            <p className="mt-0.5 text-xs text-canvas-muted">
              {filterLabel} · {countLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-canvas-accent px-3 py-2 text-xs font-medium text-white shadow-sm transition-colors hover:bg-canvas-accent-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            新規
          </button>
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-canvas-muted" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="履歴を検索..."
            className="w-full rounded-xl border border-canvas-border bg-white py-2.5 pl-9 pr-9 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-canvas-accent focus:ring-2 focus:ring-canvas-accent/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-canvas-muted transition-colors hover:bg-slate-100 hover:text-slate-600"
              aria-label="検索をクリア"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-3">
        {loading ? (
          <div className="flex h-full min-h-48 flex-col items-center justify-center rounded-2xl border border-canvas-border bg-white/60 p-6 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-canvas-accent" />
            <p className="mt-3 text-sm text-canvas-muted">履歴を読み込み中...</p>
          </div>
        ) : error ? (
          <div className="flex h-full min-h-48 flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/60 p-6 text-center">
            <AlertCircle className="h-8 w-8 text-red-400" />
            <p className="mt-3 text-sm font-medium text-red-700">{error}</p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex h-full min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-canvas-border bg-white/60 p-6 text-center">
            <Search className="h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-600">
              {searchQuery.trim() ? '検索結果がありません' : '履歴がありません'}
            </p>
            <p className="mt-1 text-xs text-canvas-muted">
              {searchQuery.trim()
                ? '別のキーワードで試してください'
                : '「新規」からクリップを作成できます'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {items.map((item) => (
              <ClipListItem
                key={item.id}
                item={item}
                displayNumber={clipNumbers?.get(item.id)}
                isSelected={selectedId === item.id}
                isEditing={editingId === item.id}
                onSelect={onSelect}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
