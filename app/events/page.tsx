'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

export const dynamic = 'force-dynamic';
import type { EventListResponse } from '@/types/event';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import { EventCard, EventSearch, EventFilter } from '@/components/events';
import {
  PREFECTURES,
  AREAS,
  CATEGORIES,
  VENUE_TYPES,
  type Prefecture,
  type Area,
  type Category,
  type VenueType,
} from '@/lib/utils/constants';

// Pagination Component
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  isLoading = false,
}) => {
  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first page
      pages.push(1);

      // Calculate range around current page
      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);

      // Adjust range if at edges
      if (currentPage <= 3) {
        endPage = 4;
      } else if (currentPage >= totalPages - 2) {
        startPage = totalPages - 3;
      }

      // Add ellipsis before range if needed
      if (startPage > 2) {
        pages.push('...');
      }

      // Add page range
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      // Add ellipsis after range if needed
      if (endPage < totalPages - 1) {
        pages.push('...');
      }

      // Show last page
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t border-gray-200">
      <div className="text-sm text-gray-600">
        全 {totalItems} 件中 {Math.min((currentPage - 1) * 20 + 1, totalItems)} -{' '}
        {Math.min(currentPage * 20, totalItems)} 件を表示
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!canGoPrevious || isLoading}
        >
          前へ
        </Button>

        <div className="flex gap-1">
          {getPageNumbers().map((page, index) => {
            if (page === '...') {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="px-3 py-1.5 text-gray-400"
                >
                  ...
                </span>
              );
            }

            const pageNum = page as number;
            const isActive = pageNum === currentPage;

            return (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                disabled={isActive || isLoading}
                className={`px-3 py-1.5 text-sm rounded transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white font-medium'
                    : 'text-gray-700 hover:bg-gray-100 disabled:opacity-50'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!canGoNext || isLoading}
        >
          次へ
        </Button>
      </div>
    </div>
  );
};

// Main Events List Page Component
const EventsContent: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const getEnumParam = <T extends string>(
    value: string | null,
    validValues: readonly T[]
  ): T | undefined => {
    if (!value) return undefined;
    return validValues.includes(value as T) ? (value as T) : undefined;
  };

  const prefecture = getEnumParam<Prefecture>(
    searchParams.get('prefecture'),
    Object.keys(PREFECTURES) as Prefecture[]
  );
  const area = getEnumParam<Area>(
    searchParams.get('area'),
    Object.keys(AREAS) as Area[]
  );
  const category = getEnumParam<Category>(
    searchParams.get('category'),
    Object.keys(CATEGORIES) as Category[]
  );
  const venueType = getEnumParam<VenueType>(
    searchParams.get('venueType'),
    Object.keys(VENUE_TYPES) as VenueType[]
  );

  const [events, setEvents] = useState<EventListResponse['events']>([]);
  const [pagination, setPagination] = useState<EventListResponse['pagination']>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState('');

  // Get current page from URL params
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  // Fetch events
  const fetchEvents = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Build query params
      const params = new URLSearchParams();
      params.set('page', currentPage.toString());
      params.set('limit', '20');

      // Add filter params from searchParams
      const prefecture = searchParams.get('prefecture');
      const area = searchParams.get('area');
      const category = searchParams.get('category');
      const venueType = searchParams.get('venueType');
      const startDateFrom = searchParams.get('startDateFrom');
      const startDateTo = searchParams.get('startDateTo');
      const searchKeyword = searchParams.get('keyword');

      if (prefecture) params.set('prefecture', prefecture);
      if (area) params.set('area', area);
      if (category) params.set('category', category);
      if (venueType) params.set('venueType', venueType);
      if (startDateFrom) params.set('startDateFrom', startDateFrom);
      if (startDateTo) params.set('startDateTo', startDateTo);
      if (searchKeyword) params.set('keyword', searchKeyword);

      const response = await fetch(`/api/events?${params.toString()}`);

      if (!response.ok) {
        throw new Error('イベントの取得に失敗しました');
      }

      const data: EventListResponse = await response.json();
      setEvents(data.events);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, searchParams]);

  // Fetch events when page or filters change
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Initialize keyword from URL
  useEffect(() => {
    const searchKeyword = searchParams.get('keyword');
    if (searchKeyword) {
      setKeyword(searchKeyword);
    }
  }, [searchParams]);

  // Handle page change
  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`/events?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle search
  const handleSearch = (searchKeyword: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchKeyword) {
      params.set('keyword', searchKeyword);
    } else {
      params.delete('keyword');
    }
    params.set('page', '1'); // Reset to page 1
    router.push(`/events?${params.toString()}`);
  };

  // Handle filter change
  const handleFilterChange = (filters: {
    prefecture?: string;
    area?: string;
    category?: string;
    venueType?: string;
  }) => {
    const params = new URLSearchParams(searchParams.toString());

    if (filters.prefecture) {
      params.set('prefecture', filters.prefecture);
    } else {
      params.delete('prefecture');
    }

    if (filters.area) {
      params.set('area', filters.area);
    } else {
      params.delete('area');
    }

    if (filters.category) {
      params.set('category', filters.category);
    } else {
      params.delete('category');
    }

    if (filters.venueType) {
      params.set('venueType', filters.venueType);
    } else {
      params.delete('venueType');
    }

    params.set('page', '1'); // Reset to page 1
    router.push(`/events?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">イベント一覧</h1>
          <p className="mt-2 text-gray-600">
            首都圏の美術館・博物館・イベント情報
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <div className="mb-6 bg-white rounded-lg border border-gray-200 p-6">
          <EventSearch
            initialKeyword={keyword}
            onSearch={handleSearch}
          />
        </div>

        {/* Filter Section */}
        <div className="mb-8 bg-white rounded-lg border border-gray-200 p-6">
          <EventFilter
            initialFilters={{
              prefecture,
              area,
              category,
              venueType,
            }}
            onFilterChange={handleFilterChange}
          />
        </div>

        {/* Error State */}
        {error && (
          <div
            className="mb-8 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded"
            role="alert"
          >
            <p className="font-medium">エラーが発生しました</p>
            <p className="text-sm">{error}</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={fetchEvents}
              className="mt-3"
            >
              再試行
            </Button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <Loading size="lg" text="イベントを読み込んでいます..." />
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && events.length === 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">
              イベントが見つかりません
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              検索条件を変更してください
            </p>
          </div>
        )}

        {/* Events Grid */}
        {!isLoading && !error && events.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>

            {/* Pagination */}
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              onPageChange={handlePageChange}
              isLoading={isLoading}
            />
          </>
        )}
      </main>
    </div>
  );
};

// Wrap with Suspense to fix useSearchParams() error
const EventsPage: React.FC = () => {
  return (
    <Suspense fallback={<Loading />}>
      <EventsContent />
    </Suspense>
  );
};

export default EventsPage;
