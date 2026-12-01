import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  BookOpen,
  Users,
  BarChart3,
  HeartHandshake,
  ArrowRight,
  ExternalLink,
  MapPin,
  Sparkles,
  ShieldCheck,
  Scale,
  Leaf,
  Waves,
  Radio,
  FileText,
  X,
  ChevronRight,
} from 'lucide-react';
import { ActiveDrawer } from '../types';

export type MegaMenuTabId = 'work' | 'stories' | 'about' | 'impact' | 'volunteers';

interface NavigationMegaMenuProps {
  activeTab: MegaMenuTabId | null;
  onSelectTab: (tab: MegaMenuTabId) => void;
  onClose: () => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
  onOpenStoriesDirectory?: () => void;
  onSelectStory?: (slug: string) => void;
}

export const NavigationMegaMenu: React.FC<NavigationMegaMenuProps> = ({
  activeTab,
  onSelectTab,
  onClose,
  onOpenDrawer,
  onOpenStoriesDirectory,
  onSelectStory,
}) => {
  if (!activeTab) return null;

  const handleOpenVisionMissionPage = () => {
    onOpenDrawer('about');
    onClose();
  };

  const handleOpenStoriesPage = (e?: React.MouseEvent, newTab = false) => {
    if (newTab) {
      window.open('#/our-stories', '_blank');
      return;
    }
    if (onOpenStoriesDirectory) {
      onOpenStoriesDirectory();
    } else {
      window.location.hash = '#/our-stories';
    }
    onClose();
  };

  const handleSelectStorySlug = (slug: string, newTab = false) => {
    if (newTab) {
      window.open(`#/our-stories/${slug}`, '_blank');
      return;
    }
    if (onSelectStory) {
      onSelectStory(slug);
    } else {
      window.location.hash = `#/our-stories/${slug}`;
    }
    onClose();
  };

  const handleOpenDrawerTab = (drawer: ActiveDrawer) => {
    onOpenDrawer(drawer);
    onClose();
  };

  return (
    <div
      id="mega-menu-overlay"
      className="fixed inset-x-0 top-[72px] sm:top-[88px] z-50 pointer-events-auto"
    >
      {/* Dimmed backdrop - click outside closes menu */}
      <div
        className="fixed inset-0 top-[72px] sm:top-[88px] bg-slate-950/45 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          id="mega-menu-panel"
          initial={{ opacity: 0, y: -8, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.99 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900"
        >
          {/* Top 4-Color Vibrant Ribbon */}
          <div className="h-[3px] flex w-full">
            <div className="flex-1 bg-[#2196F3]" />
            <div className="flex-1 bg-[#00A896]" />
            <div className="flex-1 bg-[#E5B83B]" />
            <div className="flex-1 bg-[#E64A38]" />
          </div>

          {/* Internal Tabs Switcher Bar - Persistent & Clickable */}
          <div className="bg-slate-50/95 border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between overflow-x-auto gap-2">
            <div className="flex items-center gap-1 sm:gap-2 flex-nowrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 hidden sm:inline">
                Tabs:
              </span>

              <button
                type="button"
                onClick={() => onSelectTab('work')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'work'
                    ? 'bg-white text-[#1565C0] shadow-xs border border-slate-300 font-bold ring-1 ring-blue-100'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#2196F3]" />
                <span>Our Work</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('stories')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'stories'
                    ? 'bg-white text-[#00796B] shadow-xs border border-slate-300 font-bold ring-1 ring-teal-100'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-[#00A896]" />
                <span>Stories & Dispatches</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('about')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'about'
                    ? 'bg-white text-[#92400E] shadow-xs border border-slate-300 font-bold ring-1 ring-amber-100'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E5B83B]" />
                <span>About WIJNA</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('impact')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'impact'
                    ? 'bg-white text-[#B71C1C] shadow-xs border border-slate-300 font-bold ring-1 ring-red-100'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 text-[#E64A38]" />
                <span>Impact & Evidence</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('volunteers')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'volunteers'
                    ? 'bg-white text-[#5B21B6] shadow-xs border border-slate-300 font-bold ring-1 ring-purple-100'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Volunteers</span>
              </button>
            </div>

            {/* Clear Close Button with Label */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-[11px] text-slate-400 font-mono hidden md:inline">
                Menu Terbuka (Tetap Aktif)
              </span>
              <button
                type="button"
                onClick={onClose}
                className="text-slate-500 hover:text-slate-900 hover:bg-slate-200/80 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 border border-slate-300 bg-white shadow-2xs"
                aria-label="Tutup navigation menu"
                title="Tutup menu tab (Esc)"
              >
                <X className="w-3.5 h-3.5" />
                <span>Tutup</span>
              </button>
            </div>
          </div>

          {/* Tab Content Panels */}
          <div className="p-6 sm:p-8 lg:p-10">
            {/* 1. OUR WORK TAB */}
            {activeTab === 'work' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                {/* Column 1: Strategic Foundations */}
                <div className="md:col-span-4 space-y-4 border-r border-slate-100 pr-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1565C0]">
                    <span className="w-2 h-2 rounded-full bg-[#2196F3]" />
                    <span>Strategic Foundations</span>
                  </div>

                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => handleOpenVisionMissionPage()}
                      className="text-left group block w-full p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      <div className="font-serif font-semibold text-slate-900 group-hover:text-[#1565C0] flex items-center justify-between">
                        <span>01. Mengakar • Rooted</span>
                        <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        Starting with customary wisdom, local seeds, and community-held knowledge.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenVisionMissionPage()}
                      className="text-left group block w-full p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      <div className="font-serif font-semibold text-slate-900 group-hover:text-[#1565C0] flex items-center justify-between">
                        <span>02. Kolaboratif • Collaborative</span>
                        <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        Connecting village initiatives into cross-regional networks and reciprocal solidarity.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenVisionMissionPage()}
                      className="text-left group block w-full p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      <div className="font-serif font-semibold text-slate-900 group-hover:text-[#1565C0] flex items-center justify-between">
                        <span>03. Transformatif • Policy</span>
                        <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        Carrying field-tested evidence into regional and national policy tables.
                      </p>
                    </button>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleOpenVisionMissionPage()}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1565C0] hover:text-[#0D47A1] group"
                    >
                      <span>Explore Vision &amp; Mission</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>

                {/* Column 2: Key Active Projects */}
                <div className="md:col-span-4 space-y-4 border-r border-slate-100 pr-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Compass className="w-3.5 h-3.5 text-[#00A896]" />
                    <span>Ongoing Community Projects</span>
                  </div>

                  <div className="space-y-3">
                    <div
                      onClick={() => handleSelectStorySlug('envisioning-better-future')}
                      className="p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#1565C0]">CPI-2026</span>
                        <span className="text-xs font-medium text-slate-400">Maluku & Papua</span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-800 group-hover:text-[#1565C0] mt-1">
                        Community Peacebuilding Initiative (Pela Gandong)
                      </h4>
                    </div>

                    <div
                      onClick={() => handleSelectStorySlug('sasi-laut-flores')}
                      className="p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#00796B]">SASI-2026</span>
                        <span className="text-xs font-medium text-slate-400">East Flores, NTT</span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-800 group-hover:text-[#00796B] mt-1">
                        Customary Sasi Laut & Marine Commons Stewardship
                      </h4>
                    </div>

                    <div
                      onClick={() => handleSelectStorySlug('indigenous-agroecology-papua')}
                      className="p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-[#92400E]">AGRO-2026</span>
                        <span className="text-xs font-medium text-slate-400">Sulawesi & Papua</span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-800 group-hover:text-[#92400E] mt-1">
                        Heirloom Seed Banks & Living Soil Agroecology
                      </h4>
                    </div>
                  </div>
                </div>

                {/* Column 3: Featured Visual Card */}
                <div className="md:col-span-4">
                  <div className="relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200 group">
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=75"
                        alt="Community Agroecology"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                       loading="lazy" decoding="async" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#2196F3]/90 backdrop-blur-xs">
                          Featured Initiative
                        </span>
                        <h4 className="font-serif font-bold text-sm mt-1 leading-snug">
                          Customary Wisdom & Ecological Resilience
                        </h4>
                      </div>
                    </div>
                    <div className="p-4 bg-white space-y-2">
                      <p className="text-xs text-slate-600 line-clamp-2">
                        Explore WIJNA&apos;s Vision, Mission, and What We Do across communities in Indonesia.
                      </p>
                      <div className="pt-2 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => handleOpenVisionMissionPage()}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1565C0] hover:text-[#0D47A1]"
                        >
                          <span>Our Vision &amp; Mission</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. STORIES & DISPATCHES TAB */}
            {activeTab === 'stories' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                {/* Column 1: Story Categories */}
                <div className="md:col-span-4 space-y-4 border-r border-slate-100 pr-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00796B]">
                    <span className="w-2 h-2 rounded-full bg-[#00A896]" />
                    <span>Story Themes</span>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleOpenStoriesPage()}
                      className="text-left w-full p-2.5 rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-between group"
                    >
                      <div>
                        <div className="text-xs font-semibold text-slate-800 group-hover:text-[#00796B]">
                          Field Dispatches (Warta Lapangan)
                        </div>
                        <p className="text-[11px] text-slate-500">Real-time reports from community facilitators</p>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#00796B]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenStoriesPage()}
                      className="text-left w-full p-2.5 rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-between group"
                    >
                      <div>
                        <div className="text-xs font-semibold text-slate-800 group-hover:text-[#00796B]">
                          Customary Elders & Women Weavers
                        </div>
                        <p className="text-[11px] text-slate-500">Living peace traditions & botanical dye lore</p>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#00796B]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenStoriesPage()}
                      className="text-left w-full p-2.5 rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-between group"
                    >
                      <div>
                        <div className="text-xs font-semibold text-slate-800 group-hover:text-[#00796B]">
                          Youth Climate & Volcano Watch
                        </div>
                        <p className="text-[11px] text-slate-500">Disaster resilience & early warning networks</p>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#00796B]" />
                    </button>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleOpenStoriesPage()}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00796B] hover:text-[#004D40] group"
                    >
                      <span>Browse All Stories Directory</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>

                {/* Column 2: Regional Dispatches */}
                <div className="md:col-span-4 space-y-4 border-r border-slate-100 pr-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>Dispatches by Island</span>
                  </div>

                  <div className="space-y-3">
                    <div
                      onClick={() => handleSelectStorySlug('envisioning-better-future')}
                      className="p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group"
                    >
                      <span className="text-[10px] font-bold text-slate-400">AMBON & SERAM</span>
                      <h4 className="text-xs font-semibold text-slate-800 group-hover:text-[#00796B]">
                        Envisioning a Better Future: Pela Gandong Peace Circles
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">8 min read • Peace & Customary Justice</p>
                    </div>

                    <div
                      onClick={() => handleSelectStorySlug('sasi-laut-flores')}
                      className="p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group"
                    >
                      <span className="text-[10px] font-bold text-slate-400">EAST FLORES</span>
                      <h4 className="text-xs font-semibold text-slate-800 group-hover:text-[#00796B]">
                        Customary Sasi Laut: Protecting Marine Commons
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">6 min read • Marine Agroecology</p>
                    </div>

                    <div
                      onClick={() => handleSelectStorySlug('tenun-gandong-maluku')}
                      className="p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group"
                    >
                      <span className="text-[10px] font-bold text-slate-400">SIKKA & MALUKU</span>
                      <h4 className="text-xs font-semibold text-slate-800 group-hover:text-[#00796B]">
                        Tenun Gandong: Women Weaving Living Peace
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">7 min read • Cultural Heritage</p>
                    </div>
                  </div>
                </div>

                {/* Column 3: Featured Story Preview */}
                <div className="md:col-span-4">
                  <div className="relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200 group">
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=75"
                        alt="Featured story"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                       loading="lazy" decoding="async" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#00A896]/90 backdrop-blur-xs">
                          Latest Feature
                        </span>
                        <h4 className="font-serif font-bold text-sm mt-1 leading-snug">
                          Voices of Peace & Customary Reconciliation
                        </h4>
                      </div>
                    </div>
                    <div className="p-4 bg-white space-y-2">
                      <p className="text-xs text-slate-600 line-clamp-2">
                        Deep dive into firsthand accounts and oral lore from customary elders leading grassroots resilience.
                      </p>
                      <div className="pt-2 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => handleOpenStoriesPage()}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00796B] hover:text-[#004D40]"
                        >
                          <span>Open Stories Hub</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleOpenStoriesPage(e, true)}
                          title="Open Stories Directory in new tab"
                          className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-md transition-colors"
                        >
                          <span>New Tab</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. ABOUT WIJNA TAB */}
            {activeTab === 'about' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                <div className="md:col-span-5 space-y-4 border-r border-slate-100 pr-6">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#92400E]">
                    <span>Vision Statement</span>
                  </div>

                  <blockquote className="font-serif italic text-base text-slate-800 leading-relaxed py-1">
                    “WIJNA walks alongside communities affected by climate crisis, conflict, and disaster as they recover, live in peace, and lead their own change.”
                  </blockquote>

                  <p className="text-xs text-slate-600 leading-relaxed font-light">
                    WIJNA bekerja dengan pendekatan <em className="italic">accompaniment</em>, menjembatani respons kemanusiaan dengan perdamaian dan ketahanan jangka panjang yang dipimpin komunitas.
                  </p>

                  <div className="pt-2 flex flex-wrap gap-2">
                    <span className="text-[11px] px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200/60 font-medium">
                      Berdampingan
                    </span>
                    <span className="text-[11px] px-2.5 py-1 rounded-md bg-blue-50 text-blue-800 border border-blue-200/60 font-medium">
                      Harmoni Majemuk
                    </span>
                    <span className="text-[11px] px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/60 font-medium">
                      Regenerasi Biokultural
                    </span>
                  </div>
                </div>

                <div className="md:col-span-4 space-y-4 border-r border-slate-100 pr-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>Regional Hubs</span>
                  </div>

                  <div className="space-y-3">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-xs font-bold text-slate-900">Sekretariat Nasional Jakarta</div>
                      <div className="text-[11px] text-slate-500">Menteng, Jakarta Pusat • Koordinasi & Advokasi Kebijakan</div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-xs font-bold text-slate-900">Regional Hub Maluku</div>
                      <div className="text-[11px] text-slate-500">Ambon & Seram • Lingkar Perdamaian & Konservasi Maritim</div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-xs font-bold text-slate-900">Regional Hub Sulawesi & NTT</div>
                      <div className="text-[11px] text-slate-500">Palu & Flores • Agroekologi & Penenun Perempuan Adat</div>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3 space-y-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <span>Actions</span>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleOpenDrawerTab('about')}
                      className="w-full text-left p-3 rounded-xl bg-slate-100 hover:bg-[#2196F3] text-slate-800 hover:text-white transition-colors group flex items-center justify-between"
                    >
                      <span className="text-xs font-bold">Read Full About Drawer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenDrawerTab('partner')}
                      className="w-full text-left p-3 rounded-xl bg-amber-50 hover:bg-amber-500 text-amber-900 hover:text-white transition-colors group flex items-center justify-between border border-amber-200/60"
                    >
                      <span className="text-xs font-bold">Partner With Us</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 4. IMPACT & EVIDENCE TAB */}
            {activeTab === 'impact' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                <div className="md:col-span-5 space-y-4 border-r border-slate-100 pr-6">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B71C1C]">
                    <span className="w-2 h-2 rounded-full bg-[#E64A38]" />
                    <span>Evidence-Based Transformation</span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Setiap program WIJNA berakar pada akuntabilitas bersama komunitas dampingan, menggunakan sistem MEAL partisipatif untuk memastikan dampak sosial dan ekologis yang berkelanjutan.
                  </p>

                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                      <div className="font-serif font-bold text-xl text-[#2196F3]">3,800+</div>
                      <div className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">Peacebuilders</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                      <div className="font-serif font-bold text-xl text-[#00A896]">420+</div>
                      <div className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">Farmers</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                      <div className="font-serif font-bold text-xl text-[#E64A38]">14 YRS</div>
                      <div className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">Solidarity</div>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4 space-y-4 border-r border-slate-100 pr-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    <span>MEAL & Impact Reports</span>
                  </div>

                  <div className="space-y-2">
                    <div className="p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-[#B71C1C]">ANNUAL REPORT</span>
                      <h4 className="text-xs font-semibold text-slate-800 mt-1">2026 Strategic Impact & Accountability</h4>
                      <p className="text-[11px] text-slate-500">PDF • 4.8 MB • Open Access</p>
                    </div>

                    <div className="p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#00796B]">THEMATIC MEAL</span>
                      <h4 className="text-xs font-semibold text-slate-800 mt-1">Marine Commons & Customary Sasi Baseline</h4>
                      <p className="text-[11px] text-slate-500">PDF • 3.2 MB • Open Access</p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3 space-y-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <span>Actions</span>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleOpenDrawerTab('impact')}
                      className="w-full text-left p-3 rounded-xl bg-slate-100 hover:bg-[#E64A38] text-slate-800 hover:text-white transition-colors group flex items-center justify-between"
                    >
                      <span className="text-xs font-bold">View Impact Drawer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenDrawerTab('impact')}
                      className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-200 text-slate-800 transition-colors group flex items-center justify-between border border-slate-200"
                    >
                      <span className="text-xs font-semibold">Download Publications</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 5. INTERNATIONAL VOLUNTEERS TAB */}
            {activeTab === 'volunteers' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                <div className="md:col-span-4 space-y-4 border-r border-slate-100 pr-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B21B6]">
                    <span className="w-2 h-2 rounded-full bg-[#7C3AED]" />
                    <span>Cross-Cultural Solidarity</span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Relawan internasional hidup bersama komunitas lokal selama 1-2 tahun untuk saling belajar, bertukar keterampilan, dan merajut persaudaraan tanpa batas geopolitik.
                  </p>

                  <div className="space-y-2 pt-1">
                    <div className="text-[11px] font-bold text-slate-700 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
                      <span>180+ Relawan dari 28 Negara</span>
                    </div>
                    <div className="text-[11px] font-bold text-slate-700 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
                      <span>Penempatan Jangka Panjang (1–2 Tahun)</span>
                    </div>
                    <div className="text-[11px] font-bold text-slate-700 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
                      <span>Prinsip Kesetaraan & Pembelajaran Timbal-Balik</span>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4 space-y-4 border-r border-slate-100 pr-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    <span>Featured Volunteer Reflections</span>
                  </div>

                  <div className="space-y-3">
                    <div
                      onClick={() => handleSelectStorySlug('clara-muller-volunteer')}
                      className="p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group"
                    >
                      <span className="text-[10px] font-bold text-[#7C3AED]">JERMAN • MALUKU</span>
                      <h4 className="text-xs font-semibold text-slate-800 group-hover:text-[#7C3AED]">
                        Clara Müller: Walking in Reverence Beside Village Mothers
                      </h4>
                      <p className="text-[11px] text-slate-500">Peacebuilding & Interfaith Youth Accompaniment</p>
                    </div>

                    <div
                      onClick={() => handleSelectStorySlug('marcus-thorne-volunteer')}
                      className="p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group"
                    >
                      <span className="text-[10px] font-bold text-[#7C3AED]">KANADA • SULAWESI</span>
                      <h4 className="text-xs font-semibold text-slate-800 group-hover:text-[#7C3AED]">
                        Marcus Thorne: Listening to Living Soil Biology in Sigi
                      </h4>
                      <p className="text-[11px] text-slate-500">Agroecology & Customary Seed Banks</p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4 space-y-4">
                  <div className="relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200 p-5 bg-gradient-to-br from-purple-50 to-indigo-50/40">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#5B21B6] mb-2">
                      <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                      <span>Join the Fellowship</span>
                    </div>
                    <h4 className="font-serif font-bold text-sm text-slate-900">
                      Become an International Volunteer
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Are you passionate about participatory peacebuilding, customary agroecology, and reciprocal solidarity? Explore 2026/2027 immersion placements.
                    </p>
                    <div className="pt-3">
                      <button
                        type="button"
                        onClick={() => handleOpenDrawerTab('volunteers')}
                        className="inline-flex items-center gap-2 text-xs font-bold bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>Meet Our Volunteers</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Bottom Action Bar */}
          <div className="bg-slate-50 border-t border-slate-200 px-6 sm:px-8 py-3 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-4">
            <div className="flex items-center gap-4">
              <span className="font-medium text-slate-700">Wahana Wijnamurti Indonesia</span>
              <span>•</span>
              <span className="hidden sm:inline">Community-Led Action for Peace, Resilience & Sustainability</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleOpenDrawerTab('partner')}
                className="font-semibold text-[#1565C0] hover:underline"
              >
                Partner With Us
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => handleOpenDrawerTab('contact')}
                className="hover:text-slate-900"
              >
                Contact
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
