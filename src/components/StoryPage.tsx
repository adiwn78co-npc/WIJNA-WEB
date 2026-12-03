import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { StoryArticle, ALL_STORY_ARTICLES, getStoryBySlugOrId } from '../data/allStoryArticles';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { ActiveDrawer } from '../types';
import { StoryRecord } from '../types/cms';
import { SymmetricalPattern } from './SymmetricalPattern';
import { EditorialLink } from './EditorialLink';
import { getHeroFocalImageClasses } from '../utils/heroFocal';
import { StoryInlineFigure } from './StoryInlineFigure';
import { StoryPullQuoteCard } from './StoryPullQuoteCard';
import { renderHighlightedText, stripHighlightMarkers } from '../utils/storyTextFormat';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';

interface StoryPageProps {
  storySlugOrId: string;
  onBackToStories: () => void;
  onSelectStory: (slugOrId: string) => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
}

function mapStoryRecordToArticle(rec: StoryRecord): StoryArticle & { focalPosition?: string } {
  const rawParagraphs = rec.full_content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const paragraphs = rawParagraphs.length > 0 ? rawParagraphs : [rec.short_summary];
  const wordCount = stripHighlightMarkers(rec.full_content).trim().split(/\s+/).filter(Boolean).length;
  const readTimeMinutes = Math.max(2, Math.round(wordCount / 180));
  const tags = [rec.category, rec.theme, rec.story_type, rec.location]
    .map((t) => String(t || '').trim())
    .filter(Boolean);

  return {
    id: rec.id,
    slug: rec.slug,
    title: rec.title,
    subtitle: rec.short_summary,
    category: rec.category,
    topicBadge: `${rec.category.toUpperCase()} · ${rec.location.toUpperCase()}`,
    location: rec.location,
    region: rec.location,
    country: 'Indonesia',
    date: rec.formatted_date,
    publishedDateISO: rec.publication_date,
    readTimeMinutes,
    author: {
      name: rec.author || 'WIJNA Editorial Desk',
      role: rec.author_role || 'Field Facilitator',
      organization: 'Yayasan Wahana Wijnamurti Indonesia',
      avatarUrl: '/assets/stories/story-01-ambon-peace.webp',
      bio: 'Documenting localized peacebuilding and community resilience initiatives across the Indonesian archipelago.',
    },
    photographer: {
      name: 'WIJNA Media Collective',
      role: 'Field Photographer',
      creditText: 'Photo: WIJNA Field Archive',
    },
    heroImage: {
      url: rec.featured_image_url,
      alt: rec.image_alt || rec.title,
      caption:
        String(rec.featured_image_caption || '').trim() ||
        `${rec.location} — ${rec.short_summary}`,
      credit:
        String(rec.featured_image_credit || '').trim() || 'Photo: WIJNA Field Archive',
    },
    galleryImages: Array.isArray(rec.gallery_images)
      ? rec.gallery_images
          .filter((g) => g && g.image_url)
          .map((g, idx) => ({
            id: g.id || `${rec.id}-slide-${idx + 2}`,
            url: g.image_url,
            alt: g.image_alt || rec.title,
            caption: g.caption || '',
            credit: g.credit || 'Photo: WIJNA Field Archive',
          }))
      : [],
    topQuotes: Array.isArray(rec.pull_quotes)
      ? [...rec.pull_quotes]
          .filter((q) => q && String(q.quote || '').trim() && Math.round(Number(q.after_paragraph) || 0) <= 0)
          .sort((a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0))
          .map((q, idx) => ({
            id: q.id || `${rec.id}-top-quote-${idx + 1}`,
            quote: String(q.quote).trim(),
          }))
      : [],
    sections: (() => {
      const validInline = Array.isArray(rec.inline_images)
        ? rec.inline_images.filter((img) => img && String(img.image_url || '').trim())
        : [];
      const validAnchoredQuotes = Array.isArray(rec.pull_quotes)
        ? [...rec.pull_quotes]
            .filter((q) => q && String(q.quote || '').trim() && Math.round(Number(q.after_paragraph) || 0) >= 1)
            .sort((a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0))
        : [];

      if (validInline.length === 0 && validAnchoredQuotes.length === 0) {
        return [
          {
            id: `${rec.id}-body`,
            paragraphs,
          },
        ];
      }

      const byPara = new Map<
        number,
        Array<{ id: string; url: string; alt: string; caption: string; credit: string }>
      >();
      validInline.forEach((img, idx) => {
        const clampedPara = Math.max(
          1,
          Math.min(paragraphs.length, Math.round(Number(img.after_paragraph) || 1))
        );
        const list = byPara.get(clampedPara) || [];
        list.push({
          id: img.id || `${rec.id}-inline-${idx + 1}`,
          url: img.image_url,
          alt: img.image_alt || rec.title,
          caption: img.caption || '',
          credit: img.credit || 'Photo: WIJNA Field Archive',
        });
        byPara.set(clampedPara, list);
      });

      const quotesByPara = new Map<number, Array<{ id: string; quote: string }>>();
      validAnchoredQuotes.forEach((q, idx) => {
        const clampedPara = Math.max(
          1,
          Math.min(paragraphs.length, Math.round(Number(q.after_paragraph) || 1))
        );
        const list = quotesByPara.get(clampedPara) || [];
        list.push({
          id: q.id || `${rec.id}-quote-${idx + 1}`,
          quote: String(q.quote).trim(),
        });
        quotesByPara.set(clampedPara, list);
      });

      const builtSections: StoryArticle['sections'] = [];
      let pendingParagraphs: string[] = [];

      paragraphs.forEach((para, idx) => {
        const paraNum = idx + 1;
        pendingParagraphs.push(para);
        const anchoredImages = byPara.get(paraNum);
        const anchoredQuotes = quotesByPara.get(paraNum);
        if (
          (anchoredImages && anchoredImages.length > 0) ||
          (anchoredQuotes && anchoredQuotes.length > 0)
        ) {
          builtSections.push({
            id: `${rec.id}-sec-${paraNum}`,
            paragraphs: pendingParagraphs,
            inlineImages: anchoredImages,
            editorialQuotes: anchoredQuotes,
          });
          pendingParagraphs = [];
        }
      });

      if (pendingParagraphs.length > 0) {
        builtSections.push({
          id: `${rec.id}-sec-tail`,
          paragraphs: pendingParagraphs,
        });
      }

      return builtSections;
    })(),
    sidebar: {
      partnerName: 'Komunitas Mitra Lokal WIJNA',
      partnerRole: 'Grassroots Community Partner',
      focusAreas: tags,
      beneficiaries: 'Local Community Members',
      programDuration: 'Continuous Accompaniment',
      locationDetails: rec.location,
      sdgs: [{ code: 'SDG 16', name: 'Peace, Justice & Strong Institutions' }],
    },
    tags,
    relatedStorySlugs: [],
    focalPosition: rec.focal_position,
  };
}

