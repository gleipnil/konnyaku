'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Button from '@/components/ui/Button';

interface SelectEventButtonProps {
  eventId: string;
  initialSelected?: boolean;
  onToggle?: (selected: boolean) => void;
}

const SelectEventButton: React.FC<SelectEventButtonProps> = ({
  eventId,
  initialSelected = false,
  onToggle,
}) => {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(initialSelected);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Update selected state when initialSelected changes
  useEffect(() => {
    setSelected(initialSelected);
  }, [initialSelected]);

  const handleToggleSelection = useCallback(async () => {
    if (!session?.user) {
      setMessage({
        type: 'error',
        text: 'Please sign in to save event selections',
      });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const newSelected = !selected;
      const method = newSelected ? 'POST' : 'DELETE';

      const response = await fetch('/api/users/selections', {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage({
          type: 'error',
          text: data.error || 'Failed to update event selection',
        });
        return;
      }

      setSelected(newSelected);

      setMessage({
        type: 'success',
        text: newSelected
          ? 'Event added to your selections!'
          : 'Event removed from your selections',
      });

      // Clear message after 2 seconds
      setTimeout(() => setMessage(null), 2000);

      // Call onToggle callback if provided
      if (onToggle) {
        onToggle(newSelected);
      }
    } catch (error) {
      console.error('Error updating event selection:', error);
      setMessage({
        type: 'error',
        text: 'An error occurred while updating your selection',
      });
    } finally {
      setLoading(false);
    }
  }, [eventId, session, selected, onToggle]);

  if (status === 'loading') {
    return (
      <Button variant="secondary" size="sm" disabled>
        Loading...
      </Button>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        onClick={handleToggleSelection}
        loading={loading}
        size="sm"
        variant={selected ? 'primary' : 'secondary'}
        disabled={!session?.user}
        className={`w-full transition-all ${
          selected ? 'bg-red-600 hover:bg-red-700' : ''
        }`}
        title={selected ? 'Remove from selections' : 'Add to selections'}
      >
        <svg
          className="w-4 h-4"
          fill={selected ? 'currentColor' : 'none'}
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
        <span>{selected ? 'In Selections' : 'Add to Selections'}</span>
      </Button>

      {message && (
        <div
          className={`p-2 rounded-md text-xs font-medium transition-all text-center ${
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

export default SelectEventButton;
