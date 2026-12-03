import React, { useState, useMemo } from 'react';
import { ActiveDrawer, StorySlideData, FeaturedStoryData, VolunteerStoryData } from '../types';
import { EditorialLink } from './EditorialLink';
import { SymmetricalPattern } from './SymmetricalPattern';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { useLanguage } from '../context/LanguageContext';
import { PublicationCmsRecord } from '../types/siteContent';
import { CommunityTestimoniesCarousel } from './CommunityTestimoniesCarousel';
import { VisionMissionShowcase } from './VisionMissionShowcase';
import { GrantPartnersMarquee } from './GrantPartnersMarquee';
import { getHeroFocalImageClasses } from '../utils/heroFocal';
import { resolveSiteAsset } from '../utils/siteAssetResolver';
import { ArrowRight, CheckCircle2, X, Mail, Send, ChevronDown, Loader2, AlertCircle } from 'lucide-react';

type PublicationFilter = 'all' | 'impact' | 'meal' | 'project-reports';
type InquiryCategoryKey = 'give' | 'partner' | 'campaigner' | 'learning' | 'events' | 'newsletter';

interface AccordionFormFields {
  name: string;
  email: string;
  organization: string;
  phone: string;
  location: string;
  message: string;
}

interface InquiryDispatchStatus {
  submitting: boolean;
  error: string | null;
  result: {
    id: string;
    recipientEmail: string;
    emailSent: boolean;
    categoryTitle: string;
    mailtoHref: string;
  } | null;
}

const EMPTY_ACCORDION_FIELDS: AccordionFormFields = {
  name: '',
  email: '',
  organization: '',
  phone: '',
  location: '',
  message: '',
};

const INITIAL_STATUS: InquiryDispatchStatus = {
  submitting: false,
  error: null,
  result: null,
};

interface EditorialDrawerProps {
  activeDrawer: ActiveDrawer;
  selectedStory: StorySlideData | null;
  selectedFeaturedStory?: FeaturedStoryData | null;
  selectedVolunteerStory?: VolunteerStoryData | null;
  onClose: () => void;
  onSelectStorySlide?: (index: number) => void;
}

