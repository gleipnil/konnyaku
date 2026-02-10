'use client';

import { useRouter } from 'next/navigation';
import EventForm, { EventFormData } from '@/components/events/EventForm';

export default function NewEventPage() {
  const router = useRouter();

  const handleSubmit = async (data: EventFormData) => {
    const response = await fetch('/api/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'イベントの作成に失敗しました');
    }

    router.push('/admin/events');
    router.refresh();
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">新規イベント作成</h1>
        <p className="text-gray-600 mt-2">新しいイベント情報を登録します</p>
      </div>

      <EventForm onSubmit={handleSubmit} />
    </div>
  );
}
