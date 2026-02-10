'use client';

import { useState, useCallback } from 'react';

interface UseCalendarReturn {
  addToCalendar: (eventId: string) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
}

export function useCalendar(): UseCalendarReturn {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const addToCalendar = useCallback(async (eventId: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/calendar/add-event', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ eventId }),
      });

      if (!response.ok) {
        const data = await response.json();

        if (response.status === 401) {
          throw new Error('ログインが必要です');
        }
        if (response.status === 404) {
          throw new Error('イベントが見つかりません');
        }
        if (response.status === 400 && data.error?.includes('Google Calendar')) {
          throw new Error('Googleカレンダーに接続されていません。設定画面から連携してください。');
        }
        throw new Error('カレンダーへの追加に失敗しました');
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    addToCalendar,
    isLoading,
    error,
  };
}
