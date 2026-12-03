import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { StorySlideData, FeaturedStoryData, VolunteerStoryData, ActiveDrawer } from './types';
import { StoryCarousel } from './components/StoryCarousel';
import { TransparentHeader } from './components/TransparentHeader';
import { Footer } from './components/Footer';
import { CmsProvider, useCms } from './context/CmsContext';
import { LanguageProvider } from './context/LanguageContext';
import { CorePillarsStrip } from './components/CorePillarsStrip';

// Code-split below-the-fold homepage sections to shrink initial JS payload
const FeaturedStories = lazy(() =>
  import('./components/FeaturedStories').then((m) => ({ default: m.FeaturedStories }))
);
const CommunityTestimoniesCarousel = lazy(() =>
  import('./components/CommunityTestimoniesCarousel').then((m) => ({
    default: m.CommunityTestimoniesCarousel,
  }))
);
const InternationalVolunteers = lazy(() =>
  import('./components/InternationalVolunteers').then((m) => ({
    default: m.InternationalVolunteers,
  }))
);
const OurImpactTeaser = lazy(() =>
  import('./components/OurImpactTeaser').then((m) => ({ default: m.OurImpactTeaser }))
);

// Code-split secondary views, drawers, and Admin CMS so public visitors never download them upfront
const EditorialDrawer = lazy(() =>
  import('./components/EditorialDrawer').then((m) => ({ default: m.EditorialDrawer }))
);
const StoryPage = lazy(() =>
  import('./components/StoryPage').then((m) => ({ default: m.StoryPage }))
);
const VolunteerStoryPage = lazy(() =>
  import('./components/VolunteerStoryPage').then((m) => ({ default: m.VolunteerStoryPage }))
);
const OurStoriesDirectory = lazy(() =>
  import('./components/OurStoriesDirectory').then((m) => ({ default: m.OurStoriesDirectory }))
);
const VolunteerStoriesDirectory = lazy(() =>
  import('./components/VolunteerStoriesDirectory').then((m) => ({
    default: m.VolunteerStoriesDirectory,
  }))
);
const GlobalServiceLearningPage = lazy(() =>
  import('./components/GlobalServiceLearningPage').then((m) => ({
    default: m.GlobalServiceLearningPage,
  }))
);
const FaithBasedPartnerPage = lazy(() =>
  import('./components/FaithBasedPartnerPage').then((m) => ({ default: m.FaithBasedPartnerPage }))
);
const OurTeamPage = lazy(() =>
  import('./components/OurTeamPage').then((m) => ({ default: m.OurTeamPage }))
);
const OurPolicyPage = lazy(() =>
  import('./components/OurPolicyPage').then((m) => ({ default: m.OurPolicyPage }))
);
const PartnersPage = lazy(() =>
  import('./components/PartnersPage').then((m) => ({ default: m.PartnersPage }))
);
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const MaintenancePage = lazy(() =>
  import('./components/MaintenancePage').then((m) => ({ default: m.MaintenancePage }))
);

type AppView =
  | 'home'
  | 'stories-directory'
  | 'story-page'
  | 'global-service-learning'
  | 'volunteers-directory'
  | 'volunteer-story-page'
  | 'our-team'
  | 'our-policy'
  | 'faith-based-partner'
  | 'partners'
  | 'admin';

function getStorySlug(
  item:
    | StorySlideData
    | FeaturedStoryData
    | VolunteerStoryData
    | { slug?: string; id?: string }
    | string
): string {
  if (typeof item === 'string') return item;
  if ('slug' in item && item.slug) return item.slug;
  if ('storyType' in item) {
    if (item.id === '01' || item.id === 'feat-01') return 'envisioning-better-future';
    if (item.id === '02' || item.id === 'feat-02') return 'sasi-laut-flores';
    if (item.id === '03' || item.id === 'feat-03') return 'tenun-gandong-maluku';
    if (item.id === '04' || item.id === 'feat-04') return 'youth-early-warning-marapi';
    if (item.id === '05' || item.id === 'feat-05') return 'indigenous-agroecology-papua';
  }
  if ('origin' in item) {
    if (item.id === 'vol-01' || (item as VolunteerStoryData).name?.includes('Clara'))
      return 'laura-mendes-yogyakarta';
    if (item.id === 'vol-02' || (item as VolunteerStoryData).name?.includes('Marcus'))
      return 'maya-thompson-flores';
  }
  if ('number' in item) {
    if (item.number === '01') return 'envisioning-better-future';
    if (item.number === '02') return 'envisioning-better-future';
    if (item.number === '03') return 'youth-early-warning-marapi';
    if (item.number === '04') return 'voices-of-peace-ambon';
    if (item.number === '05') return 'tenun-gandong-maluku';
  }
  if ('id' in item && item.id) return item.id;
  return 'envisioning-better-future';
}

