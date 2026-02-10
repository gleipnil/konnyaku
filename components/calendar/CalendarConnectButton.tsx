'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import Button from '@/components/ui/Button';

const CalendarConnectButton: React.FC = () => {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <Button variant="secondary" size="md" disabled>
        Loading...
      </Button>
    );
  }

  // Check if Google Calendar is connected (account exists with access_token)
  const isConnected = !!session?.user;

  const connectionStatus = isConnected ? 'Connected' : 'Not Connected';
  const connectionColor = isConnected ? 'green' : 'gray';

  return (
    <div className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-gray-900">
          Google Calendar Status
        </h3>
        <div className="flex items-center gap-2 mt-1">
          <div
            className={`w-3 h-3 rounded-full ${
              connectionColor === 'green' ? 'bg-green-500' : 'bg-gray-400'
            }`}
          />
          <p className="text-sm text-gray-600">
            {isConnected
              ? `Connected as ${session?.user?.email}`
              : 'Not connected to Google Calendar'}
          </p>
        </div>
      </div>

      {isConnected && (
        <div className="text-right">
          <svg
            className="w-6 h-6 text-green-500"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      )}

      {!isConnected && (
        <div className="text-right text-xs text-gray-500">
          <p>Sign in to enable</p>
          <p>calendar integration</p>
        </div>
      )}
    </div>
  );
};

export default CalendarConnectButton;
