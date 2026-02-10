'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { eventCreateSchemaWithRefine, type EventCreate } from '@/lib/validators/event';
import {
  PREFECTURES,
  AREAS,
  CATEGORIES,
  VENUE_TYPES,
} from '@/lib/utils/constants';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';

// Event型定義（Prisma生成型から必要な部分のみ）
interface Event {
  id: string;
  title: string;
  description: string | null;
  venue: string;
  venueType: string;
  area: string;
  prefecture: string;
  address?: string | null;
  category: string;
  startDate: Date;
  endDate: Date | null;
  openingHours: string | null;
  admissionFee: string | null;
  imageUrl: string | null;
  websiteUrl: string | null;
  isActive: boolean;
}

export interface EventFormData extends EventCreate {}

interface EventFormProps {
  initialData?: Partial<Event>;
  onSubmit: (data: EventFormData) => Promise<void>;
  isLoading?: boolean;
}

const EventForm: React.FC<EventFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<EventFormData>({
    resolver: zodResolver(eventCreateSchemaWithRefine),
    defaultValues: {
      title: initialData?.title || '',
      description: initialData?.description || '',
      venue: initialData?.venue || '',
      venueType: initialData?.venueType as any,
      area: initialData?.area as any,
      prefecture: initialData?.prefecture as any,
      address: initialData?.address || '',
      category: initialData?.category as any,
      startDate: initialData?.startDate
        ? new Date(initialData.startDate).toISOString().slice(0, 16)
        : '',
      endDate: initialData?.endDate
        ? new Date(initialData.endDate).toISOString().slice(0, 16)
        : '',
      openingHours: initialData?.openingHours || '',
      admissionFee: initialData?.admissionFee || '',
      imageUrl: initialData?.imageUrl || '',
      websiteUrl: initialData?.websiteUrl || '',
      isActive: initialData?.isActive ?? true,
    } as any,
  });

  const handleFormSubmit = async (data: EventFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      // エラーハンドリング
      if (error instanceof Error) {
        setError('root', {
          type: 'manual',
          message: error.message || '送信中にエラーが発生しました',
        });
      }
    }
  };

  const loading = isLoading || isSubmitting;

  // Selectコンポーネント用にオプション配列を生成
  const prefectureOptions = Object.entries(PREFECTURES).map(([key, label]) => ({
    value: key,
    label,
  }));

  const areaOptions = Object.entries(AREAS).map(([key, label]) => ({
    value: key,
    label,
  }));

  const categoryOptions = Object.entries(CATEGORIES).map(([key, label]) => ({
    value: key,
    label,
  }));

  const venueTypeOptions = Object.entries(VENUE_TYPES).map(([key, label]) => ({
    value: key,
    label,
  }));

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* ルートエラー表示 */}
      {errors.root && (
        <div
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded"
          role="alert"
        >
          <p className="font-medium">エラーが発生しました</p>
          <p className="text-sm">{errors.root.message}</p>
        </div>
      )}

      {/* 基本情報 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">基本情報</h3>

        <Input
          label="イベントタイトル"
          {...register('title')}
          error={errors.title?.message}
          required
          placeholder="例: 印象派展覧会"
          disabled={loading}
        />

        <Textarea
          label="説明"
          {...register('description')}
          error={errors.description?.message}
          placeholder="イベントの詳細な説明を入力してください"
          rows={6}
          disabled={loading}
        />

        <Select
          label="カテゴリ"
          {...register('category')}
          options={categoryOptions}
          error={errors.category?.message}
          placeholder="カテゴリを選択してください"
          required
          disabled={loading}
        />
      </div>

      {/* 会場情報 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">会場情報</h3>

        <Input
          label="会場名"
          {...register('venue')}
          error={errors.venue?.message}
          required
          placeholder="例: 東京国立博物館"
          disabled={loading}
        />

        <Select
          label="施設タイプ"
          {...register('venueType')}
          options={venueTypeOptions}
          error={errors.venueType?.message}
          placeholder="施設タイプを選択してください"
          required
          disabled={loading}
        />

        <Select
          label="都道府県"
          {...register('prefecture')}
          options={prefectureOptions}
          error={errors.prefecture?.message}
          placeholder="都道府県を選択してください"
          required
          disabled={loading}
        />

        <Select
          label="エリア"
          {...register('area')}
          options={areaOptions}
          error={errors.area?.message}
          placeholder="エリアを選択してください"
          required
          disabled={loading}
        />

        <Input
          label="住所"
          {...register('address')}
          error={errors.address?.message}
          placeholder="詳細な住所（任意）"
          disabled={loading}
        />
      </div>

      {/* 開催情報 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">開催情報</h3>

        <Input
          label="開始日時"
          type="datetime-local"
          {...register('startDate')}
          error={errors.startDate?.message}
          required
          disabled={loading}
        />

        <Input
          label="終了日時"
          type="datetime-local"
          {...register('endDate')}
          error={errors.endDate?.message}
          disabled={loading}
        />

        <Input
          label="営業時間"
          {...register('openingHours')}
          error={errors.openingHours?.message}
          placeholder="例: 9:00-17:00（最終入館16:30）"
          disabled={loading}
        />

        <Input
          label="入場料"
          {...register('admissionFee')}
          error={errors.admissionFee?.message}
          placeholder="例: 一般1,500円、大学生1,000円"
          disabled={loading}
        />
      </div>

      {/* その他の情報 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">その他の情報</h3>

        <Input
          label="画像URL"
          type="url"
          {...register('imageUrl')}
          error={errors.imageUrl?.message}
          placeholder="https://example.com/image.jpg"
          disabled={loading}
        />

        <Input
          label="ウェブサイトURL"
          type="url"
          {...register('websiteUrl')}
          error={errors.websiteUrl?.message}
          placeholder="https://example.com"
          disabled={loading}
        />

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isActive"
            {...register('isActive')}
            disabled={loading}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label
            htmlFor="isActive"
            className="ml-2 block text-sm text-gray-900"
          >
            公開する
          </label>
        </div>
      </div>

      {/* 送信ボタン */}
      <div className="flex gap-3 pt-4">
        <Button
          type="submit"
          variant="primary"
          loading={loading}
          disabled={loading}
        >
          {initialData ? '更新する' : '作成する'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={loading}
          onClick={() => window.history.back()}
        >
          キャンセル
        </Button>
      </div>
    </form>
  );
};

export default EventForm;
