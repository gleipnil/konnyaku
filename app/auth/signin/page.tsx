'use client';

import React from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function SignInPage() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const error = searchParams.get('error');

  const handleGoogleSignIn = () => {
    signIn('google', { callbackUrl });
  };

  // Check if Google OAuth is configured
  const isGoogleConfigured = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === 'true';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Konnyaku
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              サインインして続行
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              <p className="text-sm">
                {error === 'OAuthSignin' && 'OAuth プロバイダーへのサインインに失敗しました'}
                {error === 'OAuthCallback' && 'OAuth コールバックに失敗しました'}
                {error === 'OAuthCreateAccount' && 'アカウントの作成に失敗しました'}
                {error === 'EmailCreateAccount' && 'メールアカウントの作成に失敗しました'}
                {error === 'Callback' && 'コールバックに失敗しました'}
                {error === 'OAuthAccountNotLinked' && 'このアカウントは既に別の方法でリンクされています'}
                {error === 'EmailSignin' && 'メールの送信に失敗しました'}
                {error === 'CredentialsSignin' && '認証に失敗しました。もう一度お試しください'}
                {error === 'SessionRequired' && 'このページにアクセスするにはサインインが必要です'}
                {!['OAuthSignin', 'OAuthCallback', 'OAuthCreateAccount', 'EmailCreateAccount', 'Callback', 'OAuthAccountNotLinked', 'EmailSignin', 'CredentialsSignin', 'SessionRequired'].includes(error) && '認証エラーが発生しました'}
              </p>
            </div>
          )}

          {!isGoogleConfigured && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded p-4">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div className="text-sm text-yellow-800">
                  <p className="font-semibold mb-1">Google OAuth が設定されていません</p>
                  <p>
                    ログイン機能とカレンダー連携を使用するには、Google OAuth の設定が必要です。
                    <a href="/setup" className="underline hover:text-yellow-900 ml-1">
                      セットアップガイドを見る
                    </a>
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <Button
              onClick={handleGoogleSignIn}
              disabled={!isGoogleConfigured}
              className="w-full flex items-center justify-center gap-3"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Googleでサインイン
            </Button>

            {!isGoogleConfigured && (
              <div className="text-center">
                <a
                  href="/"
                  className="text-sm text-blue-600 hover:text-blue-700 hover:underline"
                >
                  ← トップページに戻る
                </a>
              </div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              サインインすることで、
              <a href="#" className="text-blue-600 hover:underline">利用規約</a>
              と
              <a href="#" className="text-blue-600 hover:underline">プライバシーポリシー</a>
              に同意したことになります。
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
