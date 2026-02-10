'use client';

import React from 'react';
import Image from 'next/image';
import type { EventWithTags } from '@/types/event';
import { Card, Badge } from '@/components/ui';
import {
  getCategoryLabel,
  getAreaLabel,
  getVenueTypeLabel,
} from '@/lib/utils/constants';

interface EventDetailProps {
  event: EventWithTags;
}

const EventDetail: React.FC<EventDetailProps> = ({ event }) => {
  // 日付フォーマット関数
  const formatDate = (date: Date): string => {
    const d = new Date(date);
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  };

  // 時刻フォーマット関数
  const formatTime = (date: Date): string => {
    const d = new Date(date);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  // 日付時刻フォーマット関数
  const formatDateTime = (date: Date): string => {
    return `${formatDate(date)} ${formatTime(date)}`;
  };

  // 日付期間フォーマット関数（詳細版）
  const formatDateRangeDetailed = (
    startDate: Date,
    endDate: Date | null
  ): string => {
    const start = formatDateTime(startDate);
    if (!endDate) {
      return start;
    }
    const end = formatDateTime(endDate);
    return `${start} ～ ${end}`;
  };

  const categoryLabel = getCategoryLabel(event.category as any);
  const areaLabel = getAreaLabel(event.area as any);
  const venueTypeLabel = getVenueTypeLabel(event.venueType as any);
  const dateRangeDetailed = formatDateRangeDetailed(event.startDate, event.endDate);

  return (
    <div className="space-y-6">
      {/* メイン画像 */}
      <Card className="overflow-hidden p-0">
        {event.imageUrl ? (
          <div className="relative w-full h-96">
            <Image
              src={event.imageUrl}
              alt={event.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 80vw"
            />
          </div>
        ) : (
          <div className="w-full h-96 flex items-center justify-center bg-gradient-to-br from-gray-300 to-gray-400">
            <svg
              className="w-24 h-24 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}
      </Card>

      {/* タイトル */}
      <div className="space-y-4">
        <h1 className="text-4xl font-bold text-gray-900 leading-tight">
          {event.title}
        </h1>

        {/* バッジ */}
        <div className="flex gap-2 flex-wrap">
          <Badge color="blue">{categoryLabel}</Badge>
          <Badge color="purple">{areaLabel}</Badge>
          <Badge color="green">{venueTypeLabel}</Badge>
        </div>
      </div>

      {/* 説明文 */}
      {event.description && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">概要</h2>
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
            {event.description}
          </p>
        </Card>
      )}

      {/* グリッドレイアウト：基本情報と会場情報 */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* 開催情報 */}
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <svg
              className="w-5 h-5 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            開催情報
          </h2>

          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600 font-medium">開催期間</p>
              <p className="text-gray-900">{dateRangeDetailed}</p>
            </div>

            {event.openingHours && (
              <div>
                <p className="text-sm text-gray-600 font-medium">営業時間</p>
                <p className="text-gray-900">{event.openingHours}</p>
              </div>
            )}

            {event.admissionFee && (
              <div>
                <p className="text-sm text-gray-600 font-medium">入場料</p>
                <p className="text-gray-900">{event.admissionFee}</p>
              </div>
            )}
          </div>
        </Card>

        {/* 会場情報 */}
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <svg
              className="w-5 h-5 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            会場情報
          </h2>

          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600 font-medium">会場名</p>
              <p className="text-gray-900">{event.venue}</p>
            </div>

            <div>
              <p className="text-sm text-gray-600 font-medium">所在地</p>
              <p className="text-gray-900">{areaLabel}</p>
            </div>

            {event.address && (
              <div>
                <p className="text-sm text-gray-600 font-medium">詳細住所</p>
                <p className="text-gray-900">{event.address}</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* タグ */}
      {event.tags && event.tags.length > 0 && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <svg
              className="w-5 h-5 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
              />
            </svg>
            タグ
          </h2>

          <div className="flex flex-wrap gap-2">
            {event.tags.map((tag, index) => (
              <Badge key={`${tag.id}-${index}`} color="yellow">
                {tag.tag}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {/* 外部リンク */}
      <Card className="p-6 space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <svg
            className="w-5 h-5 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
          リンク
        </h2>

        <div className="space-y-2">
          {event.websiteUrl && (
            <a
              href={event.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
              <span className="text-sm font-medium">公式ウェブサイトを開く</span>
            </a>
          )}

          <a
            href={`https://maps.google.com/maps?q=${encodeURIComponent(event.address || event.venue)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span className="text-sm font-medium">Google Mapで見る</span>
          </a>
        </div>
      </Card>
    </div>
  );
};

export default EventDetail;
