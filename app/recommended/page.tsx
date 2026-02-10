'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useRecommendations } from '@/hooks/useRecommendations';
import { usePreferences } from '@/hooks/usePreferences';
import EventCard from '@/components/events/EventCard';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { getCategoryLabel, getAreaLabel } from '@/lib/utils/constants';

const RecommendedPage: React.FC = () => {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const { events, isLoading: eventsLoading, error: eventsError, refetch } = useRecommendations();
  const { preferences, isLoading: prefsLoading } = usePreferences();

  // 認証チェック
  React.useEffect(() => {
    if (sessionStatus === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [sessionStatus, router]);

  // ローディング状態
  const isLoading = sessionStatus === 'loading' || eventsLoading || prefsLoading;

  // 認証中のローディング
  if (sessionStatus === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loading size="lg" text="読み込み中..." />
      </div>
    );
  }

  // 未認証の場合は何も表示しない（リダイレクト中）
  if (sessionStatus === 'unauthenticated') {
    return null;
  }

  // 設定未完了チェック
  const hasPreferences = preferences &&
    preferences.interestedCategories.length > 0 &&
    preferences.interestedAreas.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">あなたへのおすすめ</h1>
              <p className="mt-2 text-gray-600">
                あなたの興味に合わせてパーソナライズされたイベント情報
              </p>
            </div>
            <Link href="/settings/preferences">
              <Button variant="secondary" size="sm">
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                設定を変更
              </Button>
            </Link>
          </div>

          {/* ユーザー設定表示 */}
          {hasPreferences && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="text-sm font-semibold text-blue-900 mb-2">現在の設定</h3>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs font-medium text-blue-700">興味のあるカテゴリ:</span>
                  {preferences.interestedCategories.map((cat) => (
                    <Badge key={cat} color="blue" className="text-xs">
                      {getCategoryLabel(cat as any)}
                    </Badge>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs font-medium text-blue-700">興味のあるエリア:</span>
                  {preferences.interestedAreas.map((area) => (
                    <Badge key={area} color="purple" className="text-xs">
                      {getAreaLabel(area as any)}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 設定未完了の場合 */}
        {!prefsLoading && !hasPreferences && (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <svg
              className="mx-auto h-16 w-16 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <h2 className="mt-4 text-xl font-semibold text-gray-900">
              おすすめを表示するには設定が必要です
            </h2>
            <p className="mt-2 text-gray-600">
              興味のあるカテゴリとエリアを設定すると、パーソナライズされたおすすめイベントが表示されます。
            </p>
            <Link href="/settings/preferences">
              <Button className="mt-6">
                設定を完了する
              </Button>
            </Link>
          </div>
        )}

        {/* ローディング状態 */}
        {isLoading && hasPreferences && (
          <div className="flex justify-center items-center py-20">
            <Loading size="lg" text="おすすめイベントを読み込んでいます..." />
          </div>
        )}

        {/* エラー状態 */}
        {eventsError && hasPreferences && (
          <div
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded"
            role="alert"
          >
            <p className="font-medium">エラーが発生しました</p>
            <p className="text-sm">{eventsError}</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={refetch}
              className="mt-3"
            >
              再試行
            </Button>
          </div>
        )}

        {/* おすすめイベントなし */}
        {!isLoading && !eventsError && hasPreferences && events && events.length === 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">
              おすすめイベントが見つかりません
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              現在、あなたの設定に合うイベントがありません。設定を変更するか、後でもう一度お試しください。
            </p>
            <div className="mt-6 flex gap-3 justify-center">
              <Link href="/settings/preferences">
                <Button variant="secondary">
                  設定を変更
                </Button>
              </Link>
              <Link href="/events">
                <Button>
                  全イベントを見る
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* おすすめイベント一覧 */}
        {!isLoading && !eventsError && hasPreferences && events && events.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-600">
                {events.length} 件のおすすめイベントが見つかりました
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={refetch}
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                更新
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <div key={event.id} className="relative">
                  <EventCard event={event} />

                  {/* スコア表示（オプション） */}
                  {event.score && (
                    <div className="absolute top-2 right-2 bg-white bg-opacity-95 rounded-full px-3 py-1 shadow-md">
                      <div className="flex items-center gap-1">
                        <svg
                          className="w-4 h-4 text-yellow-500"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="text-xs font-semibold text-gray-700">
                          {event.score.totalScore.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 全イベントへのリンク */}
            <div className="mt-12 text-center">
              <p className="text-sm text-gray-600 mb-4">
                他にも興味深いイベントがあるかもしれません
              </p>
              <Link href="/events">
                <Button variant="secondary">
                  全イベントを見る
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default RecommendedPage;
