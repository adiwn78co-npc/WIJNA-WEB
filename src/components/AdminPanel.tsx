import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Compass,
  Layers,
  Target,
  BookOpen,
  MessageSquareHeart,
  FolderKanban,
  Globe2,
  Users,
  PanelBottom,
  Settings2,
} from 'lucide-react';
import { NavigationBarManager } from './admin/NavigationBarManager';
import { HeroSectionManager } from './admin/HeroSectionManager';
import { ImpactThematicManager } from './admin/ImpactThematicManager';
import { FeaturedStoriesManager } from './admin/FeaturedStoriesManager';
import { CommunityVoicesManager } from './admin/CommunityVoicesManager';
import { ImpactProjectsManager } from './admin/ImpactProjectsManager';
import { InternationalVolunteersManager } from './admin/InternationalVolunteersManager';
import { OurTeamManager } from './admin/OurTeamManager';
import { FooterContactManager } from './admin/FooterContactManager';
import { WebsiteBrandingPage } from './admin/WebsiteBrandingPage';

interface AdminPanelProps {
  onBackToSite: () => void;
}

type AdminModuleId =
  | 'navigation'
  | 'hero'
  | 'impact-thematic'
  | 'featured-stories'
  | 'community-voices'
  | 'our-team'
  | 'international-volunteers'
  | 'impact-projects'
  | 'footer-contact'
  | 'website-settings';

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBackToSite }) => {
  const [activeModule, setActiveModule] = useState<AdminModuleId>(() => {
    const hash = window.location.hash.toLowerCase();
    if (hash.includes('our-team') || hash.includes('/team')) return 'our-team';
    if (hash.includes('volunteer')) return 'international-volunteers';
    if (hash.includes('footer')) return 'footer-contact';
    if (hash.includes('branding') || hash.includes('settings')) return 'website-settings';
    if (hash.includes('impact-projects')) return 'impact-projects';
    return 'navigation';
  });

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#/admin/our-team' || hash === '#/admin/team') {
        setActiveModule('our-team');
      } else if (
        hash === '#/admin/volunteers' ||
        hash === '#/admin/international-volunteers'
      ) {
        setActiveModule('international-volunteers');
      } else if (hash === '#/admin/footer' || hash === '#/admin/footer-contact') {
        setActiveModule('footer-contact');
      } else if (hash === '#/admin/branding' || hash === '#/admin/website-settings') {
        setActiveModule('website-settings');
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const activeModuleTitle =
    activeModule === 'hero'
      ? 'Hero Section Management'
      : activeModule === 'impact-thematic'
        ? 'Impact & Thematic Areas Management'
        : activeModule === 'featured-stories'
          ? 'Featured Stories / Voices & Dispatches Management'
          : activeModule === 'community-voices'
            ? 'Community Feedback & Beneficiary Voices Management'
            : activeModule === 'our-team'
              ? 'Website Content / Our Team'
              : activeModule === 'international-volunteers'
                ? 'Website Content / International Volunteers'
                : activeModule === 'impact-projects'
                  ? 'Impact & Ongoing Projects Management'
                  : activeModule === 'footer-contact'
                    ? 'Footer & Contact Information Management'
                    : activeModule === 'website-settings'
                      ? 'Website Settings / Branding & Icons'
                      : 'Navigation Bar Management';

  return (
    <div
      id="wijna-admin-panel"
      className="min-h-screen w-full bg-white text-[#221F1F] font-sans flex flex-col md:flex-row"
    >
      {/* Sidebar Admin Dashboard */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-stone-200 bg-stone-50 flex flex-col justify-between shrink-0">
        <div>
          <div className="h-16 px-6 border-b border-stone-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#165B68] flex items-center justify-center text-white font-bold text-xs">
                W
              </span>
              <span className="font-sans text-base font-extrabold tracking-tight text-[#221F1F] whitespace-nowrap">
                WIJNA Admin
              </span>
            </div>
          </div>

          <nav aria-label="Admin sidebar navigation" className="p-3 space-y-1">
            <button
              type="button"
              id="admin-nav-navigation-bar"
              onClick={() => setActiveModule('navigation')}
              className={`w-full px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeModule === 'navigation'
                  ? 'bg-[#165B68] text-white'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>Navigation Bar</span>
            </button>

            <button
              type="button"
              id="admin-nav-hero-section"
              onClick={() => setActiveModule('hero')}
              className={`w-full px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeModule === 'hero'
                  ? 'bg-[#165B68] text-white'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Hero Section</span>
            </button>

            <button
              type="button"
              id="admin-nav-impact-thematic"
              onClick={() => setActiveModule('impact-thematic')}
              className={`w-full px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeModule === 'impact-thematic'
                  ? 'bg-[#165B68] text-white'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
              }`}
            >
              <Target className="w-4 h-4 shrink-0" />
              <span>Impact &amp; Thematic Areas</span>
            </button>

            <button
              type="button"
              id="admin-nav-featured-stories"
              onClick={() => setActiveModule('featured-stories')}
              className={`w-full px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeModule === 'featured-stories'
                  ? 'bg-[#165B68] text-white'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Featured Stories</span>
            </button>

            <button
              type="button"
              id="admin-nav-community-voices"
              onClick={() => setActiveModule('community-voices')}
              className={`w-full px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeModule === 'community-voices'
                  ? 'bg-[#165B68] text-white'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
              }`}
            >
              <MessageSquareHeart className="w-4 h-4 shrink-0" />
              <span>Community Voices</span>
            </button>

            <div className="px-3.5 pt-2 pb-1 text-[11px] font-bold text-stone-400">
              Website Content
            </div>

            <button
              type="button"
              id="admin-nav-our-team"
              onClick={() => setActiveModule('our-team')}
              className={`w-full px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeModule === 'our-team'
                  ? 'bg-[#165B68] text-white'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Our Team</span>
            </button>

            <button
              type="button"
              id="admin-nav-international-volunteers"
              onClick={() => setActiveModule('international-volunteers')}
              className={`w-full px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeModule === 'international-volunteers'
                  ? 'bg-[#165B68] text-white'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
              }`}
            >
              <Globe2 className="w-4 h-4 shrink-0" />
              <span>International Volunteers</span>
            </button>

            <button
              type="button"
              id="admin-nav-impact-projects"
              onClick={() => setActiveModule('impact-projects')}
              className={`w-full px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeModule === 'impact-projects'
                  ? 'bg-[#165B68] text-white'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
              }`}
            >
              <FolderKanban className="w-4 h-4 shrink-0" />
              <span>Impact &amp; Ongoing Projects</span>
            </button>

            <button
              type="button"
              id="admin-nav-footer-contact"
              onClick={() => setActiveModule('footer-contact')}
              className={`w-full px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeModule === 'footer-contact'
                  ? 'bg-[#165B68] text-white'
                  : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
              }`}
            >
              <PanelBottom className="w-4 h-4 shrink-0" />
              <span>Footer &amp; Contact</span>
            </button>

            <div className="pt-3 mt-3 border-t border-stone-200/80">
              <div className="px-3.5 pb-1.5 text-[11px] font-bold text-stone-400">
                Website Settings
              </div>
              <button
                type="button"
                id="admin-nav-website-settings"
                onClick={() => setActiveModule('website-settings')}
                className={`w-full px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                  activeModule === 'website-settings'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
                }`}
              >
                <Settings2 className="w-4 h-4 shrink-0" />
                <span>Branding &amp; Icons</span>
              </button>
            </div>
          </nav>
        </div>

        <div className="hidden md:block p-4 border-t border-stone-200">
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full px-3.5 py-2 text-xs font-bold text-stone-600 hover:text-[#221F1F] hover:bg-stone-200/60 rounded-lg flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Website</span>
          </button>
        </div>
      </aside>

      {/* Area Utama Admin Dashboard */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {/* Top Header Bar */}
        <header className="h-16 px-6 sm:px-8 border-b border-stone-200 bg-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-sm text-stone-500 whitespace-nowrap truncate">
            <span className="font-semibold text-stone-600">Admin Dashboard</span>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-[#221F1F]">{activeModuleTitle}</span>
          </div>

          <button
            type="button"
            onClick={onBackToSite}
            className="px-3.5 py-2 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Lihat Website Publik</span>
          </button>
        </header>

        {/* Kanvas Utama */}
        <main id="admin-main-canvas" className="flex-1 p-6 sm:p-10 bg-white overflow-y-auto">
          {activeModule === 'navigation' && <NavigationBarManager />}
          {activeModule === 'hero' && <HeroSectionManager />}
          {activeModule === 'impact-thematic' && <ImpactThematicManager />}
          {activeModule === 'featured-stories' && <FeaturedStoriesManager />}
          {activeModule === 'community-voices' && <CommunityVoicesManager />}
          {activeModule === 'our-team' && <OurTeamManager />}
          {activeModule === 'international-volunteers' && <InternationalVolunteersManager />}
          {activeModule === 'impact-projects' && <ImpactProjectsManager />}
          {activeModule === 'footer-contact' && (
            <FooterContactManager
              onOpenWebsiteSettings={() => setActiveModule('website-settings')}
            />
          )}
          {activeModule === 'website-settings' && (
            <WebsiteBrandingPage
              onOpenFooterManager={() => setActiveModule('footer-contact')}
              onOpenNavigationManager={() => setActiveModule('navigation')}
            />
          )}
        </main>
      </div>
    </div>
  );
};
