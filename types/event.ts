// イベント関連の型定義

import type { Event, EventTag } from '@prisma/client';
import type { EventCreate, EventUpdate, EventSearch } from '@/lib/validators/event';

// イベント型（Prismaから）
export type { Event, EventTag };

// フォーム用の型
export type EventFormData = EventCreate;

// API レスポンス型
export interface EventWithTags extends Event {
  tags: EventTag[];
}

export interface EventListResponse {
  events: EventWithTags[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface EventDetailResponse {
  event: EventWithTags;
}

// スコア付きイベント（Phase 5で使用）
export interface EventScore {
  eventId: string;
  totalScore: number;
  factors: {
    categoryMatch: number;
    areaMatch: number;
    historyBoost: number;
    recencyBoost: number;
    popularityBoost: number;
  };
}

export interface EventWithScore extends EventWithTags {
  score: EventScore;
}

// フィルター型
export type EventFilters = EventSearch;

// エクスポート
export type { EventCreate, EventUpdate, EventSearch };
