import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { StorySlideData, ActiveDrawer } from '../types';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { StorySlide } from './StorySlide';
import { ProgressNavigation } from './ProgressNavigation';

interface StoryCarouselProps {
  slides?: StorySlideData[];
  onOpenDetails?: (slide: StorySlideData) => void;
  onOpenDrawer?: (drawer: ActiveDrawer) => void;
  onOpenStoryPage?: (slug: string) => void;
  onOpenStoriesDirectory?: () => void;
  onBackToHome?: () => void;
}

const SLIDE_DURATION_MS = 5000; // 5 seconds per slide
const TICK_INTERVAL_MS = 50;

export const StoryCarousel: React.FC<StoryCarouselProps> = ({
  onOpenDrawer,
  onOpenStoryPage,
  onOpenStoriesDirectory,
  onBackToHome,
}) => {
  const { heroSections } = useLocalizedCms();

  const activeHeroes = useMemo(
    () =>
      (heroSections || [])
        .filter((h) => h.is_active)
        .sort((a, b) => a.display_order - b.display_order),
    [heroSections]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const progressTimerRef = useRef<number | null>(null);

  const totalSlides = activeHeroes.length;
  const safeCurrentIndex = totalSlides > 0 && currentIndex >= totalSlides ? 0 : currentIndex;

  const goToNextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => ((prev >= totalSlides ? 0 : prev) + 1) % totalSlides);
    setProgress(0);
  }, [totalSlides]);

  const goToPrevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => ((prev >= totalSlides ? 0 : prev) - 1 + totalSlides) % totalSlides);
    setProgress(0);
  }, [totalSlides]);

  const selectSlide = useCallback((index: number) => {
    setCurrentIndex(index);
    setProgress(0);
  }, []);

  const togglePause = useCallback(() => {
    setIsManuallyPaused((prev) => !prev);
  }, []);

  const isPaused = isHovered || isManuallyPaused || totalSlides <= 1;

  useEffect(() => {
    if (isPaused) {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }
      return;
    }

    const stepIncrement = (TICK_INTERVAL_MS / SLIDE_DURATION_MS) * 100;

    progressTimerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          goToNextSlide();
          return 0;
        }
        return prev + stepIncrement;
      });
    }, TICK_INTERVAL_MS);

    return () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }
    };
  }, [isPaused, goToNextSlide]);

  // Keyboard navigation
  useEffect(() => {
    if (totalSlides <= 1) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        goToNextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        goToPrevSlide();
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalSlides, goToNextSlide, goToPrevSlide, togglePause]);

  // Touch Swipe Handlers for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (totalSlides <= 1) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (totalSlides <= 1) return;
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaX = touchEndX - touchStartXRef.current;
    const deltaY = touchEndY - touchStartYRef.current;

    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        goToNextSlide();
      } else {
        goToPrevSlide();
      }
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  // If Admin deactivates all Hero slides, hide the Hero Section cleanly
  if (totalSlides === 0) {
    return null;
  }

  const progressNavItems = activeHeroes.map((h, idx) => ({
    id: h.id,
    number: String(idx + 1).padStart(2, '0'),
    headline: h.title,
  }));

  return (
    <section
      id="story-carousel-container"
      aria-label="WIJNA Full Page Story Carousel"
      className="relative w-full h-screen min-h-[620px] bg-[#27A5BD] overflow-hidden select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Dynamic Active Hero Slides */}
      {activeHeroes.map((hero, index) => {
        const nextIndex = totalSlides > 1 ? (safeCurrentIndex + 1) % totalSlides : 0;
        const shouldLoadImage = index === 0 || index === safeCurrentIndex || index === nextIndex;
        return (
          <StorySlide
            key={hero.id}
            hero={hero}
            slideIndex={index}
            isActive={index === safeCurrentIndex}
            shouldLoadImage={shouldLoadImage}
            onOpenDrawer={onOpenDrawer}
            onOpenStoryPage={onOpenStoryPage}
            onOpenStoriesDirectory={onOpenStoriesDirectory}
            onBackToHome={onBackToHome}
            onPrevSlide={totalSlides > 1 ? goToPrevSlide : undefined}
            onNextSlide={totalSlides > 1 ? goToNextSlide : undefined}
          />
        );
      })}

      {/* Progress Navigation on the Right side (Desktop) */}
      <ProgressNavigation
        slides={progressNavItems}
        currentIndex={safeCurrentIndex}
        progress={progress}
        isPaused={isPaused}
        onSelectSlide={selectSlide}
      />
    </section>
  );
};