export const StoryPage: React.FC<StoryPageProps> = ({
  storySlugOrId,
  onBackToStories,
  onSelectStory,
  onOpenDrawer,
}) => {
  const { pages, featuredStoriesBundle, t, language } = useLocalizedCms();
  const [copiedToast, setCopiedToast] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [failedSlideUrls, setFailedSlideUrls] = useState<Record<string, boolean>>({});
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const publishedRecords = useMemo(
    () => (featuredStoriesBundle?.stories || []).filter((s) => s.status === 'published'),
    [featuredStoriesBundle?.stories]
  );

  // Build unified catalog strictly for Community & Field Stories (Volunteer Stories have their own dedicated page)
  const unifiedArticles = useMemo(() => {
    const mappedMaster = publishedRecords.map(mapStoryRecordToArticle);
    const seenSlugs = new Set(mappedMaster.map((m) => m.slug));
    const combined: Array<StoryArticle & { focalPosition?: string }> = [...mappedMaster];

    for (const st of ALL_STORY_ARTICLES) {
      if (
        st.slug === 'envisioning-better-future' &&
        seenSlugs.has('they-built-their-future-together')
      ) {
        continue;
      }
      if (!seenSlugs.has(st.slug)) {
        seenSlugs.add(st.slug);
        combined.push(st);
      }
    }
    return combined;
  }, [publishedRecords]);

  // Match requested slug/id against live Published StoryRecords first
  const matchedMasterRecord = useMemo(() => {
    const cleanTarget = String(storySlugOrId || '').trim().toLowerCase();
    return publishedRecords.find((s) => {
      if (s.slug.toLowerCase() === cleanTarget || s.id.toLowerCase() === cleanTarget) {
        return true;
      }
      if (
        cleanTarget === 'envisioning-better-future' &&
        s.slug.toLowerCase() === 'they-built-their-future-together'
      ) {
        return true;
      }
      return false;
    });
  }, [publishedRecords, storySlugOrId]);

  let story: (StoryArticle & { focalPosition?: string }) | undefined = matchedMasterRecord
    ? mapStoryRecordToArticle(matchedMasterRecord)
    : getStoryBySlugOrId(storySlugOrId);

  if (!story && pages) {
    const cmsPage = pages.find((p) => p.slug === storySlugOrId || p.id === storySlugOrId);
    if (cmsPage) {
      const storyLabel = cmsPage.labelName || cmsPage.category || 'Field Dispatch';
      story = {
        id: cmsPage.id,
        slug: cmsPage.slug,
        title: cmsPage.title,
        subtitle: cmsPage.excerpt,
        category: storyLabel,
        topicBadge: `${storyLabel.toUpperCase()} · ${(cmsPage.location || 'INDONESIA').toUpperCase()}`,
        location: cmsPage.location || 'Indonesia',
        region: cmsPage.region || cmsPage.location || 'Indonesia',
        country: cmsPage.country || 'Indonesia',
        date: cmsPage.date || 'Recent Story',
        publishedDateISO:
          cmsPage.publishedDateISO || cmsPage.publishedAt || new Date().toISOString(),
        readTimeMinutes: cmsPage.readTimeMinutes || 5,
        author: {
          name: cmsPage.author || 'WIJNA Editorial Desk',
          role: cmsPage.authorRole || 'Field Facilitator',
          organization: cmsPage.organization || 'Yayasan Wahana Wijnamurti Indonesia',
          avatarUrl: '/assets/stories/story-01-ambon-peace.webp',
          bio: 'Documenting localized peacebuilding and community resilience initiatives across the Indonesian archipelago.',
        },
        photographer: {
          name: cmsPage.photographerName || 'WIJNA Media Collective',
          role: 'Field Photographer',
          creditText: cmsPage.featuredImageCredit || 'Photo: WIJNA Field Archive',
        },
        heroImage: {
          url: cmsPage.featuredImage || '/assets/stories/story-01-ambon-peace.webp',
          alt: cmsPage.featuredImageAlt || cmsPage.title,
          caption:
            cmsPage.featuredImageCaption ||
            `${cmsPage.location || 'Indonesia'} — ${cmsPage.excerpt}`,
          credit: cmsPage.featuredImageCredit || 'Photo: WIJNA Field Archive',
        },
        sections: cmsPage.blocks.map((b, idx) => ({
          id: b.id || `sec-${idx}`,
          heading: b.type === 'heading' ? b.content : undefined,
          paragraphs: b.type === 'paragraph' && b.content ? [b.content] : [],
          inlineImage:
            b.type === 'image' && b.imageUrl
              ? {
                  url: b.imageUrl,
                  alt: b.imageAlt || '',
                  caption: b.imageCaption || '',
                  credit: 'Photo: WIJNA Field Archive',
                }
              : undefined,
          pullQuote:
            b.type === 'blockquote' && b.content
              ? {
                  quote: b.content,
                  author: b.quoteAuthor || 'Community Member',
                  role: b.quoteRole || 'Local Leader',
                  affiliation: cmsPage.location,
                }
              : undefined,
          calloutBox:
            b.type === 'pillars' && b.pillars
              ? {
                  badge: 'KEY PILLARS',
                  title: 'Action Pathways',
                  text: 'Strategic pillars driving transformation on the ground:',
                  items: b.pillars.map((p) => `${p.number} — ${p.title}: ${p.text}`),
                }
              : undefined,
          takeaways:
            b.type === 'keyTakeaways' && b.items
              ? {
                  title: 'Key Takeaways',
                  items: b.items,
                }
              : undefined,
        })),
        sidebar: {
          partnerName: cmsPage.projectName || cmsPage.organization || 'Komunitas Mitra Lokal',
          partnerRole: cmsPage.projectName
            ? 'Associated Field Initiative'
            : 'Grassroots Community Partner',
          focusAreas:
            cmsPage.tags && cmsPage.tags.length > 0
              ? cmsPage.tags
              : [cmsPage.category, 'Community Resilience', 'Local Leadership'],
          beneficiaries: 'Local Community Members',
          programDuration: 'Continuous Accompaniment',
          locationDetails: cmsPage.location || 'Indonesia',
          sdgs: [{ code: 'SDG 16', name: 'Peace, Justice & Strong Institutions' }],
        },
        tags:
          cmsPage.tags && cmsPage.tags.length > 0
            ? cmsPage.tags
            : [cmsPage.category, 'Indonesia', 'Community Peace', 'Resilience'],
        relatedStorySlugs:
          cmsPage.relatedPageIds && cmsPage.relatedPageIds.length > 0
            ? cmsPage.relatedPageIds
            : ['they-built-their-future-together', 'voices-of-peace-ambon', 'sasi-laut-flores'],
      };
    }
  }

  const currentStory = story || unifiedArticles[0] || ALL_STORY_ARTICLES[0];

  const heroSlides = useMemo(() => {
    const baseSlides: Array<{
      id: string;
      url: string;
      alt: string;
      caption: string;
      credit: string;
      focalPosition?: string;
    }> = [];
    const seenUrls = new Set<string>();

    const pushUnique = (slide: {
      id: string;
      url: string;
      alt: string;
      caption: string;
      credit?: string;
      focalPosition?: string;
    }) => {
      const cleanUrl = String(slide.url || '').trim();
      if (!cleanUrl || seenUrls.has(cleanUrl)) return;
      seenUrls.add(cleanUrl);
      baseSlides.push({
        id: slide.id,
        url: cleanUrl,
        alt: slide.alt || currentStory.title,
        caption: slide.caption || '',
        credit: slide.credit || 'Photo: WIJNA Field Archive',
        focalPosition: slide.focalPosition,
      });
    };

    pushUnique({
      id: 'hero-slide-1',
      url: currentStory.heroImage.url,
      alt: currentStory.heroImage.alt,
      caption: currentStory.heroImage.caption,
      credit: currentStory.heroImage.credit,
      focalPosition: currentStory.focalPosition,
    });

    if (Array.isArray(currentStory.galleryImages)) {
      currentStory.galleryImages.forEach((g, idx) => {
        pushUnique({
          id: g.id || `gallery-slide-${idx + 2}`,
          url: g.url,
          alt: g.alt,
          caption: g.caption,
          credit: g.credit,
        });
      });
    }

    if (
      (!Array.isArray(currentStory.galleryImages) || currentStory.galleryImages.length === 0) &&
      Array.isArray(currentStory.sections)
    ) {
      currentStory.sections.forEach((sec, idx) => {
        if (sec.inlineImage?.url) {
          pushUnique({
            id: `section-slide-${idx + 1}`,
            url: sec.inlineImage.url,
            alt: sec.inlineImage.alt,
            caption: sec.inlineImage.caption,
            credit: sec.inlineImage.credit,
          });
        }
      });
    }

    return baseSlides;
  }, [currentStory]);

  const totalSlides = heroSlides.length;
  const safeSlideIndex = totalSlides > 0 ? activeSlideIndex % totalSlides : 0;
  const activeSlide = heroSlides[safeSlideIndex] || {
    id: 'hero-fallback',
    url: currentStory.heroImage.url,
    alt: currentStory.heroImage.alt,
    caption: currentStory.heroImage.caption,
    credit: currentStory.heroImage.credit,
    focalPosition: currentStory.focalPosition,
  };
  const hasMultipleSlides = totalSlides > 1;

  const goToNextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveSlideIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    setActiveSlideIndex(0);
    setFailedSlideUrls({});
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [storySlugOrId, currentStory.id]);

  useEffect(() => {
    if (totalSlides <= 1) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'ArrowRight') {
        goToNextSlide();
      } else if (e.key === 'ArrowLeft') {
        goToPrevSlide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalSlides, goToNextSlide, goToPrevSlide]);

  const handleSlideTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleSlideTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null || totalSlides <= 1) {
      return;
    }
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 35) {
      if (deltaX < 0) goToNextSlide();
      else goToPrevSlide();
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  const navList = unifiedArticles.length > 0 ? unifiedArticles : ALL_STORY_ARTICLES;
  const currentIndex = navList.findIndex(
    (s) => s.slug === currentStory.slug || s.id === currentStory.id
  );
  const prevStory =
    currentIndex > 0 ? navList[currentIndex - 1] : navList[navList.length - 1];
  const nextStory =
    currentIndex >= 0 && currentIndex < navList.length - 1 ? navList[currentIndex + 1] : navList[0];

  const relatedStories = navList.filter((s) => s.slug !== currentStory.slug).slice(0, 3);

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2500);
    });
  };

  const shareTitle = encodeURIComponent(currentStory.title);
  const currentUrl = encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '');

  return (
    <div className="min-h-screen pt-20 bg-white text-[#221F1F] font-sans selection:bg-[#27A5BD] selection:text-white">
      {/* ================================================================= */}
      {/* ARTICLE HERO BANNER IN HOME PAGE TEAL (#165B68)                   */}
      {/* ================================================================= */}
      <section className="relative bg-[#165B68] text-white py-7 sm:py-10 lg:py-12 overflow-hidden">
        <div
          className="absolute top-0 right-0 w-[45%] sm:w-[35%] h-full pointer-events-none opacity-14"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={1} color="#FFFFFF" />
        </div>
        <div
          className="absolute bottom-0 left-0 w-[40%] sm:w-[28%] h-full pointer-events-none opacity-12"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#FFFFFF" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 sm:px-10 lg:px-16">
          {/* Breadcrumbs */}
          <nav className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-white/75 mb-6">
            <button onClick={onBackToStories} className="hover:text-[#FDE047] cursor-pointer">
              {language === 'id' ? 'Cerita' : 'Stories'}
            </button>
            <span>/</span>
            <span className="text-[#FDE047]">{currentStory.category}</span>
            <span>·</span>
            <span>{currentStory.location}</span>
            <span>·</span>
            <span className="tabular-nums">
              {currentStory.readTimeMinutes} {t('common.minRead')}
            </span>
          </nav>

          {/* Bold Geometric Sans Headline */}
          <h1 className="font-sans text-3xl sm:text-4xl md:text-5xl lg:text-[52px] font-extrabold text-white leading-[1.08] tracking-tight mb-5 text-balance">
            {currentStory.title}
          </h1>

          {/* Lead Paragraph */}
          {currentStory.subtitle && (
            <p className="text-base sm:text-xl text-white/90 font-normal leading-relaxed max-w-3xl mb-8">
              {currentStory.subtitle}
            </p>
          )}

          {/* Byline & Share Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/15 text-xs">
            <div>
              <p className="font-sans font-extrabold text-white text-sm">
                {currentStory.author.name}
              </p>
              <p className="text-white/75 text-xs">
                {currentStory.author.role} · {currentStory.date}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-white/70 font-bold uppercase tracking-wider hidden sm:inline">
                {t('common.share')}:
              </span>
              <a
                href={`https://api.whatsapp.com/send?text=${shareTitle}%20${currentUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#F8B416] hover:text-[#221F1F] text-white transition-colors text-xs font-bold whitespace-nowrap shrink-0"
              >
                WA
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${shareTitle}&url=${currentUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#F8B416] hover:text-[#221F1F] text-white transition-colors text-xs font-bold whitespace-nowrap shrink-0"
              >
                X
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3.5 py-1.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] transition-colors cursor-pointer text-xs font-bold whitespace-nowrap shrink-0"
              >
                {copiedToast ? t('common.linkCopied') : t('common.copyLink')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Bleed Story Photo Slideshow: Flush Directly Below Banner, 100% Width, Permanent 3/4 Viewport Height */}
      <div
        className="w-full h-[75svh] min-h-[340px] relative bg-stone-900 overflow-hidden select-none"
        onTouchStart={handleSlideTouchStart}
        onTouchEnd={handleSlideTouchEnd}
        aria-roledescription="carousel"
        aria-label={`Dokumentasi foto untuk ${currentStory.title}`}
      >
        {!failedSlideUrls[activeSlide.url] ? (
          <img
            key={activeSlide.id || activeSlide.url}
            src={activeSlide.url}
            alt={activeSlide.alt}
            onError={() =>
              setFailedSlideUrls((prev) => ({ ...prev, [activeSlide.url]: true }))
            }
            referrerPolicy="no-referrer"
            className={`w-full h-full block select-none ${getHeroFocalImageClasses(
              activeSlide.focalPosition || 'center'
            )}`}
           loading="lazy" decoding="async" />
        ) : (
          <div className="w-full h-full bg-[#165B68] text-white flex flex-col items-center justify-center p-8 text-center">
            <BookOpen className="w-10 h-10 text-[#FDE047] mb-3" />
            <span className="text-sm font-extrabold">{currentStory.title}</span>
            {activeSlide.caption && (
              <span className="text-xs text-white/80 mt-2 max-w-xl">{activeSlide.caption}</span>
            )}
          </div>
        )}

        {hasMultipleSlides && (
          <>
            <div className="pointer-events-none absolute top-4 right-4 sm:top-6 sm:right-8 z-20 bg-[#1A242B]/80 backdrop-blur-xs text-white px-3 py-1.5 text-xs font-extrabold tracking-[0.16em] uppercase tabular-nums border border-white/15">
              {t('stories.photoLabel')} {String(safeSlideIndex + 1).padStart(2, '0')} /{' '}
              {String(totalSlides).padStart(2, '0')}
            </div>

            <button
              type="button"
              onClick={goToPrevSlide}
              aria-label={t('stories.prevPhoto')}
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#1A242B]/75 hover:bg-[#165B68] text-white border border-white/25 backdrop-blur-xs flex items-center justify-center transition-colors shadow-lg cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={goToNextSlide}
              aria-label={t('stories.nextPhoto')}
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] flex items-center justify-center transition-colors shadow-lg cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </>
        )}
      </div>

      {/* Caption & Slideshow Control Bar Directly Below Photo */}
      {(activeSlide.caption || activeSlide.credit || hasMultipleSlides) && (
        <div className="w-full bg-[#F9F8F4] border-b border-stone-200">
          <div className="max-w-5xl mx-auto px-6 sm:px-10 lg:px-16 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              {hasMultipleSlides && (
                <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#177E8E] tabular-nums">
                  {t('stories.slideOf', {
                    current: safeSlideIndex + 1,
                    total: totalSlides,
                  })}
                </div>
              )}
              {activeSlide.caption && (
                <p className="text-sm sm:text-base text-[#221F1F] font-normal leading-relaxed">
                  {activeSlide.caption}
                </p>
              )}
              {activeSlide.credit && (
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  {activeSlide.credit}
                </p>
              )}
            </div>

            {hasMultipleSlides && (
              <div className="flex items-center gap-3 shrink-0">
                <div
                  className="flex items-center gap-1.5"
                  role="tablist"
                  aria-label={t('stories.photoLabel')}
                >
                  {heroSlides.map((sl, idx) => {
                    const isCurr = idx === safeSlideIndex;
                    return (
                      <button
                        key={sl.id || idx}
                        type="button"
                        role="tab"
                        aria-selected={isCurr}
                        aria-label={t('stories.slideOf', {
                          current: idx + 1,
                          total: totalSlides,
                        })}
                        onClick={() => setActiveSlideIndex(idx)}
                        className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                          isCurr ? 'w-7 bg-[#165B68]' : 'w-2 bg-stone-300 hover:bg-stone-500'
                        }`}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 pl-2 border-l border-stone-200">
                  <button
                    type="button"
                    onClick={goToPrevSlide}
                    aria-label={t('stories.prevPhoto')}
                    className="w-8 h-8 rounded-full border border-stone-300 bg-white hover:bg-stone-100 text-[#1A242B] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNextSlide}
                    aria-label={t('stories.nextPhoto')}
                    className="w-8 h-8 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Article Container */}
      <article className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-10 sm:pt-12 pb-24">
        {/* Centered Editorial Reading Column with Breakout Inline Photo Figures */}
        <div className="space-y-8">
          {currentStory.topQuotes && currentStory.topQuotes.length > 0 && (
            <div className="max-w-2xl mx-auto">
              {currentStory.topQuotes.map((q) => (
                <StoryPullQuoteCard key={q.id} quote={q.quote} />
              ))}
            </div>
          )}

          {currentStory.sections.map((section, secIdx) => {
            const sectionFigures = [
              ...(section.inlineImages || []),
              ...(section.inlineImage ? [section.inlineImage] : []),
            ];

            return (
              <section key={section.id || secIdx} className="space-y-6">
                {section.heading && (
                  <div className="max-w-2xl mx-auto">
                    <h2
                      className={`font-sans text-2xl sm:text-3xl text-[#1A242B] font-extrabold leading-tight tracking-tight ${
                        secIdx === 0 ? '' : 'pt-6 border-t border-stone-200'
                      }`}
                    >
                      {section.heading}
                    </h2>
                  </div>
                )}

                {section.subheading && (
                  <div className="max-w-2xl mx-auto">
                    <h3 className="font-sans text-xl text-[#177E8E] font-extrabold">
                      {section.subheading}
                    </h3>
                  </div>
                )}

                {section.paragraphs.length > 0 && (
                  <div className="max-w-2xl mx-auto space-y-5 text-[#221F1F] text-base sm:text-lg leading-[1.8] font-normal">
                    {section.paragraphs.map((para, pIdx) => (
                      <p key={pIdx}>{renderHighlightedText(para)}</p>
                    ))}
                  </div>
                )}

                {section.editorialQuotes && section.editorialQuotes.length > 0 && (
                  <div className="max-w-2xl mx-auto">
                    {section.editorialQuotes.map((q) => (
                      <StoryPullQuoteCard key={q.id} quote={q.quote} />
                    ))}
                  </div>
                )}

                {sectionFigures.map((fig, fIdx) => (
                  <StoryInlineFigure
                    key={('id' in fig && fig.id) || `${section.id || secIdx}-fig-${fIdx}`}
                    url={fig.url}
                    alt={fig.alt}
                    caption={fig.caption}
                    credit={fig.credit}
                    fallbackTitle={currentStory.title}
                  />
                ))}

                {section.pullQuote && (
                  <div className="max-w-2xl mx-auto">
                    <blockquote className="my-10 p-6 sm:p-8 bg-[#165B68] text-white relative overflow-hidden">
                      <div
                        className="absolute top-0 right-0 w-[45%] h-full pointer-events-none opacity-14"
                        aria-hidden="true"
                      >
                        <SymmetricalPattern variant={2} color="#FFFFFF" />
                      </div>
                      <div className="relative z-10 space-y-3">
                        <p className="font-sans text-lg sm:text-2xl text-white font-extrabold leading-snug">
                          “{section.pullQuote.quote}”
                        </p>
                        <footer className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDE047]">
                          <span>{section.pullQuote.author}</span>
                          <span>—</span>
                          <span className="text-white/90">{section.pullQuote.role}</span>
                          {section.pullQuote.affiliation && (
                            <span className="text-white/75">({section.pullQuote.affiliation})</span>
                          )}
                        </footer>
                      </div>
                    </blockquote>
                  </div>
                )}

                {section.calloutBox && (
                  <div className="max-w-2xl mx-auto">
                    <div className="my-8 p-6 bg-stone-50 border border-stone-200 space-y-3">
                      <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#177E8E]">
                        {section.calloutBox.badge}
                      </div>
                      <h3 className="font-sans text-xl sm:text-2xl text-[#1A242B] font-extrabold">
                        {section.calloutBox.title}
                      </h3>
                      <p className="text-base text-stone-700 leading-relaxed font-normal">
                        {section.calloutBox.text}
                      </p>
                      {section.calloutBox.items && section.calloutBox.items.length > 0 && (
                        <ul className="space-y-2.5 pt-2 list-none p-0 m-0">
                          {section.calloutBox.items.map((item, i) => (
                            <li
                              key={i}
                              className="flex items-baseline gap-2.5 text-sm sm:text-base text-stone-700 font-normal"
                            >
                              <span className="text-[#177E8E] font-extrabold">·</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}

                {section.takeaways && (
                  <div className="max-w-2xl mx-auto">
                    <div className="my-8 p-6 bg-stone-50 border border-stone-200 space-y-3.5">
                      <h4 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#1A242B]">
                        {section.takeaways.title}
                      </h4>
                      <ul className="space-y-3 list-none p-0 m-0">
                        {section.takeaways.items.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-baseline gap-3 text-[#221F1F] text-sm sm:text-base leading-relaxed font-normal"
                          >
                            <span className="font-sans font-extrabold text-[#177E8E] text-sm flex-shrink-0 tabular-nums">
                              0{idx + 1}.
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </section>
            );
          })}

          {/* Story Tags (Unboxed clean typographic metadata) */}
          {currentStory.tags && currentStory.tags.length > 0 && (
            <div className="max-w-2xl mx-auto pt-8 border-t border-stone-200">
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-stone-500 block mb-2.5">
                {language === 'id' ? 'Topik & Tema' : 'Topics & Themes'}
              </span>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#177E8E]">
                {currentStory.tags.map((tag, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && (
                      <span className="text-stone-400" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <span>{tag}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Previous & Next Story Navigation */}
        <div className="max-w-5xl mx-auto mt-16 pt-10 border-t border-stone-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <button
              type="button"
              onClick={() => onSelectStory(prevStory.slug)}
              className="p-6 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-left transition-colors group cursor-pointer flex items-center gap-4"
            >
              <span className="w-10 h-10 rounded-full bg-[#165B68] text-white flex items-center justify-center shrink-0">
                <ArrowLeft className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#177E8E] block mb-1">
                  {t('stories.previousStory')}
                </span>
                <h5 className="font-sans text-base text-[#1A242B] font-extrabold line-clamp-1">
                  {prevStory.title}
                </h5>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectStory(nextStory.slug)}
              className="p-6 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-right transition-colors group cursor-pointer flex items-center justify-between gap-4"
            >
              <div className="text-right min-w-0">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#177E8E] block mb-1">
                  {t('stories.nextStory')}
                </span>
                <h5 className="font-sans text-base text-[#1A242B] font-extrabold line-clamp-1">
                  {nextStory.title}
                </h5>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </div>

        {/* Related Stories Section (Home Page FeaturedStories Card Style) */}
        <div className="max-w-6xl mx-auto mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#177E8E] block mb-1.5">
                {t('stories.eyebrow')}
              </span>
              <h3 className="font-sans text-2xl sm:text-3xl text-[#1A242B] font-extrabold tracking-tight">
                {t('stories.exploreMore')}
              </h3>
            </div>

            <EditorialLink
              onClick={onBackToStories}
              arrow={true}
              size="sm"
              theme="dark"
              className="text-[#1A242B] hover:text-[#177E8E] font-bold"
            >
              {t('common.exploreAll')}
            </EditorialLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedStories.map((relStory) => (
              <article
                key={relStory.id}
                onClick={() => onSelectStory(relStory.slug)}
                className="bg-white border border-stone-200 hover:border-[#177E8E] transition-colors group cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-stone-200 relative mb-4">
                    <img
                      src={relStory.heroImage.url}
                      alt={relStory.heroImage.alt}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                        relStory.focalPosition || 'center'
                      )} group-hover:scale-105 transition-transform duration-500`}
                     loading="lazy" decoding="async" />
                  </div>

                  <div className="px-5">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 font-medium mb-2">
                      <span className="font-bold uppercase tracking-wider text-[#177E8E]">
                        {relStory.category}
                      </span>
                      <span>·</span>
                      <span>{relStory.location}</span>
                    </div>
                    <h4 className="font-sans text-lg text-[#1A242B] font-extrabold group-hover:text-[#177E8E] transition-colors leading-snug line-clamp-2 mb-2">
                      {relStory.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-600 font-normal line-clamp-2 leading-relaxed">
                      {relStory.subtitle}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-4 mt-4 border-t border-stone-200 flex items-center justify-between text-xs">
                  <span className="text-stone-500">{relStory.date}</span>
                  <EditorialLink
                    onClick={() => onSelectStory(relStory.slug)}
                    arrow={true}
                    size="sm"
                    theme="dark"
                    className="text-[#1A242B] font-bold group-hover:text-[#177E8E]"
                  >
                    {t('common.readStory')}
                  </EditorialLink>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Institutional Call to Action Banner (Home Page Teal & Marigold Style) */}
        <div className="max-w-6xl mx-auto mt-20 p-8 sm:p-12 bg-[#165B68] text-white relative overflow-hidden">
          <div
            className="absolute top-0 right-0 w-[42%] h-full pointer-events-none opacity-14"
            aria-hidden="true"
          >
            <SymmetricalPattern variant={2} color="#FFFFFF" />
          </div>

          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FDE047] block">
              {t('stories.ctaEyebrow')}
            </span>
            <h3 className="font-sans text-2xl sm:text-4xl font-extrabold leading-[1.1] tracking-tight text-balance">
              {t('stories.ctaTitle')}
            </h3>
            <p className="text-white/85 text-sm sm:text-base font-normal leading-relaxed">
              {t('stories.ctaDesc')}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenDrawer('partner')}
                className="px-7 py-3.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t('common.partnerWithUs')} →
              </button>
              <button
                type="button"
                onClick={() => onOpenDrawer('exchange')}
                className="px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t('volunteers.exploreGsl')}
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};
