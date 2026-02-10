'use client';

import React, { useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import Button from '@/components/ui/Button';

interface AddToCalendarButtonProps {
  eventId: string;
  onSuccess?: () => void;
}

const AddToCalendarButton: React.FC<AddToCalendarButtonProps> = ({
  eventId,
  onSuccess,
}) => {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleAddToCalendar = useCallback(async () => {
    if (!session?.user) {
      setMessage({
        type: 'error',
        text: 'Please sign in to add events to your calendar',
      });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/calendar/add-event', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ eventId }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage({
          type: 'error',
          text: data.error || 'Failed to add event to calendar',
        });
        return;
      }

      setMessage({
        type: 'success',
        text: 'Event added to your Google Calendar successfully!',
      });

      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000);

      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Error adding event to calendar:', error);
      setMessage({
        type: 'error',
        text: 'An error occurred while adding the event to your calendar',
      });
    } finally {
      setLoading(false);
    }
  }, [eventId, session, onSuccess]);

  if (status === 'loading') {
    return (
      <Button variant="secondary" size="md" disabled>
        Loading...
      </Button>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        onClick={handleAddToCalendar}
        loading={loading}
        size="md"
        variant="primary"
        className="w-full"
        disabled={!session?.user}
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
        <span>Add to Google Calendar</span>
      </Button>

      {message && (
        <div
          className={`p-3 rounded-md text-sm font-medium transition-all ${
            message.type === 'success'
              ? 'bg-green-100 text-green-800 border border-green-300'
              : 'bg-red-100 text-red-800 border border-red-300'
          }`}
          role="alert"
        >
          {message.text}
        </div>
      )}
    </div>
  );
};

export default AddToCalendarButton;
