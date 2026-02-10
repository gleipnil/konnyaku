'use client';

import React from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

export default function SetupPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Konnyaku セットアップガイド
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            アプリケーションを完全に動作させるための設定手順
          </p>
        </div>

        {/* Step 1: データベース */}
        <Card className="mb-6">
          <div className="p-6">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-100 text-green-600 font-bold">
                  ✓
                </div>
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Step 1: データベース
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  データベースは既にセットアップ済みです！サンプルイベントも6件追加されました。
                </p>
                <div className="bg-gray-100 dark:bg-gray-800 rounded p-3 text-sm">
                  <p className="text-gray-700 dark:text-gray-300 mb-1">✅ データベースマイグレーション完了</p>
                  <p className="text-gray-700 dark:text-gray-300">✅ サンプルデータ作成完了</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Step 2: Google OAuth */}
        <Card className="mb-6">
          <div className="p-6">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-yellow-100 text-yellow-600 font-bold">
                  2
                </div>
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Step 2: Google OAuth 設定（オプション）
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  Google ログインとカレンダー連携を使用する場合は、以下の設定が必要です。
                </p>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">1. Google Cloud Console で設定</h4>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600 dark:text-gray-300">
                      <li><a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Google Cloud Console</a> にアクセス</li>
                      <li>新しいプロジェクトを作成（または既存のプロジェクトを選択）</li>
                      <li>「APIとサービス」→「認証情報」に移動</li>
                      <li>「認証情報を作成」→「OAuth 2.0 クライアント ID」を選択</li>
                      <li>アプリケーションタイプ: Webアプリケーション</li>
                      <li>承認済みのリダイレクト URI: <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">http://localhost:3000/api/auth/callback/google</code></li>
                      <li>「Google Calendar API」を有効化</li>
                    </ol>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">2. 環境変数を設定</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                      <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">.env.local</code> ファイルに以下を追加:
                    </p>
                    <pre className="bg-gray-900 text-gray-100 p-4 rounded overflow-x-auto text-xs">
{`GOOGLE_CLIENT_ID="あなたのクライアントID"
GOOGLE_CLIENT_SECRET="あなたのクライアントシークレット"`}
                    </pre>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-3">
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      💡 <strong>Note:</strong> Google OAuth未設定でもアプリは動作します。ログイン機能とカレンダー連携のみ使用できません。
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Step 3: アプリケーションの起動 */}
        <Card className="mb-6">
          <div className="p-6">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600 font-bold">
                  3
                </div>
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Step 3: アプリケーションの使用
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  セットアップが完了しました！以下のページから使い始めることができます。
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Button onClick={() => router.push('/events')} className="w-full">
                    📅 イベント一覧を見る
                  </Button>
                  <Button variant="secondary" onClick={() => router.push('/admin')} className="w-full">
                    ⚙️ 管理画面を開く
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* 追加情報 */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              📚 追加のコマンド
            </h3>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <div className="flex items-start">
                <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded mr-3">npm run dev</code>
                <span>開発サーバーを起動</span>
              </div>
              <div className="flex items-start">
                <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded mr-3">npm run build</code>
                <span>本番ビルドを作成</span>
              </div>
              <div className="flex items-start">
                <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded mr-3">npm run db:seed</code>
                <span>サンプルデータを再度追加</span>
              </div>
            </div>
          </div>
        </Card>

        <div className="text-center mt-8">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            問題が発生した場合は、<a href="https://github.com/anthropics/claude-code/issues" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">GitHubのIssue</a> でサポートを受けられます。
          </p>
        </div>
      </div>
    </div>
  );
}
