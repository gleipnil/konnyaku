# エラー修正レポート

## 修正日: 2026-02-10

---

## エラー 1: Next.js Image Configuration Error ✅

### エラーメッセージ:
```
Invalid src prop (https://placehold.co/800x600/06b6d4/ffffff?text=Photography) on `next/image`,
hostname "placehold.co" is not configured under images in your `next.config.js`
```

### 原因:
- Next.js の `Image` コンポーネントは、セキュリティのため外部画像ホストを明示的に設定する必要がある
- `placehold.co` が設定されていなかった

### 修正内容:
**ファイル**: `next.config.ts`

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
```

### 結果:
✅ 外部画像（placehold.co）が正常に表示されるようになりました

---

## エラー 2: Hydration Mismatch Error 🔍

### エラーメッセージ:
```
A tree hydrated but some attributes of the server rendered HTML didn't match the client properties.
This won't be patched up. This can happen if a SSR-ed Client Component used...
```

### 考えられる原因:

1. **日付フォーマットの違い**
   - サーバーとクライアントでタイムゾーンが異なる場合
   - `EventCard` の日付フォーマット関数

2. **useSearchParams() の使用**
   - `EventsContent` コンポーネントでの使用
   - 既に `Suspense` でラップ済み

3. **条件付きレンダリング**
   - ローディング状態やエラー状態の条件分岐

### 推奨される対処法:

#### 方法 1: 開発サーバーの再起動 (最優先)
```bash
# 開発サーバーを停止 (Ctrl+C)
npm run dev
```

Next.js の設定変更（`next.config.ts`）は自動リロードされますが、場合によっては手動再起動が必要です。

#### 方法 2: ブラウザキャッシュのクリア
- ハードリフレッシュ: `Ctrl + Shift + R` (Windows) または `Cmd + Shift + R` (Mac)
- または開発者ツールで「キャッシュの消去とハード再読み込み」

#### 方法 3: 日付フォーマットの統一 (必要な場合)

もし hydration エラーが継続する場合、`EventCard.tsx` の日付フォーマットを以下のように修正：

```typescript
// EventCard.tsx
const formatDate = (date: Date): string => {
  const d = new Date(date);
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Tokyo' // タイムゾーンを明示
  }).format(d);
};
```

---

## 検証手順

### 1. 開発サーバーの状態確認
```bash
# サーバーが起動しているか確認
curl http://localhost:3003/api/events
```

### 2. イベント一覧ページの確認
1. ブラウザで `http://localhost:3003/events` にアクセス
2. ブラウザの開発者ツール（F12）を開く
3. Console タブでエラーを確認

### 3. 期待される結果
- ✅ 画像が正常に表示される
- ✅ Hydration エラーが表示されない
- ✅ イベントカードが正常にレンダリングされる

---

## 追加情報

### Next.js Image の設定について

本番環境で他の画像ホストを使用する場合は、`next.config.ts` に追加してください：

```typescript
images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'placehold.co',
      port: '',
      pathname: '/**',
    },
    {
      protocol: 'https',
      hostname: 'example.com', // 追加のホスト
      port: '',
      pathname: '/**',
    },
  ],
},
```

### Hydration エラーのデバッグ

詳細なエラー情報を確認する方法：

1. **React DevTools を使用**
   - Chrome 拡張機能をインストール
   - Components タブでエラー箇所を特定

2. **Next.js のデバッグモード**
   ```bash
   NODE_OPTIONS='--inspect' npm run dev
   ```

3. **console.log で確認**
   ```typescript
   // EventCard.tsx
   console.log('Server/Client render:', typeof window === 'undefined' ? 'Server' : 'Client');
   ```

---

## まとめ

| エラー | ステータス | 対処 |
|--------|----------|------|
| Image Configuration | ✅ 修正完了 | next.config.ts 更新 |
| Hydration Mismatch | 🔄 要確認 | サーバー再起動推奨 |

---

**次のステップ**:
1. 開発サーバーを再起動
2. ブラウザキャッシュをクリア
3. エラーが継続する場合は詳細を報告

**修正者**: Claude Sonnet 4.5
**最終更新**: 2026-02-10 01:45 JST
