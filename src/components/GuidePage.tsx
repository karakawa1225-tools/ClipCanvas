import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardCopy,
  Code2,
  Image as ImageIcon,
  Keyboard,
  LayoutPanelLeft,
  List,
  MousePointerClick,
  Search,
  Shield,
  Sparkles,
  Type,
} from 'lucide-react'

interface GuidePageProps {
  onBack: () => void
  onStart: () => void
  onOpenSettings: () => void
}

const STEPS = [
  {
    step: 1,
    title: 'コピーするだけで記録',
    summary: '普段どおりコピーするだけ。ClipCanvas が裏で自動保存します。',
    details: [
      'テキスト・コード・画像をコピーすると、履歴に追加されます',
      '同じ内容は重複して保存されません',
      'アプリを開いたままにしておけば、いつでも記録されます',
    ],
    icon: ClipboardCopy,
  },
  {
    step: 2,
    title: '探して整理する',
    summary: '増えた履歴を、検索や分類でサッと見つけられます。',
    details: [
      '左のメニューで「テキスト」「コード」「メディア」に絞り込み',
      '検索窓でキーワード検索（ショートカット: Ctrl+F）',
      'タイトルを付けたり、内容を編集して整理',
    ],
    icon: Search,
  },
  {
    step: 3,
    title: 'すぐ使い回す',
    summary: '過去にコピーした内容を、ワンクリックで再利用。',
    details: [
      'リストから選ぶと右側に全文が表示されます',
      '「クリップボードにコピー」で他のアプリへ貼り付け可能',
      'ショートカットキーで新規作成・コピー・貼り付けもできます',
    ],
    icon: Sparkles,
  },
] as const

const LAYOUT_ITEMS = [
  {
    label: '左サイドバー',
    description: 'カテゴリ切り替え・設定・ガイドへのアクセス',
    icon: LayoutPanelLeft,
  },
  {
    label: '中央リスト',
    description: 'クリップボード履歴。検索・新規作成・編集・削除',
    icon: List,
  },
  {
    label: '右詳細パネル',
    description: '選んだ内容のプレビューとコピー・タイトル編集',
    icon: MousePointerClick,
  },
] as const

const CONTENT_TYPES = [
  { label: 'テキスト', icon: Type, color: 'text-sky-600 bg-sky-50' },
  { label: 'コード', icon: Code2, color: 'text-violet-600 bg-violet-50' },
  { label: 'メディア', icon: ImageIcon, color: 'text-emerald-600 bg-emerald-50' },
] as const

const TIPS = [
  'まずは何かをコピーして、中央のリストに表示されるか確認してみましょう',
  'よく使うクリップにはタイトルを付けると、あとから探しやすくなります',
  '「新規」ボタンや Ctrl+N で、手入力のメモも保存できます',
  '設定ページでテーマやショートカットを自分好みに変更できます',
] as const

