'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import EventForm, { EventFormData } from '@/components/events/EventForm';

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

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEvent() {
      try {
        const response = await fetch(`/api/events/${eventId}`);
        if (!response.ok) {
          throw new Error('イベントの取得に失敗しました');
        }
        const data = await response.json();
        setEvent(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'エラーが発生しました');
      } finally {
        setLoading(false);
      }
    }

    fetchEvent();
  }, [eventId]);

  const handleSubmit = async (data: EventFormData) => {
    const response = await fetch(`/api/events/${eventId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'イベントの更新に失敗しました');
    }

    router.push('/admin/events');
    router.refresh();
  };

  if (loading) {
    return (
      <div className="max-w-4xl">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">読み込み中...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-4xl">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error || 'イベントが見つかりません'}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">イベント編集</h1>
        <p className="text-gray-600 mt-2">イベント情報を編集します</p>
      </div>

      <EventForm initialData={event} onSubmit={handleSubmit} />
    </div>
  );
}
