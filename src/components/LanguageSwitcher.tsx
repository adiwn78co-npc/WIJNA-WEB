import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SupportedLanguage } from '../types/i18n';

interface LanguageSwitcherProps {
  /** 'header-desktop' | 'header-mobile-compact' | 'drawer-full' | 'footer-dark' */
  variant?: 'header-desktop' | 'header-mobile-compact' | 'drawer-full' | 'footer-dark';
  className?: string;
}

const FlagIcon: React.FC<{ lang: SupportedLanguage; className?: string }> = ({
  lang,
  className = 'w-5 h-5',
}) => {
  if (lang === 'id') {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`${className} rounded-full overflow-hidden ring-1 ring-black/15 shrink-0`}
      >
        <rect width="24" height="12" y="0" fill="#CE1126" />
        <rect width="24" height="12" y="12" fill="#FFFFFF" />
      </svg>
    );
  }

  // United Kingdom / English flag (crisp circular SVG for cross-platform consistency)
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`${className} rounded-full overflow-hidden ring-1 ring-black/15 shrink-0`}
    >
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#FFFFFF" strokeWidth="4.4" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2.2" />
      <path d="M12 0V24M0 12H24" stroke="#FFFFFF" strokeWidth="6.4" />
      <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.6" />
    </svg>
  );
};

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'header-desktop',
  className = '',
}) => {
  const { language, toggleLanguage, t } = useLanguage();
  const nextTitle =
    language === 'en' ? 'Switch to Bahasa Indonesia (ID)' : 'Ganti ke English (EN)';

  if (variant === 'header-mobile-compact') {
    return (
      <button
        type="button"
        onClick={toggleLanguage}
        aria-label={`${t('lang.switcher.label')} (${language.toUpperCase()})`}
        title={nextTitle}
        className={`inline-flex items-center justify-center gap-1 h-9 w-9 min-[420px]:w-auto min-[420px]:px-2.5 rounded-full border border-[#165B68]/20 bg-[#F4F8F9] hover:bg-[#165B68] hover:text-white text-[#165B68] text-[11px] font-extrabold tracking-wider uppercase transition-colors shrink-0 cursor-pointer ${className}`}
      >
        <FlagIcon lang={language} className="w-5 h-5" />
        <span className="hidden min-[420px]:inline leading-none">
          {language === 'en' ? 'EN' : 'ID'}
        </span>
      </button>
    );
  }

  if (variant === 'drawer-full') {
    return (
      <button
        type="button"
        onClick={toggleLanguage}
        aria-label={`${t('lang.switcher.label')} (${language.toUpperCase()})`}
        title={nextTitle}
        className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-stone-900/80 hover:bg-stone-800 border border-stone-700/90 text-white transition-colors cursor-pointer ${className}`}
      >
        <span className="inline-flex items-center gap-2.5 text-sm font-bold text-stone-100">
          <FlagIcon lang={language} className="w-5 h-5" />
          <span>{language === 'en' ? 'English (EN)' : 'Bahasa Indonesia (ID)'}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F8B416] shrink-0">
          <span>{language === 'en' ? 'Ganti ke ID' : 'Switch to EN'}</span>
        </span>
      </button>
    );
  }

  if (variant === 'footer-dark') {
    return (
      <button
        type="button"
        onClick={toggleLanguage}
        aria-label={`${t('lang.switcher.label')} (${language.toUpperCase()})`}
        title={nextTitle}
        className={`inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[11px] font-extrabold tracking-wider uppercase transition-colors shrink-0 cursor-pointer ${className}`}
      >
        <FlagIcon lang={language} className="w-4 h-4" />
        <span className="leading-none">{language === 'en' ? 'EN' : 'ID'}</span>
      </button>
    );
  }

  // Default: header-desktop (single compact button with flag icon)
  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={`${t('lang.switcher.label')} (${language.toUpperCase()})`}
      title={nextTitle}
      className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full border border-[#165B68]/20 bg-[#F4F8F9] hover:bg-[#165B68] hover:text-white text-[#165B68] text-[11px] font-extrabold tracking-wider uppercase transition-colors shrink-0 cursor-pointer ${className}`}
    >
      <FlagIcon lang={language} className="w-5 h-5" />
      <span className="leading-none">{language === 'en' ? 'EN' : 'ID'}</span>
    </button>
  );
};
