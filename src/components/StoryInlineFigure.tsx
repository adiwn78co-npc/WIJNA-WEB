import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

export interface StoryInlineFigureProps {
  url: string;
  alt: string;
  caption?: string;
  credit?: string;
  fallbackTitle?: string;
  compact?: boolean;
}

function formatInlineCredit(rawCredit?: string): string {
  const trimmed = String(rawCredit || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export const StoryInlineFigure: React.FC<StoryInlineFigureProps> = ({
  url,
  alt,
  caption,
  credit,
  fallbackTitle,
  compact = false,
}) => {
  const [isCaptionOpen, setIsCaptionOpen] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);

  const cleanCaption = String(caption || '').trim();
  const cleanCredit = formatInlineCredit(credit);
  const hasCaptionOrCredit = Boolean(cleanCaption || cleanCredit);

  return (
    <figure
      className={`w-full ${
        compact ? 'my-5 max-w-3xl' : 'my-10 sm:my-12 max-w-5xl'
      } mx-auto select-none`}
    >
      <div className="relative w-full bg-stone-100">
        {!imgFailed ? (
          <img
            src={url}
            alt={alt || fallbackTitle || 'Dokumentasi foto cerita lapangan WIJNA'}
            onError={() => setImgFailed(true)}
            referrerPolicy="no-referrer"
            className={`w-full h-auto ${
              compact ? 'max-h-[340px]' : 'max-h-[680px]'
            } object-cover block select-none`}
           loading="lazy" decoding="async" />
        ) : (
          <div
            className={`w-full ${
              compact ? 'min-h-[200px]' : 'min-h-[320px]'
            } bg-[#165B68] text-white flex flex-col items-center justify-center p-8 text-center`}
          >
            <BookOpen className="w-9 h-9 text-[#FDE047] mb-3" />
            <span className="text-sm font-extrabold">
              {alt || fallbackTitle || 'Dokumentasi Cerita Lapangan WIJNA'}
            </span>
          </div>
        )}

        {hasCaptionOrCredit && (
          <button
            type="button"
            onClick={() => setIsCaptionOpen((prev) => !prev)}
            aria-expanded={isCaptionOpen}
            aria-label={
              isCaptionOpen ? 'Sembunyikan keterangan foto' : 'Tampilkan keterangan foto'
            }
            title={isCaptionOpen ? 'Sembunyikan keterangan foto' : 'Tampilkan keterangan foto'}
            className={`absolute ${
              isCaptionOpen ? '-bottom-3.5' : 'bottom-3'
            } right-4 sm:right-5 z-20 w-7 h-7 rounded-full bg-[#177E8E] hover:bg-[#165B68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#165B68] text-white shadow-sm flex items-center justify-center transition-colors cursor-pointer`}
          >
            <span
              aria-hidden="true"
              className="font-sans text-[13px] font-extrabold leading-none text-white select-none"
            >
              i
            </span>
          </button>
        )}
      </div>

      {hasCaptionOrCredit && isCaptionOpen && (
        <figcaption className="w-full bg-[#F6F5F2] border-b border-stone-200 px-5 sm:px-7 pt-5 pb-4 sm:pb-5 select-text">
          <p className="font-sans text-[13.5px] sm:text-[14.5px] leading-[1.65] text-[#2F2D2D] font-normal pr-2 sm:pr-6">
            {cleanCaption}
            {cleanCredit && (
              <span className="text-[#4A4747]">
                {cleanCaption ? ` (${cleanCredit})` : `(${cleanCredit})`}
              </span>
            )}
          </p>
        </figcaption>
      )}
    </figure>
  );
};
