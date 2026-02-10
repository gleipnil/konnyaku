'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import EventCard from '@/components/events/EventCard';
import { Badge, Button, Loading } from '@/components/ui';
import { useSelections } from '@/hooks/useSelections';
import { useCalendar } from '@/hooks/useCalendar';
import type { EventWithTags } from '@/types/event';

export default function SelectionsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { selections, isLoading, error, removeSelection, refetch } = useSelections();
  const { addToCalendar, isLoading: isCalendarLoading, error: calendarError } = useCalendar();
  const [processingEventId, setProcessingEventId] = useState<string | null>(null);

  // 認証チェック
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/auth/signin');
    return null;
  }

  // エラー表示
  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          <p className="font-bold">エラー</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // 選択解除ハンドラ
  const handleRemoveSelection = async (eventId: string) => {
    if (!confirm('このイベントを選択リストから削除しますか?')) {
      return;
    }

    try {
      setProcessingEventId(eventId);
      await removeSelection(eventId);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'エラーが発生しました');
    } finally {
      setProcessingEventId(null);
    }
  };

  // カレンダー追加ハンドラ
  const handleAddToCalendar = async (eventId: string) => {
    try {
      setProcessingEventId(eventId);
      const success = await addToCalendar(eventId);
      if (success) {
        alert('カレンダーに追加しました');
        refetch(); // 再フェッチしてaddedToCalendarを更新
      } else if (calendarError) {
        alert(calendarError);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'エラーが発生しました');
    } finally {
      setProcessingEventId(null);
    }
  };

  // ローディング状態
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  // 選択済みイベントがない場合
  if (!selections || selections.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">選択済みイベント</h1>
        <div className="bg-gray-50 border border-gray-200 text-gray-700 px-6 py-8 rounded-lg text-center">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
          <p className="text-xl font-semibold mb-2">選択済みイベントがありません</p>
          <p className="mb-6">気になるイベントを探して選択してみましょう</p>
          <Button
            onClick={() => router.push('/events')}
            color="primary"
          >
            イベントを探す
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">選択済みイベント</h1>
        <p className="text-gray-600">
          {selections.length}件のイベントを選択しています
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {selections.map((selection) => {
          // EventWithTags型に変換（型アサーションを使用）
          const event = {
            ...selection.event,
            startDate: new Date(selection.event.startDate),
            endDate: selection.event.endDate ? new Date(selection.event.endDate) : null,
            createdAt: new Date(selection.event.createdAt),
            updatedAt: new Date(selection.event.updatedAt),
            createdBy: (selection.event as any).createdBy || null,
            tags: selection.event.tags.map(tag => ({
              ...tag,
              eventId: selection.eventId
            }))
          } as EventWithTags;

          const isProcessing = processingEventId === selection.eventId;

          return (
            <div key={selection.id} className="relative">
              {/* カレンダー追加済みバッジ */}
              {selection.addedToCalendar && (
                <div className="absolute top-2 right-2 z-10">
                  <Badge color="green" className="text-xs">
                    カレンダー追加済み
                  </Badge>
                </div>
              )}

              {/* イベントカード */}
              <EventCard event={event} />

              {/* アクションボタン */}
              <div className="mt-3 flex gap-2">
                {!selection.addedToCalendar && (
                  <Button
                    onClick={() => handleAddToCalendar(selection.eventId)}
                    disabled={isProcessing || isCalendarLoading}
                    color="primary"
                    className="flex-1"
                    size="sm"
                  >
                    {isProcessing ? '処理中...' : 'カレンダーに追加'}
                  </Button>
                )}
                <Button
                  onClick={() => handleRemoveSelection(selection.eventId)}
                  disabled={isProcessing}
                  color="secondary"
                  className={selection.addedToCalendar ? 'flex-1' : ''}
                  size="sm"
                >
                  {isProcessing ? '削除中...' : '選択解除'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
