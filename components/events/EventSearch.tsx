'use client';

import React, { useState, useCallback } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export interface EventSearchProps {
  initialKeyword?: string;
  onSearch: (keyword: string) => void;
}

const EventSearch: React.FC<EventSearchProps> = ({
  initialKeyword = '',
  onSearch,
}) => {
  const [keyword, setKeyword] = useState(initialKeyword);

  const handleSearch = useCallback(() => {
    onSearch(keyword);
  }, [keyword, onSearch]);

  const handleClear = useCallback(() => {
    setKeyword('');
    onSearch('');
  }, [onSearch]);

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        handleSearch();
      }
    },
    [handleSearch]
  );

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row gap-2 w-full">
        <Input
          placeholder="イベント名、会場、キーワードで検索..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyPress={handleKeyPress}
          className="flex-1"
          aria-label="イベント検索キーワード"
        />
        <div className="flex gap-2 flex-shrink-0">
          <Button
            onClick={handleSearch}
            variant="primary"
            size="md"
            className="whitespace-nowrap"
            aria-label="検索を実行"
          >
            検索
          </Button>
          <Button
            onClick={handleClear}
            variant="secondary"
            size="md"
            className="whitespace-nowrap"
            aria-label="検索条件をクリア"
          >
            クリア
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EventSearch;
