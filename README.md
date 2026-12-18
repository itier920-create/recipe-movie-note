# レシピムービー帳

YouTube の料理動画をレシピとして保存し、動画を見ながら料理して、材料を人数分の買い物リストにまとめられるアプリです。

## 作った理由

料理動画を見ながら作るとき、困っていたことが3つありました。

- **レシピをメモするのが手間** → AI が動画の概要欄から、材料と手順を抜き出すようにしました
- **動画の雑談が長く、見たい場面を探しにくい** → 手順の開始時間を押すと、動画のその場面に飛べるようにしました
- **買う物を書き出すのに時間がかかる** → 材料を人数分に計算して、買い物リストにまとめるようにしました

## デモ

<https://recipe-movie-note.com>

- **「お試しで使う」**：ログインなしで、見本レシピを見られます（保存・削除はできません）
- **「Google でログイン」**：レシピの保存や買い物リストなど、すべての機能を試せます

## 技術スタック

- フロント：Next.js（App Router）、TypeScript、Tailwind CSS、shadcn/ui
- サーバー：Next.js Route Handlers（REST API）、Prisma 7、MySQL 8.4
- 開発環境：Docker Compose（MySQL）

## 開発環境のセットアップ

必要なもの：Node.js（LTS）、Docker Desktop、Git

```bash
# 1. 依存パッケージをインストール（Prisma Client の生成も自動で行われる）
npm install

# 2. 環境変数ファイルを作成
cp .env.example .env

# 3. MySQL を起動
npm run db:up

# 4. テーブルを作成
npm run db:migrate

# 5. 開発サーバーを起動 → http://localhost:3000
npm run dev
```

## よく使うコマンド

| コマンド                            | 内容                           |
| ----------------------------------- | ------------------------------ |
| `npm run dev`                       | 開発サーバーを起動             |
| `npm run lint`                      | コードの書き方チェック         |
| `npm run typecheck`                 | 型チェック                     |
| `npm run db:up` / `npm run db:down` | MySQL の起動 / 停止            |
| `npm run db:migrate`                | テーブル定義の変更を DB に反映 |
| `npm run db:studio`                 | DB の中身をブラウザで確認      |
