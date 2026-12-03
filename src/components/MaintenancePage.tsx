import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { MaintenanceModeConfig } from '../types/cms';
import { SupportedLanguage } from '../types/i18n';
import { useCms } from '../context/CmsContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { SymmetricalPattern } from './SymmetricalPattern';

interface MaintenancePageProps {
  config: MaintenanceModeConfig;
  previewMode?: boolean;
  previewLanguage?: SupportedLanguage;
  previewViewport?: 'desktop' | 'tablet' | 'mobile';
  onOpenAdmin?: () => void;
}

const MaintenanceIllustrationSvg: React.FC = () => (
  <svg
    viewBox="0 0 360 210"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Website improvement and maintenance illustration"
    className="w-full max-w-[310px] sm:max-w-[340px] h-auto mx-auto"
  >
    {/* Subtle soft warm backdrop arc */}
    <ellipse cx="180" cy="184" rx="126" ry="12" fill="#E7E5E4" fillOpacity="0.65" />

    {/* Editorial Browser Canvas */}
    <rect
      x="54"
      y="30"
      width="252"
      height="146"
      rx="10"
      fill="#FFFFFF"
      stroke="#D6D3D1"
      strokeWidth="1.5"
    />

    {/* Top Browser Chrome */}
    <path
      d="M54 40C54 34.4772 58.4772 30 64 30H296C301.523 30 306 34.4772 306 40V54H54V40Z"
      fill="#F5F5F4"
    />
    <line x1="54" y1="54" x2="306" y2="54" stroke="#E7E5E4" strokeWidth="1.2" />
    <circle cx="71" cy="42" r="3.2" fill="#165B68" fillOpacity="0.45" />
    <circle cx="83" cy="42" r="3.2" fill="#27A5BD" fillOpacity="0.45" />
    <circle cx="95" cy="42" r="3.2" fill="#F8B416" fillOpacity="0.7" />
    <rect x="116" y="38.5" width="96" height="7" rx="3.5" fill="#E7E5E4" />

    {/* Left Editorial Content Layout Wireframe */}
    <rect x="74" y="72" width="66" height="7" rx="3.5" fill="#165B68" fillOpacity="0.85" />
    <rect x="74" y="87" width="92" height="5" rx="2.5" fill="#D6D3D1" />
    <rect x="74" y="98" width="80" height="5" rx="2.5" fill="#E7E5E4" />
    <rect x="74" y="109" width="64" height="5" rx="2.5" fill="#E7E5E4" />

    {/* Warm Amber Accent Block */}
    <rect x="74" y="128" width="54" height="24" rx="5" fill="#F8B416" fillOpacity="0.18" />
    <rect x="83" y="137" width="36" height="6" rx="3" fill="#D99407" />

    {/* Precision Rotating Calibration Emblem (Right Column) */}
    <g transform="translate(234 114)">
      {/* Outer dashed orbital ring */}
      <circle
        cx="0"
        cy="0"
        r="40"
        stroke="#165B68"
        strokeOpacity="0.22"
        strokeWidth="1.4"
        strokeDasharray="4 6"
        className="origin-center motion-safe:animate-[spin_28s_linear_infinite]"
      />
      {/* Middle precision ring */}
      <circle
        cx="0"
        cy="0"
        r="28"
        fill="#FAF9F6"
        stroke="#27A5BD"
        strokeWidth="1.6"
        strokeOpacity="0.75"
      />
      {/* Rotating geometric gear / Kawung-inspired calibration wheel */}
      <g className="origin-center motion-safe:animate-[spin_18s_linear_infinite]">
        <circle cx="0" cy="0" r="15" stroke="#165B68" strokeWidth="2.2" />
        <line x1="0" y1="-21" x2="0" y2="-15" stroke="#165B68" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="0" y1="15" x2="0" y2="21" stroke="#165B68" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="-21" y1="0" x2="-15" y2="0" stroke="#165B68" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="15" y1="0" x2="21" y2="0" stroke="#165B68" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="-14.8" y1="-14.8" x2="-10.6" y2="-10.6" stroke="#27A5BD" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="10.6" y1="10.6" x2="14.8" y2="14.8" stroke="#27A5BD" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="14.8" y1="-14.8" x2="10.6" y2="-10.6" stroke="#27A5BD" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="-10.6" y1="10.6" x2="-14.8" y2="14.8" stroke="#27A5BD" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {/* Core warm gold center */}
      <circle cx="0" cy="0" r="5.5" fill="#F8B416" />
    </g>

    {/* Subtle architectural corner markers */}
    <path d="M36 44V30H50" stroke="#27A5BD" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M324 162V176H310" stroke="#F8B416" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const MaintenancePage: React.FC<MaintenancePageProps> = ({
  config,
  previewMode = false,
  previewLanguage,
  previewViewport = 'desktop',
  onOpenAdmin,
}) => {
  const { websiteIdentity } = useCms();
  const { language: globalLanguage } = useLanguage();
  const [logoFailed, setLogoFailed] = useState(false);
  const [customImageFailed, setCustomImageFailed] = useState(false);

  const activeLang: SupportedLanguage = previewMode && previewLanguage ? previewLanguage : globalLanguage;
  const isId = activeLang === 'id';

  const title = (isId ? config.title_id : config.title_en) || config.title_en;
  const description = (isId ? config.description_id : config.description_en) || config.description_en;
  const additionalInfo =
    (isId ? config.additional_info_id : config.additional_info_en) ||
    (isId ? config.additional_info_en : config.additional_info_id);
  const estimatedCompletion =
    (isId ? config.estimated_completion_id : config.estimated_completion_en) ||
    (isId ? config.estimated_completion_en : config.estimated_completion_id);
  const footerText = config.footer_text || 'Wahana Wijnamurni Indonesia (WIJNA)';

  const descriptionParagraphs = description
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  // Reset image error state whenever custom illustration URL changes
  useEffect(() => {
    setCustomImageFailed(false);
  }, [config.illustration_url, config.illustration_style]);

  // Manage SEO document title and noindex meta when live (never in Admin preview)
  useEffect(() => {
    if (previewMode) return;
    const prevTitle = document.title;
    document.title = `${title} — WIJNA`;

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    let createdRobots = false;
    const prevRobotsContent = robotsMeta?.getAttribute('content') || null;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
      createdRobots = true;
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    return () => {
      document.title = prevTitle;
      if (createdRobots && robotsMeta) {
        robotsMeta.remove();
      } else if (robotsMeta && prevRobotsContent !== null) {
        robotsMeta.setAttribute('content', prevRobotsContent);
      }
    };
  }, [previewMode, title]);

  const isCompactPreview = previewMode && previewViewport === 'mobile';
  const showCustomImage =
    config.illustration_style === 'custom_image' &&
    Boolean(config.illustration_url.trim()) &&
    !customImageFailed;

  return (
    <div
      className={`relative flex flex-col bg-[#FBF9F5] text-[#221F1F] overflow-hidden selection:bg-[#27A5BD] selection:text-white ${
        previewMode ? 'min-h-[620px] w-full' : 'min-h-screen w-full'
      }`}
    >
      {/* Subtle WIJNA Kawung Editorial Watermarks */}
      <div
        className="absolute -top-8 -right-8 w-72 h-72 sm:w-96 sm:h-96 pointer-events-none opacity-[0.06]"
        aria-hidden="true"
      >
        <SymmetricalPattern variant={4} color="#165B68" />
      </div>
      <div
        className="absolute -bottom-10 -left-10 w-64 h-64 sm:w-80 sm:h-80 pointer-events-none opacity-[0.05]"
        aria-hidden="true"
      >
        <SymmetricalPattern variant={2} color="#1E8A9E" />
      </div>

      {/* Top Minimal Institutional Header */}
      <header
        className={`relative z-10 w-full max-w-6xl mx-auto flex items-center justify-between gap-6 ${
          isCompactPreview ? 'px-5 py-5' : 'px-6 sm:px-10 py-6 sm:py-8'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {websiteIdentity.logo_url && !logoFailed ? (
            <img
              src={websiteIdentity.logo_url}
              alt={websiteIdentity.site_name || 'WIJNA'}
              onError={() => setLogoFailed(true)}
              referrerPolicy="no-referrer"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          ) : (
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#165B68] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                W
              </span>
              <span className="font-sans text-lg font-extrabold tracking-tight text-[#1A242B] whitespace-nowrap">
                WIJNA
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {!previewMode ? (
            <LanguageSwitcher variant="light" />
          ) : (
            <span className="text-[11px] font-bold uppercase tracking-widest text-stone-500">
              {activeLang === 'id' ? 'Bahasa Indonesia' : 'English'}
            </span>
          )}
        </div>
      </header>

      {/* Centered Editorial Maintenance Canvas */}
      <main
        className={`relative z-10 flex-1 flex items-center justify-center ${
          isCompactPreview ? 'px-5 py-8' : 'px-6 sm:px-10 py-10 sm:py-16'
        }`}
      >
        <div className="w-full max-w-2xl mx-auto text-center space-y-8">
          {/* Minimalist Maintenance Illustration */}
          <div className="flex justify-center">
            {showCustomImage ? (
              <div className="w-full max-w-md mx-auto overflow-hidden rounded-xl border border-stone-200/80 bg-white p-2">
                <img
                  src={config.illustration_url}
                  alt={config.illustration_alt || title}
                  onError={() => setCustomImageFailed(true)}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-60 object-contain rounded-lg"
                />
              </div>
            ) : (
              <MaintenanceIllustrationSvg />
            )}
          </div>

          {/* Typographic Editorial Copy */}
          <div className="space-y-5">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#177E8E]">
              {isId ? 'Pemeliharaan Website' : 'Website Maintenance'}
            </p>

            <h1
              className={`font-sans font-extrabold tracking-tight text-[#1A242B] leading-[1.15] text-balance ${
                isCompactPreview ? 'text-2xl' : 'text-3xl sm:text-4xl lg:text-[42px]'
              }`}
            >
              {title}
            </h1>

            <div
              className={`max-w-xl mx-auto space-y-4 text-stone-600 leading-[1.78] font-normal ${
                isCompactPreview ? 'text-sm' : 'text-base sm:text-[17px]'
              }`}
            >
              {descriptionParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          {/* Optional Estimated Completion Time */}
          {config.show_estimated_completion && estimatedCompletion.trim().length > 0 && (
            <div className="pt-1 flex justify-center">
              <div className="inline-flex items-center gap-2.5 px-5 py-3 border-y border-stone-200 text-xs sm:text-sm text-[#165B68] font-semibold tabular-nums">
                <Clock className="w-4 h-4 text-[#177E8E] shrink-0" aria-hidden="true" />
                <span>
                  <span className="text-stone-500 font-normal mr-1.5">
                    {isId ? 'Estimasi selesai:' : 'Estimated completion:'}
                  </span>
                  {estimatedCompletion}
                </span>
              </div>
            </div>
          )}

          {/* Additional Appreciation Information */}
          {additionalInfo.trim().length > 0 && (
            <div className="pt-2 max-w-lg mx-auto">
              <p className="font-serif italic text-sm sm:text-base text-stone-500 leading-relaxed">
                {additionalInfo}
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Clean Institutional Footer */}
      <footer
        className={`relative z-10 w-full max-w-6xl mx-auto border-t border-stone-200/80 ${
          isCompactPreview ? 'px-5 py-5' : 'px-6 sm:px-10 py-6'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <p className="font-semibold text-[#1A242B] tracking-tight">{footerText}</p>
          {!previewMode && (
            <a
              href="#/admin"
              onClick={(e) => {
                if (onOpenAdmin) {
                  e.preventDefault();
                  onOpenAdmin();
                }
              }}
              className="text-stone-400 hover:text-[#165B68] transition-colors whitespace-nowrap"
            >
              {isId ? 'Portal Admin' : 'Admin Portal'}
            </a>
          )}
        </div>
      </footer>
    </div>
  );
};
