import React, { useEffect, useMemo, useRef, useState } from 'react';

export type SortOption = 'newest' | 'oldest' | 'title';

export const PAGE_SIZE_OPTIONS = [12, 24, 48] as const;

interface CollectionItem {
  title: string;
  tags: string[];
  date?: string;
}

export function useCollectionControls<T extends CollectionItem>(
  items: readonly T[],
  options: { hasDate?: boolean; defaultPageSize?: number } = {}
) {
  const { hasDate = true, defaultPageSize = 12 } = options;

  const [sort, setSort] = useState<SortOption>(hasDate ? 'newest' : 'title');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);
  const [page, setPage] = useState<number>(1);

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const item of items) {
      for (const tag of item.tags) {
        tagSet.add(tag);
      }
    }
    return Array.from(tagSet).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const filteredAndSorted = useMemo(() => {
    const filtered = items.filter((item) => {
      if (selectedTag && !item.tags.includes(selectedTag)) return false;
      if (hasDate && dateFrom && (item.date ?? '') < dateFrom) return false;
      if (hasDate && dateTo && (item.date ?? '') > dateTo) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'title') {
        return a.title.localeCompare(b.title);
      }
      const dateA = a.date ?? '';
      const dateB = b.date ?? '';
      return sort === 'newest'
        ? dateB.localeCompare(dateA)
        : dateA.localeCompare(dateB);
    });
  }, [items, selectedTag, hasDate, dateFrom, dateTo, sort]);

  const totalItems = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(page, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, currentPage, pageSize]);

  const handleSortChange = (nextSort: SortOption) => {
    setSort(nextSort);
    setPage(1);
  };

  const handleTagChange = (nextTag: string) => {
    setSelectedTag(nextTag);
    setPage(1);
  };

  const handleDateFromChange = (nextDate: string) => {
    setDateFrom(nextDate);
    setPage(1);
  };

  const handleDateToChange = (nextDate: string) => {
    setDateTo(nextDate);
    setPage(1);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  };

  return {
    sort,
    setSort: handleSortChange,
    selectedTag,
    setSelectedTag: handleTagChange,
    dateFrom,
    setDateFrom: handleDateFromChange,
    dateTo,
    setDateTo: handleDateToChange,
    pageSize,
    setPageSize: handlePageSizeChange,
    page: currentPage,
    setPage,
    availableTags,
    totalItems,
    totalPages,
    paginatedItems,
    hasDate,
  };
}

interface CollectionToolbarProps {
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  selectedTag: string;
  onTagChange: (tag: string) => void;
  availableTags: string[];
  dateFrom?: string;
  dateTo?: string;
  onDateFromChange?: (date: string) => void;
  onDateToChange?: (date: string) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  page: number;
  totalItems: number;
  hasDate?: boolean;
}

export const CollectionToolbar: React.FC<CollectionToolbarProps> = ({
  sort,
  onSortChange,
  selectedTag,
  onTagChange,
  availableTags,
  dateFrom = '',
  dateTo = '',
  onDateFromChange,
  onDateToChange,
  pageSize,
  onPageSizeChange,
  page,
  totalItems,
  hasDate = true,
}) => {
  const [tagMenuOpen, setTagMenuOpen] = useState(false);
  const tagDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tagMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (tagDropdownRef.current && !tagDropdownRef.current.contains(e.target as Node)) {
        setTagMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTagMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [tagMenuOpen]);

  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);
  const hasActiveFilters = Boolean(selectedTag || dateFrom || dateTo);

  return (
    <div className="collection-toolbar" role="region" aria-label="Filter and sort">
      <div className="collection-toolbar__controls">
        <label className="collection-toolbar__field">
          <span className="collection-toolbar__label">Sort</span>
          <select
            className="collection-toolbar__select"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
          >
            {hasDate && <option value="newest">Newest</option>}
            {hasDate && <option value="oldest">Oldest</option>}
            <option value="title">Title A–Z</option>
          </select>
        </label>

        {availableTags.length > 0 && (
          <div className="collection-toolbar__field tag-dropdown" ref={tagDropdownRef}>
            <span className="collection-toolbar__label">Tag</span>
            <button
              type="button"
              className="collection-toolbar__select tag-dropdown__trigger"
              aria-haspopup="listbox"
              aria-expanded={tagMenuOpen}
              onClick={() => setTagMenuOpen((open) => !open)}
            >
              <span>{selectedTag ? `#${selectedTag}` : 'All tags'}</span>
              <span aria-hidden="true">▾</span>
            </button>
            {tagMenuOpen && (
              <ul className="tag-dropdown__menu" role="listbox" aria-label="Filter by tag">
                <li>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedTag === ''}
                    className={`tag-dropdown__option${selectedTag === '' ? ' tag-dropdown__option--active' : ''}`}
                    onClick={() => {
                      onTagChange('');
                      setTagMenuOpen(false);
                    }}
                  >
                    All tags
                  </button>
                </li>
                {availableTags.map((tag) => (
                  <li key={tag}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selectedTag === tag}
                      className={`tag-dropdown__option${selectedTag === tag ? ' tag-dropdown__option--active' : ''}`}
                      onClick={() => {
                        onTagChange(tag);
                        setTagMenuOpen(false);
                      }}
                    >
                      #{tag}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {hasDate && onDateFromChange && onDateToChange && (
          <>
            <label className="collection-toolbar__field">
              <span className="collection-toolbar__label">From</span>
              <input
                type="date"
                className="collection-toolbar__date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(e) => onDateFromChange(e.target.value)}
              />
            </label>
            <label className="collection-toolbar__field">
              <span className="collection-toolbar__label">To</span>
              <input
                type="date"
                className="collection-toolbar__date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(e) => onDateToChange(e.target.value)}
              />
            </label>
          </>
        )}

        <label className="collection-toolbar__field">
          <span className="collection-toolbar__label">Per page</span>
          <select
            className="collection-toolbar__select"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        {hasActiveFilters && (
          <button
            type="button"
            className="collection-toolbar__clear"
            onClick={() => {
              onTagChange('');
              onDateFromChange?.('');
              onDateToChange?.('');
            }}
          >
            Clear
          </button>
        )}
      </div>

      <div className="collection-toolbar__summary">
        {totalItems === 0
          ? 'No matching items'
          : `Showing ${start}–${end} of ${totalItems}`}
      </div>
    </div>
  );
};

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  if (current > 3) pages.push('ellipsis');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  if (current < total - 2) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(page, totalPages);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="pagination__btn"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>

      <div className="pagination__pages">
        {pages.map((item, idx) =>
          item === 'ellipsis' ? (
            <span key={`ellipsis-${idx}`} className="pagination__ellipsis" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`pagination__btn${item === page ? ' pagination__btn--active' : ''}`}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          )
        )}
      </div>

      <button
        type="button"
        className="pagination__btn"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
};
