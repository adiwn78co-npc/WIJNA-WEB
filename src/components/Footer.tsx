import React, { useState, useEffect, useMemo } from 'react';
import { ActiveDrawer } from '../types';
import { useCms } from '../context/CmsContext';
import { ShieldCheck, X, CheckCircle2, Phone, Mail, Lock } from 'lucide-react';
import {
  AvailableInternalPage,
  FooterContactRecord,
  FooterExploreMenuRecord,
  FooterManagementBundle,
  FooterSettingsRecord,
} from '../types/cms';
import { CORE_AVAILABLE_PAGES, DEFAULT_FOOTER_BUNDLE } from '../data/defaultContent';

interface FooterProps {
  onOpenDrawer: (drawer: ActiveDrawer) => void;
}

export interface HomepageSectionAnchorOption {
  id: string;
  label: string;
}

export const HOMEPAGE_SECTION_ANCHORS: HomepageSectionAnchorOption[] = [
  { id: 'story-carousel-container', label: 'Hero Section (Top Carousel)' },
  { id: 'core-pillars-strip', label: 'Working with Communities (Thematic Areas & SDGs)' },
  { id: 'featured-stories-section', label: 'Featured Stories (Voices & Dispatches)' },
  { id: 'community-voices-section', label: 'Community Feedback & Beneficiary Voices' },
  { id: 'international-volunteers-section', label: 'International Volunteers & Solidarity' },
  { id: 'our-impact-section', label: 'Our Work in Action (Impact & Ongoing Projects)' },
  { id: 'main-footer', label: 'Footer & Contact Information' },
];

export function normalizeTelHref(phone: string): string {
  const cleaned = String(phone || '').replace(/[^+\d]/g, '');
  return cleaned ? `tel:${cleaned}` : 'tel:+62';
}

export function normalizeMailtoHref(email: string): string {
  const cleaned = String(email || '').trim();
  return cleaned ? `mailto:${cleaned}` : 'mailto:office@wijna.org';
}

function normalizeCustomUrl(rawUrl: string | null | undefined): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '#/';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function resolveInternalPageInfo(
  pageId: string | null | undefined,
  availablePages: AvailableInternalPage[] = CORE_AVAILABLE_PAGES
): { href: string; drawer: ActiveDrawer | null } {
  const id = String(pageId || '').trim().toLowerCase();
  if (!id || id === 'home') {
    return { href: '#/', drawer: null };
  }
  if (id === 'about' || id === 'about-us' || id === 'our-work' || id === 'work') {
    return { href: '#/about', drawer: 'about' };
  }
  if (id === 'stories' || id === 'our-stories') {
    return { href: '#/our-stories', drawer: 'stories' };
  }
  if (id === 'our-team' || id === 'team') {
    return { href: '#/our-team', drawer: null };
  }
  if (id === 'our-policy' || id === 'policy') {
    return { href: '#/our-policy', drawer: 'policy' };
  }
  if (id === 'volunteers' || id === 'volunteer-stories') {
    return { href: '#/volunteers', drawer: 'volunteers' };
  }
  if (
    id === 'global-service-learning' ||
    id === 'exchange-program' ||
    id === 'exchange'
  ) {
    return { href: '#/global-service-learning', drawer: 'exchange' };
  }
  if (id === 'faith-based-partner' || id === 'faith-partner') {
    return { href: '#/faith-based-partner', drawer: 'faith-partner' };
  }
  if (id === 'impact') {
    return { href: '#/impact', drawer: 'impact' };
  }
  if (id === 'partners') {
    return { href: '#/partners', drawer: 'partners' };
  }
  if (id === 'contact') {
    return { href: '#/contact', drawer: 'contact' };
  }
  if (id === 'give-peace-a-chance' || id === 'partner') {
    return { href: '#/give-peace-a-chance', drawer: 'partner' };
  }

  const matched = availablePages.find((p) => p.id.toLowerCase() === id);
  if (matched) {
    return { href: matched.path, drawer: null };
  }
  return { href: `#/${id.replace(/^\/+/, '')}`, drawer: null };
}

