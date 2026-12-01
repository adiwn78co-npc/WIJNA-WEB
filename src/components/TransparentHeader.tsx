import React, { useState, useEffect, useRef, useMemo } from 'react';
import { EditorialLink } from './EditorialLink';
import { ActiveDrawer } from '../types';
import { NavigationMenuItem } from '../types/cms';
import { useCms } from '../context/CmsContext';
import { getNavTypographyClasses } from '../utils/navTypography';
import {
  ChevronRight,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';

interface TransparentHeaderProps {
  onOpenDrawer: (drawer: ActiveDrawer) => void;
  isScrolled: boolean;
  activeView?: string | null;
  activeStorySlug?: string | null;
  onOpenStoryPage?: (slug: string) => void;
  onOpenVolunteerStoryPage?: (slug: string) => void;
  onOpenStoriesDirectory?: () => void;
  onOpenOurTeam?: () => void;
  onOpenOurPolicy?: () => void;
  onOpenPartners?: () => void;
  onBackToHome?: () => void;
}

interface MenuTreeNode extends NavigationMenuItem {
  children: NavigationMenuItem[];
}

function normalizeCustomHref(rawUrl: string | null): string {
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

export const TransparentHeader: React.FC<TransparentHeaderProps> = ({
  onOpenDrawer,
  isScrolled,
  activeView,
  activeStorySlug,
  onOpenStoryPage,
  onOpenVolunteerStoryPage,
  onOpenStoriesDirectory,
  onOpenOurTeam,
  onOpenOurPolicy,
  onOpenPartners,
  onBackToHome,
}) => {
  const { content, navigationMenus, websiteIdentity } = useCms();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [mobileExpandedIds, setMobileExpandedIds] = useState<Record<string, boolean>>({});
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const headerConfig = content?.headerConfig;
  const activeLogoUrl = websiteIdentity?.logo_url ?? headerConfig?.logoUrl ?? '';

  useEffect(() => {
    setLogoLoadFailed(false);
  }, [activeLogoUrl]);

  // Build sorted active parent-child tree from database state
  const menuTree: MenuTreeNode[] = useMemo(() => {
    const activeItems = (navigationMenus || []).filter(
      (item) => item.is_active && item.id !== 'nav-about-work' && item.page_id !== 'our-work'
    );
    const mainMenus = activeItems
      .filter((item) => item.parent_id === null)
      .sort((a, b) => a.menu_order - b.menu_order);

    return mainMenus.map((main) => ({
      ...main,
      children: activeItems
        .filter((child) => child.parent_id === main.id)
        .sort((a, b) => a.menu_order - b.menu_order),
    }));
  }, [navigationMenus]);

  // Close mobile menu and dropdown on escape key or outside click
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setOpenDropdownId(null);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (headerConfig?.showHeader === false) {
    return null;
  }

  const isInternalPageMatch = (pageId: string | null): boolean => {
    if (!pageId) return false;
    const current = activeView || 'home';

    switch (pageId) {
      case 'home':
        return current === 'home';
      case 'about':
      case 'our-work':
        return current === 'about';
      case 'our-team':
        return current === 'our-team' || current === 'our-staff';
      case 'our-policy':
      case 'policy':
        return current === 'our-policy' || current === 'policy';
      case 'global-service-learning':
        return (
          current === 'global-service-learning' ||
          current === 'exchange-program' ||
          current === 'exchange'
        );
      case 'volunteers':
        return (
          current === 'volunteers' ||
          current === 'volunteers-directory' ||
          current === 'volunteer-story-page'
        );
      case 'impact':
        return current === 'impact';
      case 'stories':
        return current === 'stories-directory' || current === 'story-page' || current === 'stories';
      case 'faith-based-partner':
        return current === 'faith-based-partner' || current === 'faith-partner';
      case 'partners':
        return current === 'partners';
      case 'contact':
        return current === 'contact';
      case 'give-peace-a-chance':
        return current === 'partner';
      default:
        if (pageId.startsWith('volunteer:')) {
          const volSlug = pageId.replace(/^volunteer:/, '');
          return current === 'volunteer-story-page' && activeStorySlug === volSlug;
        }
        if (pageId.startsWith('story:')) {
          const slug = pageId.replace(/^story:/, '');
          return current === 'story-page' && activeStorySlug === slug;
        }
        return current === pageId;
    }
  };

  const isMenuItemActive = (item: NavigationMenuItem): boolean => {
    if (item.destination_type === 'internal_page') {
      return isInternalPageMatch(item.page_id);
    }
    if (item.destination_type === 'custom_url' && item.custom_url) {
      const clean = item.custom_url.trim();
      if (clean.startsWith('#/') && typeof window !== 'undefined') {
        return window.location.hash === clean;
      }
    }
    return false;
  };

  const isMainNodeActive = (node: MenuTreeNode): boolean => {
    if (isMenuItemActive(node)) return true;
    return node.children.some((child) => isMenuItemActive(child));
  };

  const navigateInternalPage = (pageId: string | null) => {
    setOpenDropdownId(null);
    setMobileMenuOpen(false);

    if (!pageId || pageId === 'home') {
      if (onBackToHome) onBackToHome();
      else {
        window.location.hash = '#/';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (pageId.startsWith('volunteer:')) {
      const volSlug = pageId.replace(/^volunteer:/, '');
      if (onOpenVolunteerStoryPage) onOpenVolunteerStoryPage(volSlug);
      else window.location.hash = `#/volunteers/${volSlug}`;
      return;
    }

    if (pageId.startsWith('story:')) {
      const slug = pageId.replace(/^story:/, '');
      if (onOpenStoryPage) onOpenStoryPage(slug);
      else window.location.hash = `#/our-stories/${slug}`;
      return;
    }

    switch (pageId) {
      case 'about':
      case 'our-work':
        onOpenDrawer('about');
        break;
      case 'our-team':
        if (onOpenOurTeam) onOpenOurTeam();
        else window.location.hash = '#/our-team';
        break;
      case 'our-policy':
      case 'policy':
        if (onOpenOurPolicy) onOpenOurPolicy();
        else onOpenDrawer('policy');
        break;
      case 'volunteers':
        onOpenDrawer('volunteers');
        break;
      case 'impact':
        onOpenDrawer('impact');
        break;
      case 'stories':
        if (onOpenStoriesDirectory) onOpenStoriesDirectory();
        else onOpenDrawer('stories');
        break;
      case 'global-service-learning':
        onOpenDrawer('exchange');
        break;
      case 'faith-based-partner':
        onOpenDrawer('faith-partner');
        break;
      case 'partners':
        if (onOpenPartners) onOpenPartners();
        else onOpenDrawer('partners');
        break;
      case 'contact':
        onOpenDrawer('contact');
        break;
      case 'give-peace-a-chance':
        onOpenDrawer('partner');
        break;
      default:
        window.location.hash = `#/${pageId.replace(/^\/+/, '')}`;
        break;
    }
  };

  const handleMenuActivation = (item: NavigationMenuItem, hasChildren = false) => {
    if (item.destination_type === 'dropdown_only') {
      if (hasChildren) {
        setOpenDropdownId((prev) => (prev === item.id ? null : item.id));
      }
      return;
    }
    if (item.destination_type === 'internal_page') {
      navigateInternalPage(item.page_id);
    }
  };

  const toggleMobileSection = (id: string) => {
    setMobileExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <>
      <header
        id="main-header"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 bg-white text-[#221F1F] border-b border-stone-200 ${
          isScrolled ? 'h-14 sm:h-16' : 'h-18 sm:h-20'
        } flex items-center`}
      >
        <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand / Logo (Locked Container & Proportion via object-contain) */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              if (onBackToHome) onBackToHome();
              else {
                window.location.hash = '#/';
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="group flex items-center gap-2.5 select-none outline-none whitespace-nowrap shrink-0"
            aria-label="WIJNA Homepage"
          >
            {activeLogoUrl && !logoLoadFailed ? (
              <img
                src={activeLogoUrl}
                alt={websiteIdentity?.site_name || headerConfig?.logoText || 'WIJNA'}
                referrerPolicy="no-referrer"
                onError={() => setLogoLoadFailed(true)}
                className={`${
                  isScrolled
                    ? 'h-9 sm:h-10 max-w-[176px] sm:max-w-[210px]'
                    : 'h-10 sm:h-12 max-w-[196px] sm:max-w-[240px]'
                } w-auto object-contain select-none transition-all duration-200`}
              />
            ) : (
              <>
                <span
                  className={`${
                    isScrolled ? 'w-9 h-9 text-sm' : 'w-10 h-10 sm:w-11 sm:h-11 text-base'
                  } rounded-full bg-[#27A5BD] flex items-center justify-center text-white font-bold tracking-tighter group-hover:bg-[#1E8A9E] transition-all duration-200`}
                >
                  {headerConfig?.logoMark || 'W'}
                </span>
                <span
                  className={`font-sans ${
                    isScrolled ? 'text-xl sm:text-[22px]' : 'text-2xl sm:text-[26px]'
                  } font-extrabold tracking-tight text-[#221F1F] group-hover:text-[#27A5BD] transition-all duration-200`}
                >
                  {headerConfig?.logoText || 'WIJNA'}
                </span>
              </>
            )}
          </a>

          {/* Zone 2: Desktop Navigation */}
          <nav
            ref={navRef}
            id="desktop-nav-tabs"
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 lg:gap-1.5"
          >
            {menuTree.map((node) => {
              const active = isMainNodeActive(node);
              const hasSubmenus = node.children.length > 0;
              const isDropdownOpen = openDropdownId === node.id;
              const typoClasses = getNavTypographyClasses(node);

              const itemStateClasses =
                active || isDropdownOpen
                  ? 'text-[#27A5BD]'
                  : 'text-[#221F1F] hover:text-[#27A5BD] hover:bg-stone-100/80';

              if (hasSubmenus) {
                return (
                  <div
                    key={node.id}
                    className="relative"
                    onMouseEnter={() => setOpenDropdownId(node.id)}
                    onMouseLeave={() => setOpenDropdownId(null)}
                  >
                    <div
                      className={`px-3.5 py-2 rounded-lg transition-colors duration-150 flex items-center gap-1 whitespace-nowrap shrink-0 ${itemStateClasses}`}
                    >
                      {node.destination_type === 'custom_url' ? (
                        <a
                          id={`nav-tab-${node.id}`}
                          href={normalizeCustomHref(node.custom_url)}
                          target={node.open_in_new_tab ? '_blank' : '_self'}
                          rel={node.open_in_new_tab ? 'noopener noreferrer' : undefined}
                          onClick={() => setOpenDropdownId(null)}
                          className={`${typoClasses} outline-none cursor-pointer inline-flex items-center gap-1`}
                        >
                          <span>{node.title}</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          id={`nav-tab-${node.id}`}
                          onClick={() => handleMenuActivation(node, true)}
                          className={`${typoClasses} outline-none cursor-pointer inline-flex items-center`}
                        >
                          <span>{node.title}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        aria-label={`Toggle ${node.title} submenu`}
                        aria-expanded={isDropdownOpen}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenDropdownId((prev) => (prev === node.id ? null : node.id));
                        }}
                        className="p-0.5 cursor-pointer outline-none flex items-center"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-150 ${
                            isDropdownOpen ? 'rotate-180 text-[#27A5BD]' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {/* Sub-options Dropdown Menu */}
                    {isDropdownOpen && (
                      <div className="absolute left-0 top-full pt-1.5 min-w-56 z-50">
                        <div className="bg-white border border-stone-200 shadow-lg py-1.5 divide-y divide-stone-100">
                          {node.children.map((sub) => {
                            const subActive = isMenuItemActive(sub);
                            const subTypoClasses = getNavTypographyClasses(sub);
                            const subRowClasses = `w-full text-left px-4 py-2.5 tracking-wide transition-colors flex items-center justify-between gap-3 cursor-pointer whitespace-nowrap ${subTypoClasses} ${
                              subActive
                                ? 'bg-[#165B68] text-white'
                                : 'text-[#221F1F] hover:bg-stone-100 hover:text-[#177E8E]'
                            }`;

                            if (sub.destination_type === 'custom_url') {
                              return (
                                <a
                                  key={sub.id}
                                  href={normalizeCustomHref(sub.custom_url)}
                                  target={sub.open_in_new_tab ? '_blank' : '_self'}
                                  rel={sub.open_in_new_tab ? 'noopener noreferrer' : undefined}
                                  onClick={() => {
                                    setOpenDropdownId(null);
                                    setMobileMenuOpen(false);
                                  }}
                                  className={subRowClasses}
                                >
                                  <span>{sub.title}</span>
                                  {sub.open_in_new_tab ? (
                                    <ExternalLink className="w-3.5 h-3.5 opacity-60 shrink-0" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                                  )}
                                </a>
                              );
                            }

                            if (sub.destination_type === 'dropdown_only') {
                              return (
                                <div
                                  key={sub.id}
                                  className={`w-full text-left px-4 py-2.5 tracking-wide text-stone-500 ${subTypoClasses}`}
                                >
                                  <span>{sub.title}</span>
                                </div>
                              );
                            }

                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => handleMenuActivation(sub, false)}
                                className={subRowClasses}
                              >
                                <span>{sub.title}</span>
                                <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              // Main menu WITHOUT submenus (NO dropdown arrow rendered)
              if (node.destination_type === 'custom_url') {
                return (
                  <a
                    key={node.id}
                    id={`nav-tab-${node.id}`}
                    href={normalizeCustomHref(node.custom_url)}
                    target={node.open_in_new_tab ? '_blank' : '_self'}
                    rel={node.open_in_new_tab ? 'noopener noreferrer' : undefined}
                    onClick={() => setOpenDropdownId(null)}
                    className={`px-3.5 py-2 rounded-lg transition-colors duration-150 cursor-pointer flex items-center gap-1.5 outline-none whitespace-nowrap shrink-0 ${typoClasses} ${itemStateClasses}`}
                  >
                    <span>{node.title}</span>
                  </a>
                );
              }

              return (
                <button
                  key={node.id}
                  type="button"
                  id={`nav-tab-${node.id}`}
                  onClick={() => handleMenuActivation(node, false)}
                  className={`px-3.5 py-2 rounded-lg transition-colors duration-150 cursor-pointer flex items-center outline-none whitespace-nowrap shrink-0 ${typoClasses} ${itemStateClasses}`}
                >
                  <span>{node.title}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Header Action: Flat Warm Marigold Pill CTA */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              type="button"
              id="nav-partner-cta"
              onClick={() => onOpenDrawer((headerConfig?.partnerButtonTarget as ActiveDrawer) || 'partner')}
              className={`${
                isScrolled ? 'px-4 py-2 text-xs sm:text-[13px]' : 'px-5 py-2.5 text-sm'
              } rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] font-bold tracking-tight transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0`}
            >
              Give Peace a Chance
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenDrawer((headerConfig?.partnerButtonTarget as ActiveDrawer) || 'partner')}
              className="px-3.5 py-1.5 rounded-full bg-[#F8B416] text-[#221F1F] text-xs font-bold whitespace-nowrap"
            >
              Give Peace a Chance
            </button>

            <button
              type="button"
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-bold uppercase tracking-wider text-[#221F1F] bg-white hover:bg-stone-100 transition-colors whitespace-nowrap"
            >
              {mobileMenuOpen ? 'Close ✕' : 'Menu ☰'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-overlay"
          className="md:hidden fixed inset-0 top-20 bg-[#221F1F] text-white z-50 flex flex-col justify-between p-6 sm:p-8 border-t border-stone-800 overflow-y-auto"
        >
          <div className="flex flex-col gap-4 pt-2">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <span className="text-xs tracking-[0.2em] uppercase text-[#27A5BD] font-bold">
                Navigation
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs text-stone-400 hover:text-white p-1"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-2">
              {menuTree.map((node) => {
                const hasSubmenus = node.children.length > 0;
                const active = isMainNodeActive(node);
                const typoClasses = getNavTypographyClasses(node);

                if (hasSubmenus) {
                  const isMobileExpanded =
                    mobileExpandedIds[node.id] !== undefined ? mobileExpandedIds[node.id] : true;

                  return (
                    <div
                      key={node.id}
                      className="rounded-xl border border-stone-800 bg-stone-900/60 overflow-hidden"
                    >
                      <div className="w-full p-4 flex items-center justify-between gap-3">
                        {node.destination_type === 'custom_url' ? (
                          <a
                            href={normalizeCustomHref(node.custom_url)}
                            target={node.open_in_new_tab ? '_blank' : '_self'}
                            rel={node.open_in_new_tab ? 'noopener noreferrer' : undefined}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex-1 text-left transition-colors ${typoClasses} ${
                              active ? 'text-[#27A5BD]' : 'text-stone-100 hover:text-[#F8B416]'
                            }`}
                          >
                            {node.title}
                          </a>
                        ) : node.destination_type === 'internal_page' ? (
                          <button
                            type="button"
                            onClick={() => handleMenuActivation(node, true)}
                            className={`flex-1 text-left transition-colors cursor-pointer ${typoClasses} ${
                              active ? 'text-[#27A5BD]' : 'text-stone-100 hover:text-[#F8B416]'
                            }`}
                          >
                            {node.title}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleMobileSection(node.id)}
                            className={`flex-1 text-left transition-colors cursor-pointer ${typoClasses} ${
                              active ? 'text-[#27A5BD]' : 'text-stone-100 hover:text-[#F8B416]'
                            }`}
                          >
                            {node.title}
                          </button>
                        )}

                        <button
                          type="button"
                          aria-label={`Expand ${node.title}`}
                          onClick={() => toggleMobileSection(node.id)}
                          className="p-1 text-stone-400 hover:text-white cursor-pointer"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isMobileExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {isMobileExpanded && (
                        <div className="border-t border-stone-800 bg-stone-950/60 px-4 py-2 space-y-1">
                          {node.children.map((sub) => {
                            const subActive = isMenuItemActive(sub);
                            const subTypoClasses = getNavTypographyClasses(sub);

                            if (sub.destination_type === 'custom_url') {
                              return (
                                <a
                                  key={sub.id}
                                  href={normalizeCustomHref(sub.custom_url)}
                                  target={sub.open_in_new_tab ? '_blank' : '_self'}
                                  rel={sub.open_in_new_tab ? 'noopener noreferrer' : undefined}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className={`w-full py-2.5 pl-6 pr-2 flex items-center justify-between text-left transition-colors ${subTypoClasses} ${
                                    subActive ? 'text-[#27A5BD]' : 'text-stone-300 hover:text-[#F8B416]'
                                  }`}
                                >
                                  <span>{sub.title}</span>
                                  {sub.open_in_new_tab ? (
                                    <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
                                  )}
                                </a>
                              );
                            }

                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => handleMenuActivation(sub, false)}
                                className={`w-full py-2.5 pl-6 pr-2 flex items-center justify-between text-left transition-colors cursor-pointer ${subTypoClasses} ${
                                  subActive ? 'text-[#27A5BD]' : 'text-stone-300 hover:text-[#F8B416]'
                                }`}
                              >
                                <span>{sub.title}</span>
                                <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                // Mobile item WITHOUT submenus (NO dropdown arrow rendered)
                if (node.destination_type === 'custom_url') {
                  return (
                    <a
                      key={node.id}
                      href={normalizeCustomHref(node.custom_url)}
                      target={node.open_in_new_tab ? '_blank' : '_self'}
                      rel={node.open_in_new_tab ? 'noopener noreferrer' : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`w-full p-4 rounded-xl border border-stone-800 bg-stone-900/60 flex items-center justify-between text-left transition-colors ${typoClasses} ${
                        active ? 'text-[#27A5BD]' : 'text-stone-100 hover:text-[#F8B416]'
                      }`}
                    >
                      <span>{node.title}</span>
                      {node.open_in_new_tab ? (
                        <ExternalLink className="w-4 h-4 text-stone-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-stone-400" />
                      )}
                    </a>
                  );
                }

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleMenuActivation(node, false)}
                    className={`w-full p-4 rounded-xl border border-stone-800 bg-stone-900/60 flex items-center justify-between text-left transition-colors cursor-pointer ${typoClasses} ${
                      active ? 'text-[#27A5BD]' : 'text-stone-100 hover:text-[#F8B416]'
                    }`}
                  >
                    <span>{node.title}</span>
                    <ChevronRight className="w-4 h-4 text-stone-400" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-6 border-t border-stone-800 flex flex-col gap-4 pb-6 mt-6">
            <EditorialLink
              id="mobile-nav-partner"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenDrawer((headerConfig?.partnerButtonTarget as ActiveDrawer) || 'partner');
              }}
              arrow={true}
              theme="light"
              size="lg"
              className="text-[#F8B416] font-bold"
            >
              Give Peace a Chance
            </EditorialLink>

            <p className="text-[11px] text-stone-500 font-light">
              Wahana Wijnamurti Indonesia • Jakarta & Nusantara
            </p>
          </div>
        </div>
      )}
    </>
  );
};
