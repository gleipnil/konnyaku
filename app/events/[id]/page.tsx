'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Card, Badge, Button, Loading } from '@/components/ui';
import type { EventWithTags } from '@/types/event';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<EventWithTags | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/events/${params.id}`);

        if (!response.ok) {
          if (response.status === 404) {
            setError('イベントが見つかりませんでした');
          } else {
            setError('イベントの取得に失敗しました');
          }
          return;
        }

        const data = await response.json();
        setEvent(data);
      } catch (err) {
        console.error('Error fetching event:', err);
        setError('イベントの取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchEvent();
    }
  }, [params.id]);

  // ローディング状態
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loading size="lg" text="イベント情報を読み込んでいます..." />
      </div>
    );
  }

  // エラー状態
  if (error || !event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4 p-8 text-center">
          <div className="mb-4 text-red-600">
            <svg
              className="w-16 h-16 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            {error || 'イベントが見つかりません'}
          </h2>
          <p className="text-gray-600 mb-6">
            指定されたイベントは存在しないか、削除された可能性があります。
          </p>
          <Link href="/admin/events">
            <Button>イベント一覧に戻る</Button>
          </Link>
        </Card>
      </div>
    );
  }

  // カテゴリーの表示名マッピング
  const categoryLabels: Record<string, string> = {
    art: 'アート',
    history: '歴史',
    fashion: 'ファッション',
    food: 'グルメ',
    technology: 'テクノロジー',
    music: '音楽',
    sports: 'スポーツ',
    other: 'その他',
  };

  // エリアの表示名マッピング
  const areaLabels: Record<string, string> = {
    tokyo_shibuya: '東京・渋谷',
    tokyo_shinjuku: '東京・新宿',
    tokyo_ikebukuro: '東京・池袋',
    tokyo_ginza: '東京・銀座',
    tokyo_roppongi: '東京・六本木',
    tokyo_ueno: '東京・上野',
    kanagawa_yokohama: '神奈川・横浜',
    kanagawa_kawasaki: '神奈川・川崎',
    saitama_omiya: '埼玉・大宮',
    chiba_chiba: '千葉・千葉',
  };

  // 会場タイプの表示名マッピング
  const venueTypeLabels: Record<string, string> = {
    museum: '美術館・博物館',
    department_store: '百貨店',
    event_space: 'イベントスペース',
    gallery: 'ギャラリー',
    hall: 'ホール',
    other: 'その他',
  };

  // 日付フォーマット
  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
    });
  };

  // Google Maps リンク生成
  const getGoogleMapsUrl = (address: string) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* パンくずリスト */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <nav className="flex items-center text-sm">
            <Link
              href="/admin/events"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              イベント一覧
            </Link>
            <span className="mx-2 text-gray-400">/</span>
            <span className="text-gray-600">{event.title}</span>
          </nav>
        </div>
      </div>

      {/* メインコンテンツ */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Card className="overflow-hidden">
          {/* イベント画像 */}
          {event.imageUrl && (
            <div className="relative w-full h-96 bg-gray-100">
              <Image
                src={event.imageUrl}
                alt={event.title}
                fill
                className="object-cover"
                priority
              />
            </div>
          )}

          <div className="p-8">
            {/* タイトルとバッジ */}
            <div className="mb-6">
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge color="blue">{categoryLabels[event.category] || event.category}</Badge>
                <Badge color="green">{areaLabels[event.area] || event.area}</Badge>
                <Badge color="purple">{venueTypeLabels[event.venueType] || event.venueType}</Badge>
                {!event.isActive && <Badge color="red">非公開</Badge>}
              </div>

              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                {event.title}
              </h1>

              {/* タグ */}
              {event.tags && event.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <Badge key={tag.id} color="gray">
                      #{tag.tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* 説明 */}
            {event.description && (
              <section className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-3">
                  イベント概要
                </h2>
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {event.description}
                </p>
              </section>
            )}

            {/* イベント情報 */}
            <section className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                開催情報
              </h2>
              <div className="space-y-3">
                {/* 開催期間 */}
                <div className="flex items-start">
                  <div className="w-32 text-gray-600 font-medium">開催期間</div>
                  <div className="flex-1 text-gray-900">
                    {formatDate(event.startDate)}
                    {event.endDate && (
                      <>
                        {' '}〜 {formatDate(event.endDate)}
                      </>
                    )}
                  </div>
                </div>

                {/* 開館時間 */}
                {event.openingHours && (
                  <div className="flex items-start">
                    <div className="w-32 text-gray-600 font-medium">開館時間</div>
                    <div className="flex-1 text-gray-900">{event.openingHours}</div>
                  </div>
                )}

                {/* 入場料 */}
                {event.admissionFee && (
                  <div className="flex items-start">
                    <div className="w-32 text-gray-600 font-medium">入場料</div>
                    <div className="flex-1 text-gray-900">{event.admissionFee}</div>
                  </div>
                )}

                {/* 会場 */}
                <div className="flex items-start">
                  <div className="w-32 text-gray-600 font-medium">会場</div>
                  <div className="flex-1 text-gray-900">{event.venue}</div>
                </div>

                {/* 住所 */}
                {event.address && (
                  <div className="flex items-start">
                    <div className="w-32 text-gray-600 font-medium">住所</div>
                    <div className="flex-1">
                      <p className="text-gray-900 mb-2">{event.address}</p>
                      <a
                        href={getGoogleMapsUrl(event.address)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors text-sm"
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
                        Google マップで見る
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* アクションボタン */}
            <section className="flex flex-wrap gap-4">
              {/* 公式サイトリンク */}
              {event.websiteUrl && (
                <a
                  href={event.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button className="w-full" variant="primary">
                    <svg
                      className="w-5 h-5"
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
                    公式サイトを見る
                  </Button>
                </a>
              )}

              {/* カレンダーに追加ボタン（Phase 6で実装予定） */}
              <Button
                variant="secondary"
                className="flex-1"
                disabled
                title="Phase 6で実装予定"
              >
                <svg
                  className="w-5 h-5"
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
                カレンダーに追加
              </Button>
            </section>

            {/* メタ情報 */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm text-gray-500">
                <div>
                  作成日: {new Date(event.createdAt).toLocaleDateString('ja-JP')}
                </div>
                <div>
                  更新日: {new Date(event.updatedAt).toLocaleDateString('ja-JP')}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* 戻るボタン */}
        <div className="mt-6 text-center">
          <Link href="/admin/events">
            <Button variant="ghost">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              イベント一覧に戻る
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
