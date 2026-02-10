'use client';

import { useState, useEffect, useCallback } from 'react';

export interface EventSelection {
  id: string;
  userId: string;
  eventId: string;
  addedToCalendar: boolean;
  createdAt: string;
  event: {
    id: string;
    title: string;
    description: string | null;
    venue: string;
    venueType: string;
    area: string;
    prefecture: string;
    address: string | null;
    category: string;
    startDate: string;
    endDate: string | null;
    openingHours: string | null;
    admissionFee: string | null;
    imageUrl: string | null;
    websiteUrl: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    tags: Array<{
      id: string;
      tag: string;
    }>;
  };
}

interface UseSelectionsReturn {
  selections: EventSelection[] | null;
  isLoading: boolean;
  error: string | null;
  addSelection: (eventId: string) => Promise<void>;
  removeSelection: (eventId: string) => Promise<void>;
  refetch: () => void;
}

export function useSelections(): UseSelectionsReturn {
  const [selections, setSelections] = useState<EventSelection[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSelections = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/users/selections');

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('ログインが必要です');
        }
        throw new Error('選択済みイベントの取得に失敗しました');
      }

      const data = await response.json();
      setSelections(data.selections || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
      setSelections(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addSelection = useCallback(async (eventId: string) => {
    try {
      setError(null);

      const response = await fetch('/api/users/selections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ eventId }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('ログインが必要です');
        }
        if (response.status === 404) {
          throw new Error('イベントが見つかりません');
        }
        throw new Error('選択の追加に失敗しました');
      }

      // 成功したら再フェッチ
      await fetchSelections();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
      throw err;
    }
  }, [fetchSelections]);

  const removeSelection = useCallback(async (eventId: string) => {
    try {
      setError(null);

      const response = await fetch('/api/users/selections', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ eventId }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('ログインが必要です');
        }
        if (response.status === 404) {
          throw new Error('選択が見つかりません');
        }
        throw new Error('選択の削除に失敗しました');
      }

      // 成功したら再フェッチ
      await fetchSelections();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
      throw err;
    }
  }, [fetchSelections]);

  const refetch = useCallback(() => {
    fetchSelections();
  }, [fetchSelections]);

  useEffect(() => {
    fetchSelections();
  }, [fetchSelections]);

  return {
    selections,
    isLoading,
    error,
    addSelection,
    removeSelection,
    refetch,
  };
}