function StepCard({
  step,
  title,
  summary,
  details,
  icon: Icon,
}: (typeof STEPS)[number]) {
  return (
    <article className="rounded-2xl border border-canvas-border bg-canvas-surface p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-canvas-accent text-lg font-bold text-white shadow-md">
          {step}
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center gap-2">
            <Icon className="h-5 w-5 text-canvas-accent" />
            <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">{summary}</p>
          <ul className="mt-4 space-y-2">
            {details.map((detail) => (
              <li key={detail} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-canvas-accent" />
                <span>{detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  )
}

export function GuidePage({ onBack, onStart, onOpenSettings }: GuidePageProps) {
  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-canvas-bg">
      <header className="shrink-0 border-b border-canvas-border bg-canvas-surface px-6 py-4">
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
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-canvas-accent" />
                <h2 className="text-lg font-semibold text-slate-900">はじめてのガイド</h2>
              </div>
              <p className="text-sm text-canvas-muted">ClipCanvas の使い方をステップで学べます</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-xl bg-canvas-accent px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-canvas-accent-hover"
          >
            使ってみる
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* 上段: 添付インフォグラフィックをメイン表示 */}
        <div className="border-b border-canvas-border bg-gradient-to-b from-sky-50/80 to-white px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-5xl">
            <img
              src="/guide-bg.png"
              alt="ClipCanvas の使い方インフォグラフィック — コピー・整理・活用の3ステップ"
              className="mx-auto w-full rounded-2xl shadow-lg ring-1 ring-canvas-border/60"
            />
            <p className="mt-4 text-center text-sm text-canvas-muted">
              上の図で全体の流れを把握し、下の詳しい説明で実際の操作を確認できます
            </p>
          </div>
        </div>

        {/* 下段: 詳しいガイド本文 */}
        <div className="bg-canvas-bg px-6 py-8">
          <div className="mx-auto max-w-4xl space-y-8">
            <section className="rounded-2xl border border-canvas-border bg-canvas-surface p-8 shadow-sm">
              <p className="text-sm font-medium uppercase tracking-wide text-canvas-accent">ClipCanvas とは</p>
              <h3 className="mt-2 text-2xl font-bold text-slate-900">コピペを、もっとラクに。</h3>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                ClipCanvas は、コピーした内容を自動で記録し、あとからすぐ取り出せるデスクトップアプリです。
                調べ物のメモ、コードの断片、画像などをバラバラに失くさず、ひとつの場所で管理できます。
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {CONTENT_TYPES.map(({ label, icon: Icon, color }) => (
                  <span
                    key={label}
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${color}`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                ))}
              </div>
            </section>

            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-900">基本的な流れ（3ステップ）</h3>
              <div className="space-y-4">
                {STEPS.map((step) => (
                  <StepCard key={step.step} {...step} />
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-canvas-border bg-canvas-surface p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">画面の見方</h3>
              <p className="mt-2 text-sm text-slate-600">
                画面は大きく3つのエリアに分かれています。迷ったら、左から順に操作してみてください。
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {LAYOUT_ITEMS.map(({ label, description, icon: Icon }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-canvas-border bg-canvas-bg p-4"
                  >
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-canvas-accent-light text-canvas-accent">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="font-medium text-slate-900">{label}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-canvas-border bg-canvas-surface p-6 shadow-sm">
                <div className="mb-3 flex items-center gap-2">
                  <Keyboard className="h-5 w-5 text-canvas-accent" />
                  <h3 className="font-semibold text-slate-900">便利なショートカット</h3>
                </div>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li className="flex justify-between gap-4">
                    <span>新規クリップ</span>
                    <kbd className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs">Ctrl+N</kbd>
                  </li>
                  <li className="flex justify-between gap-4">
                    <span>検索</span>
                    <kbd className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs">Ctrl+F</kbd>
                  </li>
                  <li className="flex justify-between gap-4">
                    <span>選択中をコピー</span>
                    <kbd className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs">Ctrl+Shift+C</kbd>
                  </li>
                <li className="flex justify-between gap-4">
                  <span>クリップボードから貼り付け</span>
                  <kbd className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs">Ctrl+V</kbd>
                </li>
                <li className="flex justify-between gap-4">
                  <span>ガイドを開く</span>
                  <kbd className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs">Ctrl+/</kbd>
                </li>
                <li className="flex justify-between gap-4">
                  <span>アプリを表示（グローバル）</span>
                  <kbd className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs">Ctrl+Shift+V</kbd>
                </li>
                <li className="flex justify-between gap-4">
                  <span>ワークスペースに戻る</span>
                  <kbd className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs">Escape</kbd>
                </li>
                </ul>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="mt-4 text-sm font-medium text-canvas-accent hover:underline"
                >
                  設定でショートカットを変更する →
                </button>
              </div>

              <div className="rounded-2xl border border-canvas-border bg-canvas-surface p-6 shadow-sm">
                <div className="mb-3 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-canvas-accent" />
                  <h3 className="font-semibold text-slate-900">データの保存について</h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-600">
                  クリップボードの履歴は、あなたのパソコン内のデータベース（SQLite）に保存されます。
                  インターネットに送信されることはなく、端末内で安全に管理されます。
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-canvas-accent/20 bg-canvas-accent-light/40 p-6">
              <h3 className="font-semibold text-slate-900">はじめての方へ</h3>
              <ul className="mt-4 space-y-3">
                {TIPS.map((tip, index) => (
                  <li key={tip} className="flex items-start gap-3 text-sm text-slate-700">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-canvas-accent shadow-sm">
                      {index + 1}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flex flex-col items-center gap-3 pb-4 pt-2 text-center">
              <p className="text-sm text-slate-600">準備ができたら、ワークスペースで試してみましょう。</p>
              <button
                type="button"
                onClick={onStart}
                className="inline-flex items-center gap-2 rounded-xl bg-canvas-accent px-6 py-3 text-sm font-medium text-white shadow-md transition-colors hover:bg-canvas-accent-hover"
              >
                ワークスペースを開く
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