export const EditorialDrawer: React.FC<EditorialDrawerProps> = ({
  activeDrawer,
  selectedStory,
  selectedFeaturedStory,
  selectedVolunteerStory,
  onClose,
  onSelectStorySlide,
}) => {
  const { content, siteContent, selectedCmsStory, setSelectedCmsStory } = useLocalizedCms();
  const { language, t } = useLanguage();
  const isId = language === 'id';

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [openAccordionId, setOpenAccordionId] = useState<'give' | 'partner' | 'campaigner' | 'learning' | 'events' | null>('give');
  const [selectedGiftDestination, setSelectedGiftDestination] = useState<string>("Where It's Needed Most");
  const [givingFrequency, setGivingFrequency] = useState<'one-time' | 'monthly'>('one-time');
  const [selectedOneTimeAmount, setSelectedOneTimeAmount] = useState<string>('Rp250,000');
  const [customOneTimeAmount, setCustomOneTimeAmount] = useState<string>('');
  const [selectedMonthlyAmount, setSelectedMonthlyAmount] = useState<string>('Rp300,000/month (around Rp10,000/day)');
  const [customMonthlyAmount, setCustomMonthlyAmount] = useState<string>('');
  const [selectedLearningTopic, setSelectedLearningTopic] = useState<string>('Peace Learning Tours & Field Visits');
  const [accordionForms, setAccordionForms] = useState<Record<Exclude<InquiryCategoryKey, 'newsletter'>, AccordionFormFields>>({
    give: { ...EMPTY_ACCORDION_FIELDS },
    partner: { ...EMPTY_ACCORDION_FIELDS },
    campaigner: { ...EMPTY_ACCORDION_FIELDS },
    learning: { ...EMPTY_ACCORDION_FIELDS },
    events: { ...EMPTY_ACCORDION_FIELDS },
  });
  const [dispatchStatus, setDispatchStatus] = useState<Record<InquiryCategoryKey, InquiryDispatchStatus>>({
    give: { ...INITIAL_STATUS },
    partner: { ...INITIAL_STATUS },
    campaigner: { ...INITIAL_STATUS },
    learning: { ...INITIAL_STATUS },
    events: { ...INITIAL_STATUS },
    newsletter: { ...INITIAL_STATUS },
  });
  const [selectedPubCategory, setSelectedPubCategory] = useState<PublicationFilter>('all');
  const [selectedPublication, setSelectedPublication] = useState<PublicationCmsRecord | null>(null);
  const [pubRequestEmail, setPubRequestEmail] = useState('');
  const [pubRequestName, setPubRequestName] = useState('');
  const [pubRequestOrg, setPubRequestOrg] = useState('');
  const [isSubmittingPubRequest, setIsSubmittingPubRequest] = useState(false);
  const [pubRequestError, setPubRequestError] = useState<string | null>(null);
  const [pubEmailSentTo, setPubEmailSentTo] = useState<string | null>(null);

  const activePublications = useMemo(
    () =>
      [...(siteContent.institutionalWork.publications || [])]
        .filter((pub) => pub.is_active !== false)
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0)),
    [siteContent.institutionalWork.publications]
  );

  const filteredPublications = useMemo(() => {
    if (selectedPubCategory === 'all') return activePublications;
    return activePublications.filter((pub) => pub.reportType === selectedPubCategory);
  }, [activePublications, selectedPubCategory]);

  const handleOpenPublicationModal = (pub: PublicationCmsRecord) => {
    setSelectedPublication(pub);
    setPubEmailSentTo(null);
    setPubRequestError(null);
  };

  const handleRequestPublicationByEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubRequestEmail.trim() || !selectedPublication) return;
    setIsSubmittingPubRequest(true);
    setPubRequestError(null);

    try {
      const res = await fetch('/api/inquiries/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryKey: 'publication-request',
          name: pubRequestName.trim() || 'Publication Requester',
          email: pubRequestEmail.trim(),
          organization: pubRequestOrg.trim(),
          message: `Requested full publication: ${selectedPublication.documentTitle} (${selectedPublication.projectName})`,
          details: {
            'Publication Title': selectedPublication.documentTitle,
            'Project Name': selectedPublication.projectName,
            'Category': selectedPublication.reportTypeLabel,
            'Year': selectedPublication.year,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Unable to submit publication request right now.');
      }
      setPubEmailSentTo(pubRequestEmail.trim());
    } catch (err: any) {
      setPubRequestError(err?.message || 'Unable to submit publication request right now.');
    } finally {
      setIsSubmittingPubRequest(false);
    }
  };

  if (!activeDrawer && !selectedStory && !selectedFeaturedStory && !selectedVolunteerStory && !selectedCmsStory) {
    return null;
  }

  const updateAccordionField = (
    categoryKey: Exclude<InquiryCategoryKey, 'newsletter'>,
    field: keyof AccordionFormFields,
    value: string
  ) => {
    setAccordionForms((prev) => ({
      ...prev,
      [categoryKey]: {
        ...prev[categoryKey],
        [field]: value,
      },
    }));
    if (dispatchStatus[categoryKey].error) {
      setDispatchStatus((prev) => ({
        ...prev,
        [categoryKey]: { ...prev[categoryKey], error: null },
      }));
    }
  };

  const resolvedGiveAmount =
    givingFrequency === 'one-time'
      ? selectedOneTimeAmount === 'Other Amount'
        ? customOneTimeAmount.trim() || 'Custom Amount'
        : selectedOneTimeAmount
      : selectedMonthlyAmount === 'Other Amount'
      ? customMonthlyAmount.trim() || 'Custom Monthly Amount'
      : selectedMonthlyAmount;

  const submitInquiryToEmail = async (
    categoryKey: InquiryCategoryKey,
    payload: {
      name: string;
      email: string;
      organization?: string;
      phone?: string;
      location?: string;
      message?: string;
      details?: Record<string, string>;
    }
  ) => {
    setDispatchStatus((prev) => ({
      ...prev,
      [categoryKey]: { submitting: true, error: null, result: null },
    }));

    try {
      const response = await fetch('/api/inquiries/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryKey,
          ...payload,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Unable to send your submission. Please try again.');
      }

      const recipientEmail = String(data.recipientEmail || 'office@wijna.org');
      const categoryTitle = String(data.categoryTitle || categoryKey);
      const detailLines = Object.entries(payload.details || {}).map(([k, v]) => `${k}: ${v}`);
      const mailtoBody = [
        `Category: ${categoryTitle}`,
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        payload.organization ? `Organization: ${payload.organization}` : '',
        payload.phone ? `Phone: ${payload.phone}` : '',
        payload.location ? `Location: ${payload.location}` : '',
        ...detailLines,
        payload.message ? `\nMessage:\n${payload.message}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const mailtoHref = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(
        `[WIJNA Website] ${categoryTitle} — ${payload.name}`
      )}&body=${encodeURIComponent(mailtoBody)}`;

      setDispatchStatus((prev) => ({
        ...prev,
        [categoryKey]: {
          submitting: false,
          error: null,
          result: {
            id: String(data.id || ''),
            recipientEmail,
            emailSent: Boolean(data.emailSent),
            categoryTitle,
            mailtoHref,
          },
        },
      }));

      if (categoryKey === 'newsletter') {
        setNewsletterEmail('');
      } else {
        setAccordionForms((prev) => ({
          ...prev,
          [categoryKey]: { ...EMPTY_ACCORDION_FIELDS },
        }));
      }
    } catch (err: any) {
      setDispatchStatus((prev) => ({
        ...prev,
        [categoryKey]: {
          submitting: false,
          error: err?.message || 'Unable to send your submission right now.',
          result: null,
        },
      }));
    }
  };

  const handleAccordionSubmit = (
    e: React.FormEvent,
    categoryKey: Exclude<InquiryCategoryKey, 'newsletter'>
  ) => {
    e.preventDefault();
    const fields = accordionForms[categoryKey];
    const details: Record<string, string> = {};

    if (categoryKey === 'give') {
      details['Gift Destination'] = selectedGiftDestination;
      details['Giving Frequency'] = givingFrequency === 'one-time' ? 'One-Time Giving' : 'Monthly Giving';
      details['Selected Amount'] = resolvedGiveAmount;
    } else if (categoryKey === 'learning') {
      details['Selected Learning Topic'] = selectedLearningTopic;
    }

    void submitInquiryToEmail(categoryKey, {
      name: fields.name,
      email: fields.email,
      organization: fields.organization,
      phone: fields.phone,
      location: fields.location,
      message: fields.message,
      details,
    });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    void submitInquiryToEmail('newsletter', {
      name: 'Newsletter Subscriber',
      email: newsletterEmail.trim(),
      message: 'Subscribed to WIJNA six-month peacebuilding updates via Stay Connected.',
    });
  };

  const renderAccordionStatus = (categoryKey: Exclude<InquiryCategoryKey, 'newsletter'>) => {
    const status = dispatchStatus[categoryKey];
    if (status.error) {
      return (
        <div
          role="alert"
          className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{status.error}</span>
        </div>
      );
    }

    if (status.result) {
      return (
        <div
          role="status"
          className="p-4 bg-[#165B68] text-white space-y-2"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#F8B416] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm">
              <p className="font-extrabold text-white">
                {status.result.emailSent
                  ? isId
                    ? `Email terkirim otomatis ke ${status.result.recipientEmail}`
                    : `Email sent automatically to ${status.result.recipientEmail}`
                  : isId
                    ? `Terkirim & dijadwalkan untuk pengiriman email ke ${status.result.recipientEmail}`
                    : `Submitted & queued for email delivery to ${status.result.recipientEmail}`}
              </p>
              <p className="text-white/85 leading-relaxed">
                {isId ? 'Terima kasih telah menghubungi kami melalui ' : 'Thank you for reaching out through '}
                <strong>{status.result.categoryTitle}</strong>.{' '}
                {isId ? 'ID referensi Anda adalah ' : 'Your reference ID is '}
                <span className="font-bold text-[#FDE047]">{status.result.id}</span>.
              </p>
              {!status.result.emailSent && (
                <p className="text-white/80 text-xs pt-1">
                  {isId
                    ? 'Anda juga dapat mengirim salinan langsung dari aplikasi email Anda: '
                    : 'You may also send a direct copy from your email client: '}
                  <a
                    href={status.result.mailtoHref}
                    className="underline font-bold text-[#FDE047] hover:text-white"
                  >
                    {isId ? 'Buka di Aplikasi Email →' : 'Open in Email App →'}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const handleClose = () => {
    if (selectedCmsStory) setSelectedCmsStory(null);
    onClose();
  };

  const headerCategory =
    selectedCmsStory
      ? `${selectedCmsStory.category.toUpperCase()} · ${selectedCmsStory.location?.toUpperCase() || 'INDONESIA'}`
      : selectedVolunteerStory
      ? `${isId ? 'RELAWAN INTERNASIONAL' : 'INTERNATIONAL VOLUNTEER'} · ${selectedVolunteerStory.country.toUpperCase()}`
      : selectedStory?.category ||
        selectedFeaturedStory?.category ||
        (activeDrawer === 'about'
          ? t('drawer.about.badge')
          : activeDrawer === 'impact'
            ? isId ? 'DAMPAK & PEMBELAJARAN' : 'IMPACT & LEARNING'
            : activeDrawer === 'work'
              ? isId ? 'KARYA KAMI' : 'OUR WORK'
              : activeDrawer?.toUpperCase());

  const drawerContent = content?.drawers;

  const isGivePeaceView =
    !selectedCmsStory &&
    !selectedStory &&
    !selectedFeaturedStory &&
    !selectedVolunteerStory &&
    (activeDrawer === 'partner' || activeDrawer === 'contact');

  return (
    <section
      id="editorial-page-section"
      className="pt-20 bg-white text-[#221F1F] font-sans min-h-[calc(100vh-80px)]"
    >
      {/* Head of Give Peace a Chance: Full-Photo + Colorful Vector Testimony Slider */}
      {isGivePeaceView ? (
        <CommunityTestimoniesCarousel isGivePeaceHeader onBackToHome={handleClose} />
      ) : (
        /* Top Hero Banner in Home Page Teal (#165B68) for other drawers */
        <div className="relative bg-[#165B68] text-white py-6 sm:py-8 overflow-hidden">
          <div
            className="absolute top-0 right-0 w-[45%] sm:w-[35%] h-full pointer-events-none opacity-14"
            aria-hidden="true"
          >
            <SymmetricalPattern variant={1} color="#FFFFFF" />
          </div>
          <div
            className="absolute bottom-0 left-0 w-[38%] sm:w-[28%] h-full pointer-events-none opacity-12"
            aria-hidden="true"
          >
            <SymmetricalPattern variant={2} color="#FFFFFF" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#FDE047] block mb-1">
                {headerCategory}
              </span>
              <p className="text-xs sm:text-sm text-white/80 font-normal">
                Yayasan Wahana Wijnamurti Indonesia (WIJNA)
              </p>
            </div>

            <button
              type="button"
              id="close-editorial-modal"
              onClick={handleClose}
              className="px-5 py-2.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] text-xs font-bold tracking-tight transition-colors cursor-pointer"
            >
              ← {t('common.backToHome')}
            </button>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <div
        id="editorial-modal-content"
        className={`relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 ${
          isGivePeaceView ? 'py-6 sm:py-8' : 'py-12 sm:py-16'
        }`}
      >
        {/* Dynamic CMS Page / Story View */}
        {selectedCmsStory && (
          <div className="max-w-4xl space-y-8">
            <div>
              <span className="text-xs font-extrabold text-[#177E8E] block mb-2 uppercase tracking-[0.18em]">
                {selectedCmsStory.category} · {selectedCmsStory.location || 'Indonesia'}
              </span>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.08] tracking-tight text-[#1A242B] mb-4">
                {selectedCmsStory.title}
              </h2>
              {selectedCmsStory.excerpt && (
                <p className="text-lg sm:text-xl text-stone-600 font-normal leading-relaxed mb-4">
                  {selectedCmsStory.excerpt}
                </p>
              )}
              <p className="text-xs text-stone-500 font-medium tracking-wide">
                {isId ? 'Diterbitkan' : 'Published'} {selectedCmsStory.date || selectedCmsStory.publishedAt}{' '}
                {selectedCmsStory.author && `· ${isId ? 'Oleh' : 'By'} ${selectedCmsStory.author}`}
              </p>
            </div>

            {selectedCmsStory.featuredImage && (
              <div className="w-full aspect-[16/9] overflow-hidden bg-stone-200 mb-6">
                <img
                  src={selectedCmsStory.featuredImage}
                  alt={selectedCmsStory.featuredImageAlt || selectedCmsStory.title}
                  className="w-full h-full object-cover"
                 loading="lazy" decoding="async" />
              </div>
            )}

            <div className="space-y-6 pt-4 border-t border-stone-200">
              {selectedCmsStory.blocks?.map((block, idx) => {
                if (block.type === 'heading') {
                  return (
                    <h3 key={block.id || idx} className="font-sans text-2xl text-[#1A242B] font-extrabold pt-2">
                      {block.content}
                    </h3>
                  );
                }
                if (block.type === 'paragraph') {
                  return (
                    <p key={block.id || idx} className="text-stone-700 text-base sm:text-lg leading-relaxed font-normal">
                      {block.content}
                    </p>
                  );
                }
                if (block.type === 'blockquote') {
                  return (
                    <blockquote
                      key={block.id || idx}
                      className="border-l-4 border-[#F8B416] pl-5 sm:pl-6 my-6 text-[#1A242B] text-base sm:text-lg font-bold bg-stone-50 p-5"
                    >
                      “{block.content}”
                      {block.quoteAuthor && (
                        <footer className="mt-2 text-xs font-medium text-stone-600">
                          — {block.quoteAuthor}
                          {block.quoteRole && <span className="text-[#177E8E] font-bold">, {block.quoteRole}</span>}
                        </footer>
                      )}
                    </blockquote>
                  );
                }
                if (block.type === 'image' && block.imageUrl) {
                  return (
                    <div key={block.id || idx} className="my-6 overflow-hidden border border-stone-200">
                      <img src={block.imageUrl} alt={block.imageCaption || block.imageAlt || ''} className="w-full h-auto"  loading="lazy" decoding="async" />
                      {block.imageCaption && (
                        <p className="p-3 bg-stone-50 text-xs text-stone-500 font-medium">{block.imageCaption}</p>
                      )}
                    </div>
                  );
                }
                if (block.type === 'list' && block.items) {
                  return (
                    <ul key={block.id || idx} className="space-y-2 list-none p-0">
                      {block.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-stone-700 text-sm sm:text-base">
                          <span className="text-[#177E8E] font-extrabold">·</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  );
                }
                if (block.type === 'pillars' && block.pillars) {
                  return (
                    <div key={block.id || idx} className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {block.pillars.map((pillar, i) => (
                        <div key={i} className="p-5 bg-stone-50 border border-stone-200">
                          <p className="text-xs font-extrabold text-[#177E8E] uppercase tracking-wider mb-1">
                            {pillar.number} — {pillar.title}
                          </p>
                          <p className="text-xs text-stone-600 font-normal leading-relaxed">{pillar.text}</p>
                        </div>
                      ))}
                    </div>
                  );
                }
                return null;
              })}
            </div>

            <div className="pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  window.location.hash = `#/our-stories/${selectedCmsStory.slug || selectedCmsStory.id}`;
                  handleClose();
                }}
                className="px-6 py-3 bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {isId ? 'Buka Halaman Artikel Lengkap →' : 'Open Full Article Page →'}
              </button>

              <EditorialLink
                onClick={handleClose}
                arrow={true}
                size="base"
                theme="dark"
                className="text-[#1A242B] hover:text-[#177E8E] font-bold"
              >
                {t('common.backToHome')}
              </EditorialLink>
            </div>
          </div>
        )}

        {/* Content for Volunteer Story */}
        {!selectedCmsStory && selectedVolunteerStory && (
          <div className="max-w-5xl space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 items-start">
              <div className="sm:col-span-5 aspect-[3/4] overflow-hidden bg-stone-200 border border-stone-200">
                <img
                  src={selectedVolunteerStory.imageUrl}
                  alt={selectedVolunteerStory.imageAlt}
                  className="w-full h-full object-cover"
                 loading="lazy" decoding="async" />
              </div>

              <div className="sm:col-span-7 space-y-4">
                <span className="text-xs font-extrabold text-[#177E8E] tracking-[0.18em] uppercase block">
                  {selectedVolunteerStory.countryPair} · {selectedVolunteerStory.year}
                </span>
                <h2 className="font-sans text-3xl sm:text-4xl text-[#1A242B] font-extrabold leading-[1.08] tracking-tight">
                  {selectedVolunteerStory.name}
                </h2>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  {selectedVolunteerStory.placement} ({selectedVolunteerStory.duration})
                </p>

                <blockquote className="border-l-4 border-[#F8B416] pl-5 text-[#1A242B] text-lg font-bold my-4">
                  “{selectedVolunteerStory.quote}”
                </blockquote>

                {selectedVolunteerStory.details && (
                  <p className="text-stone-600 text-sm sm:text-base leading-relaxed font-normal">
                    {selectedVolunteerStory.details.narrative}
                  </p>
                )}
              </div>
            </div>

            {selectedVolunteerStory.details && (
              <div className="space-y-6 pt-6 border-t border-stone-200">
                <div className="space-y-3">
                  <h3 className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#177E8E]">
                    {isId ? 'Pembelajaran Bersama & Refleksi Budaya' : 'Mutual Learnings & Cultural Reflections'}
                  </h3>
                  <ul className="space-y-2.5 list-none p-0 m-0">
                    {selectedVolunteerStory.details.learnings.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-stone-700 font-normal">
                        <span className="text-[#177E8E] font-extrabold text-xs">0{idx + 1}.</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-600 pt-2">
                  <div className="p-4 bg-stone-50 border border-stone-200">
                    <span className="block text-[#177E8E] font-extrabold uppercase tracking-wider mb-1">
                      {isId ? 'KOMUNITAS TUAN RUMAH LOKAL' : 'LOCAL COMMUNITY HOST'}
                    </span>
                    <span>{selectedVolunteerStory.details.localHost}</span>
                  </div>
                  <div className="p-4 bg-stone-50 border border-stone-200">
                    <span className="block text-[#177E8E] font-extrabold uppercase tracking-wider mb-1">
                      {isId ? 'DOKUMENTASI LAPANGAN' : 'FIELD DOCUMENTATION'}
                    </span>
                    <span>{selectedVolunteerStory.details.fieldNotes}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-stone-200 flex items-center justify-between">
              <EditorialLink
                onClick={handleClose}
                arrow={true}
                size="base"
                theme="dark"
                className="text-[#1A242B] hover:text-[#177E8E] font-bold"
              >
                {t('common.backToHome')}
              </EditorialLink>
            </div>
          </div>
        )}

        {/* Content for Featured Story */}
        {!selectedCmsStory && selectedFeaturedStory && !selectedVolunteerStory && (
          <div className="max-w-4xl space-y-8">
            <div>
              <span className="text-xs font-extrabold text-[#177E8E] block mb-2 uppercase tracking-[0.18em]">
                {selectedFeaturedStory.category} · {selectedFeaturedStory.location}
              </span>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.08] tracking-tight text-[#1A242B] mb-4">
                {selectedFeaturedStory.title}
              </h2>
              <p className="text-xs text-stone-500 font-medium tracking-wide mb-6">
                {isId ? 'Diterbitkan' : 'Published'} {selectedFeaturedStory.date} · {selectedFeaturedStory.storyType.replace(' →', '')}
              </p>
            </div>

            {selectedFeaturedStory.imageUrl && (
              <div className="w-full aspect-[16/9] overflow-hidden bg-stone-200 mb-6">
                <img
                  src={selectedFeaturedStory.imageUrl}
                  alt={selectedFeaturedStory.imageAlt}
                  className="w-full h-full object-cover"
                 loading="lazy" decoding="async" />
              </div>
            )}

            {selectedFeaturedStory.details && (
              <div className="space-y-6 pt-4 border-t border-stone-200">
                <p className="text-stone-700 text-base sm:text-lg leading-relaxed font-normal">
                  {selectedFeaturedStory.details.overview}
                </p>

                {selectedFeaturedStory.details.pillars && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#177E8E]">
                      {isId ? 'Pilar Aksi Komunitas' : 'Community Action Pillars'}
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none p-0 m-0">
                      {selectedFeaturedStory.details.pillars.map((pillar, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-stone-700 font-normal p-4 bg-stone-50 border border-stone-200"
                        >
                          <span className="text-[#177E8E] font-extrabold text-xs">0{idx + 1}.</span>
                          <span>{pillar}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedFeaturedStory.details.quotes && selectedFeaturedStory.details.quotes.length > 0 && (
                  <blockquote className="border-l-4 border-[#F8B416] pl-5 sm:pl-6 my-6 text-[#1A242B] text-base sm:text-lg font-bold bg-stone-50 p-5">
                    “{selectedFeaturedStory.details.quotes[0].text}”
                    <footer className="mt-2 text-xs font-medium text-stone-600">
                      — {selectedFeaturedStory.details.quotes[0].author},{' '}
                      <span className="text-[#177E8E] font-bold">{selectedFeaturedStory.details.quotes[0].role}</span>
                    </footer>
                  </blockquote>
                )}

                {selectedFeaturedStory.details.fieldNotes && (
                  <p className="text-xs text-stone-500 font-bold uppercase tracking-wider">
                    {isId ? 'LAPORAN LAPANGAN:' : 'FIELD DISPATCH:'} {selectedFeaturedStory.details.fieldNotes}
                  </p>
                )}
              </div>
            )}

            <div className="pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
              <EditorialLink
                onClick={handleClose}
                arrow={true}
                size="base"
                theme="dark"
                className="text-[#1A242B] hover:text-[#177E8E] font-bold"
              >
                {isId ? 'Kembali ke Kisah' : 'Return to Stories'}
              </EditorialLink>
            </div>
          </div>
        )}

        {/* Content based on Story Slide */}
        {!selectedCmsStory && selectedStory && !selectedFeaturedStory && !selectedVolunteerStory && (
          <div className="max-w-4xl space-y-8">
            <div>
              <span className="text-xs font-extrabold text-[#177E8E] block mb-2 uppercase tracking-[0.18em]">
                {selectedStory.category || 'FIELD STORY'} · {selectedStory.location || 'INDONESIA'}
              </span>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.08] tracking-tight text-[#1A242B] mb-4">
                {selectedStory.headline}
              </h2>
              {selectedStory.leadNarrative && (
                <p className="text-lg sm:text-xl text-[#177E8E] font-bold mb-4">
                  {selectedStory.leadNarrative}
                </p>
              )}
              <p className="text-xs text-stone-500 font-medium tracking-wide">
                {isId ? 'Didokumentasikan' : 'Documented'} {selectedStory.year || '2024–2026'} · {isId ? 'Pendampingan Lokal' : 'Localized Accompaniment'}
              </p>
            </div>

            {selectedStory.modalDetails && (
              <div className="space-y-6 pt-4 border-t border-stone-200">
                <p className="text-stone-700 text-base sm:text-lg leading-relaxed font-normal">
                  {selectedStory.modalDetails.fullNarrative}
                </p>

                {selectedStory.modalDetails.quotes && selectedStory.modalDetails.quotes.length > 0 && (
                  <blockquote className="border-l-4 border-[#F8B416] pl-5 sm:pl-6 my-6 text-[#1A242B] text-base sm:text-lg font-bold bg-stone-50 p-5">
                    “{selectedStory.modalDetails.quotes[0].text}”
                    <footer className="mt-2 text-xs font-medium text-stone-600">
                      — {selectedStory.modalDetails.quotes[0].author},{' '}
                      <span className="text-[#177E8E] font-bold">{selectedStory.modalDetails.quotes[0].role}</span>
                    </footer>
                  </blockquote>
                )}

                {selectedStory.modalDetails.keyTakeaways && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#177E8E]">
                      {isId ? 'Wawasan Aksi Komunitas' : 'Community Action Insights'}
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none p-0 m-0">
                      {selectedStory.modalDetails.keyTakeaways.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-stone-700 font-normal p-4 bg-stone-50 border border-stone-200"
                        >
                          <span className="text-[#177E8E] font-extrabold text-xs">0{idx + 1}.</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">
                  {isId ? 'Lompat ke Slide:' : 'Jump to Slide:'}
                </span>
                {[0, 1, 2, 3, 4].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (onSelectStorySlide) onSelectStorySlide(idx);
                      handleClose();
                    }}
                    className={`w-8 h-8 rounded-full text-xs font-extrabold transition-colors cursor-pointer ${
                      selectedStory.number === `0${idx + 1}`
                        ? 'bg-[#165B68] text-white'
                        : 'bg-stone-100 hover:bg-stone-200 text-[#221F1F]'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>

              <EditorialLink
                onClick={handleClose}
                arrow={true}
                size="base"
                theme="dark"
                className="text-[#1A242B] hover:text-[#177E8E] font-bold"
              >
                {t('common.backToHome')}
              </EditorialLink>
            </div>
          </div>
        )}

        {/* About Page View */}
        {!selectedCmsStory && !selectedStory && !selectedFeaturedStory && !selectedVolunteerStory && activeDrawer === 'about' && (
          <div className="space-y-14">
            <VisionMissionShowcase showPageHeader={true} />

            <div className="pt-8 border-t border-stone-200 flex items-center justify-between flex-wrap gap-4">
              <button
                type="button"
                onClick={() => {
                  window.location.hash = '#/our-stories';
                  handleClose();
                }}
                className="px-6 py-3 bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {isId ? 'Jelajahi Kisah Perubahan →' : 'Explore Stories of Change →'}
              </button>

              <EditorialLink
                onClick={handleClose}
                size="base"
                theme="dark"
                className="text-[#1A242B] hover:text-[#177E8E] font-bold"
              >
                {t('common.backToHome')}
              </EditorialLink>
            </div>
          </div>
        )}

        {/* Impact Detail Page View */}
        {!selectedCmsStory && !selectedStory && !selectedFeaturedStory && !selectedVolunteerStory && activeDrawer === 'impact' && (
          <div className="space-y-12">
            <div className="max-w-4xl">
              <span className="text-xs font-extrabold tracking-[0.18em] text-[#177E8E] uppercase block mb-2">
                {drawerContent?.impact?.badge || (isId ? 'DAMPAK & PEMBELAJARAN AKAR RUMPUT' : 'GRASSROOTS IMPACT & LEARNING')}
              </span>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-[44px] text-[#1A242B] font-extrabold leading-[1.08] tracking-tight mb-4">
                {drawerContent?.impact?.headline ||
                  (isId
                    ? 'Aksi yang Dipimpin Komunitas untuk Perdamaian, Ketangguhan & Keberlanjutan'
                    : 'Community-Led Action for Peace, Resilience & Sustainability')}
              </h2>
              <p className="text-stone-600 text-base sm:text-lg leading-relaxed font-normal">
                {drawerContent?.impact?.introText ||
                  (isId
                    ? 'Lebih dari satu dekade berjalan berdampingan dengan komunitas lokal di seluruh Indonesia membuktikan bahwa perubahan berkelanjutan terjadi ketika warga memimpin dialognya sendiri, merancang jalan ketangguhan mereka sendiri, dan menjaga ruang ekologis bersama.'
                    : 'Over a decade of walking alongside local communities across Indonesia has demonstrated that sustainable change occurs when community members lead their own dialogue, design their own resilience pathways, and protect their ecological commons.')}
              </p>
            </div>

            {/* Impact Metric Grid (Sharp Editorial Strip) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-white/15 bg-[#165B68] text-white relative overflow-hidden">
              <div
                className="absolute top-0 right-0 w-[35%] h-full pointer-events-none opacity-12"
                aria-hidden="true"
              >
                <SymmetricalPattern variant={2} color="#FFFFFF" />
              </div>
              {(drawerContent?.impact?.stats || [
                { id: 'st-1', value: '40', suffix: '+', label: isId ? 'Komunitas' : 'Communities', sublabel: isId ? 'Didampingi di seluruh Indonesia' : 'Accompanied across Indonesia' },
                { id: 'st-2', value: '65', suffix: '+', label: isId ? 'Mitra Lokal' : 'Local Partners', sublabel: isId ? 'Masyarakat sipil & lembaga adat' : 'Civil society & customary councils' },
                { id: 'st-3', value: '120', suffix: '+', label: isId ? 'Praktik Lokal' : 'Local Practices', sublabel: isId ? 'Didokumentasikan & dibagikan' : 'Documented & shared' },
                { id: 'st-4', value: '15', suffix: '+', label: isId ? 'Tahun di Lapangan' : 'Years in Field', sublabel: isId ? 'Pendampingan berkelanjutan' : 'Continuous accompaniment' },
              ]).map((stat, i) => (
                <div key={stat.id || i} className="p-6 sm:p-8 relative z-10">
                  <div className="font-sans text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F8B416] mb-1">
                    {stat.value}
                    {stat.suffix}
                  </div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-white">
                    {stat.label}
                  </div>
                  {stat.sublabel && (
                    <div className="text-xs text-white/75 font-normal mt-1">{stat.sublabel}</div>
                  )}
                </div>
              ))}
            </div>

            {/* ========================================================= */}
            {/* GRANT PARTNERS & FUNDING SUPPORTERS (AUTO-SCROLL RIGHT)   */}
            {/* ========================================================= */}
            <GrantPartnersMarquee />

            {/* ========================================================= */}
            {/* IMPACT & LEARNING: What We Learn, We Share                */}
            {/* ========================================================= */}
            <div className="pt-10 border-t border-stone-200">
              {/* Section Header */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                <div className="max-w-3xl space-y-2.5">
                  <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#177E8E]">
                    {isId ? 'DAMPAK & PEMBELAJARAN' : 'IMPACT & LEARNING'}
                  </div>
                  <h3 className="font-sans text-3xl sm:text-4xl text-[#1A242B] font-extrabold leading-[1.08] tracking-tight">
                    {isId ? 'Apa yang Kami Pelajari, Kami Bagikan' : 'What We Learn, We Share'}
                  </h3>
                  <p className="text-base text-stone-600 font-normal leading-relaxed">
                    {isId
                      ? 'Pilihan laporan proyek, publikasi MEAL, laporan dampak, dan sumber pembelajaran dari kerja kami. Ajukan permintaan publikasi lengkap secara langsung melalui email.'
                      : 'A selection of project reports, MEAL publications, impact reports, and learning resources from our work. Request any full publication directly via email.'}
                  </p>
                </div>

                {/* Publication Filter Tabs: All · Impact · MEAL · Project Reports */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none flex-shrink-0">
                  {(
                    [
                      { id: 'all', label: isId ? 'Semua Publikasi' : 'All Publications' },
                      { id: 'impact', label: isId ? 'Dampak' : 'Impact' },
                      { id: 'meal', label: 'MEAL' },
                      { id: 'project-reports', label: isId ? 'Laporan Proyek' : 'Project Reports' },
                    ] as const
                  ).map((tab) => {
                    const isSelected = selectedPubCategory === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedPubCategory(tab.id)}
                        className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? 'bg-[#165B68] text-white'
                            : 'bg-stone-100 text-[#221F1F] hover:bg-stone-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Publication Covers Grid (Sharp Editorial Geometry matching Home Page) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {filteredPublications.map((pub) => (
                  <article
                    key={pub.id}
                    onClick={() => handleOpenPublicationModal(pub)}
                    className="bg-white border border-stone-200 hover:border-[#177E8E] transition-colors flex flex-col justify-between group cursor-pointer"
                  >
                    <div>
                      {/* Sharp Rectangular Book Cover Container */}
                      <div className="aspect-[3/4] bg-stone-200 overflow-hidden relative border-b border-stone-200">
                        <img
                          src={resolveSiteAsset(pub.coverImage)}
                          alt={pub.coverAlt || pub.projectName}
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(pub.focal_position)} group-hover:scale-105 transition-transform duration-500`}
                         loading="lazy" decoding="async" />

                        {/* Publication Spine Accent */}
                        <div
                          className="absolute left-0 top-0 bottom-0 w-1.5 z-10"
                          style={{ backgroundColor: pub.coverAccent }}
                        />

                        {/* Top Category & Year Tag */}
                        <div className="absolute top-3 left-3.5 right-3 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 bg-[#165B68] text-[#FDE047] text-[10px] font-extrabold uppercase tracking-wider">
                            {pub.reportTypeLabel}
                          </span>
                          <span className="px-2 py-1 bg-black/70 text-white text-[10px] font-bold uppercase">
                            {pub.year}
                          </span>
                        </div>

                        {/* Hover Overlay with Request via Email */}
                        <div className="absolute inset-0 bg-[#165B68]/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4">
                          <span className="px-4 py-2 bg-[#F8B416] text-[#221F1F] rounded-full text-xs font-bold flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5" />
                            <span>{t('policy.requestViaEmail')}</span>
                          </span>
                        </div>
                      </div>

                      {/* Metadata Content */}
                      <div className="p-5 space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#177E8E]">
                          {pub.year} · {pub.pageCount} {t('policy.pages')} · {pub.fileSize}
                        </div>

                        <h4 className="font-sans text-lg text-[#1A242B] font-extrabold leading-snug tracking-tight group-hover:text-[#177E8E] transition-colors line-clamp-2">
                          {pub.projectName}
                        </h4>

                        <p className="text-xs text-stone-600 font-normal leading-relaxed line-clamp-3 pt-1">
                          {pub.abstract}
                        </p>
                      </div>
                    </div>

                    {/* Request Publication via Email CTA */}
                    <div className="px-5 py-4 mt-2 border-t border-stone-200 flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1A242B] group-hover:text-[#177E8E] transition-colors inline-flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#177E8E]" />
                        <span>{t('policy.requestViaEmail')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                        EMAIL
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* PUBLICATION VIEWER & EMAIL REQUEST MODAL */}
            {selectedPublication && (
              <div
                className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
                onClick={() => setSelectedPublication(null)}
              >
                <div
                  className="bg-white max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-stone-200 p-6 sm:p-10 space-y-6 relative"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPublication(null)}
                    className="absolute top-6 right-6 p-2 rounded-full text-stone-400 hover:text-[#221F1F] hover:bg-stone-100 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#177E8E]">
                      <span>{selectedPublication.reportTypeLabel}</span>
                      <span>·</span>
                      <span>{selectedPublication.year}</span>
                      <span>·</span>
                      <span>{selectedPublication.datePublished}</span>
                    </div>

                    <h2 className="font-sans text-2xl sm:text-3xl text-[#1A242B] font-extrabold leading-tight tracking-tight">
                      {selectedPublication.documentTitle}
                    </h2>

                    <p className="text-sm font-bold text-[#165B68]">
                      {isId ? 'Proyek:' : 'Project:'} {selectedPublication.projectName}
                    </p>
                  </div>

                  {/* Executive Summary */}
                  <div className="p-5 bg-stone-50 border-l-4 border-[#165B68] space-y-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1A242B]">
                      {t('drawer.impact.execSummary')}
                    </h4>
                    <p className="text-sm text-stone-700 font-normal leading-relaxed">
                      {selectedPublication.executiveSummary}
                    </p>
                  </div>

                  {/* Key Findings */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#177E8E]">
                      {isId ? 'Temuan Utama & Pembelajaran Lapangan' : 'Key Findings & Field Learnings'}
                    </h4>
                    <ul className="space-y-2.5 list-none p-0 m-0">
                      {selectedPublication.keyFindings.map((finding, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm text-stone-700 font-normal">
                          <CheckCircle2 className="w-4 h-4 text-[#177E8E] flex-shrink-0 mt-0.5" />
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Methodology & Authors */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-600 pt-4 border-t border-stone-200">
                    <div>
                      <span className="font-extrabold text-[#1A242B] uppercase tracking-wider block mb-1">
                        {t('drawer.impact.methodology')}
                      </span>
                      <p className="font-normal">{selectedPublication.methodology}</p>
                    </div>
                    <div>
                      <span className="font-extrabold text-[#1A242B] uppercase tracking-wider block mb-1">
                        {t('drawer.impact.authors')}
                      </span>
                      <p className="font-normal">{selectedPublication.leadAuthors}</p>
                    </div>
                  </div>

                  {/* Email Request Form */}
                  <div className="pt-5 border-t border-stone-200 space-y-4">
                    {pubEmailSentTo ? (
                      <div className="p-6 bg-[#165B68] text-white text-center space-y-2">
                        <CheckCircle2 className="w-8 h-8 text-[#F8B416] mx-auto" />
                        <h4 className="font-sans text-base sm:text-lg font-extrabold">
                          {isId ? 'Publikasi Dikirim ke Email Anda' : 'Publication Sent to Your Email'}
                        </h4>
                        <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-lg mx-auto">
                          {isId ? 'Salinan lengkap ' : 'The complete copy of '}
                          <strong>{selectedPublication.documentTitle}</strong> ({selectedPublication.pageCount}{' '}
                          {t('policy.pages')} PDF){' '}
                          {isId ? 'telah dikirimkan ke ' : 'has been dispatched to '}
                          <span className="font-bold underline text-[#FDE047]">{pubEmailSentTo}</span>.
                        </p>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleRequestPublicationByEmail}
                        className="p-6 bg-stone-50 border border-stone-200 space-y-4"
                      >
                        <div>
                          <h4 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#177E8E] flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5" />
                            <span>{t('drawer.impact.requestPublication')}</span>
                          </h4>
                          <p className="text-xs text-stone-600 mt-1">
                            {isId
                              ? `Masukkan alamat email Anda untuk menerima publikasi lengkap (${selectedPublication.pageCount} halaman, ${selectedPublication.fileSize}) langsung ke kotak masuk Anda.`
                              : `Enter your email address to receive the complete publication (${selectedPublication.pageCount} pages, ${selectedPublication.fileSize}) directly in your inbox.`}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1A242B] mb-1">
                              {isId ? 'Nama Anda (Opsional)' : 'Your Name (Optional)'}
                            </label>
                            <input
                              type="text"
                              value={pubRequestName}
                              onChange={(e) => setPubRequestName(e.target.value)}
                              placeholder={t('drawer.form.name')}
                              className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-stone-300 bg-white focus:outline-none focus:border-[#177E8E]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1A242B] mb-1">
                              {isId ? 'Organisasi / Institusi (Opsional)' : 'Organization / Institution (Optional)'}
                            </label>
                            <input
                              type="text"
                              value={pubRequestOrg}
                              onChange={(e) => setPubRequestOrg(e.target.value)}
                              placeholder={isId ? 'Organisasi atau Komunitas' : 'Organization or Community'}
                              className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-stone-300 bg-white focus:outline-none focus:border-[#177E8E]"
                            />
                          </div>
                        </div>

                        {pubRequestError && (
                          <div
                            role="alert"
                            className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
                          >
                            {pubRequestError}
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                          <div className="flex-1">
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1A242B] mb-1">
                              {t('drawer.form.email')} *
                            </label>
                            <input
                              type="email"
                              required
                              value={pubRequestEmail}
                              onChange={(e) => setPubRequestEmail(e.target.value)}
                              placeholder={t('policy.emailPlaceholder')}
                              className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-stone-300 bg-white focus:outline-none focus:border-[#177E8E]"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={isSubmittingPubRequest}
                            className="px-6 py-2.5 bg-[#F8B416] hover:bg-[#E5A209] disabled:opacity-60 text-[#221F1F] rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 shrink-0"
                          >
                            {isSubmittingPubRequest ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {isSubmittingPubRequest
                                ? t('common.sending')
                                : isId
                                  ? 'Kirim Publikasi'
                                  : 'Send Publication'}
                            </span>
                          </button>
                        </div>
                      </form>
                    )}

                    {selectedPublication.relatedStorySlug && (
                      <div className="flex justify-end">
                        <EditorialLink
                          onClick={() => {
                            const slug = selectedPublication.relatedStorySlug;
                            setSelectedPublication(null);
                            if (slug) {
                              window.location.hash = `#/our-stories/${slug}`;
                            }
                          }}
                          arrow={true}
                          size="sm"
                          theme="dark"
                          className="text-[#1A242B] hover:text-[#177E8E] font-bold"
                        >
                          {isId ? 'Baca Kisah Lapangan Terkait' : 'Read Companion Field Story'}
                        </EditorialLink>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
              <EditorialLink
                onClick={handleClose}
                size="base"
                theme="dark"
                className="text-[#1A242B] hover:text-[#177E8E] font-bold"
              >
                ← {t('common.backToHome')}
              </EditorialLink>
            </div>
          </div>
        )}

        {/* Work / Programs Drawer */}
        {!selectedCmsStory && !selectedStory && !selectedFeaturedStory && !selectedVolunteerStory && activeDrawer === 'work' && (
          <div className="space-y-6">
            <h2 className="font-sans text-3xl sm:text-4xl text-[#1A242B] font-extrabold tracking-tight">
              {drawerContent?.work?.headline || (isId ? 'Karya & Metodologi Kami' : 'Our Work & Methodologies')}
            </h2>
            <p className="text-stone-600 text-base sm:text-lg leading-relaxed font-normal">
              {drawerContent?.work?.intro ||
                (isId
                  ? 'WIJNA memfasilitasi klaster program inti yang dirancang untuk memperkuat tenun perdamaian, kepedulian lingkungan, dan kolaborasi antargenerasi di seluruh kepulauan Indonesia.'
                  : 'WIJNA facilitates core program clusters designed to strengthen the fabric of peace, environmental care, and inter-generational collaboration across the Indonesian archipelago.')}
            </p>
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  window.location.hash = '#/our-work';
                  handleClose();
                }}
                className="px-6 py-3 bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {isId ? 'Buka Halaman Karya Kami Lengkap →' : 'Open Full Our Work Page →'}
              </button>
            </div>
          </div>
        )}

        {/* Contact / Give Peace a Chance — Color-Toned Interactive Accordion */}
        {!selectedCmsStory && !selectedStory && !selectedFeaturedStory && !selectedVolunteerStory && (activeDrawer === 'partner' || activeDrawer === 'contact') && (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Warm, Welcoming Intro */}
            <div className="border-l-4 border-[#F8B416] pl-5 py-1">
              <p className="text-stone-700 text-base sm:text-lg leading-relaxed font-medium max-w-4xl">
                {isId
                  ? 'Anda tidak harus mengubah dunia sendirian. Perubahan dapat dimulai dari hal sederhana: hadir, belajar dari sesama, berbagi apa yang Anda miliki, atau mempertemukan orang-orang. Ada banyak cara untuk membawa perbedaan—temukan cara yang paling tepat bagi Anda, dan jadilah bagian dari sesuatu yang lebih besar.'
                  : "You don't have to change the world on your own. Change can begin with something simple: showing up, learning from others, sharing what you have, or bringing people together. There are many ways to make a difference—find the one that feels right for you, and become part of something bigger."}
              </p>
            </div>

            {/* 5 Color-Toned Accordions — Full Title Font Size & Stay In-Place */}
            <div className="space-y-3.5">
              {/* ACCORDION 1: Give & Make a Difference — Deep Teal (#165B68) */}
              <div className="border border-[#165B68]/25 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordionId((prev) => (prev === 'give' ? null : 'give'))}
                  aria-expanded={openAccordionId === 'give'}
                  className="w-full relative bg-[#165B68] hover:bg-[#134E59] text-white p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer overflow-hidden"
                >
                  <div
                    className="absolute top-0 right-0 w-48 h-full pointer-events-none opacity-15"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={1} color="#FFFFFF" />
                  </div>
                  <div className="relative z-10">
                    <h2 className="font-sans text-lg sm:text-2xl font-extrabold tracking-tight text-white">
                      {t('drawer.givePeace.opt1Title')}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#FDE047] font-bold mt-0.5">
                      {isId ? 'Berikan Sebisa Anda. Hadirkan Perubahan.' : 'Give What You Can. Make a Difference.'}
                    </p>
                  </div>
                  <span className="relative z-10 w-9 h-9 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center shrink-0">
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-200 ${
                        openAccordionId === 'give' ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {openAccordionId === 'give' && (
                  <div className="bg-[#F3F8F9] p-5 sm:p-6 space-y-4 border-t border-[#165B68]/20">
                    {/* Intro Narrative */}
                    <div className="space-y-2 max-w-4xl">
                      <h3 className="font-sans text-lg sm:text-xl font-extrabold text-[#1A242B]">
                        {isId ? 'Berikan Sebisa Anda. Hadirkan Perubahan.' : 'Give What You Can. Make a Difference.'}
                      </h3>
                      <p className="text-sm text-stone-700 leading-relaxed">
                        {isId
                          ? 'Dukungan Anda membantu komunitas mengakses sumber daya, peluang, dan pendampingan yang mereka butuhkan untuk membangun masa depan yang lebih baik. Baik Anda ingin mendukung program yang sedang berjalan, membantu di tempat yang paling membutuhkan, atau memercayakan kami untuk mengarahkannya pada dampak terbesar, sepenuhnya berada di tangan Anda.'
                          : "Your support can help communities access the resources, opportunities, and support they need to build a better future. Whether you'd like to support a program we're already working on, help where it's needed most, or let us decide where your gift can make the greatest difference, it's entirely up to you."}
                      </p>
                    </div>

                    {/* Where would you like your gift to go? */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#165B68]">
                        {isId ? 'Ke mana Anda ingin menyalurkan dukungan?' : 'Where would you like your gift to go?'}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {[
                          {
                            value: 'Support a Program',
                            title: isId ? 'Dukung Sebuah Program' : 'Support a Program',
                            desc: isId
                              ? 'Pilih salah satu program kami yang sedang berjalan dan jadilah bagian dari kerja nyata di komunitas.'
                              : 'Choose one of our ongoing programs and be part of the work happening in communities.',
                          },
                          {
                            value: "Where It's Needed Most",
                            title: isId ? 'Di Tempat yang Paling Membutuhkan' : "Where It's Needed Most",
                            desc: isId
                              ? 'Belum yakin harus memilih yang mana? Serahkan kepada kami untuk menyalurkannya ke kebutuhan paling mendesak.'
                              : "Not sure where to give? Leave it to us. We'll direct your contribution to where it's needed most.",
                          },
                          {
                            value: 'Support Communities Directly',
                            title: isId ? 'Dukung Komunitas Secara Langsung' : 'Support Communities Directly',
                            desc: isId
                              ? 'Bantu menghadirkan dukungan praktis dan sumber daya langsung kepada warga dan komunitas dampingan kami.'
                              : 'Help bring practical support and resources directly to the people and communities we work with.',
                          },
                        ].map((dest) => {
                          const isSelected = selectedGiftDestination === dest.value;
                          return (
                            <button
                              key={dest.value}
                              type="button"
                              onClick={() => setSelectedGiftDestination(dest.value)}
                              className={`p-3.5 text-left border transition-colors cursor-pointer space-y-1 ${
                                isSelected
                                  ? 'bg-[#165B68] text-white border-[#165B68]'
                                  : 'bg-white text-[#221F1F] border-stone-200 hover:border-[#165B68]'
                              }`}
                            >
                              <div className="text-xs sm:text-sm font-extrabold flex items-center justify-between">
                                <span>{dest.title}</span>
                                {isSelected && <span className="text-[#FDE047]">✓</span>}
                              </div>
                              <p className={`text-xs leading-relaxed ${isSelected ? 'text-white/85' : 'text-stone-600'}`}>
                                {dest.desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Simple Toggle: One-Time vs Monthly */}
                    <div className="space-y-3 pt-2 border-t border-[#165B68]/15">
                      <div className="inline-flex p-1 bg-white border border-stone-200">
                        <button
                          type="button"
                          onClick={() => setGivingFrequency('one-time')}
                          className={`px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                            givingFrequency === 'one-time'
                              ? 'bg-[#165B68] text-white'
                              : 'text-[#221F1F] hover:text-[#177E8E]'
                          }`}
                        >
                          {isId ? 'Donasi Sekali' : 'One-Time Giving'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setGivingFrequency('monthly')}
                          className={`px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                            givingFrequency === 'monthly'
                              ? 'bg-[#165B68] text-white'
                              : 'text-[#221F1F] hover:text-[#177E8E]'
                          }`}
                        >
                          {isId ? 'Donasi Bulanan' : 'Monthly Giving'}
                        </button>
                      </div>

                      {givingFrequency === 'one-time' ? (
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap gap-2">
                            {['Rp100,000', 'Rp250,000', 'Rp500,000', 'Rp1,000,000', 'Other Amount'].map((amt) => {
                              const isSelected = selectedOneTimeAmount === amt;
                              const label = amt === 'Other Amount' && isId ? 'Nominal Lainnya' : amt;
                              return (
                                <button
                                  key={amt}
                                  type="button"
                                  onClick={() => setSelectedOneTimeAmount(amt)}
                                  className={`px-3.5 py-2 text-xs sm:text-sm font-extrabold border transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#F8B416] text-[#221F1F] border-[#F8B416]'
                                      : 'bg-white text-[#221F1F] border-stone-300 hover:border-[#165B68]'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                          {selectedOneTimeAmount === 'Other Amount' && (
                            <input
                              type="text"
                              value={customOneTimeAmount}
                              onChange={(e) => setCustomOneTimeAmount(e.target.value)}
                              placeholder={isId ? 'Masukkan nominal pilihan (mis. Rp750.000)' : 'Enter custom amount (e.g. Rp750,000)'}
                              className="w-full sm:w-80 bg-white border border-stone-300 px-3.5 py-2 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                            />
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                            {[
                              { label: isId ? 'Rp150.000/bln' : 'Rp150,000/mo', sub: isId ? '~Rp5.000/hari' : '~Rp5,000/day', value: 'Rp150,000/month (around Rp5,000/day)' },
                              { label: isId ? 'Rp300.000/bln' : 'Rp300,000/mo', sub: isId ? '~Rp10.000/hari' : '~Rp10,000/day', value: 'Rp300,000/month (around Rp10,000/day)' },
                              { label: isId ? 'Rp600.000/bln' : 'Rp600,000/mo', sub: isId ? '~Rp20.000/hari' : '~Rp20,000/day', value: 'Rp600,000/month (around Rp20,000/day)' },
                              { label: isId ? 'Rp1.500.000/bln' : 'Rp1,500,000/mo', sub: isId ? '~Rp50.000/hari' : '~Rp50,000/day', value: 'Rp1,500,000/month (around Rp50,000/day)' },
                              { label: isId ? 'Nominal Lainnya' : 'Other Amount', sub: isId ? 'Donasi fleksibel' : 'Flexible gift', value: 'Other Amount' },
                            ].map((item) => {
                              const isSelected = selectedMonthlyAmount === item.value;
                              return (
                                <button
                                  key={item.value}
                                  type="button"
                                  onClick={() => setSelectedMonthlyAmount(item.value)}
                                  className={`p-3 text-left border transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#F8B416] text-[#221F1F] border-[#F8B416]'
                                      : 'bg-white text-[#221F1F] border-stone-300 hover:border-[#165B68]'
                                  }`}
                                >
                                  <div className="text-xs sm:text-sm font-extrabold">{item.label}</div>
                                  <div className="text-[11px] opacity-80">{item.sub}</div>
                                </button>
                              );
                            })}
                          </div>
                          {selectedMonthlyAmount === 'Other Amount' && (
                            <input
                              type="text"
                              value={customMonthlyAmount}
                              onChange={(e) => setCustomMonthlyAmount(e.target.value)}
                              placeholder={isId ? 'Masukkan nominal bulanan (mis. Rp500.000/bulan)' : 'Enter monthly amount (e.g. Rp500,000/month)'}
                              className="w-full sm:w-80 bg-white border border-stone-300 px-3.5 py-2 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Auto-Email Submission Form for Give & Make a Difference */}
                    <form
                      onSubmit={(e) => handleAccordionSubmit(e, 'give')}
                      className="pt-4 border-t border-[#165B68]/15 space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
                        <span className="font-extrabold uppercase tracking-wider text-[#165B68]">
                          {isId ? 'Lengkapi Rincian Dukungan Anda' : 'Complete Your Gift Details'}
                        </span>
                        <span className="font-medium text-stone-600">
                          {selectedGiftDestination} · {givingFrequency === 'one-time' ? (isId ? 'Sekali' : 'One-Time') : (isId ? 'Bulanan' : 'Monthly')} ·{' '}
                          <strong className="text-[#165B68]">{resolvedGiveAmount}</strong>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          required
                          placeholder={`${t('drawer.form.name')} *`}
                          value={accordionForms.give.name}
                          onChange={(e) => updateAccordionField('give', 'name', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68]"
                        />
                        <input
                          type="email"
                          required
                          placeholder={`${t('drawer.form.email')} *`}
                          value={accordionForms.give.email}
                          onChange={(e) => updateAccordionField('give', 'email', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68]"
                        />
                        <input
                          type="tel"
                          placeholder={t('drawer.form.phone')}
                          value={accordionForms.give.phone}
                          onChange={(e) => updateAccordionField('give', 'phone', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68]"
                        />
                      </div>

                      <textarea
                        rows={2}
                        placeholder={
                          isId
                            ? 'Catatan tambahan atau program tertentu yang ingin Anda dukung...'
                            : 'Optional note or specific program you would like to support...'
                        }
                        value={accordionForms.give.message}
                        onChange={(e) => updateAccordionField('give', 'message', e.target.value)}
                        className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68] resize-y"
                      />

                      {renderAccordionStatus('give')}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-stone-500 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#165B68]" />
                          {isId ? 'Terkirim otomatis melalui email ke Kantor WIJNA' : 'Automatically sent via email to WIJNA Office'}
                        </span>
                        <button
                          type="submit"
                          disabled={dispatchStatus.give.submitting}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#165B68] hover:bg-[#124B56] disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          {dispatchStatus.give.submitting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              {t('common.sending')}
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              {isId ? 'Kirim Komitmen Dukungan' : 'Submit Gift Commitment'}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* ACCORDION 2: Partner for a Better Future — Ocean Teal (#177E8E) */}
              <div className="border border-[#177E8E]/25 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordionId((prev) => (prev === 'partner' ? null : 'partner'))}
                  aria-expanded={openAccordionId === 'partner'}
                  className="w-full relative bg-[#177E8E] hover:bg-[#146D7B] text-white p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer overflow-hidden"
                >
                  <div
                    className="absolute top-0 right-0 w-48 h-full pointer-events-none opacity-15"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={2} color="#FFFFFF" />
                  </div>
                  <div className="relative z-10">
                    <h2 className="font-sans text-lg sm:text-2xl font-extrabold tracking-tight text-white">
                      {t('drawer.givePeace.opt2Title')}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#FDE047] font-bold mt-0.5">
                      {isId
                        ? 'Wujudkan nilai menjadi aksi nyata. Ciptakan dampak bersama.'
                        : 'Turn your values into action. Create impact together.'}
                    </p>
                  </div>
                  <span className="relative z-10 w-9 h-9 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center shrink-0">
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-200 ${
                        openAccordionId === 'partner' ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {openAccordionId === 'partner' && (
                  <div className="bg-[#F2F9FA] p-5 sm:p-6 space-y-5 border-t border-[#177E8E]/20">
                    <div className="space-y-2.5 text-sm text-stone-700 leading-relaxed max-w-4xl">
                      <p>
                        {isId
                          ? 'Perubahan yang bermakna membutuhkan kolaborasi. Dengan menyatukan sumber daya, keahlian, dan komitmen bersama, kita dapat merespons tantangan sosial dan lingkungan dengan cara yang melahirkan nilai berkelanjutan.'
                          : 'Meaningful change takes collaboration. By bringing together resources, expertise, and shared commitments, we can respond to social and environmental challenges in ways that create lasting value.'}
                      </p>
                      <p>
                        {isId
                          ? 'Baik Anda mewakili perusahaan, institusi, yayasan, maupun organisasi, terbuka peluang untuk membangun kemitraan strategis dan inisiatif Tanggung Jawab Sosial Perusahaan (CSR) yang melampaui kontribusi sesaat—bekerja bersama dalam bina damai, aksi iklim, respons kemanusiaan, ketangguhan komunitas, dan pembangunan yang dipimpin warga lokal.'
                          : 'Whether you represent a company, institution, foundation, or organization, there are opportunities to build strategic partnerships and Corporate Social Responsibility (CSR) initiatives that go beyond one-time contributions—working together in peacebuilding, climate action, humanitarian response, community resilience, and locally led development.'}
                      </p>
                      <p className="font-extrabold text-[#165B68]">
                        {isId
                          ? 'Mari ubah nilai-nilai bersama menjadi aksi praktis dan kemitraan yang membawa perubahan jangka panjang.'
                          : "Let's turn shared values into practical action and partnerships that make a lasting difference."}
                      </p>
                    </div>

                    {/* Auto-Email Submission Form for Partner for a Better Future */}
                    <form
                      onSubmit={(e) => handleAccordionSubmit(e, 'partner')}
                      className="pt-4 border-t border-[#177E8E]/20 space-y-3.5"
                    >
                      <span className="block text-xs font-extrabold uppercase tracking-wider text-[#177E8E]">
                        {isId ? 'Mulai Percakapan Kemitraan' : 'Start a Partnership Conversation'}
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <input
                          type="text"
                          required
                          placeholder={`${t('drawer.form.name')} *`}
                          value={accordionForms.partner.name}
                          onChange={(e) => updateAccordionField('partner', 'name', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#177E8E]"
                        />
                        <input
                          type="text"
                          required
                          placeholder={isId ? 'Organisasi / Perusahaan *' : 'Organization / Company *'}
                          value={accordionForms.partner.organization}
                          onChange={(e) => updateAccordionField('partner', 'organization', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#177E8E]"
                        />
                        <input
                          type="email"
                          required
                          placeholder={`${t('drawer.form.email')} *`}
                          value={accordionForms.partner.email}
                          onChange={(e) => updateAccordionField('partner', 'email', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#177E8E]"
                        />
                        <input
                          type="tel"
                          placeholder={t('drawer.form.phone')}
                          value={accordionForms.partner.phone}
                          onChange={(e) => updateAccordionField('partner', 'phone', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#177E8E]"
                        />
                      </div>

                      <textarea
                        rows={3}
                        required
                        placeholder={
                          isId
                            ? 'Ceritakan tujuan kemitraan atau CSR Anda serta bagaimana kita dapat berkolaborasi *'
                            : 'Tell us about your partnership or CSR goals and how we can collaborate *'
                        }
                        value={accordionForms.partner.message}
                        onChange={(e) => updateAccordionField('partner', 'message', e.target.value)}
                        className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#177E8E] resize-y"
                      />

                      {renderAccordionStatus('partner')}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-stone-500 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#177E8E]" />
                          {isId ? 'Terkirim otomatis melalui email ke Kantor WIJNA' : 'Automatically sent via email to WIJNA Office'}
                        </span>
                        <button
                          type="submit"
                          disabled={dispatchStatus.partner.submitting}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#177E8E] hover:bg-[#136A78] disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          {dispatchStatus.partner.submitting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              {t('common.sending')}
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              {isId ? 'Kirim Pesan Kemitraan' : 'Send Partnership Inquiry'}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* ACCORDION 3: Become a Community Campaigner — Warm Olive Green (#5E7432) */}
              <div className="border border-[#5E7432]/25 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordionId((prev) => (prev === 'campaigner' ? null : 'campaigner'))}
                  aria-expanded={openAccordionId === 'campaigner'}
                  className="w-full relative bg-[#5E7432] hover:bg-[#4F6329] text-white p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer overflow-hidden"
                >
                  <div
                    className="absolute top-0 right-0 w-48 h-full pointer-events-none opacity-15"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={3} color="#FFFFFF" />
                  </div>
                  <div className="relative z-10">
                    <h2 className="font-sans text-lg sm:text-2xl font-extrabold tracking-tight text-white">
                      {t('drawer.givePeace.opt3Title')}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#FDE047] font-bold mt-0.5">
                      {isId
                        ? 'Suara Anda berarti. Komunitas Anda dapat menghadirkan perubahan.'
                        : 'Your voice matters. Your community can make a difference.'}
                    </p>
                  </div>
                  <span className="relative z-10 w-9 h-9 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center shrink-0">
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-200 ${
                        openAccordionId === 'campaigner' ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {openAccordionId === 'campaigner' && (
                  <div className="bg-[#F7F9F3] p-5 sm:p-6 space-y-5 border-t border-[#5E7432]/20">
                    <div className="space-y-2.5 text-sm text-stone-700 leading-relaxed max-w-4xl">
                      <p>
                        {isId
                          ? 'Anda tidak perlu menjadi organisasi besar untuk menciptakan perubahan bermakna. Terkadang, yang dibutuhkan hanyalah satu gagasan dan beberapa orang yang bersedia mewujudkannya. Ajak teman, rekan kerja, jejaring, atau komunitas Anda mendukung kepedulian bersama—mulai inisiatif penggalangan dana, selenggarakan kampanye sosial, atau ubah kegelisahan bersama menjadi aksi kolektif.'
                          : "You don't need to be a large organization to create meaningful change. Sometimes, all it takes is one idea and a few people willing to make it happen. Bring your friends, colleagues, networks, or community together to support a cause you care about—start a fundraising initiative, organize a social campaign, or turn a shared concern into collective action."}
                      </p>
                      <p>
                        {isId
                          ? 'Anda tidak harus memikirkannya sendirian. Kami dapat mendampingi Anda dengan ide kampanye, materi kreatif, komunikasi, dan promosi untuk membantu mewujudkan inisiatif Anda.'
                          : "You don't have to figure it all out alone. We can support you with campaign ideas, creative materials, communication, and promotion to help bring your initiative to life."}
                      </p>
                      <p className="font-extrabold text-[#4F6329]">
                        {isId
                          ? 'Mulai dari lingkaran Anda. Inspirasi sesama. Biarkan aksi kolektif Anda menjangkau lebih luas.'
                          : 'Start with your circle. Inspire others. Let your collective action reach further.'}
                      </p>
                    </div>

                    {/* Auto-Email Submission Form for Become a Community Campaigner */}
                    <form
                      onSubmit={(e) => handleAccordionSubmit(e, 'campaigner')}
                      className="pt-4 border-t border-[#5E7432]/20 space-y-3.5"
                    >
                      <span className="block text-xs font-extrabold uppercase tracking-wider text-[#4F6329]">
                        {isId ? 'Bagikan Ide Kampanye Komunitas Anda' : 'Share Your Community Campaign Idea'}
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <input
                          type="text"
                          required
                          placeholder={`${t('drawer.form.name')} *`}
                          value={accordionForms.campaigner.name}
                          onChange={(e) => updateAccordionField('campaigner', 'name', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#5E7432]"
                        />
                        <input
                          type="email"
                          required
                          placeholder={`${t('drawer.form.email')} *`}
                          value={accordionForms.campaigner.email}
                          onChange={(e) => updateAccordionField('campaigner', 'email', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#5E7432]"
                        />
                        <input
                          type="text"
                          placeholder={isId ? 'Komunitas / Jejaring (Opsional)' : 'Community / Network (Optional)'}
                          value={accordionForms.campaigner.organization}
                          onChange={(e) => updateAccordionField('campaigner', 'organization', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#5E7432]"
                        />
                        <input
                          type="tel"
                          placeholder={t('drawer.form.phone')}
                          value={accordionForms.campaigner.phone}
                          onChange={(e) => updateAccordionField('campaigner', 'phone', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#5E7432]"
                        />
                      </div>

                      <textarea
                        rows={3}
                        required
                        placeholder={
                          isId
                            ? 'Ceritakan ide penggalangan dana atau kampanye sosial Anda *'
                            : 'Describe your fundraising or social campaign idea *'
                        }
                        value={accordionForms.campaigner.message}
                        onChange={(e) => updateAccordionField('campaigner', 'message', e.target.value)}
                        className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#5E7432] resize-y"
                      />

                      {renderAccordionStatus('campaigner')}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-stone-500 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#5E7432]" />
                          {isId ? 'Terkirim otomatis melalui email ke Kantor WIJNA' : 'Automatically sent via email to WIJNA Office'}
                        </span>
                        <button
                          type="submit"
                          disabled={dispatchStatus.campaigner.submitting}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#5E7432] hover:bg-[#4C5F27] disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          {dispatchStatus.campaigner.submitting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              {t('common.sending')}
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              {isId ? 'Kirim Gagasan Kampanye' : 'Send Campaigner Inquiry'}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* ACCORDION 4: Peace & Community Learning — Warm Marigold Gold (#F8B416) */}
              <div className="border border-[#F8B416]/50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordionId((prev) => (prev === 'learning' ? null : 'learning'))}
                  aria-expanded={openAccordionId === 'learning'}
                  className="w-full relative bg-[#F8B416] hover:bg-[#E8A610] text-[#1A242B] p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer overflow-hidden"
                >
                  <div
                    className="absolute top-0 right-0 w-48 h-full pointer-events-none opacity-15"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={1} color="#165B68" />
                  </div>
                  <div className="relative z-10">
                    <h2 className="font-sans text-lg sm:text-2xl font-extrabold tracking-tight text-[#1A242B]">
                      {t('drawer.givePeace.opt4Title')}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#165B68] font-extrabold mt-0.5">
                      {isId ? 'Melampaui Ruang Kelas. Menyatu Bersama Komunitas.' : 'Beyond the Classroom. Into the Community.'}
                    </p>
                  </div>
                  <span className="relative z-10 w-9 h-9 rounded-full bg-[#165B68] text-white flex items-center justify-center shrink-0">
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-200 ${
                        openAccordionId === 'learning' ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {openAccordionId === 'learning' && (
                  <div className="bg-[#FFFDF7] p-5 sm:p-6 space-y-3.5 border-t border-[#F8B416]/40">
                    <div className="space-y-2 max-w-4xl">
                      <p className="text-sm text-stone-700 leading-relaxed">
                        {isId
                          ? 'Sebagian pelajaran paling bermakna terjadi di luar buku teks dan ruang kelas. Temukan perspektif baru melalui pengalaman nyata, perjumpaan bermakna, dan percakapan dengan orang-orang dari beragam latar belakang. Dirancang untuk sekolah, universitas, dan lembaga pendidikan, pengalaman belajar ini menghubungkan perdamaian, keberagaman, iklim, dan aksi kemanusiaan dengan kehidupan sehari-hari.'
                          : 'Some of the most meaningful lessons happen beyond textbooks and classrooms. Discover new perspectives through real experiences, meaningful encounters, and conversations with people from diverse backgrounds. Designed for schools, universities, and educational institutions, these learning experiences connect peace, diversity, climate, and humanitarian action with everyday life.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {[
                        {
                          value: 'Peace Learning Tours & Field Visits',
                          title: isId ? 'Tur Belajar Damai & Kunjungan Lapangan' : 'Peace Learning Tours & Field Visits',
                          desc: isId
                            ? 'Temukan bagaimana komunitas menavigasi konflik, membangun kepercayaan, dan mempraktikkan perdamaian.'
                            : 'Discover how communities navigate conflict, build trust, and put peace into practice.',
                        },
                        {
                          value: 'Intercultural & Interfaith Dialogue',
                          title: isId ? 'Dialog Antarbudaya & Lintas Iman' : 'Intercultural & Interfaith Dialogue',
                          desc: isId
                            ? 'Terhubung dengan orang-orang dari beragam latar belakang, keyakinan, dan sudut pandang melalui percakapan terbuka.'
                            : 'Connect with people from different backgrounds, beliefs, and perspectives through open conversations.',
                        },
                        {
                          value: 'Community Immersion & Experiential Learning',
                          title: isId ? 'Imersi Komunitas & Pembelajaran Berbasis Pengalaman' : 'Community Immersion & Experiential Learning',
                          desc: isId
                            ? 'Belajar langsung dari pengetahuan lokal, pengalaman komunitas, dan realitas keseharian warga.'
                            : 'Learn directly from local knowledge, community experiences, and everyday realities.',
                        },
                        {
                          value: 'Peacebuilding Workshops',
                          title: isId ? 'Lokakarya Bina Damai' : 'Peacebuilding Workshops',
                          desc: isId
                            ? 'Kembangkan keterampilan praktis dalam dialog, transformasi konflik, dan penguatan kohesi sosial sehari-hari.'
                            : 'Develop practical skills in dialogue, conflict transformation, and strengthening social cohesion in daily life.',
                        },
                      ].map((item) => {
                        const isSelected = selectedLearningTopic === item.value;
                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => setSelectedLearningTopic(item.value)}
                            className={`p-3.5 text-left border transition-colors cursor-pointer space-y-1 ${
                              isSelected
                                ? 'bg-[#165B68] text-white border-[#165B68]'
                                : 'bg-white text-[#221F1F] border-stone-200 hover:border-[#F8B416]'
                            }`}
                          >
                            <div className="text-xs sm:text-sm font-extrabold">{item.title}</div>
                            <p className={`text-xs leading-relaxed ${isSelected ? 'text-white/85' : 'text-stone-600'}`}>
                              {item.desc}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-xs sm:text-sm font-extrabold text-[#165B68]">
                      {isId
                        ? 'Pengalaman belajar dapat disesuaikan dengan kurikulum, tujuan pembelajaran, dan kebutuhan institusi Anda.'
                        : 'Learning experiences can be tailored to your curriculum, learning objectives, and institutional needs.'}
                    </p>

                    {/* Auto-Email Submission Form for Peace & Community Learning */}
                    <form
                      onSubmit={(e) => handleAccordionSubmit(e, 'learning')}
                      className="pt-4 border-t border-[#F8B416]/40 space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
                        <span className="font-extrabold uppercase tracking-wider text-[#165B68]">
                          {isId ? 'Ajukan Program Pembelajaran' : 'Request a Learning Program'}
                        </span>
                        <span>
                          {isId ? 'Fokus Terpilih:' : 'Selected Focus:'}{' '}
                          <strong className="text-[#165B68]">{selectedLearningTopic}</strong>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <input
                          type="text"
                          required
                          placeholder={`${t('drawer.form.name')} *`}
                          value={accordionForms.learning.name}
                          onChange={(e) => updateAccordionField('learning', 'name', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68]"
                        />
                        <input
                          type="text"
                          required
                          placeholder={isId ? 'Sekolah / Universitas / Institusi *' : 'School / University / Institution *'}
                          value={accordionForms.learning.organization}
                          onChange={(e) => updateAccordionField('learning', 'organization', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68]"
                        />
                        <input
                          type="email"
                          required
                          placeholder={`${t('drawer.form.email')} *`}
                          value={accordionForms.learning.email}
                          onChange={(e) => updateAccordionField('learning', 'email', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68]"
                        />
                        <input
                          type="tel"
                          placeholder={t('drawer.form.phone')}
                          value={accordionForms.learning.phone}
                          onChange={(e) => updateAccordionField('learning', 'phone', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68]"
                        />
                      </div>

                      <textarea
                        rows={2}
                        placeholder={
                          isId
                            ? 'Bagikan perkiraan jumlah peserta, jadwal yang diinginkan, atau tujuan pembelajaran...'
                            : 'Share estimated group size, preferred dates, or learning objectives...'
                        }
                        value={accordionForms.learning.message}
                        onChange={(e) => updateAccordionField('learning', 'message', e.target.value)}
                        className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68] resize-y"
                      />

                      {renderAccordionStatus('learning')}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-stone-500 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#165B68]" />
                          {isId ? 'Terkirim otomatis melalui email ke Kantor WIJNA' : 'Automatically sent via email to WIJNA Office'}
                        </span>
                        <button
                          type="submit"
                          disabled={dispatchStatus.learning.submitting}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#165B68] hover:bg-[#124B56] disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          {dispatchStatus.learning.submitting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              {t('common.sending')}
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              {isId ? 'Kirim Permintaan Pembelajaran' : 'Send Learning Inquiry'}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* ACCORDION 5: Join Events & Social Campaigns — Deep Slate Teal (#104651) */}
              <div className="border border-[#104651]/25 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenAccordionId((prev) => (prev === 'events' ? null : 'events'))}
                  aria-expanded={openAccordionId === 'events'}
                  className="w-full relative bg-[#104651] hover:bg-[#0C3841] text-white p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer overflow-hidden"
                >
                  <div
                    className="absolute top-0 right-0 w-48 h-full pointer-events-none opacity-15"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={2} color="#FFFFFF" />
                  </div>
                  <div className="relative z-10">
                    <h2 className="font-sans text-lg sm:text-2xl font-extrabold tracking-tight text-white">
                      {t('drawer.givePeace.opt5Title')}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#FDE047] font-bold mt-0.5">
                      {isId
                        ? 'Bertemu Sesama. Berbagi Gagasan. Jadi Bagian dari Sesuatu yang Lebih Besar.'
                        : 'Meet People. Share Ideas. Be Part of Something Bigger.'}
                    </p>
                  </div>
                  <span className="relative z-10 w-9 h-9 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center shrink-0">
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-200 ${
                        openAccordionId === 'events' ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {openAccordionId === 'events' && (
                  <div className="bg-[#F3F7F8] p-5 sm:p-6 space-y-5 border-t border-[#104651]/20">
                    <div className="space-y-2.5 text-sm text-stone-700 leading-relaxed max-w-4xl">
                      <p>
                        {isId
                          ? 'Terkadang, menghadirkan perubahan dimulai cukup dengan hadir. Bergabunglah dalam acara publik, kampanye sosial, kegiatan penggalangan dana, dan inisiatif komunitas yang mempertemukan orang-orang di sekitar isu yang penting.'
                          : 'Sometimes, making a difference begins with simply showing up. Join public events, social campaigns, fundraising activities, and community initiatives that bring people together around causes that matter.'}
                      </p>
                      <p>
                        {isId
                          ? 'Temui orang-orang baru, bertukar gagasan, temukan perspektif segar, dan dapatkan kesempatan mengubah kepedulian Anda menjadi aksi nyata. Baik Anda datang untuk belajar, menjadi relawan, berkontribusi, maupun sekadar terhubung, selalu ada ruang untuk Anda.'
                          : "Meet new people, exchange ideas, discover new perspectives, and find opportunities to turn your concerns into action. Whether you come to learn, volunteer, contribute, or simply connect, there's a place for you."}
                      </p>
                      <p className="font-extrabold text-[#104651]">
                        {isId
                          ? 'Karena dunia yang lebih baik tidak dibangun oleh segelintir orang yang melakukan segalanya—dunia yang lebih baik tumbuh ketika semakin banyak orang memilih berbuat sesuatu bersama.'
                          : "Because a better world isn't built by a few people doing everything. It grows when more people choose to do something together."}
                      </p>
                    </div>

                    {/* Auto-Email Submission Form for Join Events & Social Campaigns */}
                    <form
                      onSubmit={(e) => handleAccordionSubmit(e, 'events')}
                      className="pt-4 border-t border-[#104651]/20 space-y-3.5"
                    >
                      <span className="block text-xs font-extrabold uppercase tracking-wider text-[#104651]">
                        {isId ? 'Daftarkan Minat Anda untuk Acara Mendatang' : 'Register Your Interest for Upcoming Events'}
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <input
                          type="text"
                          required
                          placeholder={`${t('drawer.form.name')} *`}
                          value={accordionForms.events.name}
                          onChange={(e) => updateAccordionField('events', 'name', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#104651]"
                        />
                        <input
                          type="email"
                          required
                          placeholder={`${t('drawer.form.email')} *`}
                          value={accordionForms.events.email}
                          onChange={(e) => updateAccordionField('events', 'email', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#104651]"
                        />
                        <input
                          type="text"
                          placeholder={isId ? 'Kota / Lokasi (Opsional)' : 'City / Location (Optional)'}
                          value={accordionForms.events.location}
                          onChange={(e) => updateAccordionField('events', 'location', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#104651]"
                        />
                        <input
                          type="tel"
                          placeholder={t('drawer.form.phone')}
                          value={accordionForms.events.phone}
                          onChange={(e) => updateAccordionField('events', 'phone', e.target.value)}
                          className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#104651]"
                        />
                      </div>

                      <textarea
                        rows={2}
                        placeholder={
                          isId
                            ? 'Bagaimana Anda ingin bergabung? (mis. dialog publik, relawan, kampanye sosial)...'
                            : 'How would you like to join? (e.g., public dialogue, volunteer, social campaign)...'
                        }
                        value={accordionForms.events.message}
                        onChange={(e) => updateAccordionField('events', 'message', e.target.value)}
                        className="w-full bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#104651] resize-y"
                      />

                      {renderAccordionStatus('events')}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-stone-500 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#104651]" />
                          {isId ? 'Terkirim otomatis melalui email ke Kantor WIJNA' : 'Automatically sent via email to WIJNA Office'}
                        </span>
                        <button
                          type="submit"
                          disabled={dispatchStatus.events.submitting}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#104651] hover:bg-[#0B353E] disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          {dispatchStatus.events.submitting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              {t('common.sending')}
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              {isId ? 'Daftarkan Minat' : 'Register Interest'}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Full-Bleed Banner on Give Peace a Chance Page */}
      {isGivePeaceView && (
        <section className="relative py-10 sm:py-12 bg-[#1B313B] text-white overflow-hidden">
          <div
            className="absolute top-0 right-0 w-[40%] h-full pointer-events-none opacity-14"
            aria-hidden="true"
          >
            <SymmetricalPattern variant={2} color="#FFFFFF" />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-3.5">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#F8B416] block">
              {isId ? 'BERSAMA, MARI BERI KEDAMAIAN KESEMPATAN.' : "TOGETHER, LET'S GIVE PEACE A CHANCE."}
            </span>
            <h3 className="font-sans text-xl sm:text-3xl text-white font-extrabold leading-[1.1] tracking-tight">
              {isId ? 'Tetap Terhubung!' : 'Stay Connected!'}
            </h3>
            <p className="text-white/85 text-xs sm:text-sm font-normal leading-relaxed max-w-2xl mx-auto">
              {isId
                ? 'Kami ingin terus menjaga Anda terhubung dengan karya yang kita lakukan bersama. Setiap enam bulan, kami membagikan buletin berisi kabar terbaru dari inisiatif bina damai kami, kisah dan sudut pandang dari komunitas serta mitra dampingan, dan perkembangan dampak jangka panjang dari upaya bersama membangun masyarakat yang lebih damai, inklusif, dan adil.'
                : "We'd love to keep you connected to the work we're doing together. Every six months, we'll share a newsletter featuring updates from our peacebuilding initiatives, stories and perspectives from the communities and partners we work alongside, and the progress and lasting impact of our shared efforts to build more peaceful, inclusive, and just communities."}
            </p>
            <p className="text-white/85 text-xs sm:text-sm font-normal leading-relaxed max-w-2xl mx-auto">
              {isId
                ? 'Dukungan Anda memungkinkan karya ini terwujud. Terima kasih telah berdiri bersama kami dan menjadi bagian dari upaya bersama menciptakan masa depan yang lebih damai dan setara.'
                : 'Your support helps make this work possible. Thank you for standing with us and being part of a shared effort to create a more peaceful and equitable future.'}
            </p>

            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-wrap items-center justify-center gap-3 pt-2 max-w-xl mx-auto"
            >
              <input
                type="email"
                required
                placeholder={isId ? 'Masukkan alamat email Anda...' : 'Enter your email address...'}
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="w-full sm:w-64 px-4 py-2.5 rounded-full bg-white/10 border border-white/25 text-white placeholder:text-white/60 text-xs focus:outline-none focus:border-[#F8B416]"
              />
              <button
                type="submit"
                disabled={dispatchStatus.newsletter.submitting}
                className="px-6 py-2.5 bg-[#F8B416] hover:bg-[#E5A209] disabled:opacity-60 text-[#221F1F] rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {dispatchStatus.newsletter.submitting
                  ? t('common.sending')
                  : isId
                    ? 'Tetap Terhubung →'
                    : 'Stay Connected →'}
              </button>
            </form>

            {dispatchStatus.newsletter.error && (
              <p className="text-xs text-red-300 font-medium">{dispatchStatus.newsletter.error}</p>
            )}
            {dispatchStatus.newsletter.result && (
              <p className="text-xs text-[#FDE047] font-semibold">
                {dispatchStatus.newsletter.result.emailSent
                  ? isId
                    ? `Berlangganan berhasil! Konfirmasi terkirim otomatis ke ${dispatchStatus.newsletter.result.recipientEmail}.`
                    : `Subscribed! Confirmation sent automatically to ${dispatchStatus.newsletter.result.recipientEmail}.`
                  : isId
                    ? `Terima kasih! Langganan Anda telah dicatat untuk ${dispatchStatus.newsletter.result.recipientEmail}.`
                    : `Thank you! Your subscription has been recorded for ${dispatchStatus.newsletter.result.recipientEmail}.`}
              </p>
            )}
          </div>
        </section>
      )}
    </section>
  );
};
