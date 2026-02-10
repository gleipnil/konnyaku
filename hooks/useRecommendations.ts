'use client';

import { useState, useEffect, useCallback } from 'react';
import type { EventWithScore } from '@/types/event';

interface UseRecommendationsReturn {
  events: EventWithScore[] | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useRecommendations(): UseRecommendationsReturn {
  const [events, setEvents] = useState<EventWithScore[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/events/recommended');

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('ログインが必要です');
        }
        if (response.status === 404) {
          throw new Error('ユーザー設定が見つかりません。設定を完了してください。');
        }
        throw new Error('おすすめイベントの取得に失敗しました');
      }

      const data = await response.json();
      setEvents(data.events || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
      setEvents(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  const refetch = useCallback(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  return {
    events,
    isLoading,
    error,
    refetch,
  };
}
