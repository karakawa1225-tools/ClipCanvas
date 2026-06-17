# ClipCanvas

直感操作のコピペワークスペース — Electron 製のデスクトップクリップボード管理アプリです。

クリップボードの履歴を自動保存し、テキスト・コード・画像を一覧・検索・編集できます。

## 主な機能

- クリップボードの自動監視（最大 100 件）
- テキスト / コード / メディアの分類表示
- 検索・新規作成・編集・削除・タイトル編集
- ダッシュボード（統計・グラフ）
- テーマ・アクセントカラー・キーボードショートカット設定
- グローバルショートカット（例: `Ctrl+Shift+V` でアプリ表示）
- 右クリック貼り付け（新規・編集画面）

## 必要環境

- Node.js 20 以上
- npm

## 開発

```bash
npm install
npm run dev
```

## ビルド

```bash
npm run build
```

## Windows 向けインストーラー作成

```bash
npm run dist
```

`release/ClipCanvas Setup x.x.x.exe` が生成されます。

## その他のコマンド

| コマンド | 説明 |
|---------|------|
| `npm run icons:generate` | アイコンを生成 |
| `npm run shortcut:create` | デスクトップショートカットを作成 |
| `npm run db:init` | ローカル DB を初期化 |

## 技術スタック

- Electron
- React + TypeScript + Vite
- Tailwind CSS
- Turso / libSQL (SQLite)

## ライセンス

MIT
