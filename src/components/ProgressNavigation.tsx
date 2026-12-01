import React from 'react';

export interface ProgressNavSlideItem {
  id: string;
  number: string;
  headline: string;
}

interface ProgressNavigationProps {
  slides: ProgressNavSlideItem[];
  currentIndex: number;
  progress: number; // 0 to 100
  isPaused: boolean;
  onSelectSlide: (index: number) => void;
  onTogglePause?: () => void;
}

export const ProgressNavigation: React.FC<ProgressNavigationProps> = ({
  slides,
  currentIndex,
  onSelectSlide,
}) => {
  if (slides.length <= 1) {
    return null;
  }

  return (
    <nav
      id="desktop-progress-nav"
      aria-label="Story carousel navigation"
      className="hidden lg:flex absolute right-5 sm:right-8 lg:right-10 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-3.5 select-none"
    >
      {slides.map((slide, index) => {
        const isActive = index === currentIndex;

        return (
          <button
            key={slide.id}
            id={`nav-dot-${slide.number}`}
            type="button"
            onClick={() => onSelectSlide(index)}
            className="group relative flex items-center justify-center w-6 h-6 p-0 bg-transparent border-none cursor-pointer outline-none transition-transform duration-150 hover:scale-110"
            aria-label={`Story ${slide.number}: ${slide.headline}`}
            aria-current={isActive ? 'true' : undefined}
          >
            {/* Circular Orange Dot */}
            <span
              className={`rounded-full transition-all duration-200 shadow-xs ${
                isActive
                  ? 'w-3.5 h-3.5 bg-[#F8B416] scale-110'
                  : 'w-2.5 h-2.5 bg-[#F8B416]/55 group-hover:bg-[#F8B416]'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
};
