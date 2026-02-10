# Konnyaku（こんにゃく）

首都圏（東京・神奈川・埼玉）の美術館、博物館、百貨店、イベントスペースで開催されるイベント情報をキュレーション・管理するWebアプリケーション

## ✨ 主要機能

### ユーザー向け機能
- **イベント一覧・検索**: 都道府県、エリア、カテゴリ、施設タイプでフィルタリング
- **パーソナライズド推薦**: ユーザーの関心度（カテゴリ・エリア）と選択履歴に基づくスコアリング（最大30点）
- **Googleカレンダー連携**: 気になるイベントを直接Googleカレンダーに追加
- **選択履歴管理**: 興味のあるイベントを保存・管理

### 管理者向け機能
- **イベント管理**: CRUD操作による完全なイベント情報管理
- **ダッシュボード**: 統計情報の可視化
- **タグ管理**: イベントへのタグ付けによる柔軟な分類

## 🏗️ 技術スタック

- **フロントエンド**: Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **バックエンド**: Next.js API Routes
- **データベース**: SQLite（開発）/ PostgreSQL（本番想定）
- **ORM**: Prisma
- **認証**: NextAuth.js (Google OAuth)
- **外部API**: Google Calendar API
- **デプロイ**: Vercel対応

## 🚀 セットアップ

### 前提条件
- Node.js 18以降
- npm または yarn

### 1. リポジトリのクローンと依存関係のインストール

```bash
cd konnyaku
npm install
```

### 2. 環境変数の設定

`.env.local` ファイルを作成し、以下の環境変数を設定してください：

```bash
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-here-generate-with-openssl-rand-base64-32"

# Google OAuth (Google Cloud Consoleで作成)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GOOGLE_REDIRECT_URI="http://localhost:3000/api/auth/callback/google"

# Application
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Google OAuth設定**:
1. [Google Cloud Console](https://console.cloud.google.com/)でプロジェクトを作成
2. OAuth 2.0クライアントIDを作成（Webアプリケーション）
3. 認証情報をコピーして環境変数に設定
4. Google Calendar APIを有効化

### 3. データベースの初期化

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed  # サンプルデータを追加
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

http://localhost:3000 でアプリケーションが起動します。

セットアップガイドページ: http://localhost:3000/setup

**重要**: Google OAuth を設定していない場合でも、アプリは動作します。イベント一覧や管理画面は認証なしで使用できます。

## 📁 プロジェクト構造

```
konnyaku/
├── app/                      # Next.js App Router
│   ├── api/                  # APIエンドポイント
│   │   ├── auth/             # NextAuth認証
│   │   ├── events/           # イベントAPI
│   │   ├── users/            # ユーザー設定・選択履歴
│   │   └── calendar/         # Googleカレンダー連携
│   ├── admin/                # 管理画面
│   ├── events/               # イベント一覧・詳細
│   ├── recommended/          # おすすめイベント
│   └── profile/              # ユーザープロフィール
├── components/               # Reactコンポーネント
│   ├── ui/                   # 基本UIコンポーネント
│   ├── events/               # イベント表示コンポーネント
│   ├── calendar/             # カレンダー連携コンポーネント
│   ├── layout/               # レイアウトコンポーネント
│   └── auth/                 # 認証コンポーネント
├── lib/                      # ライブラリ・ユーティリティ
│   ├── prisma.ts             # Prismaクライアント
│   ├── auth.ts               # NextAuth設定
│   ├── google-calendar.ts    # Google Calendar API
│   ├── curation/             # キュレーションロジック
│   └── validators/           # バリデーションスキーマ
├── hooks/                    # カスタムフック
├── types/                    # TypeScript型定義
└── prisma/                   # Prismaスキーマ
```

## 🎯 主要な実装

### キュレーションアルゴリズム

イベントのスコアリングは以下の5つのファクターで計算（最大30点）：

- **カテゴリマッチ**（0-10点）: ユーザーの関心カテゴリとの一致
- **エリアマッチ**（0-10点）: ユーザーの関心エリアとの一致
- **履歴ブースト**（0-5点）: 同カテゴリの過去選択数
- **近接性ブースト**（0-3点）: 開催日までの近さ
- **人気度ブースト**（0-2点）: 他ユーザーの選択数（初期実装は0点）

### APIエンドポイント

| エンドポイント | メソッド | 説明 |
|--------------|---------|------|
| `/api/events` | GET, POST | イベント一覧取得・作成 |
| `/api/events/[id]` | GET, PUT, DELETE | イベント詳細・更新・削除 |
| `/api/events/search` | GET | イベント検索 |
| `/api/events/recommended` | GET | おすすめイベント取得 |
| `/api/users/preferences` | GET, PUT | ユーザー設定 |
| `/api/users/selections` | GET, POST, DELETE | 選択履歴 |
| `/api/calendar/add-event` | POST | カレンダーに追加 |

## 🧪 ビルドとデプロイ

### 本番ビルド

```bash
npm run build
```

### Vercelへのデプロイ

1. GitHubリポジトリにプッシュ
2. Vercelアカウントでプロジェクトをインポート
3. 環境変数を設定
4. デプロイ

本番環境では、DATABASE_URLをPostgreSQLに変更してください。

## 🛠️ 開発タイムライン

本プロジェクトは**Agent Team（並列エージェント実行）**により、以下のフェーズで開発されました：

- **Phase 1**: プロジェクトセットアップ & DB設計
- **Phase 2**: 認証システム（2エージェント並列）
- **Phase 3**: イベント管理（5エージェント並列）
- **Phase 4**: ユーザー向けUI（5エージェント並列）
- **Phase 5**: キュレーション機能（5エージェント並列）
- **Phase 6**: Googleカレンダー連携（5エージェント並列）
- **Phase 7**: テスト & 最適化

**開発期間**: 通常6週間の開発を、並列実行により大幅に短縮

## 📝 ライセンス

このプロジェクトはサンプルプロジェクトです。

## 🙏 謝辞

Claude Code と Agent Team により開発されました。
