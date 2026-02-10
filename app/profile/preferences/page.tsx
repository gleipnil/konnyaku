'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import PreferencesForm, {
  PreferenceFormData,
} from '@/components/preferences/PreferencesForm';
import { Loading } from '@/components/ui';

export default function PreferencesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [initialData, setInitialData] = useState<{
    interestedCategories: string[];
    interestedAreas: string[];
    notificationEnabled: boolean;
  } | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPreferences = useCallback(async () => {
    try {
      setIsLoadingData(true);
      setError(null);

      const response = await fetch('/api/users/preferences');

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/');
          return;
        }
        throw new Error('設定の読み込みに失敗しました');
      }

      const data = await response.json();
      setInitialData({
        interestedCategories: data.interestedCategories || [],
        interestedAreas: data.interestedAreas || [],
        notificationEnabled: data.notificationEnabled ?? true,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '予期しないエラーが発生しました'
      );
      // Set default empty state on error
      setInitialData({
        interestedCategories: [],
        interestedAreas: [],
        notificationEnabled: true,
      });
    } finally {
      setIsLoadingData(false);
    }
  }, [router]);

  // Check authentication and load preferences
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
      return;
    }

    if (status === 'authenticated') {
      loadPreferences();
    }
  }, [status, router, loadPreferences]);

  const handleSubmit = async (data: PreferenceFormData) => {
    try {
      const response = await fetch('/api/users/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/');
          throw new Error('認証が失効しました。再度ログインしてください。');
        }
        const errorData = await response.json();
        throw new Error(errorData.error || '設定の保存に失敗しました');
      }

      // Update local state on successful save
      const savedData = await response.json();
      setInitialData({
        interestedCategories: savedData.interestedCategories || [],
        interestedAreas: savedData.interestedAreas || [],
        notificationEnabled: savedData.notificationEnabled ?? true,
      });
    } catch (err) {
      throw err;
    }
  };

  // Show loading state
  if (status === 'loading' || isLoadingData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loading />
      </div>
    );
  }

  // Show error state if not authenticated
  if (status === 'unauthenticated') {
    return null;
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            ユーザー設定
          </h1>
          <p className="text-gray-600">
            あなたの関心に合わせてイベント情報をカスタマイズできます。
          </p>
        </div>

        {error && !initialData && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 text-sm">
              {error} デフォルト値で設定を進めることができます。
            </p>
          </div>
        )}

        {initialData && (
          <PreferencesForm
            initialData={initialData}
            onSubmit={handleSubmit}
            isLoading={false}
          />
        )}
      </div>
    </div>
  );
}
