'use client';

import React, { useState, useCallback } from 'react';
import {
  PREFECTURES,
  AREAS,
  CATEGORIES,
  VENUE_TYPES,
  AREA_TO_PREFECTURE,
} from '@/lib/utils/constants';
import type { EventFilters } from '@/types/event';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';

export interface EventFilterProps {
  initialFilters?: Partial<EventFilters>;
  onFilterChange: (filters: Partial<EventFilters>) => void;
}

const EventFilter: React.FC<EventFilterProps> = ({
  initialFilters = {},
  onFilterChange,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [internalFilters, setInternalFilters] = useState<{
    prefecture: string;
    area: string;
    category: string;
    venueType: string;
    startDateFrom: string;
    startDateTo: string;
  }>({
    prefecture: initialFilters.prefecture || '',
    area: initialFilters.area || '',
    category: initialFilters.category || '',
    venueType: initialFilters.venueType || '',
    startDateFrom: initialFilters.startDateFrom ? new Date(initialFilters.startDateFrom).toISOString().split('T')[0] : '',
    startDateTo: initialFilters.startDateTo ? new Date(initialFilters.startDateTo).toISOString().split('T')[0] : '',
  });

  // filters として使用（内部用）
  const filters = internalFilters;

  // 選択中の都道府県に基づいてエリアをフィルタリング
  const getFilteredAreas = useCallback(() => {
    if (!filters.prefecture) {
      return Object.entries(AREAS).map(([key, label]) => ({
        value: key,
        label,
      }));
    }

    return Object.entries(AREAS)
      .filter(([key]) => AREA_TO_PREFECTURE[key as keyof typeof AREA_TO_PREFECTURE] === filters.prefecture)
      .map(([key, label]) => ({
        value: key,
        label,
      }));
  }, [filters.prefecture]);

  const handleFilterChange = useCallback(
    (key: keyof Partial<EventFilters>, value: string | undefined) => {
      setInternalFilters((prev) => {
        const updated = { ...prev, [key]: value };

        // 都道府県が変更された場合、エリアをリセット
        if (key === 'prefecture' && value !== prev.prefecture) {
          updated.area = '';
        }

        return updated;
      });
    },
    []
  );

  const handleApplyFilters = useCallback(() => {
    const appliedFilters: Partial<EventFilters> = {};

    if (filters.prefecture) {
      appliedFilters.prefecture = filters.prefecture as any;
    }
    if (filters.area) {
      appliedFilters.area = filters.area as any;
    }
    if (filters.category) {
      appliedFilters.category = filters.category as any;
    }
    if (filters.venueType) {
      appliedFilters.venueType = filters.venueType as any;
    }

    // 日付の処理
    if (filters.startDateFrom) {
      appliedFilters.startDateFrom = new Date(filters.startDateFrom).toISOString();
    }
    if (filters.startDateTo) {
      appliedFilters.startDateTo = new Date(filters.startDateTo).toISOString();
    }

    onFilterChange(appliedFilters);
  }, [filters, onFilterChange]);

  const handleClearFilters = useCallback(() => {
    setInternalFilters({
      prefecture: '',
      area: '',
      category: '',
      venueType: '',
      startDateFrom: '',
      startDateTo: '',
    });
    onFilterChange({});
  }, [onFilterChange]);

  // オプション配列の生成
  const prefectureOptions = Object.entries(PREFECTURES).map(([key, label]) => ({
    value: key,
    label,
  }));

  const areaOptions = getFilteredAreas();

  const categoryOptions = Object.entries(CATEGORIES).map(([key, label]) => ({
    value: key,
    label,
  }));

  const venueTypeOptions = Object.entries(VENUE_TYPES).map(([key, label]) => ({
    value: key,
    label,
  }));

  const hasActiveFilters =
    filters.prefecture ||
    filters.area ||
    filters.category ||
    filters.venueType ||
    filters.startDateFrom ||
    filters.startDateTo;

  return (
    <div className="w-full">
      {/* フィルタートグルボタン */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full p-3 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors mb-4"
        aria-expanded={isExpanded}
        aria-controls="filter-panel"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900">
            フィルター
          </span>
          {hasActiveFilters && (
            <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-semibold text-white bg-blue-600 rounded-full">
              {[
                filters.prefecture,
                filters.area,
                filters.category,
                filters.venueType,
                filters.startDateFrom,
                filters.startDateTo,
              ].filter(Boolean).length}
            </span>
          )}
        </div>
        <svg
          className={`w-5 h-5 text-gray-600 transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </button>

      {/* フィルターパネル */}
      {isExpanded && (
        <Card id="filter-panel" className="p-6 mb-4 border-2 border-blue-100">
          <div className="space-y-6">
            {/* 地域フィルター */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900">地域</h3>

              <Select
                label="都道府県"
                options={prefectureOptions}
                value={filters.prefecture || ''}
                onChange={(e) =>
                  handleFilterChange(
                    'prefecture',
                    e.target.value || undefined
                  )
                }
                placeholder="都道府県を選択"
                className="text-sm"
              />

              <Select
                label="エリア"
                options={areaOptions}
                value={filters.area || ''}
                onChange={(e) =>
                  handleFilterChange('area', e.target.value || undefined)
                }
                placeholder="エリアを選択"
                disabled={!filters.prefecture}
                className="text-sm"
              />
            </div>

            {/* カテゴリと施設タイプ */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900">
                カテゴリ・施設
              </h3>

              <Select
                label="カテゴリ"
                options={categoryOptions}
                value={filters.category || ''}
                onChange={(e) =>
                  handleFilterChange('category', e.target.value || undefined)
                }
                placeholder="カテゴリを選択"
                className="text-sm"
              />

              <Select
                label="施設タイプ"
                options={venueTypeOptions}
                value={filters.venueType || ''}
                onChange={(e) =>
                  handleFilterChange(
                    'venueType',
                    e.target.value || undefined
                  )
                }
                placeholder="施設タイプを選択"
                className="text-sm"
              />
            </div>

            {/* 開催期間 */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900">開催期間</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="開始日（From）"
                  type="date"
                  value={filters.startDateFrom || ''}
                  onChange={(e) =>
                    handleFilterChange(
                      'startDateFrom',
                      e.target.value || undefined
                    )
                  }
                  className="text-sm"
                />

                <Input
                  label="開始日（To）"
                  type="date"
                  value={filters.startDateTo || ''}
                  onChange={(e) =>
                    handleFilterChange(
                      'startDateTo',
                      e.target.value || undefined
                    )
                  }
                  className="text-sm"
                />
              </div>
            </div>

            {/* アクションボタン */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
              <Button
                onClick={handleApplyFilters}
                variant="primary"
                size="md"
                className="flex-1"
                aria-label="フィルターを適用"
              >
                フィルター適用
              </Button>
              <Button
                onClick={handleClearFilters}
                variant="secondary"
                size="md"
                className="flex-1"
                aria-label="フィルターをリセット"
              >
                リセット
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default EventFilter;
