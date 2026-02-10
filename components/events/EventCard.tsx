'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { EventWithTags } from '@/types/event';
import { Card, Badge } from '@/components/ui';
import {
  getCategoryLabel,
  getAreaLabel,
  getVenueTypeLabel,
} from '@/lib/utils/constants';

interface EventCardProps {
  event: EventWithTags;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  // 日付フォーマット関数
  const formatDate = (date: Date): string => {
    const d = new Date(date);
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  };

  // 日付期間フォーマット関数
  const formatDateRange = (startDate: Date, endDate: Date | null): string => {
    const start = formatDate(startDate);
    if (!endDate) {
      return start;
    }
    const end = formatDate(endDate);
    return `${start} - ${end}`;
  };

  const categoryLabel = getCategoryLabel(event.category as any);
  const areaLabel = getAreaLabel(event.area as any);
  const dateRange = formatDateRange(event.startDate, event.endDate);

  return (
    <Link href={`/events/${event.id}`}>
      <Card
        className="overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg"
        hoverable={true}
      >
        {/* 画像コンテナ */}
        <div className="relative w-full h-48 bg-gray-200 overflow-hidden">
          {event.imageUrl ? (
            <Image
              src={event.imageUrl}
              alt={event.title}
              fill
              className="object-cover transition-transform duration-300 hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-300 to-gray-400">
              <svg
                className="w-12 h-12 text-gray-600"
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
        </div>

        {/* コンテンツ */}
        <div className="p-4 space-y-3">
          {/* バッジ */}
          <div className="flex gap-2 flex-wrap">
            <Badge color="blue" className="text-xs">
              {categoryLabel}
            </Badge>
            <Badge color="purple" className="text-xs">
              {areaLabel}
            </Badge>
          </div>

          {/* タイトル */}
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 hover:text-blue-600 transition-colors">
            {event.title}
          </h3>

          {/* 会場 */}
          <div className="flex items-start gap-2">
            <svg
              className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0"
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
            <p className="text-sm text-gray-600 line-clamp-1">{event.venue}</p>
          </div>

          {/* 開催期間 */}
          <div className="flex items-start gap-2">
            <svg
              className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0"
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
            <p className="text-sm text-gray-600">{dateRange}</p>
          </div>
        </div>
      </Card>
    </Link>
  );
};

export default EventCard;
