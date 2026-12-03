import React from 'react';
import { SymmetricalPattern } from './SymmetricalPattern';
import { stripWrappingQuotes } from '../utils/storyTextFormat';

interface StoryPullQuoteCardProps {
  quote: string;
  compact?: boolean;
}

/**
 * Clean editorial pull-quote card displaying only the quote itself
 * over a crisp white frame with WIJNA's subtle Kawung watermark.
 */
export const StoryPullQuoteCard: React.FC<StoryPullQuoteCardProps> = ({
  quote,
  compact = false,
}) => {
  const cleanQuote = stripWrappingQuotes(quote);
  if (!cleanQuote) return null;

  return (
    <blockquote
      className={`bg-white border border-stone-200 relative overflow-hidden ${
        compact ? 'p-4 sm:p-5 my-4' : 'p-6 sm:p-8 my-8'
      }`}
    >
      <div
        className="absolute bottom-0 right-0 w-[40%] h-full pointer-events-none opacity-10"
        aria-hidden="true"
      >
        <SymmetricalPattern variant={4} color="#1E8A9E" />
      </div>
      <div className="relative z-10">
        <p
          className={`font-serif italic text-[#221F1F] leading-relaxed ${
            compact ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'
          }`}
        >
          &ldquo;{cleanQuote}&rdquo;
        </p>
      </div>
    </blockquote>
  );
};
