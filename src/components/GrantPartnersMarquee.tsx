import React, { useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { SymmetricalPattern } from './SymmetricalPattern';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { GrantPartnerRecord } from '../types/siteContent';

const PartnerLogoMark: React.FC<{ variant: GrantPartnerRecord['logoVariant']; color: string }> = ({
  variant,
  color,
}) => {
  switch (variant) {
    case 'multiplier':
      return (
        <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="0" y="0" width="44" height="44" fill="#EAF6F9" />
          <path
            d="M11 31V13L22 23L33 13V31"
            fill="none"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <circle cx="22" cy="12" r="2.6" fill="#F8B416" />
        </svg>
      );
    case 'mcc':
      return (
        <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="0" y="0" width="44" height="44" fill="#EAF6F9" />
          <circle cx="22" cy="22" r="13" fill="none" stroke={color} strokeWidth="2.4" />
          <path
            d="M14 24C17 18 23 16 30 16C27 23 23 27 16 29C19 25 21 22 23 20"
            fill="none"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="29" cy="28" r="2.2" fill="#F8B416" />
        </svg>
      );
    case 'greengrants':
      return (
        <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="0" y="0" width="44" height="44" fill="#F1F5EA" />
          <path
            d="M22 33V19M22 19C22 13 28 11 33 12C32 18 28 22 22 22M22 24C22 18 16 15 11 16C12 22 16 25 22 25"
            fill="none"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'misereor':
      return (
        <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="0" y="0" width="44" height="44" fill="#FEF7E6" />
          <rect x="11" y="11" width="22" height="22" fill="none" stroke={color} strokeWidth="2.6" />
          <path d="M22 11V33M11 22H33" stroke={color} strokeWidth="2.6" />
          <rect x="19" y="19" width="6" height="6" fill="#165B68" />
        </svg>
      );
    case 'asia-foundation':
      return (
        <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="0" y="0" width="44" height="44" fill="#EAF6F9" />
          <path
            d="M10 29L22 11L34 29H10Z"
            fill="none"
            stroke={color}
            strokeWidth="2.6"
            strokeLinejoin="miter"
          />
          <path d="M16 29L22 19L28 29" fill="none" stroke="#F8B416" strokeWidth="2.4" />
        </svg>
      );
    case 'ford':
    default:
      return (
        <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
          <rect x="0" y="0" width="44" height="44" fill="#F1F5EA" />
          <circle cx="22" cy="22" r="12" fill="none" stroke={color} strokeWidth="2.4" />
          <path
            d="M15 22H29M22 10C25 14 25 30 22 34M22 10C19 14 19 30 22 34"
            fill="none"
            stroke={color}
            strokeWidth="2"
          />
        </svg>
      );
  }
};

export const GrantPartnersMarquee: React.FC = () => {
  const { siteContent, t } = useLocalizedCms();
  const [isPaused, setIsPaused] = useState(false);

  const grantPartners = useMemo(
    () =>
      [...(siteContent.partners.grantPartners || [])]
        .filter((g) => g.is_active !== false)
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0)),
    [siteContent.partners.grantPartners]
  );

  if (grantPartners.length === 0) return null;

  // Duplicate list once so translate3d(-50%) -> translate3d(0) loops seamlessly to the right
  const trackItems = [...grantPartners, ...grantPartners];
  const settings = siteContent.partners.settings;
  const isDefaultTitle =
    settings.marquee_title === "Partners Supporting WIJNA's Grants & Programs." ||
    settings.marquee_title === "Partners Supporting WIJNA’s Grants & Programs.";

  return (
    <section
      aria-label="Grant Partners & Funding Supporters"
      className="relative bg-[#F9F8F4] border border-stone-200 py-8 sm:py-10 overflow-hidden"
    >
      {/* Subtle WIJNA Batik Background Ornaments */}
      <div
        className="absolute top-0 right-0 w-[28%] max-w-[340px] h-full pointer-events-none opacity-[0.07]"
        aria-hidden="true"
      >
        <SymmetricalPattern variant={1} color="#165B68" />
      </div>
      <div
        className="absolute bottom-0 left-0 w-[24%] max-w-[300px] h-[80%] pointer-events-none opacity-[0.07]"
        aria-hidden="true"
      >
        <SymmetricalPattern variant={2} color="#E09B0A" />
      </div>

      {/* Header Row */}
      <div className="relative z-10 px-6 sm:px-8 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#177E8E]">
            {settings.marquee_eyebrow}
          </p>
          <h3 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#1A242B] leading-tight tracking-tight">
            {isDefaultTitle ? (
              <>
                Partners Supporting{' '}
                <span className="font-serif italic font-normal text-[#165B68]">
                  WIJNA&apos;s Grants &amp; Programs.
                </span>
              </>
            ) : (
              settings.marquee_title
            )}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          aria-pressed={isPaused}
          className="inline-flex items-center gap-2 px-3.5 py-2 border border-stone-300 bg-white hover:border-[#165B68] text-[#1A242B] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer self-start sm:self-auto shrink-0"
        >
          {isPaused ? (
            <>
              <Play className="w-3.5 h-3.5 text-[#165B68]" />
              <span>{t('partners.resume')}</span>
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5 text-[#165B68]" />
              <span>{t('partners.pause')}</span>
            </>
          )}
        </button>
      </div>

      {/* Auto-Scrolling Rightward Marquee Stage */}
      <div
        className="grant-marquee-stage relative z-10 w-full overflow-hidden"
        data-paused={isPaused ? 'true' : 'false'}
      >
        {/* Subtle edge fades */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 bg-linear-to-r from-[#F9F8F4] to-transparent z-20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 bg-linear-to-l from-[#F9F8F4] to-transparent z-20"
          aria-hidden="true"
        />

        <div className="grant-marquee-track py-1">
          {trackItems.map((partner, idx) => (
            <div
              key={`${partner.id}-${idx}`}
              aria-hidden={idx >= grantPartners.length}
              className="w-[320px] sm:w-[365px] shrink-0 mr-5 bg-white border border-stone-200 hover:border-[#165B68] transition-colors shadow-xs flex flex-col overflow-hidden"
            >
              {/* Top Accent Bar */}
              <div
                className="h-1 w-full"
                style={{ backgroundColor: partner.accentColor }}
                aria-hidden="true"
              />

              {/* Logo + Partner Title Header */}
              <div className="px-4 py-3.5 bg-white border-b border-stone-200 flex items-center gap-3.5">
                {partner.logo_url && partner.logo_url.trim() ? (
                  <img
                    src={partner.logo_url}
                    alt={partner.logo_alt || partner.supporter}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 object-contain shrink-0 bg-stone-50 p-1"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <PartnerLogoMark variant={partner.logoVariant} color={partner.accentColor} />
                )}
                <div className="min-w-0">
                  <h4 className="font-sans text-sm sm:text-[15px] font-extrabold text-[#1A242B] leading-snug truncate">
                    {partner.supporter}
                  </h4>
                  <p className="text-[11px] text-stone-500 font-medium truncate mt-0.5">
                    {partner.programFocus}
                  </p>
                </div>
              </div>

              {/* Structured 3-Row Grant Details */}
              <dl className="text-xs sm:text-[13px] m-0 divide-y divide-stone-200/70">
                <div className="grid grid-cols-[96px_12px_1fr] items-baseline px-4 py-2 bg-[#EAF6F9]/85">
                  <dt className="font-semibold text-stone-700">{t('partners.supporter')}</dt>
                  <span className="text-stone-500 font-bold" aria-hidden="true">
                    :
                  </span>
                  <dd className="font-bold text-[#1A242B] truncate">{partner.supporter}</dd>
                </div>

                <div className="grid grid-cols-[96px_12px_1fr] items-baseline px-4 py-2 bg-[#FEFCE8]">
                  <dt className="font-semibold text-stone-700">{t('partners.budget')}</dt>
                  <span className="text-stone-500 font-bold" aria-hidden="true">
                    :
                  </span>
                  <dd className="font-extrabold text-[#165B68] tabular-nums">{partner.budget}</dd>
                </div>

                <div className="grid grid-cols-[96px_12px_1fr] items-baseline px-4 py-2 bg-[#EAF6F9]/85">
                  <dt className="font-semibold text-stone-700">{t('partners.period')}</dt>
                  <span className="text-stone-500 font-bold" aria-hidden="true">
                    :
                  </span>
                  <dd className="font-medium text-stone-700">{partner.period}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
