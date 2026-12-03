import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SupportedLanguage } from '../types/i18n';

export type PerPageOption = number | 'all';

interface DirectoryPaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: PerPageOption;
  perPageOptions?: PerPageOption[];
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (next: PerPageOption) => void;
  language: SupportedLanguage;
  itemLabel?: { id: string; en: string };
}

function buildPageSequence(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];

  if (current > 3) {
    pages.push('ellipsis');
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < total - 2) {
    pages.push('ellipsis');
  }

  pages.push(total);
  return pages;
}

export const DirectoryPagination: React.FC<DirectoryPaginationProps> = ({
  currentPage,
  totalItems,
  itemsPerPage,
  perPageOptions = [6, 9, 12, 18, 'all'],
  onPageChange,
  onItemsPerPageChange,
  language,
  itemLabel = { id: 'cerita', en: 'stories' },
}) => {
  if (totalItems === 0) return null;

  const effectivePerPage = itemsPerPage === 'all' ? totalItems : itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(totalItems / effectivePerPage));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const rangeStart = (safePage - 1) * effectivePerPage + 1;
  const rangeEnd = Math.min(totalItems, safePage * effectivePerPage);
  const pageSequence = buildPageSequence(safePage, totalPages);

  return (
    <nav
      aria-label={language === 'id' ? 'Navigasi halaman' : 'Pagination'}
      className="relative z-10 mt-12 pt-6 border-t border-stone-200 flex flex-col md:flex-row md:items-center justify-between gap-5"
    >
      {/* Left: Range Summary + Items Per Page Selector */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-500">
        <span className="tabular-nums font-medium">
          {language === 'id'
            ? `Menampilkan ${rangeStart}–${rangeEnd} dari ${totalItems} ${itemLabel.id}`
            : `Showing ${rangeStart}–${rangeEnd} of ${totalItems} ${itemLabel.en}`}
        </span>

        <span className="text-stone-300 hidden sm:inline" aria-hidden="true">
          ·
        </span>

        <div className="flex items-center gap-1.5">
          <span className="font-semibold text-stone-600">
            {language === 'id' ? 'Tampilkan:' : 'Show:'}
          </span>
          <div className="inline-flex items-center gap-0.5">
            {perPageOptions.map((opt) => {
              const active = itemsPerPage === opt;
              const label = opt === 'all' ? (language === 'id' ? 'Semua' : 'All') : String(opt);
              return (
                <button
                  key={String(opt)}
                  type="button"
                  onClick={() => onItemsPerPageChange(opt)}
                  aria-pressed={active}
                  className={`px-2 py-1 rounded-full text-xs tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#165B68] text-white font-bold'
                      : 'text-stone-600 hover:text-[#165B68] hover:bg-stone-100 font-medium'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Page Numbers (1, 2, 3, ..., N) + Prev / Next */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1 self-start md:self-auto">
          <button
            type="button"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage <= 1}
            aria-label={language === 'id' ? 'Halaman sebelumnya' : 'Previous page'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-stone-600 hover:text-[#165B68] hover:bg-stone-100 disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {pageSequence.map((entry, idx) =>
            entry === 'ellipsis' ? (
              <span
                key={`ellipsis-${idx}`}
                aria-hidden="true"
                className="inline-flex items-center justify-center w-8 h-9 text-xs text-stone-400 select-none"
              >
                &hellip;
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                aria-current={entry === safePage ? 'page' : undefined}
                className={`inline-flex items-center justify-center min-w-9 h-9 px-2.5 rounded-full text-xs tabular-nums transition-colors cursor-pointer ${
                  entry === safePage
                    ? 'bg-[#165B68] text-white font-extrabold'
                    : 'text-stone-700 hover:text-[#165B68] hover:bg-stone-100 font-semibold'
                }`}
              >
                {entry}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= totalPages}
            aria-label={language === 'id' ? 'Halaman berikutnya' : 'Next page'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-stone-600 hover:text-[#165B68] hover:bg-stone-100 disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </nav>
  );
};
