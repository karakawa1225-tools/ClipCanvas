import {
  BarChart3,
  ClipboardCopy,
  ClipboardList,
  Code2,
  Image as ImageIcon,
  PieChart,
  Plus,
  Shield,
  TrendingUp,
  Type,
} from 'lucide-react'
import type { ClipboardItem } from '../types'
import { formatRelativeTime, getItemPreview } from '../lib/utils'

interface DashboardPageProps {
  items: ClipboardItem[]
  loading?: boolean
  onCreateNew: () => void
  onCopySelected: () => void
  onOpenWorkspace: () => void
  onSelectItem: (id: string) => void
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string
  value: number
  icon: typeof ClipboardList
  accent: string
}) {
  return (
    <div className="rounded-2xl border border-canvas-border bg-canvas-surface p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-canvas-muted">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value.toLocaleString()}</p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  )
}

function RecentClipCard({
  item,
  index,
  onSelect,
}: {
  item: ClipboardItem
  index: number
  onSelect: (id: string) => void
}) {
  const preview = getItemPreview(item)
  const typeLabel = item.type === 'image' ? 'メディア' : item.type === 'code' ? 'コード' : 'テキスト'
  const TypeIcon = item.type === 'code' ? Code2 : item.type === 'image' ? ImageIcon : Type

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className="flex w-full min-w-0 flex-col rounded-xl border border-canvas-border bg-canvas-bg p-4 text-left transition-colors hover:border-canvas-accent/40 hover:bg-canvas-accent-light/30"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-canvas-muted">
          <TypeIcon className="h-3.5 w-3.5" />
          {typeLabel}
        </span>
        <span className="font-mono text-[10px] text-canvas-muted">{String(index + 1).padStart(3, '0')}</span>
      </div>
      {item.type === 'image' ? (
        <div className="mb-2 flex h-24 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
          <img
            src={`data:image/png;base64,${item.content}`}
            alt={item.title || '画像クリップ'}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      ) : (
        <p className="mb-2 line-clamp-3 rounded-lg bg-white px-3 py-2 font-mono text-xs leading-relaxed text-slate-700 ring-1 ring-canvas-border">
          {preview}
        </p>
      )}
      <p className="line-clamp-1 text-sm font-semibold text-slate-900">{item.title || '無題のクリップ'}</p>
      <p className="mt-1 text-[11px] text-canvas-muted">{formatRelativeTime(item.created_at)}</p>
    </button>
  )
}

function buildDayBuckets(items: ClipboardItem[], days: number) {
  const now = Date.now()
  const dayMs = 86_400_000
  return Array.from({ length: days }, (_, index) => {
    const dayStart = now - (days - 1 - index) * dayMs
    const dayEnd = dayStart + dayMs
    const count = items.filter((item) => item.created_at >= dayStart && item.created_at < dayEnd).length
    const date = new Date(dayStart)
    const label = `${date.getMonth() + 1}/${date.getDate()}`
    return { label, count }
  })
}

function buildHourBuckets(items: ClipboardItem[]) {
  const buckets = Array.from({ length: 24 }, (_, hour) => ({ hour, count: 0 }))
  for (const item of items) {
    const hour = new Date(item.created_at).getHours()
    buckets[hour].count += 1
  }
  return buckets
}

