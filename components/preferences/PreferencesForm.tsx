'use client';

import React, { useState, useEffect } from 'react';
import { Button, Card } from '@/components/ui';
import { CATEGORIES, AREAS, Category, Area } from '@/lib/utils/constants';

export interface PreferenceFormData {
  interestedCategories: string[];
  interestedAreas: string[];
  notificationEnabled: boolean;
}

export interface PreferencesFormProps {
  initialData?: {
    interestedCategories: string[];
    interestedAreas: string[];
    notificationEnabled: boolean;
  };
  onSubmit: (data: PreferenceFormData) => Promise<void>;
  isLoading?: boolean;
}

export default function PreferencesForm({
  initialData,
  onSubmit,
  isLoading = false,
}: PreferencesFormProps) {
  const [categories, setCategories] = useState<string[]>(
    initialData?.interestedCategories || []
  );
  const [areas, setAreas] = useState<string[]>(
    initialData?.interestedAreas || []
  );
  const [notificationEnabled, setNotificationEnabled] = useState(
    initialData?.notificationEnabled ?? true
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Reset success message after 3 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleCategoryChange = (category: string, checked: boolean) => {
    setCategories((prev) =>
      checked ? [...prev, category] : prev.filter((c) => c !== category)
    );
  };

  const handleAreaChange = (area: string, checked: boolean) => {
    setAreas((prev) =>
      checked ? [...prev, area] : prev.filter((a) => a !== area)
    );
  };

  const handleToggleNotification = () => {
    setNotificationEnabled((prev) => !prev);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setIsSubmitting(true);

    try {
      const data: PreferenceFormData = {
        interestedCategories: categories,
        interestedAreas: areas,
        notificationEnabled,
      };

      await onSubmit(data);
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '設定の保存に失敗しました'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormLoading = isLoading || isSubmitting;

  return (
    <Card className="p-6 max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            設定
          </h2>
          <p className="text-gray-600">
            あなたの関心のあるカテゴリーとエリアを選択してください。
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 text-sm">
              設定が正常に保存されました。
            </p>
          </div>
        )}

        {/* Categories Section */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              興味のあるカテゴリー
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              関心のあるカテゴリーを選択してください（複数選択可）
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(CATEGORIES).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={categories.includes(key)}
                  onChange={(e) => handleCategoryChange(key, e.target.checked)}
                  disabled={isFormLoading}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <span className="text-sm font-medium text-gray-700">
                  {label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Areas Section */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              興味のあるエリア
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              関心のあるエリアを選択してください（複数選択可）
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(AREAS).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={areas.includes(key)}
                  onChange={(e) => handleAreaChange(key, e.target.checked)}
                  disabled={isFormLoading}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <span className="text-sm font-medium text-gray-700">
                  {label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Notification Toggle Section */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              通知設定
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              新しいイベント情報をメールで受け取るかどうかを選択してください。
            </p>
          </div>
          <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <button
              type="button"
              onClick={handleToggleNotification}
              disabled={isFormLoading}
              className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                notificationEnabled
                  ? 'bg-blue-600 focus:ring-blue-500'
                  : 'bg-gray-300 focus:ring-gray-500'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                  notificationEnabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
            <div>
              <p className="text-sm font-medium text-gray-900">
                メール通知を{notificationEnabled ? '有効' : '無効'}にする
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {notificationEnabled
                  ? 'あなたの関心に合ったイベント情報をメールで受け取ります。'
                  : 'イベント情報のメール通知を受け取りません。'}
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <Button
            type="submit"
            loading={isFormLoading}
            disabled={isFormLoading}
            className="min-w-[120px]"
          >
            {isFormLoading ? '保存中...' : '保存する'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
