import { Check, ClipboardCopy, Code2, Image, Pencil, Plus, Save, Type, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { ClipboardItem } from '../types'
import { getElectronAPI } from '../lib/electron'
import { detectContentType } from '../lib/contentType'
import { ContextPasteMenu, useContextPaste } from '../lib/contextPaste'
import { formatRelativeTime, parseMetadata } from '../lib/utils'

type CreateClipTypeMode = 'auto' | 'text' | 'code'

interface DetailPanelProps {
  item: ClipboardItem | null
  isCreating: boolean
  isEditingContent: boolean
  isEditingTitle: boolean
  editTitle: string
  editContent: string
  onEditTitleChange: (title: string) => void
  onEditContentChange: (content: string) => void
  onStartTitleEdit: () => void
  onCancelTitleEdit: () => void
  onSaveTitle: () => Promise<void>
  onSaveContent: () => Promise<void>
  onCancelContentEdit: () => void
  onCancelCreate: () => void
  isSavingTitle?: boolean
  isSavingContent?: boolean
  titleSaveError?: string | null
  onCreateNew?: () => void
  createClipType?: CreateClipTypeMode
  onCreateClipTypeChange?: (type: CreateClipTypeMode) => void
}

function EmptyState({ onCreateNew }: { onCreateNew?: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-canvas-accent-light">
        <ClipboardCopy className="h-8 w-8 text-canvas-accent" />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-slate-900">アイテムを選択</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-canvas-muted">
        左のリストからクリップを選ぶか、新規クリップを作成してください。
      </p>
      {onCreateNew && (
        <button
          type="button"
          onClick={onCreateNew}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-canvas-accent px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-canvas-accent-hover"
        >
          <Plus className="h-4 w-4" />
          新規クリップを作成
        </button>
      )}
    </div>
  )
}

function TypeBadge({ type }: { type: ClipboardItem['type'] }) {
  const config = {
    text: { label: 'テキスト', icon: Type, className: 'bg-sky-50 text-sky-700' },
    code: { label: 'コード', icon: Code2, className: 'bg-violet-50 text-violet-700' },
    image: { label: 'メディア', icon: Image, className: 'bg-emerald-50 text-emerald-700' },
  }[type]

  const Icon = config.icon

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.className}`}>
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  )
}

function TitleZone({
  item,
  isCreating,
  isEditingTitle,
  editTitle,
  onEditTitleChange,
  onStartTitleEdit,
  onCancelTitleEdit,
  onSaveTitle,
  isSavingTitle,
  onTitleContextMenu,
}: {
  item: ClipboardItem | null
  isCreating: boolean
  isEditingTitle: boolean
  editTitle: string
  onEditTitleChange: (title: string) => void
  onStartTitleEdit: () => void
  onCancelTitleEdit: () => void
  onSaveTitle: () => Promise<void>
  isSavingTitle?: boolean
  onTitleContextMenu?: (event: React.MouseEvent, target: HTMLInputElement) => void
}) {
  if (isCreating || isEditingTitle) {
    return (
      <div className="flex w-full max-w-lg items-center justify-center gap-2">
        <input
          type="text"
          value={editTitle}
          onChange={(event) => onEditTitleChange(event.target.value)}
          onContextMenu={(event) => onTitleContextMenu?.(event, event.currentTarget)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && isEditingTitle) {
              event.preventDefault()
              void onSaveTitle()
            }
            if (event.key === 'Escape' && isEditingTitle) {
              event.preventDefault()
              onCancelTitleEdit()
            }
          }}
          placeholder="タイトルを入力"
          className="min-w-0 flex-1 rounded-xl border border-canvas-border bg-white px-3 py-2 text-center text-sm font-bold text-slate-900 outline-none focus:border-canvas-accent focus:ring-2 focus:ring-canvas-accent/20"
        />
        {isEditingTitle && (
          <>
            <button
              type="button"
              onClick={() => void onSaveTitle()}
              disabled={isSavingTitle}
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-canvas-accent px-3 text-xs font-medium text-white hover:bg-canvas-accent-hover disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              保存
            </button>
            <button
              type="button"
              onClick={onCancelTitleEdit}
              disabled={isSavingTitle}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-canvas-border bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-50"
              aria-label="キャンセル"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center gap-2">
      {item?.title ? (
        <h2 className="text-center text-base font-bold text-slate-900">{item.title}</h2>
      ) : (
        <span className="text-center text-sm font-bold text-slate-400">タイトル未設定</span>
      )}
      {item && (
        <button
          type="button"
          onClick={onStartTitleEdit}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-canvas-accent"
          aria-label="タイトルを編集"
          title="タイトルを編集"
        >
          <Pencil className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

export function DetailPanel({
  item,
  isCreating,
  isEditingContent,
  isEditingTitle,
  editTitle,
  editContent,
  onEditTitleChange,
  onEditContentChange,
  onStartTitleEdit,
  onCancelTitleEdit,
  onSaveTitle,
  onSaveContent,
  onCancelContentEdit,
  onCancelCreate,
  isSavingTitle = false,
  isSavingContent = false,
  titleSaveError = null,
  onCreateNew,
  createClipType = 'auto',
  onCreateClipTypeChange,
}: DetailPanelProps) {
  const [copied, setCopied] = useState(false)
  const contentPaste = useContextPaste(editContent, onEditContentChange)
  const titlePaste = useContextPaste(editTitle, onEditTitleChange)
  const detectedType = useMemo(() => detectContentType(editContent), [editContent])
  const resolvedCreateType = createClipType === 'auto' ? detectedType : createClipType

  useEffect(() => {
    setCopied(false)
  }, [item?.id, isEditingContent, isEditingTitle, isCreating])

  if (!item && !isCreating) {
    return (
      <section className="flex flex-1 flex-col bg-canvas-surface">
        <EmptyState onCreateNew={onCreateNew} />
      </section>
    )
  }

  const metadata = item ? parseMetadata(item.metadata) : {}
  const showContentEditor = isCreating || isEditingContent

  const handleCopy = async () => {
    if (!item) return
    const api = getElectronAPI()
    if (!api) return

    const ok = await api.copyToClipboard(item.id)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-canvas-surface">
      <header className="border-b border-canvas-border px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {isCreating ? (
              <span className="rounded-full bg-canvas-accent-light px-2.5 py-1 text-xs font-medium text-canvas-accent">
                新規作成 · {resolvedCreateType === 'code' ? 'コード' : 'テキスト'}
              </span>
            ) : item ? (
              <TypeBadge type={item.type} />
            ) : null}
            {isEditingContent && !isCreating && (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                内容編集中
              </span>
            )}
            {isEditingTitle && !isCreating && (
              <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                タイトル編集中
              </span>
            )}
            {item && !isCreating && (
              <span className="text-xs text-canvas-muted">{formatRelativeTime(item.created_at)}</span>
            )}
            {metadata.language && !showContentEditor && (
              <span className="text-xs text-canvas-muted">· 言語: {metadata.language}</span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
              {isCreating ? (
                <>
                  <button
                    type="button"
                    onClick={onCancelCreate}
                    disabled={isSavingContent}
                    className="inline-flex items-center gap-2 rounded-xl border border-canvas-border bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                    キャンセル
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSaveContent()}
                    disabled={isSavingContent || !editContent.trim()}
                    className="inline-flex items-center gap-2 rounded-xl bg-canvas-accent px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-canvas-accent-hover disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {isSavingContent ? '作成中...' : '作成してコピー'}
                  </button>
                </>
              ) : isEditingContent ? (
                <>
                  <button
                    type="button"
                    onClick={onCancelContentEdit}
                    disabled={isSavingContent}
                    className="inline-flex items-center gap-2 rounded-xl border border-canvas-border bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                    キャンセル
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSaveContent()}
                    disabled={isSavingContent || !editContent.trim()}
                    className="inline-flex items-center gap-2 rounded-xl bg-canvas-accent px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-canvas-accent-hover disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {isSavingContent ? '保存中...' : '内容を保存'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-2 rounded-xl bg-canvas-accent px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-canvas-accent-hover"
                >
                  {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
                  {copied ? 'コピーしました' : 'クリップボードへコピー'}
                </button>
              )}
          </div>
        </div>

        <div className="mt-3 flex flex-col items-center gap-2 px-4">
          <TitleZone
            item={item}
            isCreating={isCreating}
            isEditingTitle={isEditingTitle}
            editTitle={editTitle}
            onEditTitleChange={onEditTitleChange}
            onStartTitleEdit={onStartTitleEdit}
            onCancelTitleEdit={onCancelTitleEdit}
            onSaveTitle={onSaveTitle}
            isSavingTitle={isSavingTitle}
            onTitleContextMenu={titlePaste.handleContextMenu}
          />
          {isCreating && onCreateClipTypeChange && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-canvas-muted">種類</span>
              {(
                [
                  { id: 'auto' as const, label: '自動' },
                  { id: 'text' as const, label: 'テキスト' },
                  { id: 'code' as const, label: 'コード' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onCreateClipTypeChange(option.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                    createClipType === option.id
                      ? 'bg-canvas-accent text-white'
                      : 'border border-canvas-border bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {option.label}
                </button>
              ))}
              {createClipType === 'auto' && editContent.trim() && (
                <span className="text-xs text-canvas-muted">
                  → {detectedType === 'code' ? 'コード' : 'テキスト'} と判定
                </span>
              )}
            </div>
          )}
          {titleSaveError && (
            <p className="text-center text-xs text-red-600">{titleSaveError}</p>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        {showContentEditor ? (
          <div className="h-full min-h-[360px] rounded-2xl border border-canvas-accent/30 bg-slate-50 p-1 shadow-inner">
            <textarea
              value={editContent}
              onChange={(event) => onEditContentChange(event.target.value)}
              onContextMenu={(event) => contentPaste.handleContextMenu(event, event.currentTarget)}
              className="h-full min-h-[340px] w-full resize-none rounded-xl bg-transparent p-4 font-mono text-sm leading-7 text-slate-800 outline-none"
              placeholder={isCreating ? 'コピーする内容を入力...（右クリックで貼り付け）' : '内容を編集...（右クリックで貼り付け）'}
              spellCheck={false}
            />
          </div>
        ) : item?.type === 'image' ? (
          <div className="flex items-center justify-center rounded-2xl border border-canvas-border bg-slate-50 p-8">
            <img
              src={item.content.startsWith('/') ? item.content : `data:image/png;base64,${item.content}`}
              alt={item.title || 'クリップ画像'}
              className="max-h-[480px] max-w-full rounded-xl object-contain shadow-md"
            />
          </div>
        ) : item?.type === 'code' ? (
          <div className="overflow-hidden rounded-2xl border border-canvas-border shadow-sm">
            <SyntaxHighlighter
              language={metadata.language ?? 'typescript'}
              style={oneLight}
              customStyle={{
                margin: 0,
                padding: '1.25rem',
                fontSize: '0.875rem',
                lineHeight: 1.6,
                background: '#f8fafc',
              }}
            >
              {item.content}
            </SyntaxHighlighter>
          </div>
        ) : item ? (
          <div className="rounded-2xl border border-canvas-border bg-slate-50 p-5">
            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-800">{item.content}</p>
          </div>
        ) : null}
      </div>

      {contentPaste.menu && (
        <ContextPasteMenu
          x={contentPaste.menu.x}
          y={contentPaste.menu.y}
          onPaste={contentPaste.pasteFromClipboard}
        />
      )}
      {titlePaste.menu && (
        <ContextPasteMenu
          x={titlePaste.menu.x}
          y={titlePaste.menu.y}
          onPaste={titlePaste.pasteFromClipboard}
        />
      )}
    </section>
  )
}
