'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

function AuthErrorPageContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');
  const router = useRouter();

  const getErrorMessage = (errorCode: string | null): { title: string; description: string; suggestion: string } => {
    switch (errorCode) {
      case 'Configuration':
        return {
          title: '設定エラー',
          description: 'OAuth プロバイダーの設定に問題があります。',
          suggestion: 'Google OAuth の設定を確認してください。セットアップガイドを参照してください。',
        };
      case 'AccessDenied':
        return {
          title: 'アクセスが拒否されました',
          description: 'アカウントへのアクセスが拒否されました。',
          suggestion: '必要な権限を許可してからもう一度お試しください。',
        };
      case 'Verification':
        return {
          title: '認証エラー',
          description: 'メールアドレスの確認に失敗しました。',
          suggestion: 'リンクの有効期限が切れている可能性があります。もう一度お試しください。',
        };
      case 'OAuthSignin':
      case 'OAuthCallback':
        return {
          title: 'OAuth エラー',
          description: 'OAuth プロバイダーとの通信に失敗しました。',
          suggestion: 'Google OAuth が正しく設定されているか確認してください。',
        };
      case 'OAuthCreateAccount':
      case 'EmailCreateAccount':
        return {
          title: 'アカウント作成エラー',
          description: 'アカウントの作成に失敗しました。',
          suggestion: '既に同じメールアドレスでアカウントが存在する可能性があります。',
        };
      case 'OAuthAccountNotLinked':
        return {
          title: 'アカウント連携エラー',
          description: 'このメールアドレスは既に別の方法でサインインしています。',
          suggestion: '元の方法でサインインしてください。',
        };
      case 'Default':
      default:
        return {
          title: '認証エラー',
          description: '認証処理中にエラーが発生しました。',
          suggestion: 'もう一度お試しいただくか、管理者にお問い合わせください。',
        };
    }
  };

  const errorInfo = getErrorMessage(error);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <div className="p-8">
          <div className="text-center mb-6">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {errorInfo.title}
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              {errorInfo.description}
            </p>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <svg
                className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                {errorInfo.suggestion}
              </p>
            </div>
          </div>

          {(error === 'Configuration' || error === 'OAuthSignin' || error === 'OAuthCallback') && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                <strong>Google OAuth が未設定の可能性があります。</strong>
                <br />
                セットアップガイドを確認して、GOOGLE_CLIENT_ID と GOOGLE_CLIENT_SECRET を設定してください。
              </p>
            </div>
          )}

          <div className="space-y-3">
            <Button
              onClick={() => router.push('/auth/signin')}
              className="w-full"
            >
              サインインページに戻る
            </Button>
            <Button
              onClick={() => router.push('/')}
              variant="secondary"
              className="w-full"
            >
              トップページに戻る
            </Button>
            {(error === 'Configuration' || error === 'OAuthSignin' || error === 'OAuthCallback') && (
              <Button
                onClick={() => router.push('/setup')}
                variant="secondary"
                className="w-full"
              >
                セットアップガイドを見る
              </Button>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              問題が解決しない場合は、
              <a href="https://github.com/anthropics/claude-code/issues" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                GitHubのIssue
              </a>
              でサポートを受けられます。
            </p>
          </div>

          {error && (
            <div className="mt-4">
              <details className="text-xs text-gray-500">
                <summary className="cursor-pointer hover:text-gray-700">
                  エラーコードを表示
                </summary>
                <code className="block mt-2 bg-gray-100 dark:bg-gray-800 p-2 rounded">
                  {error}
                </code>
              </details>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 dark:bg-gray-900" />}>
      <AuthErrorPageContent />
    </Suspense>
  );
}
