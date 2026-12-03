import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, Globe2, Handshake, X } from 'lucide-react';
import { ActiveDrawer } from '../types';
import { SymmetricalPattern } from './SymmetricalPattern';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { NgoPartnerRecord, PartnerCategoryId as CmsPartnerCategoryId } from '../types/siteContent';

interface PartnersPageProps {
  onBackToHome: () => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
}

type PartnerFilterId = 'all' | CmsPartnerCategoryId;

interface PartnerCategoryOption {
  id: PartnerFilterId;
  label: string;
}

const PartnerLogoMark: React.FC<{ id: string; name?: string; logoUrl?: string }> = ({
  id,
  name,
  logoUrl,
}) => {
  if (logoUrl && logoUrl.trim()) {
    return (
      <div className="flex items-center justify-center max-w-[200px] h-12">
        <img
          src={logoUrl}
          alt={name || id}
          referrerPolicy="no-referrer"
          className="max-h-12 max-w-[190px] w-auto object-contain"
          loading="lazy"
          decoding="async"
        />
      </div>
    );
  }

  switch (id) {
    case 'ford-foundation':
      return (
        <div className="flex items-center gap-3 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
            <circle cx="22" cy="22" r="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeDasharray="3 2.5" />
            <circle cx="22" cy="11.5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="22" cy="32.5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="11.5" cy="22" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="32.5" cy="22" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="22" cy="22" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.7" />
          </svg>
          <div className="text-left leading-[1.1] tracking-[0.07em]">
            <span className="block text-[14px] font-semibold uppercase">FORD</span>
            <span className="block text-[14px] font-light uppercase">FOUNDATION</span>
          </div>
        </div>
      );
    case 'mcc':
      return (
        <div className="flex items-center gap-3 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
            <circle cx="22" cy="22" r="16.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <path
              d="M12.5 25.5C16.5 18 22.5 15.5 31.5 15.5C28.5 24 23 28 14.5 30C17.5 26 20.5 22 23 19.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>
          <div className="text-left leading-tight">
            <span className="block text-[22px] font-extrabold tracking-tight">MCC</span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-stone-500 group-hover:text-[#177E8E]">
              Mennonite Central Committee
            </span>
          </div>
        </div>
      );
    case 'multiplier':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" aria-hidden="true">
            <path
              d="M6 31V9L20 21L34 9V31"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="20" cy="9.5" r="2.8" fill="currentColor" />
          </svg>
          <div className="text-left leading-none">
            <span className="block text-[21px] font-extrabold tracking-tight">Multiplier</span>
            <span className="block text-[9px] uppercase tracking-[0.18em] text-stone-500 mt-1">
              Accelerating Impact
            </span>
          </div>
        </div>
      );
    case 'misereor':
      return (
        <div className="flex flex-col items-center text-stone-700 group-hover:text-[#165B68] transition-colors">
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" aria-hidden="true">
              <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2.1" />
              <path d="M16 5V27M7 14H25" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <span className="font-serif text-[25px] font-bold tracking-[0.07em]">MISEREOR</span>
          </div>
          <span className="text-[9.5px] uppercase tracking-[0.24em] text-stone-500 mt-1">
            IHR HILFSWERK
          </span>
        </div>
      );
    case 'asia-foundation':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 42 42" className="w-10 h-10 shrink-0" aria-hidden="true">
            <path d="M5 33L21 8L37 33" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 33L21 19L30 33" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="text-left leading-[1.08]">
            <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-stone-500">
              The
            </span>
            <span className="block text-[17px] font-extrabold tracking-tight">Asia Foundation</span>
          </div>
        </div>
      );
    case 'greengrants':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#5E7432] transition-colors">
          <svg viewBox="0 0 42 42" className="w-10 h-10 shrink-0" aria-hidden="true">
            <circle cx="21" cy="21" r="16.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path
              d="M21 31V16.5M21 17.5C21 12.5 26 10.5 30 11.5C29 16.5 26 19.5 21 19.5M21 22.5C21 17.5 16 15.5 12 16.5C13 21.5 16 23.5 21 23.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>
          <div className="text-left leading-[1.08]">
            <span className="block text-[15px] font-extrabold tracking-tight">Global Greengrants</span>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">
              FUND
            </span>
          </div>
        </div>
      );
    case 'interfidei':
      return (
        <div className="flex flex-col items-center text-stone-700 group-hover:text-[#165B68] transition-colors">
          <span className="font-serif text-[27px] font-bold tracking-tight leading-none">
            Interfidei
          </span>
          <span className="text-[9.5px] font-semibold uppercase tracking-[0.17em] text-stone-500 mt-1.5">
            Institut DIAN · Yogyakarta
          </span>
        </div>
      );
    case 'gusdurian':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" aria-hidden="true">
            <circle cx="20" cy="20" r="15.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="20" cy="20" r="7.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M20 4.5V12.5M20 27.5V35.5M4.5 20H12.5M27.5 20H35.5" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          <div className="text-left leading-[1.08]">
            <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500">
              Jaringan
            </span>
            <span className="block text-[18px] font-extrabold tracking-wide">GUSDURian</span>
          </div>
        </div>
      );
    case 'wahid-foundation':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 42 42" className="w-10 h-10 shrink-0" aria-hidden="true">
            <path
              d="M7 12L14 31L21 16L28 31L35 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="21" cy="9" r="2.4" fill="currentColor" />
          </svg>
          <div className="text-left leading-[1.08]">
            <span className="block font-serif text-[20px] font-bold tracking-tight">WAHID</span>
            <span className="block text-[9.5px] font-semibold uppercase tracking-[0.18em] text-stone-500">
              FOUNDATION
            </span>
          </div>
        </div>
      );
    case 'lakpesdam':
      return (
        <div className="flex flex-col items-center text-stone-700 group-hover:text-[#165B68] transition-colors">
          <span className="text-[21px] font-extrabold tracking-[0.07em] uppercase leading-none">
            LAKPESDAM
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-stone-500 mt-1.5">
            Human Resource &amp; Community Study
          </span>
        </div>
      );
    case 'yakkum-yeu':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 42 42" className="w-10 h-10 shrink-0" aria-hidden="true">
            <circle cx="21" cy="21" r="16" fill="none" stroke="currentColor" strokeWidth="2.1" />
            <path d="M21 11V31M11 21H31" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
          <div className="text-left leading-[1.12]">
            <span className="block text-[15px] font-extrabold uppercase tracking-wide">YAKKUM</span>
            <span className="block text-[11px] font-medium text-stone-500">Emergency Unit</span>
          </div>
        </div>
      );
    case 'walhi':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#5E7432] transition-colors">
          <svg viewBox="0 0 42 42" className="w-10 h-10 shrink-0" aria-hidden="true">
            <path
              d="M21 6C12 12 9 21 13 30C18 33 24 33 29 30C33 21 30 12 21 6Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path d="M21 11V34M21 21L15 17M21 25L27 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <div className="text-left leading-[1.08]">
            <span className="block text-[21px] font-extrabold tracking-[0.06em]">WALHI</span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-stone-500">
              Friends of the Earth
            </span>
          </div>
        </div>
      );
    case 'bakti':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" aria-hidden="true">
            <path d="M6 27C13 18 21 18 34 10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M6 32C15 25 23 25 34 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="12.5" cy="13.5" r="3.4" fill="currentColor" />
          </svg>
          <div className="text-left leading-[1.1]">
            <span className="block text-[21px] font-extrabold tracking-tight">BaKTI</span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.12em] text-stone-500">
              Eastern Indonesia Exchange
            </span>
          </div>
        </div>
      );
    case 'yayasan-tifa':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" aria-hidden="true">
            <path d="M6 10H34" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M20 10V33" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="10" cy="24" r="3.6" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="30" cy="24" r="3.6" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <div className="text-left leading-[1.06]">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500">
              Yayasan
            </span>
            <span className="block text-[22px] font-extrabold tracking-tight">TIFA</span>
          </div>
        </div>
      );
    case 'aman':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 42 42" className="w-10 h-10 shrink-0" aria-hidden="true">
            <circle cx="21" cy="21" r="16" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M21 8L30 29H12L21 8Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="21" cy="22" r="2.8" fill="currentColor" />
          </svg>
          <div className="text-left leading-[1.08]">
            <span className="block text-[21px] font-extrabold tracking-[0.08em]">AMAN</span>
            <span className="block text-[8.5px] font-semibold uppercase tracking-[0.1em] text-stone-500">
              Aliansi Masyarakat Adat
            </span>
          </div>
        </div>
      );
    case 'kpi':
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 42 42" className="w-10 h-10 shrink-0" aria-hidden="true">
            <circle cx="16" cy="18" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="26" cy="18" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 31C15 26 27 26 30 31" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          </svg>
          <div className="text-left leading-[1.1]">
            <span className="block text-[14px] font-extrabold tracking-tight">Koalisi Perempuan</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
              INDONESIA
            </span>
          </div>
        </div>
      );
    default:
      return (
        <div className="flex items-center gap-2.5 text-stone-700 group-hover:text-[#165B68] transition-colors">
          <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
            <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M13 20H27M20 13V27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div className="text-left leading-[1.1]">
            <span className="block text-[15px] font-extrabold tracking-tight">{name || id}</span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.15em] text-stone-500">
              WIJNA Partner
            </span>
          </div>
        </div>
      );
  }
};

