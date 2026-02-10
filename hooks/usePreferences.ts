'use client';

import { useState, useEffect, useCallback } from 'react';

export interface UserPreference {
  id: string;
  userId: string;
  interestedCategories: string[];
  interestedAreas: string[];
  notificationEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PreferenceData {
  interestedCategories: string[];
  interestedAreas: string[];
  notificationEnabled?: boolean;
}

interface UsePreferencesReturn {
  preferences: UserPreference | null;
  isLoading: boolean;
  error: string | null;
  updatePreferences: (data: PreferenceData) => Promise<void>;
}

export function usePreferences(): UsePreferencesReturn {
  const [preferences, setPreferences] = useState<UserPreference | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPreferences = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/users/preferences');

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('ログインが必要です');
        }
        if (response.status === 404) {
          // 設定が未作成の場合はnullを返す（エラーではない）
          setPreferences(null);
          setIsLoading(false);
          return;
        }
        throw new Error('ユーザー設定の取得に失敗しました');
      }

      const data = await response.json();

      // JSON文字列をパース
      const parsedPreferences: UserPreference = {
        ...data,
        interestedCategories: typeof data.interestedCategories === 'string'
          ? JSON.parse(data.interestedCategories)
          : data.interestedCategories,
        interestedAreas: typeof data.interestedAreas === 'string'
          ? JSON.parse(data.interestedAreas)
          : data.interestedAreas,
      };

      setPreferences(parsedPreferences);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
      setPreferences(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updatePreferences = useCallback(async (data: PreferenceData) => {
    try {
      setError(null);

      const response = await fetch('/api/users/preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('ログインが必要です');
        }
        throw new Error('ユーザー設定の更新に失敗しました');
      }

      const updatedData = await response.json();

      // JSON文字列をパース
      const parsedPreferences: UserPreference = {
        ...updatedData,
        interestedCategories: typeof updatedData.interestedCategories === 'string'
          ? JSON.parse(updatedData.interestedCategories)
          : updatedData.interestedCategories,
        interestedAreas: typeof updatedData.interestedAreas === 'string'
          ? JSON.parse(updatedData.interestedAreas)
          : updatedData.interestedAreas,
      };

      setPreferences(parsedPreferences);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchPreferences();
  }, [fetchPreferences]);

  return {
    preferences,
    isLoading,
    error,
    updatePreferences,
  };
}
