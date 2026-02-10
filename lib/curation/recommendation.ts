// レコメンデーションロジック

import { prisma } from '@/lib/prisma';
import type { EventWithScore } from '@/types/event';
import { calculateEventScore } from './scoring';

export interface RecommendationOptions {
  limit?: number;
  offset?: number;
  excludeEventIds?: string[];
}

/**
 * ユーザーにレコメンドするイベントを取得
 * ユーザー設定と選択履歴に基づくスコアリング
 */
export async function getRecommendedEvents(
  userId: string,
  options: RecommendationOptions = {}
): Promise<EventWithScore[]> {
  const { limit = 20, offset = 0, excludeEventIds = [] } = options;

  // ユーザー設定を取得
  const userPreference = await prisma.userPreference.findUnique({
    where: { userId },
  });

  // アクティブなイベントを取得
  const now = new Date();
  const events = await prisma.event.findMany({
    where: {
      isActive: true,
      id: {
        notIn: excludeEventIds,
      },
      OR: [
        {
          endDate: {
            gte: now,
          },
        },
        {
          endDate: null,
          startDate: {
            gte: now,
          },
        },
      ],
    },
    include: {
      tags: true,
    },
  });

  // 設定がない場合は新着順にフォールバック
  if (!userPreference) {
    return events
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(offset, offset + limit)
      .map((event) => ({
        ...event,
        score: {
          eventId: event.id,
          totalScore: 0,
          factors: {
            categoryMatch: 0,
            areaMatch: 0,
            historyBoost: 0,
            recencyBoost: 0,
            popularityBoost: 0,
          },
        },
      }));
  }

  // ユーザーの選択履歴を取得
  const userSelections = await prisma.eventSelection.findMany({
    where: { userId },
    include: {
      event: true,
    },
  });

  // 関心カテゴリとエリアをパース
  const interestedCategories = JSON.parse(
    userPreference.interestedCategories
  ) as string[];
  const interestedAreas = JSON.parse(
    userPreference.interestedAreas
  ) as string[];

  // カテゴリ別の選択履歴をカウント
  const categorySelectionMap = new Map<string, number>();
  userSelections.forEach((selection) => {
    const category = selection.event.category;
    categorySelectionMap.set(
      category,
      (categorySelectionMap.get(category) || 0) + 1
    );
  });

  // 各イベントのスコアを計算
  const eventsWithScore: EventWithScore[] = events.map((event) => {
    // そのイベントのカテゴリの選択履歴を取得
    const categorySelections = userSelections.filter(
      (s) => s.event.category === event.category
    );

    const score = calculateEventScore(event, {
      interestedCategories,
      interestedAreas,
      userSelections: categorySelections,
    });

    return {
      ...event,
      score,
    };
  });

  // スコア順にソート（降順）、同点の場合は新着順
  const sortedEvents = eventsWithScore.sort((a, b) => {
    if (b.score.totalScore !== a.score.totalScore) {
      return b.score.totalScore - a.score.totalScore;
    }
    return b.createdAt.getTime() - a.createdAt.getTime();
  });

  // ページネーション
  return sortedEvents.slice(offset, offset + limit);
}