export const PartnersPage: React.FC<PartnersPageProps> = ({
  onBackToHome,
}) => {
  const { siteContent, t } = useLocalizedCms();
  const partnersBundle = siteContent.partners;

  const [selectedCategory, setSelectedCategory] = useState<PartnerFilterId>('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<NgoPartnerRecord | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const categoryOptions: PartnerCategoryOption[] = useMemo(
    () => [{ id: 'all', label: t('partners.allCategories') }, ...(partnersBundle.categories || [])],
    [partnersBundle.categories, t]
  );

  const activePartners = useMemo(
    () =>
      [...(partnersBundle.ngoPartners || [])]
        .filter((p) => p.is_active !== false)
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0)),
    [partnersBundle.ngoPartners]
  );

  const activeCategoryOption =
    categoryOptions.find((opt) => opt.id === selectedCategory) || categoryOptions[0];

  const filteredPartners = useMemo(() => {
    if (selectedCategory === 'all') return activePartners;
    return activePartners.filter((p) => p.category === selectedCategory);
  }, [activePartners, selectedCategory]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setSelectedPartner(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div
      id="partners-page"
      className="relative min-h-screen bg-[#F9FCFD] text-[#221F1F] font-sans selection:bg-[#27A5BD] selection:text-white pt-20 overflow-x-clip"
    >
      {/* ================================================================= */}
      {/* 1. INSTITUTIONAL WIJNA MASTHEAD (MATCHING OUR TEAM HERO BANNER)   */}
      {/* ================================================================= */}
      <section className="relative bg-[#165B68] text-white py-14 sm:py-20 overflow-hidden">
        <div
          className="absolute bottom-0 right-0 w-[44%] h-full pointer-events-none opacity-14"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#FFFFFF" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 lg:px-14">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/80 hover:text-[#FDE047] transition-colors mb-6 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('common.backToHome')}</span>
          </button>

          <div className="text-xs font-bold tracking-widest uppercase text-[#FDE047] mb-3">
            {partnersBundle.settings.hero_eyebrow}
          </div>

          <h1 className="font-sans text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight max-w-3xl text-balance">
            {partnersBundle.settings.hero_title}
          </h1>

          <p className="mt-5 text-white/90 text-base sm:text-lg leading-relaxed max-w-2xl">
            {partnersBundle.settings.hero_description}
          </p>
        </div>
      </section>

      {/* ================================================================= */}
      {/* MAIN CONTENT WITH WIJNA BATIK BACKGROUND                          */}
      {/* ================================================================= */}
      <div className="relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.075]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={1} color="#165B68" />
        </div>
        <div
          className="absolute top-0 right-0 w-[34%] max-w-[440px] h-[380px] pointer-events-none opacity-[0.14]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#177E8E" />
        </div>
        <div
          className="absolute bottom-0 left-0 w-[34%] max-w-[440px] h-[360px] pointer-events-none opacity-[0.14]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#165B68" />
        </div>
        <div
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-white/70 via-white/85 to-white/70"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 lg:px-14 pt-12 sm:pt-14 pb-24 sm:pb-28">
          {/* =============================================================== */}
          {/* 2. FULL-WIDTH CATEGORY FILTER BAR                               */}
          {/* =============================================================== */}
          <div ref={dropdownRef} className="relative mb-16 sm:mb-20">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="w-full px-5 sm:px-6 py-4 bg-white/95 backdrop-blur-[2px] border border-stone-200 hover:border-[#165B68] rounded-md flex items-center justify-between gap-4 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68]"
          >
            <span className="text-sm text-stone-500 font-medium">{t('partners.category')}</span>
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#1A242B]">
              <span>{activeCategoryOption.label}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#165B68] transition-transform duration-150 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {dropdownOpen && (
            <div
              role="listbox"
              aria-label="Filter NGO partners by category"
              className="absolute left-0 right-0 top-full mt-2 bg-white border border-stone-200 shadow-lg z-30 divide-y divide-stone-100"
            >
              {categoryOptions.map((option) => {
                const isSelected = option.id === selectedCategory;
                const count =
                  option.id === 'all'
                    ? activePartners.length
                    : activePartners.filter((p) => p.category === option.id).length;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setSelectedCategory(option.id);
                      setDropdownOpen(false);
                    }}
                    className={`w-full px-5 sm:px-6 py-3.5 flex items-center justify-between text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EAF6F9] text-[#165B68] font-bold'
                        : 'text-[#1A242B] hover:bg-stone-50 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span>{option.label}</span>
                      <span className="text-xs text-stone-400 font-semibold tabular-nums">
                        ({count})
                      </span>
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-[#165B68]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* =============================================================== */}
        {/* 3. FRAMELESS 4-COLUMN NGO LOGO GRID (PURE CLICKABLE LOGOS)      */}
        {/* =============================================================== */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-10 sm:gap-x-12 gap-y-16 sm:gap-y-20 items-center justify-items-center">
          {filteredPartners.map((partner) => (
            <button
              key={partner.id}
              type="button"
              onClick={() => setSelectedPartner(partner)}
              title={`${partner.name} — Click to see partnership focus`}
              aria-label={`View what ${partner.name} partners with WIJNA in`}
              className="group bg-transparent border-0 shadow-none p-2 flex items-center justify-center opacity-85 hover:opacity-100 hover:scale-[1.04] transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68] focus-visible:ring-offset-4"
            >
              <PartnerLogoMark id={partner.id} name={partner.name} logoUrl={partner.logo_url} />
            </button>
          ))}
        </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* NGO PARTNERSHIP DETAIL MODAL (OPENS WHEN ANY LOGO IS CLICKED)     */}
      {/* ================================================================= */}
      {selectedPartner && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Partnership details for ${selectedPartner.name}`}
          onClick={() => setSelectedPartner(null)}
          className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white max-w-xl w-full border border-stone-200 shadow-2xl overflow-hidden"
          >
            {/* Batik-textured top banner with partner logo */}
            <div className="relative bg-[#F2FAFC] border-b border-stone-200 px-6 sm:px-8 py-6 overflow-hidden">
              <div
                className="absolute inset-0 opacity-[0.14] pointer-events-none"
                aria-hidden="true"
              >
                <SymmetricalPattern variant={3} color="#165B68" />
              </div>

              <button
                type="button"
                onClick={() => setSelectedPartner(null)}
                aria-label="Close partner details"
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/85 text-stone-500 hover:text-[#1A242B] hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative z-10 flex items-center justify-center py-2 group">
                <PartnerLogoMark
                  id={selectedPartner.id}
                  name={selectedPartner.name}
                  logoUrl={selectedPartner.logo_url}
                />
              </div>
            </div>

            {/* Partnership focus & narrative details */}
            <div className="p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#177E8E]">
                  {selectedPartner.categoryLabel}
                </p>
                <h3 className="font-sans text-2xl font-extrabold text-[#1A242B] tracking-tight">
                  {selectedPartner.name}
                </h3>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500">
                  <Globe2 className="w-3.5 h-3.5 text-[#177E8E]" />
                  <span>{selectedPartner.region}</span>
                </p>
              </div>

              {/* Explicit "Partner In" callout */}
              <div className="relative p-4 bg-[#EAF6F9]/85 border border-stone-200 border-l-4 border-l-[#165B68] overflow-hidden">
                <div
                  className="absolute top-0 right-0 w-24 h-full opacity-[0.12] pointer-events-none"
                  aria-hidden="true"
                >
                  <SymmetricalPattern variant={1} color="#165B68" />
                </div>
                <p className="relative z-10 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#165B68] mb-1">
                  <Handshake className="w-3.5 h-3.5" />
                  <span>{t('partners.partnerIn')}</span>
                </p>
                <p className="relative z-10 text-sm sm:text-[15px] font-bold text-[#1A242B] leading-snug">
                  {selectedPartner.partnerIn}
                </p>
              </div>

              <p className="text-sm text-stone-700 leading-relaxed">
                {selectedPartner.description}
              </p>

              <div className="space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-stone-500">
                  {t('partners.keyAreas')}
                </p>
                <ul className="space-y-1.5">
                  {selectedPartner.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-stone-700">
                      <span
                        className="mt-2 w-1.5 h-1.5 bg-[#165B68] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