export function resolveFooterCtaHref(
  settings: FooterSettingsRecord,
  availablePages: AvailableInternalPage[] = CORE_AVAILABLE_PAGES
): string {
  switch (settings.cta_destination_type) {
    case 'contact_page':
      return '#/contact';
    case 'partnership_form':
      return '#/give-peace-a-chance';
    case 'custom_url':
      return normalizeCustomUrl(settings.cta_url);
    case 'internal_page':
    default:
      return resolveInternalPageInfo(settings.cta_page_id, availablePages).href;
  }
}

export function resolveFooterExploreHref(
  item: FooterExploreMenuRecord,
  availablePages: AvailableInternalPage[] = CORE_AVAILABLE_PAGES
): string {
  if (item.destination_type === 'custom_url') {
    return normalizeCustomUrl(item.url);
  }
  if (item.destination_type === 'page_section') {
    const basePage = resolveInternalPageInfo(item.page_id || 'home', availablePages).href;
    const anchor = String(item.section_anchor || '').replace(/^#+/, '').trim();
    if (!anchor) return basePage;
    return basePage === '#/' ? `#${anchor}` : `${basePage}`;
  }
  return resolveInternalPageInfo(item.page_id, availablePages).href;
}

const PhoneChatIcon: React.FC = () => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-7 h-7 sm:w-8 sm:h-8 text-[#EB1C24]"
    aria-hidden="true"
  >
    <path
      d="M21.5 7C17.91 7 15 9.46 15 12.5C15 13.74 15.49 14.88 16.32 15.79L15.3 18.2L18.18 17.24C19.18 17.72 20.31 18 21.5 18C25.09 18 28 15.54 28 12.5C28 9.46 25.09 7 21.5 7Z"
      fill="currentColor"
    />
    <circle cx="19" cy="12.5" r="1.15" fill="white" />
    <circle cx="21.5" cy="12.5" r="1.15" fill="white" />
    <circle cx="24" cy="12.5" r="1.15" fill="white" />
    <path
      d="M24.9 23.45C23.62 23.45 22.39 23.25 21.24 22.87C20.88 22.75 20.47 22.84 20.19 23.12L17.92 25.39C14.79 23.8 12.21 21.23 10.61 18.08L12.88 15.8C13.17 15.52 13.25 15.11 13.13 14.75C12.75 13.6 12.55 12.37 12.55 11.1C12.55 10.49 12.06 10 11.45 10H7.6C6.99 10 6.5 10.49 6.5 11.1C6.5 21.26 14.74 29.5 24.9 29.5C25.51 29.5 26 29.01 26 28.4V24.55C26 23.94 25.51 23.45 24.9 23.45Z"
      fill="currentColor"
    />
  </svg>
);

export interface FooterSectionViewProps {
  bundle: FooterManagementBundle;
  availablePages?: AvailableInternalPage[];
  onOpenDrawer?: (drawer: ActiveDrawer) => void;
  onOpenSafeguardingModal?: () => void;
  isPreview?: boolean;
  previewViewport?: 'desktop' | 'mobile';
}

export const FooterSectionView: React.FC<FooterSectionViewProps> = ({
  bundle,
  availablePages = CORE_AVAILABLE_PAGES,
  onOpenDrawer,
  onOpenSafeguardingModal,
  isPreview = false,
  previewViewport = 'desktop',
}) => {
  const [logoError, setLogoError] = useState(false);
  const [logoAspectRatio, setLogoAspectRatio] = useState<number>(() => {
    const s = bundle?.settings;
    if (s && !s.use_global_logo && s.logo_width > 0 && s.logo_height > 0) {
      return s.logo_width / s.logo_height;
    }
    return 1;
  });

  const settings = bundle?.settings || DEFAULT_FOOTER_BUNDLE.settings;
  const branding = bundle?.website_branding || DEFAULT_FOOTER_BUNDLE.website_branding;

  const resolvedLogoUrl = useMemo(() => {
    const candidate = settings.use_global_logo
      ? branding.primary_logo_url || settings.logo_url
      : settings.logo_url;
    // Default horizontal header wordmark (/branding/wijna-logo.svg) uses dark #221F1F text for white header;
    // on the dark #221F1F footer next to the white organization heading, render the full-scale WIJNA institutional emblem.
    if (
      candidate === '/branding/wijna-logo.svg' ||
      candidate === '/branding/wijna-logo-alt.svg' ||
      candidate === '/branding/wijna-favicon.svg'
    ) {
      return '/branding/wijna-emblem-footer.svg';
    }
    return candidate;
  }, [settings.use_global_logo, settings.logo_url, branding.primary_logo_url]);

  useEffect(() => {
    setLogoError(false);
    if (resolvedLogoUrl === '/branding/wijna-emblem-footer.svg') {
      setLogoAspectRatio(1);
    }
  }, [resolvedLogoUrl]);

  const isWideLogo = logoAspectRatio > 1.45;

  const activeExploreMenus = useMemo(() => {
    return [...(bundle?.explore_menus || [])]
      .filter((item) => item.is_active && item.label.trim().length > 0)
      .sort((a, b) => a.display_order - b.display_order);
  }, [bundle?.explore_menus]);

  const activeOfficeContacts = useMemo(() => {
    return [...(bundle?.contacts || [])].filter(
      (c) => c.contact_type === 'office' && c.is_active && c.title.trim().length > 0
    );
  }, [bundle?.contacts]);

  const activeSafeguardingContact = useMemo(() => {
    return (
      (bundle?.contacts || []).find(
        (c) => c.contact_type === 'safeguarding' && c.is_active && c.title.trim().length > 0
      ) || null
    );
  }, [bundle?.contacts]);

  const activeLocations = useMemo(() => {
    return [...(bundle?.locations || [])]
      .filter((loc) => loc.is_active && loc.location_name.trim().length > 0)
      .sort((a, b) => a.display_order - b.display_order);
  }, [bundle?.locations]);

  const hubsDisplay = useMemo(() => {
    return activeLocations
      .map((loc) => {
        const name = loc.location_name.trim();
        const region = String(loc.region || '').trim();
        return region ? `${name} (${region})` : name;
      })
      .join(' · ');
  }, [activeLocations]);

  const isMobileLayout = isPreview && previewViewport === 'mobile';
  const ctaHref = resolveFooterCtaHref(settings, availablePages);

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPreview) {
      e.preventDefault();
      return;
    }
    if (settings.cta_open_in_new_tab) {
      return;
    }
    if (settings.cta_destination_type === 'partnership_form') {
      e.preventDefault();
      if (onOpenDrawer) onOpenDrawer('partner');
      else window.location.hash = '#/give-peace-a-chance';
      return;
    }
    if (settings.cta_destination_type === 'contact_page') {
      e.preventDefault();
      if (onOpenDrawer) onOpenDrawer('contact');
      else window.location.hash = '#/contact';
      return;
    }
    if (settings.cta_destination_type === 'internal_page') {
      const target = resolveInternalPageInfo(settings.cta_page_id, availablePages);
      e.preventDefault();
      if (target.drawer && onOpenDrawer) {
        onOpenDrawer(target.drawer);
      } else {
        window.location.hash = target.href;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleExploreClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: FooterExploreMenuRecord
  ) => {
    if (isPreview) {
      e.preventDefault();
      return;
    }
    if (item.open_in_new_tab && item.destination_type === 'custom_url') {
      return;
    }
    if (item.destination_type === 'internal_page') {
      const target = resolveInternalPageInfo(item.page_id, availablePages);
      e.preventDefault();
      if (target.drawer && onOpenDrawer) {
        onOpenDrawer(target.drawer);
      } else {
        window.location.hash = target.href;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (item.destination_type === 'page_section') {
      e.preventDefault();
      const target = resolveInternalPageInfo(item.page_id || 'home', availablePages);
      const anchorId = String(item.section_anchor || '').replace(/^#+/, '').trim();
      if (target.drawer && onOpenDrawer) {
        onOpenDrawer(target.drawer);
      } else if (window.location.hash !== target.href && target.href === '#/') {
        window.location.hash = '#/';
      }
      if (anchorId) {
        window.setTimeout(() => {
          const el = document.getElementById(anchorId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 60);
      }
    }
  };

  const handleContactCardActivate = (contact: FooterContactRecord) => {
    if (isPreview) return;
    if (contact.contact_type === 'safeguarding') {
      if (onOpenSafeguardingModal) onOpenSafeguardingModal();
    } else {
      if (onOpenDrawer) onOpenDrawer('contact');
      else window.location.hash = '#/contact';
    }
  };

  const orgInitial =
    String(settings.organization_name || 'W')
      .trim()
      .charAt(0)
      .toUpperCase() || 'W';

  return (
    <div className="w-full">
      {/* Non-floating Institutional Feedback & Safeguarding Strip directly above the dark Footer */}
      {activeSafeguardingContact && (
        <section
          id={isPreview ? undefined : 'safeguarding-accountability-bar'}
          aria-label="Safeguarding and Community Feedback Channel"
          className={`bg-[#FAF8F5] border-t border-stone-200 ${
            isMobileLayout ? 'py-4 px-5' : 'py-5 px-6 sm:px-10 lg:px-16'
          }`}
        >
          <div
            className={`max-w-7xl mx-auto flex ${
              isMobileLayout
                ? 'flex-col items-start gap-3.5'
                : 'flex-col md:flex-row md:items-center justify-between gap-4'
            }`}
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#EB1C24] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                <div>
                  <span className="font-extrabold text-[#221F1F] mr-1.5">
                    {activeSafeguardingContact.title}:
                  </span>
                  <span>Saluran pelaporan rahasia &amp; akuntabilitas komunitas WIJNA</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                  {activeSafeguardingContact.phone && (
                    <a
                      href={normalizeTelHref(activeSafeguardingContact.phone)}
                      onClick={(e) => {
                        if (isPreview) e.preventDefault();
                      }}
                      className="font-bold text-[#EB1C24] hover:underline tabular-nums whitespace-nowrap"
                    >
                      {activeSafeguardingContact.phone}
                    </a>
                  )}
                  {activeSafeguardingContact.phone && activeSafeguardingContact.email && (
                    <span aria-hidden="true" className="text-stone-400">
                      ·
                    </span>
                  )}
                  {activeSafeguardingContact.email && (
                    <a
                      href={normalizeMailtoHref(activeSafeguardingContact.email)}
                      onClick={(e) => {
                        if (isPreview) e.preventDefault();
                      }}
                      className="font-semibold text-[#221F1F] hover:text-[#EB1C24] hover:underline whitespace-nowrap"
                    >
                      {activeSafeguardingContact.email}
                    </a>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isPreview && onOpenSafeguardingModal) {
                  onOpenSafeguardingModal();
                }
              }}
              className="px-5 py-2.5 rounded-full bg-[#221F1F] hover:bg-stone-800 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              Sampaikan Masukan / Laporan Aman
            </button>
          </div>
        </section>
      )}

      <footer
        id={isPreview ? undefined : 'main-footer'}
        className={`bg-[#221F1F] text-stone-300 border-t border-stone-800 ${
          isMobileLayout ? 'pt-12 pb-10' : 'pt-16 sm:pt-20 pb-12 sm:pb-16'
        } relative overflow-hidden`}
      >
      <div
        className={`max-w-7xl mx-auto ${
          isMobileLayout ? 'px-5' : 'px-6 sm:px-10 lg:px-16'
        } relative z-10`}
      >
        <div
          className={`grid ${
            isMobileLayout
              ? 'grid-cols-1 gap-9 pb-10'
              : 'grid-cols-1 md:grid-cols-12 gap-10 sm:gap-12 pb-16'
          } border-b border-stone-800`}
        >
          {/* 1. Organization Information & CTA */}
          <div className={`${isMobileLayout ? '' : 'md:col-span-5'} space-y-5`}>
            <div
              className={
                isWideLogo
                  ? 'flex flex-col items-start gap-3.5'
                  : `flex items-center ${isMobileLayout ? 'gap-3.5' : 'gap-4 sm:gap-5'}`
              }
            >
              {resolvedLogoUrl && !logoError ? (
                <img
                  src={resolvedLogoUrl}
                  alt={settings.logo_alt || settings.organization_name || 'Wahana Wijnamurti Indonesia'}
                  referrerPolicy="no-referrer"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                      setLogoAspectRatio(img.naturalWidth / img.naturalHeight);
                    }
                  }}
                  onError={() => setLogoError(true)}
                  className={
                    isWideLogo
                      ? `${
                          isMobileLayout
                            ? 'h-14 max-w-[230px]'
                            : 'h-16 sm:h-20 max-w-[260px] sm:max-w-[320px]'
                        } w-auto object-contain shrink-0 select-none`
                      : `${
                          isMobileLayout
                            ? 'h-14 w-14'
                            : 'h-16 w-16 sm:h-[76px] sm:w-[76px]'
                        } object-contain shrink-0 select-none`
                  }
                 loading="lazy" decoding="async" />
              ) : (
                <span
                  className={`${
                    isMobileLayout
                      ? 'w-14 h-14 text-xl'
                      : 'w-16 h-16 sm:w-[76px] sm:h-[76px] text-2xl sm:text-3xl'
                  } rounded-2xl bg-[#27A5BD] flex items-center justify-center text-white font-extrabold shrink-0`}
                >
                  {orgInitial}
                </span>
              )}
              <h2
                className={`font-sans ${
                  isMobileLayout ? 'text-xl' : 'text-2xl sm:text-3xl'
                } text-white font-extrabold leading-[1.15] tracking-tight`}
              >
                {settings.organization_name || 'Wahana Wijnamurti Indonesia'}
              </h2>
            </div>

            {settings.organization_description && (
              <p className="text-stone-300 text-sm sm:text-base leading-relaxed max-w-lg font-normal tracking-[0.01em]">
                {settings.organization_description}
              </p>
            )}

            {settings.cta_is_active && settings.cta_text.trim().length > 0 && (
              <div className="pt-2">
                <a
                  id={isPreview ? undefined : 'footer-partner-link'}
                  href={ctaHref}
                  target={settings.cta_open_in_new_tab ? '_blank' : undefined}
                  rel={settings.cta_open_in_new_tab ? 'noopener noreferrer' : undefined}
                  onClick={handleCtaClick}
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {settings.cta_text}
                </a>
              </div>
            )}
          </div>

          {/* 2. Explore Navigation Links */}
          <div className={`${isMobileLayout ? '' : 'md:col-span-3'} space-y-4`}>
            <p className="text-xs font-bold tracking-widest uppercase text-[#F8B416]">
              Explore
            </p>
            {activeExploreMenus.length > 0 ? (
              <ul className="space-y-3 list-none p-0 m-0">
                {activeExploreMenus.map((link) => {
                  const linkHref = resolveFooterExploreHref(link, availablePages);
                  return (
                    <li key={link.id}>
                      <a
                        id={isPreview ? undefined : `footer-nav-${link.id}`}
                        href={linkHref}
                        target={link.open_in_new_tab ? '_blank' : undefined}
                        rel={link.open_in_new_tab ? 'noopener noreferrer' : undefined}
                        onClick={(e) => handleExploreClick(e, link)}
                        className="group relative inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#F8FAFC] hover:text-[#F8B416] transition-colors duration-200 cursor-pointer"
                      >
                        <span>{link.label}</span>
                        <span
                          className="absolute -bottom-1 left-0 h-[2px] rounded-full w-0 bg-[#F8B416] transition-all duration-200 ease-out group-hover:w-full"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs text-stone-500">Belum ada tautan navigasi aktif.</p>
            )}
          </div>

          {/* 3. Office Contact Pill Card (Design Locked — Safeguarding button below WIJNA OFFICE removed) */}
          <div className={`${isMobileLayout ? '' : 'md:col-span-4'} space-y-4`}>
            {activeOfficeContacts.map((contact) => (
              <div
                key={contact.id}
                role="button"
                tabIndex={0}
                id={isPreview ? undefined : `footer-hotline-${contact.contact_type}`}
                onClick={() => handleContactCardActivate(contact)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleContactCardActivate(contact);
                  }
                }}
                className="w-full max-w-[360px] rounded-full bg-[#EB1C24] hover:bg-[#D4151C] text-white px-4 py-3 sm:px-5 sm:py-3.5 flex items-center gap-3.5 sm:gap-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8B416]"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white flex items-center justify-center shrink-0">
                  <PhoneChatIcon />
                </div>
                <div className="min-w-0 flex-1 pr-2">
                  <div className="font-sans text-sm sm:text-[15px] font-extrabold uppercase tracking-wide text-white leading-tight">
                    {contact.title}
                  </div>
                  {contact.phone && (
                    <a
                      href={normalizeTelHref(contact.phone)}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isPreview) e.preventDefault();
                      }}
                      className="block font-sans text-base sm:text-[18px] font-extrabold text-white hover:underline leading-snug mt-0.5 tracking-tight tabular-nums"
                    >
                      {contact.phone}
                    </a>
                  )}
                  {contact.email && (
                    <a
                      href={normalizeMailtoHref(contact.email)}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isPreview) e.preventDefault();
                      }}
                      className="block font-sans text-xs sm:text-[13px] font-medium text-white/95 hover:underline leading-tight mt-0.5 truncate"
                    >
                      {contact.email}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Bottom Legal / Hubs / Conditional Admin Link */}
        <div
          className={`pt-8 flex ${
            isMobileLayout
              ? 'flex-col items-start gap-3'
              : 'flex-col lg:flex-row items-center justify-between gap-4'
          } text-xs text-stone-400 font-normal`}
        >
          <p className={isMobileLayout ? 'leading-relaxed' : 'leading-relaxed text-center lg:text-left max-w-2xl'}>
            {settings.legal_information}
          </p>

          {(hubsDisplay || settings.show_admin_link) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 justify-center lg:justify-end">
              {hubsDisplay && <span className="text-stone-400">{hubsDisplay}</span>}
              {hubsDisplay && settings.show_admin_link && (
                <span aria-hidden="true" className="text-stone-600">
                  ·
                </span>
              )}
              {settings.show_admin_link && (
                <a
                  href="#/admin"
                  id={isPreview ? undefined : 'footer-admin-panel-link'}
                  onClick={(e) => {
                    if (isPreview) e.preventDefault();
                  }}
                  className="text-stone-400 hover:text-[#F8B416] font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  {settings.admin_link_label || 'Admin Panel'}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
      </footer>
    </div>
  );
};

export const Footer: React.FC<FooterProps> = ({ onOpenDrawer }) => {
  const {
    footerBundle,
    availablePages,
    isSafeguardingModalOpen,
    setIsSafeguardingModalOpen,
  } = useCms();

  const [feedbackCategory, setFeedbackCategory] = useState('Community Feedback (CFM)');
  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackContact, setFeedbackContact] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const safeguardingContact = useMemo(
    () =>
      (footerBundle?.contacts || []).find((c) => c.contact_type === 'safeguarding') ||
      DEFAULT_FOOTER_BUNDLE.contacts[1],
    [footerBundle?.contacts]
  );

  const handleOpenSafeguardingModal = () => {
    setFeedbackSubmitted(false);
    setIsSafeguardingModalOpen(true);
  };

  const handleSafeguardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMessage.trim()) return;
    setFeedbackSubmitted(true);
  };

  return (
    <>
      <FooterSectionView
        bundle={footerBundle}
        availablePages={availablePages}
        onOpenDrawer={onOpenDrawer}
        onOpenSafeguardingModal={handleOpenSafeguardingModal}
      />

      {/* Community Feedback Mechanism (CFM) & Safeguarding Modal */}
      {isSafeguardingModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsSafeguardingModalOpen(false)}
        >
          <div
            className="bg-white text-stone-900 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-stone-200 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#EB1C24] text-white px-6 py-5 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6 text-[#EB1C24]" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-white/90 block">
                    Accountability &amp; Protection Channel
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                    {safeguardingContact.title || 'Feedback Mechanism & Safeguarding'}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSafeguardingModalOpen(false)}
                className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                WIJNA berkomitmen penuh terhadap akuntabilitas komunitas (
                <strong>Community Feedback Mechanism / CFM</strong>), perlindungan anak dan
                kelompok rentan (<strong>Safeguarding &amp; PSEAH</strong>), serta pelaporan
                pelanggaran kode etik secara aman dan rahasia.
              </p>

              {/* Direct Hotline Info Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-stone-100 border border-stone-200">
                <a
                  href={normalizeTelHref(safeguardingContact.phone || '+62-811-9456-2026')}
                  className="flex items-center gap-2.5 text-xs font-bold text-stone-800 hover:text-[#EB1C24] tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#EB1C24] shrink-0" />
                  <span>Hotline: {safeguardingContact.phone || '+62-811-9456-2026'}</span>
                </a>
                <a
                  href={normalizeMailtoHref(
                    safeguardingContact.email || 'safeguarding@wijna.org'
                  )}
                  className="flex items-center gap-2.5 text-xs font-bold text-stone-800 hover:text-[#EB1C24] truncate"
                >
                  <Mail className="w-4 h-4 text-[#EB1C24] shrink-0" />
                  <span className="truncate">
                    {safeguardingContact.email || 'safeguarding@wijna.org'}
                  </span>
                </a>
              </div>

              {feedbackSubmitted ? (
                <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-emerald-950">
                    Laporan &amp; Masukan Anda Telah Diterima
                  </h4>
                  <p className="text-xs text-emerald-800 leading-relaxed max-w-md mx-auto">
                    Terima kasih. Tim Komite Safeguarding &amp; Akuntabilitas WIJNA menangani
                    setiap laporan secara rahasia dan independen sesuai standar perlindungan
                    kemanusiaan.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSafeguardingModalOpen(false)}
                    className="px-5 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                  >
                    Tutup Jendela
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSafeguardingSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                      Kategori Masukan / Laporan
                    </label>
                    <select
                      value={feedbackCategory}
                      onChange={(e) => setFeedbackCategory(e.target.value)}
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white focus:outline-none focus:border-[#EB1C24]"
                    >
                      <option value="Community Feedback (CFM)">
                        Community Feedback Mechanism (Masukan Program &amp; Komunitas)
                      </option>
                      <option value="Safeguarding & PSEAH">
                        Safeguarding &amp; PSEAH (Perlindungan dari Eksploitasi &amp; Pelecehan)
                      </option>
                      <option value="Whistleblowing / Fraud">
                        Whistleblowing (Laporan Etika, Korupsi, atau Penyalahgunaan)
                      </option>
                      <option value="General Grievance">
                        Keluhan Umum / Pertanyaan Akuntabilitas
                      </option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      id="cfm-anonymous-toggle"
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded border-stone-300 text-[#EB1C24] focus:ring-[#EB1C24]"
                    />
                    <label
                      htmlFor="cfm-anonymous-toggle"
                      className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5 text-stone-500" />
                      Kirim secara Anonim (Identitas dirahasiakan)
                    </label>
                  </div>

                  {!isAnonymous && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Nama Anda (Opsional)
                        </label>
                        <input
                          type="text"
                          value={feedbackName}
                          onChange={(e) => setFeedbackName(e.target.value)}
                          placeholder="Nama lengkap atau inisial"
                          className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Nomor Telepon / Email (Opsional)
                        </label>
                        <input
                          type="text"
                          value={feedbackContact}
                          onChange={(e) => setFeedbackContact(e.target.value)}
                          placeholder="+62... atau email"
                          className="w-full text-xs px-3 py-2 rounded-lg border border-stone-300"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                      Pesan, Masukan, atau Kronologi Laporan *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={feedbackMessage}
                      onChange={(e) => setFeedbackMessage(e.target.value)}
                      placeholder="Tuliskan masukan komunitas, lokasi program, atau hal yang ingin Anda laporkan..."
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-lg border border-stone-300 focus:outline-none focus:border-[#EB1C24] resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsSafeguardingModalOpen(false)}
                      className="px-4 py-2 rounded-full text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-[#EB1C24] hover:bg-[#D4151C] text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                    >
                      Kirim Laporan Rahasia
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