function TrendLineChart({ items, title, days = 7 }: { items: ClipboardItem[]; title: string; days?: number }) {
  const buckets = buildDayBuckets(items, days)
  const max = Math.max(...buckets.map((b) => b.count), 1)
  const width = 360
  const height = 180
  const padding = 24
  const chartWidth = width - padding * 2
  const chartHeight = height - padding * 2
  const points = buckets.map((bucket, index) => {
    const x = padding + (index / Math.max(days - 1, 1)) * chartWidth
    const y = padding + chartHeight - (bucket.count / max) * chartHeight
    return { x, y, ...bucket }
  })
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1]?.x ?? padding} ${height - padding} L ${padding} ${height - padding} Z`

  return (
    <div className="rounded-2xl border border-canvas-border bg-canvas-surface p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-canvas-accent" />
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full">
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-canvas-accent)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--color-canvas-accent)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#trendFill)" />
        <path d={linePath} fill="none" stroke="var(--color-canvas-accent)" strokeWidth="3" strokeLinecap="round" />
        {points.map((point) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r="3.5" fill="var(--color-canvas-accent)" />
            <text x={point.x} y={height - 4} textAnchor="middle" className="fill-slate-500 text-[10px]">
              {point.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

function DailyBarChart({ items }: { items: ClipboardItem[] }) {
  const buckets = buildDayBuckets(items, 7)
  const max = Math.max(...buckets.map((b) => b.count), 1)
  const width = 360
  const height = 180
  const padding = 20
  const barGap = 6
  const chartWidth = width - padding * 2
  const chartHeight = height - padding * 2
  const barWidth = (chartWidth - barGap * (buckets.length - 1)) / buckets.length

  return (
    <div className="rounded-2xl border border-canvas-border bg-canvas-surface p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <BarChart3 className="h-5 w-5 text-canvas-accent" />
        <h3 className="text-base font-semibold text-slate-900">日別クリップ数</h3>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full">
        {buckets.map((bucket, index) => {
          const barHeight = (bucket.count / max) * chartHeight
          const x = padding + index * (barWidth + barGap)
          const y = padding + chartHeight - barHeight
          return (
            <g key={bucket.label}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, bucket.count > 0 ? 4 : 0)}
                rx="4"
                fill="var(--color-canvas-accent)"
                opacity={0.85}
              />
              <text x={x + barWidth / 2} y={height - 4} textAnchor="middle" className="fill-slate-500 text-[10px]">
                {bucket.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function TypeDonutChart({
  textCount,
  codeCount,
  mediaCount,
}: {
  textCount: number
  codeCount: number
  mediaCount: number
}) {
  const total = textCount + codeCount + mediaCount
  const segments = [
    { label: 'テキスト', count: textCount, color: '#0ea5e9' },
    { label: 'コード', count: codeCount, color: '#8b5cf6' },
    { label: 'メディア', count: mediaCount, color: '#10b981' },
  ]

  const size = 160
  const cx = size / 2
  const cy = size / 2
  const radius = 52
  const stroke = 18
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <div className="rounded-2xl border border-canvas-border bg-canvas-surface p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <PieChart className="h-5 w-5 text-canvas-accent" />
        <h3 className="text-base font-semibold text-slate-900">種類の内訳</h3>
      </div>
      <div className="flex items-center justify-center gap-4">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
          {total === 0 ? (
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" className="fill-slate-400 text-xs">
              0
            </text>
          ) : (
            segments.map((seg) => {
              const length = (seg.count / total) * circumference
              const dasharray = `${length} ${circumference - length}`
              const circle = (
                <circle
                  key={seg.label}
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeDasharray={dasharray}
                  strokeDashoffset={-offset}
                  transform={`rotate(-90 ${cx} ${cy})`}
                />
              )
              offset += length
              return circle
            })
          )}
          <text x={cx} y={cy - 4} textAnchor="middle" className="fill-slate-900 text-lg font-bold">
            {total}
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" className="fill-slate-500 text-[10px]">
            合計
          </text>
        </svg>
        <ul className="min-w-0 space-y-2 text-xs">
          {segments.map((seg) => (
            <li key={seg.label} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                {seg.label}
              </span>
              <span className="font-semibold text-slate-900">{seg.count}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function HourlyActivityChart({ items }: { items: ClipboardItem[] }) {
  const buckets = buildHourBuckets(items)
  const max = Math.max(...buckets.map((b) => b.count), 1)
  const width = 360
  const height = 180
  const padding = 16
  const chartWidth = width - padding * 2
  const chartHeight = height - padding * 2
  const barWidth = chartWidth / 24 - 1

  return (
    <div className="rounded-2xl border border-canvas-border bg-canvas-surface p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <BarChart3 className="h-5 w-5 text-violet-500" />
        <h3 className="text-base font-semibold text-slate-900">時間帯別の活動</h3>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full">
        {buckets.map((bucket, index) => {
          const barHeight = (bucket.count / max) * chartHeight
          const x = padding + index * (barWidth + 1)
          const y = padding + chartHeight - barHeight
          return (
            <rect
              key={bucket.hour}
              x={x}
              y={y}
              width={barWidth}
              height={Math.max(barHeight, bucket.count > 0 ? 3 : 0)}
              rx="1"
              fill="#8b5cf6"
              opacity={0.75}
            />
          )
        })}
        {[0, 6, 12, 18].map((hour) => (
          <text
            key={hour}
            x={padding + hour * (barWidth + 1)}
            y={height - 2}
            className="fill-slate-500 text-[9px]"
          >
            {hour}時
          </text>
        ))}
      </svg>
    </div>
  )
}

export function DashboardPage({
  items,
  loading,
  onCreateNew,
  onCopySelected,
  onOpenWorkspace,
  onSelectItem,
}: DashboardPageProps) {
  const textCount = items.filter((item) => item.type === 'text').length
  const codeCount = items.filter((item) => item.type === 'code').length
  const mediaCount = items.filter((item) => item.type === 'image').length
  const recentItems = items.slice(0, 3)

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-canvas-bg">
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-5">
        <div className="mx-auto w-full max-w-4xl space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">ダッシュボード</h2>
            <p className="mt-1 text-sm text-canvas-muted">クリップボード履歴の概要とクイック操作</p>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="保存クリップ総数"
              value={items.length}
              icon={ClipboardList}
              accent="bg-canvas-accent-light text-canvas-accent"
            />
            <StatCard label="テキスト" value={textCount} icon={Type} accent="bg-sky-50 text-sky-600" />
            <StatCard label="コード" value={codeCount} icon={Code2} accent="bg-violet-50 text-violet-600" />
            <StatCard label="メディア" value={mediaCount} icon={ImageIcon} accent="bg-emerald-50 text-emerald-600" />
          </div>

          <div className="grid gap-3 lg:grid-cols-[1.35fr_0.85fr]">
            <div className="rounded-2xl border border-canvas-border bg-canvas-surface p-5 shadow-sm">
              <h3 className="mb-3 text-base font-semibold text-slate-900">最近保存したクリップ</h3>
              {loading ? (
                <p className="text-sm text-canvas-muted">読み込み中...</p>
              ) : recentItems.length === 0 ? (
                <p className="text-sm text-canvas-muted">まだクリップがありません。</p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {recentItems.map((item, index) => (
                    <RecentClipCard key={item.id} item={item} index={index} onSelect={onSelectItem} />
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-3">
              <div className="rounded-2xl border border-canvas-border bg-canvas-surface p-5 shadow-sm">
                <h3 className="mb-3 text-base font-semibold text-slate-900">クイックアクション</h3>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={onCreateNew}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-canvas-accent px-4 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-canvas-accent-hover"
                  >
                    <Plus className="h-4 w-4" />
                    新しいクリップを作成
                  </button>
                  <button
                    type="button"
                    onClick={onCopySelected}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-canvas-border bg-canvas-bg px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-canvas-accent/40 hover:bg-canvas-accent-light/40"
                  >
                    <ClipboardCopy className="h-4 w-4 text-canvas-accent" />
                    クリップボードへコピー
                  </button>
                  <button
                    type="button"
                    onClick={onOpenWorkspace}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-canvas-border px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                  >
                    ワークスペースを開く
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-canvas-border bg-canvas-surface p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-canvas-accent" />
                  <h3 className="text-base font-semibold text-slate-900">システムステータス</h3>
                </div>
                <dl className="space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-canvas-muted">データベース</dt>
                    <dd className="font-medium text-slate-900">SQLite</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-canvas-muted">セキュリティ</dt>
                    <dd className="font-medium text-emerald-600">ローカル保存</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-canvas-muted">保存上限</dt>
                    <dd className="font-medium text-slate-900">100 件</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <TrendLineChart items={items} title="クリップ追加の傾向" />
            <DailyBarChart items={items} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <TypeDonutChart textCount={textCount} codeCount={codeCount} mediaCount={mediaCount} />
            <HourlyActivityChart items={items} />
          </div>
        </div>
      </div>
    </section>
  )
}
