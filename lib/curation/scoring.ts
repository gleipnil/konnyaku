// キュレーションスコアリングロジック

import type { Event, EventSelection } from '@prisma/client';
import type { EventScore } from '@/types/event';

export interface ScoringContext {
  interestedCategories: string[];
  interestedAreas: string[];
  userSelections: EventSelection[];
}

/**
 * イベントのスコアを計算
 * 最大30点
 */
export function calculateEventScore(
  event: Event,
  context: ScoringContext
): EventScore {
  const factors = {
    categoryMatch: calculateCategoryMatch(event, context.interestedCategories),
    areaMatch: calculateAreaMatch(event, context.interestedAreas),
    historyBoost: calculateHistoryBoost(event, context.userSelections),
    recencyBoost: calculateRecencyBoost(event),
    popularityBoost: 0, // 初期実装は0点
  };

  const totalScore =
    factors.categoryMatch +
    factors.areaMatch +
    factors.historyBoost +
    factors.recencyBoost +
    factors.popularityBoost;

  return {
    eventId: event.id,
    totalScore,
    factors,
  };
}

/**
 * カテゴリマッチスコア（0-10点）
 * ユーザーの関心カテゴリに含まれていれば10点
 */
function calculateCategoryMatch(
  event: Event,
  interestedCategories: string[]
): number {
  return interestedCategories.includes(event.category) ? 10 : 0;
}

/**
 * エリアマッチスコア（0-10点）
 * ユーザーの関心エリアに含まれていれば10点
 */
function calculateAreaMatch(
  event: Event,
  interestedAreas: string[]
): number {
  return interestedAreas.includes(event.area) ? 10 : 0;
}

/**
 * 履歴ブーストスコア（0-5点）
 * 同カテゴリの過去選択数 × 1点（最大5点）
 */
function calculateHistoryBoost(
  event: Event,
  userSelections: EventSelection[]
): number {
  // 過去の選択からイベントIDを抽出（実際のイベントデータが必要なため、ここではカウントのみ）
  // 実装では、userSelectionsに紐づくイベントのカテゴリを事前に取得しておく必要がある
  // 簡易実装として、選択履歴の数でブーストを計算
  const selectionCount = userSelections.length;
  const boost = Math.min(selectionCount, 5);
  return boost;
}

/**
 * 開催日の近さブースト（0-3点）
 * 2週間以内: 3点
 * 1ヶ月以内: 2点
 * それ以上: 1点
 */
function calculateRecencyBoost(event: Event): number {
  const now = new Date();
  const startDate = new Date(event.startDate);
  const diffTime = startDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    // すでに開催中または終了
    const endDate = event.endDate ? new Date(event.endDate) : startDate;
    const endDiffDays = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (endDiffDays >= 0) {
      // 開催中
      return 3;
    }
    // 終了済み
    return 0;
  }

  if (diffDays <= 14) {
    return 3;
  } else if (diffDays <= 30) {
    return 2;
  } else {
    return 1;
  }
}