function MainWebsite() {
  const {
    content,
    volunteersBundle,
    selectedCmsStory,
    setSelectedCmsStory,
    maintenanceConfig,
    user,
  } = useCms();

  const [currentView, setCurrentView] = useState<AppView>(() => {
    if (typeof window !== 'undefined') {
      const h = window.location.hash.toLowerCase();
      const p = window.location.pathname.toLowerCase();
      if (h === '#/admin' || h.startsWith('#/admin/') || p === '/admin' || p.startsWith('/admin/')) {
        return 'admin';
      }
    }
    return 'home';
  });
  const [activeStorySlug, setActiveStorySlug] = useState<string>('envisioning-better-future');
  const [activeVolunteerSlug, setActiveVolunteerSlug] = useState<string>('');

  const [selectedStory, setSelectedStory] = useState<StorySlideData | null>(null);
  const [selectedFeaturedStory, setSelectedFeaturedStory] =
    useState<FeaturedStoryData | null>(null);
  const [selectedVolunteerStory, setSelectedVolunteerStory] =
    useState<VolunteerStoryData | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const isKnownVolunteerSlug = useCallback(
    (rawSlug: string): boolean => {
      const clean = String(rawSlug || '').trim().toLowerCase();
      if (!clean) return false;
      if (
        clean.includes('clara-muller') ||
        clean.includes('marcus-thorne') ||
        clean.endsWith('-volunteer')
      ) {
        return true;
      }
      return (volunteersBundle?.volunteers || []).some(
        (v) => v.slug.toLowerCase() === clean || v.id.toLowerCase() === clean
      );
    },
    [volunteersBundle?.volunteers]
  );

  // Parse URL path and hash on initial load and on popstate/hashchange
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      const pathname = window.location.pathname.toLowerCase();

      if (pathname === '/admin' || pathname.startsWith('/admin/')) {
        setActiveDrawer(null);
        setCurrentView('admin');
        return;
      }

      if (
        hash.startsWith('#/volunteers/') ||
        hash.startsWith('#/volunteer-stories/') ||
        hash.startsWith('#/volunteer/')
      ) {
        const volSlug = hash
          .replace(/^#\/(volunteers|volunteer-stories|volunteer)\//, '')
          .trim();
        if (volSlug) {
          setActiveDrawer(null);
          setActiveVolunteerSlug(volSlug);
          setCurrentView('volunteer-story-page');
          window.scrollTo({ top: 0, behavior: 'instant' });
          return;
        }
      } else if (
        hash.startsWith('#/stories/') ||
        hash.startsWith('#/our-stories/') ||
        hash.startsWith('#/story/')
      ) {
        const slug = hash.replace(/^#\/(stories|our-stories|story)\//, '').trim();
        if (slug) {
          setActiveDrawer(null);
          if (isKnownVolunteerSlug(slug)) {
            setActiveVolunteerSlug(slug);
            setCurrentView('volunteer-story-page');
          } else {
            setActiveStorySlug(slug);
            setCurrentView('story-page');
          }
          window.scrollTo({ top: 0, behavior: 'instant' });
          return;
        }
      } else if (
        hash === '#/our-team' ||
        hash === '#/team' ||
        hash === '#/our-staff' ||
        hash === '#/staff'
      ) {
        setActiveDrawer(null);
        setCurrentView('our-team');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (hash === '#/our-policy' || hash === '#/policy' || hash === '#/policies') {
        setActiveDrawer(null);
        setCurrentView('our-policy');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (
        hash === '#/global-service-learning' ||
        hash === '#/exchange-program' ||
        hash === '#/exchange'
      ) {
        setActiveDrawer(null);
        setCurrentView('global-service-learning');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (
        hash === '#/volunteers' ||
        hash === '#/volunteer-stories' ||
        hash === '#/global-service-learning/meet-alumni-volunteers'
      ) {
        setActiveDrawer(null);
        setCurrentView('volunteers-directory');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (hash === '#/our-stories' || hash === '#/stories') {
        setActiveDrawer(null);
        setCurrentView('stories-directory');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (
        hash === '#/our-work' ||
        hash === '#/work' ||
        hash.startsWith('#/our-work?') ||
        hash.startsWith('#/work?')
      ) {
        setActiveDrawer('about');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (hash === '#/faith-based-partner' || hash === '#/faith-partner') {
        setActiveDrawer(null);
        setCurrentView('faith-based-partner');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (hash === '#/partners') {
        setActiveDrawer(null);
        setCurrentView('partners');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (hash === '#/about' || hash === '#/about-us') {
        setActiveDrawer('about');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (hash === '#/impact') {
        setActiveDrawer('impact');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (hash === '#/contact') {
        setActiveDrawer('contact');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (hash === '#/give-peace-a-chance' || hash === '#/partner') {
        setActiveDrawer('partner');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (hash === '#/admin' || hash.startsWith('#/admin/')) {
        setActiveDrawer(null);
        setCurrentView('admin');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      } else if (hash === '#/' || hash === '' || hash === '#top') {
        setActiveDrawer(null);
        setCurrentView('home');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isKnownVolunteerSlug]);

  // Monitor scroll position
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCloseModal = () => {
    setSelectedStory(null);
    setSelectedFeaturedStory(null);
    setSelectedVolunteerStory(null);
    setSelectedCmsStory(null);
    setActiveDrawer(null);
  };

  // Open Dedicated Volunteer Story Page (#/volunteers/{slug})
  const handleOpenVolunteerStoryPage = (slugOrItem: any) => {
    const slug = getStorySlug(slugOrItem);
    handleCloseModal();
    setActiveVolunteerSlug(slug);
    setCurrentView('volunteer-story-page');
    window.location.hash = `#/volunteers/${slug}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Open Dedicated Volunteer Stories Directory (#/volunteers)
  const handleOpenVolunteersDirectory = () => {
    handleCloseModal();
    setCurrentView('volunteers-directory');
    window.location.hash = '#/volunteers';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Open Community Field Story Page (#/stories/{slug})
  const handleOpenStoryPage = (slugOrItem: any) => {
    const slug = getStorySlug(slugOrItem);
    if (isKnownVolunteerSlug(slug)) {
      handleOpenVolunteerStoryPage(slug);
      return;
    }
    handleCloseModal();
    setActiveStorySlug(slug);
    setCurrentView('story-page');
    window.location.hash = `#/stories/${slug}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Open Community Stories Directory (#/our-stories)
  const handleOpenStoriesDirectory = () => {
    handleCloseModal();
    setCurrentView('stories-directory');
    window.location.hash = '#/our-stories';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Open Dedicated Our Team Page (#/our-team)
  const handleOpenOurTeam = () => {
    handleCloseModal();
    setCurrentView('our-team');
    window.location.hash = '#/our-team';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Open Dedicated Our Policy Page (#/our-policy)
  const handleOpenOurPolicy = () => {
    handleCloseModal();
    setCurrentView('our-policy');
    window.location.hash = '#/our-policy';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Return to Homepage
  const handleBackToHome = () => {
    handleCloseModal();
    setCurrentView('home');
    window.location.hash = '#/';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleOpenDetails = (slide: StorySlideData) => {
    handleOpenStoryPage(slide);
  };

  const handleOpenFeaturedDetail = (story: FeaturedStoryData) => {
    handleOpenStoryPage(story);
  };

  const handleOpenVolunteerDetail = (volunteer: VolunteerStoryData) => {
    handleOpenVolunteerStoryPage(volunteer);
  };

  // Open Global Service Learning Page (MCC in Partnership with WIJNA, Indonesia)
  const handleOpenExchangeProgram = () => {
    handleCloseModal();
    setCurrentView('global-service-learning');
    window.location.hash = '#/global-service-learning';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Open Faith-Based Partner Page
  const handleOpenFaithPartner = () => {
    handleCloseModal();
    setCurrentView('faith-based-partner');
    window.location.hash = '#/faith-based-partner';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Open Partners Directory Page (#/partners)
  const handleOpenPartners = () => {
    handleCloseModal();
    setCurrentView('partners');
    window.location.hash = '#/partners';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleOpenDrawer = (drawer: ActiveDrawer) => {
    if (drawer === 'stories') {
      handleOpenStoriesDirectory();
      return;
    }
    if (drawer === 'work') {
      setActiveDrawer('about');
      setSelectedStory(null);
      setSelectedFeaturedStory(null);
      setSelectedVolunteerStory(null);
      setSelectedCmsStory(null);
      window.location.hash = '#/about';
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    if (drawer === 'volunteers') {
      handleOpenVolunteersDirectory();
      return;
    }
    if (drawer === 'exchange') {
      handleOpenExchangeProgram();
      return;
    }
    if (drawer === 'faith-partner') {
      handleOpenFaithPartner();
      return;
    }
    if (drawer === 'partners') {
      handleOpenPartners();
      return;
    }
    if (drawer === 'policy') {
      handleOpenOurPolicy();
      return;
    }
    setActiveDrawer(drawer);
    setSelectedStory(null);
    setSelectedFeaturedStory(null);
    setSelectedVolunteerStory(null);
    setSelectedCmsStory(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const hasEditorialSection =
    Boolean(activeDrawer) ||
    Boolean(selectedStory) ||
    Boolean(selectedFeaturedStory) ||
    Boolean(selectedVolunteerStory) ||
    Boolean(selectedCmsStory);

  const handleOpenAdmin = () => {
    handleCloseModal();
    setCurrentView('admin');
    window.location.hash = '#/admin';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (currentView === 'admin' && !hasEditorialSection) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
        <AdminPanel onBackToSite={handleBackToHome} />
      </Suspense>
    );
  }

  // Maintenance Mode Gate: redirect public visitors to MaintenancePage;
  // logged-in administrators continue to view & manage the website normally.
  if (maintenanceConfig.enabled && !user) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#FBF9F5]" />}>
        <MaintenancePage config={maintenanceConfig} onOpenAdmin={handleOpenAdmin} />
      </Suspense>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-white text-[#221F1F] selection:bg-[#27A5BD] selection:text-white">
      {/* Subtle Admin-Only Banner when Maintenance Mode is Active */}
      {maintenanceConfig.enabled && user && (
        <div className="bg-[#165B68] text-white text-xs px-4 py-2 flex flex-wrap items-center justify-center gap-3 z-50">
          <span className="font-semibold">
            Maintenance Mode aktif untuk pengunjung publik (HTTP 503). Anda melihat website sebagai Admin.
          </span>
          <button
            type="button"
            onClick={handleOpenAdmin}
            className="px-2.5 py-1 rounded bg-[#F8B416] hover:bg-[#E5A209] text-[#1A242B] font-extrabold transition-colors cursor-pointer whitespace-nowrap"
          >
            Kelola di Admin Panel
          </button>
        </div>
      )}

      {/* Persistent Flat Top Header Bar across EVERY Public Page */}
      <TransparentHeader
        isScrolled={isScrolled}
        activeView={activeDrawer || currentView}
        activeStorySlug={
          currentView === 'story-page'
            ? activeStorySlug
            : currentView === 'volunteer-story-page'
              ? activeVolunteerSlug
              : null
        }
        onOpenDrawer={handleOpenDrawer}
        onOpenStoryPage={(slug) => handleOpenStoryPage(slug)}
        onOpenVolunteerStoryPage={(slug) => handleOpenVolunteerStoryPage(slug)}
        onOpenStoriesDirectory={handleOpenStoriesDirectory}
        onOpenOurTeam={handleOpenOurTeam}
        onOpenOurPolicy={handleOpenOurPolicy}
        onOpenPartners={handleOpenPartners}
        onBackToHome={handleBackToHome}
      />

      <main id="main-content" className="flex-1">
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
          {hasEditorialSection ? (
            <EditorialDrawer
              activeDrawer={activeDrawer}
              selectedStory={selectedStory}
              selectedFeaturedStory={selectedFeaturedStory}
              selectedVolunteerStory={selectedVolunteerStory}
              onClose={handleBackToHome}
            />
          ) : currentView === 'our-team' ? (
            <OurTeamPage
              onBackToHome={handleBackToHome}
              onOpenVolunteersDirectory={handleOpenVolunteersDirectory}
              onOpenStoriesDirectory={handleOpenStoriesDirectory}
              onOpenDrawer={handleOpenDrawer}
            />
          ) : currentView === 'our-policy' ? (
            <OurPolicyPage
              onBackToHome={handleBackToHome}
              onOpenDrawer={handleOpenDrawer}
            />
          ) : currentView === 'global-service-learning' ? (
            <GlobalServiceLearningPage
              onBackToHome={handleBackToHome}
              onOpenVolunteersDirectory={handleOpenVolunteersDirectory}
              onSelectVolunteerStory={(slug) => handleOpenVolunteerStoryPage(slug)}
              onOpenDrawer={handleOpenDrawer}
            />
          ) : currentView === 'volunteer-story-page' ? (
            <VolunteerStoryPage
              volunteerSlugOrId={activeVolunteerSlug}
              onBackToVolunteers={handleOpenVolunteersDirectory}
              onSelectVolunteerStory={(slug) => handleOpenVolunteerStoryPage(slug)}
              onOpenExchangeProgram={handleOpenExchangeProgram}
              onOpenStoriesDirectory={handleOpenStoriesDirectory}
              onOpenDrawer={handleOpenDrawer}
            />
          ) : currentView === 'volunteers-directory' ? (
            <VolunteerStoriesDirectory
              onSelectVolunteerStory={(slug) => handleOpenVolunteerStoryPage(slug)}
              onBackToHome={handleBackToHome}
              onBackToGsl={handleOpenExchangeProgram}
              onOpenExchangeProgram={handleOpenExchangeProgram}
              onOpenStoriesDirectory={handleOpenStoriesDirectory}
              onOpenDrawer={handleOpenDrawer}
            />
          ) : currentView === 'story-page' ? (
            <StoryPage
              storySlugOrId={activeStorySlug}
              onBackToStories={handleOpenStoriesDirectory}
              onSelectStory={(slug) => handleOpenStoryPage(slug)}
              onOpenDrawer={handleOpenDrawer}
            />
          ) : currentView === 'faith-based-partner' ? (
            <FaithBasedPartnerPage
              onBackToHome={handleBackToHome}
              onOpenDrawer={handleOpenDrawer}
            />
          ) : currentView === 'partners' ? (
            <PartnersPage
              onBackToHome={handleBackToHome}
              onOpenDrawer={handleOpenDrawer}
            />
          ) : currentView === 'stories-directory' ? (
            <OurStoriesDirectory
              onSelectStory={(slug) => handleOpenStoryPage(slug)}
              onBackToHome={handleBackToHome}
              onOpenDrawer={handleOpenDrawer}
              onOpenVolunteerStories={handleOpenVolunteersDirectory}
            />
          ) : (
            <>
              {/* 1. Full-Page Story Carousel (MCC Warm Teal Split Hero) */}
              <StoryCarousel
                slides={content.heroSlides}
                onOpenDetails={handleOpenDetails}
                onOpenDrawer={handleOpenDrawer}
                onOpenStoryPage={(slug) => handleOpenStoryPage(slug)}
                onOpenStoriesDirectory={handleOpenStoriesDirectory}
                onBackToHome={handleBackToHome}
              />

              {/* 1b. Compact 3-Column Programmatic Pillars Strip */}
              <CorePillarsStrip
                onSelectPillar={() => handleOpenDrawer('about')}
                onOpenDrawer={handleOpenDrawer}
                onOpenStoryPage={(slug) => handleOpenStoryPage(slug)}
                onOpenStoriesDirectory={handleOpenStoriesDirectory}
                onBackToHome={handleBackToHome}
              />

              {/* 2. Featured Stories (Crisp White Editorial Section) */}
              <Suspense fallback={<div className="min-h-[420px] bg-white" />}>
                <FeaturedStories
                  stories={content.featuredStoriesSection.stories}
                  onOpenStoryDetail={handleOpenFeaturedDetail}
                  onOpenDrawer={handleOpenDrawer}
                  onOpenStoryPage={(slug) => handleOpenStoryPage(slug)}
                  onOpenStoriesDirectory={handleOpenStoriesDirectory}
                  onBackToHome={handleBackToHome}
                />
              </Suspense>

              {/* 2b. Beneficiary Testimonies & Community Feedback Mechanism Carousel */}
              <div id="community-voices-section">
                <Suspense fallback={<div className="min-h-[420px] bg-[#165B68]" />}>
                  <CommunityTestimoniesCarousel />
                </Suspense>
              </div>

              {/* 3. International Volunteers (Warm Paper Editorial Section) */}
              <Suspense fallback={<div className="min-h-[420px] bg-[#F9F8F4]" />}>
                <InternationalVolunteers
                  volunteers={content.volunteersSection.volunteers}
                  onOpenVolunteerDetail={handleOpenVolunteerDetail}
                  onOpenDrawer={handleOpenDrawer}
                  onOpenStoryPage={(slug) => handleOpenStoryPage(slug)}
                  onOpenVolunteerStoryPage={(slug) => handleOpenVolunteerStoryPage(slug)}
                  onOpenStoriesDirectory={handleOpenStoriesDirectory}
                  onBackToHome={handleBackToHome}
                />
              </Suspense>

              {/* 4. Impact & Projects Section (MCC Teal & Olive Action Section) */}
              <div id="our-impact-section">
                <Suspense fallback={<div className="min-h-[360px] bg-white" />}>
                  <OurImpactTeaser onOpenDrawer={handleOpenDrawer} />
                </Suspense>
              </div>
            </>
          )}
        </Suspense>
      </main>

      {/* Persistent Flat Footer (with Non-Floating Safeguarding Strip above) across EVERY Page */}
      <Footer onOpenDrawer={handleOpenDrawer} />
    </div>
  );
}

export default function App() {
  return (
    <CmsProvider>
      <LanguageProvider>
        <MainWebsite />
      </LanguageProvider>
    </CmsProvider>
  );
}
