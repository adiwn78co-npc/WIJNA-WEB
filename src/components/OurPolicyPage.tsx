import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, FileText, Loader2, Mail, Send, ShieldCheck, X } from 'lucide-react';
import { ActiveDrawer } from '../types';
import { SymmetricalPattern } from './SymmetricalPattern';
import { EditorialLink } from './EditorialLink';
import { useCms } from '../context/CmsContext';
import { PolicyCategoryId, PolicyDocumentRecord } from '../types/siteContent';

import safeguardingCoverImg from '../assets/images/policy_safeguarding_community_1796104913185.webp';
import governanceEthicsCoverImg from '../assets/images/policy_ethics_governance_1796104914770.webp';
import dataStorytellingCoverImg from '../assets/images/policy_data_storytelling_1796104915379.webp';
import environmentCoverImg from '../assets/images/policy_environment_nature_1796104916183.webp';
import pseahWorkshopCoverImg from '../assets/images/fbp_capacity_safeguarding_1796100889516.webp';
import communityFeedbackCoverImg from '../assets/images/wijna_local_partnership_1795341858747.webp';
import antiFraudCoverImg from '../assets/images/pillar_project_quality_1794491973790.webp';
import volunteerSafetyCoverImg from '../assets/images/gsl_friendship_golden_hour_1795425486324.webp';

interface OurPolicyPageProps {
  onBackToHome: () => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
}

type PolicyCategory = 'all' | PolicyCategoryId;

const POLICY_ASSET_MAP: Record<string, string> = {
  'asset:policy-safeguarding': safeguardingCoverImg,
  'asset:policy-pseah': pseahWorkshopCoverImg,
  'asset:policy-governance': governanceEthicsCoverImg,
  'asset:policy-antifraud': antiFraudCoverImg,
  'asset:policy-cfm': communityFeedbackCoverImg,
  'asset:policy-data': dataStorytellingCoverImg,
  'asset:policy-environment': environmentCoverImg,
  'asset:policy-volunteer': volunteerSafetyCoverImg,
};

const resolvePolicyCover = (src: string): string => POLICY_ASSET_MAP[src] || src;

export const OurPolicyPage: React.FC<OurPolicyPageProps> = ({
  onBackToHome,
  onOpenDrawer,
}) => {
  const { siteContent } = useCms();
  const policiesBundle = siteContent.policies;

  const [selectedCategory, setSelectedCategory] = useState<PolicyCategory>('all');
  const [selectedPolicy, setSelectedPolicy] = useState<PolicyDocumentRecord | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [requestName, setRequestName] = useState('');
  const [requestOrg, setRequestOrg] = useState('');
  const [requestEmail, setRequestEmail] = useState('');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);

  const activePolicies = useMemo(
    () =>
      [...(policiesBundle.policies || [])]
        .filter((p) => p.is_active !== false)
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
        .map((p) => ({
          ...p,
          coverImage: resolvePolicyCover(p.coverImage),
        })),
    [policiesBundle.policies]
  );

  const filteredPolicies = useMemo(() => {
    if (selectedCategory === 'all') return activePolicies;
    return activePolicies.filter((p) => p.category === selectedCategory);
  }, [activePolicies, selectedCategory]);

  useEffect(() => {
    if (!selectedPolicy) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPolicy(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedPolicy]);

  const handleOpenPolicyModal = (policy: PolicyDocumentRecord) => {
    setSelectedPolicy(policy);
    setEmailSentTo(null);
    setRequestError(null);
    setRequestName('');
    setRequestOrg('');
    setRequestEmail('');
  };

  const handleRequestPolicyByEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestEmail.trim() || !selectedPolicy) return;
    setIsSubmittingRequest(true);
    setRequestError(null);

    try {
      const res = await fetch('/api/inquiries/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryKey: 'policy-request',
          name: requestName.trim() || 'Policy Document Requester',
          email: requestEmail.trim(),
          organization: requestOrg.trim(),
          message: `Requested full copy of ${selectedPolicy.code}: ${selectedPolicy.documentTitle}`,
          details: {
            'Policy Code': selectedPolicy.code,
            'Document Title': selectedPolicy.documentTitle,
            'Effective Date': selectedPolicy.dateEffective,
            'Edition Info': `${selectedPolicy.pageCount} pages · ${selectedPolicy.fileSize}`,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Unable to submit your policy request. Please try again.');
      }
      setEmailSentTo(requestEmail.trim());
    } catch (err: any) {
      setRequestError(err?.message || 'Unable to submit your policy request right now.');
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  return (
    <div
      id="our-policy-page"
      className="min-h-screen bg-white text-[#221F1F] font-sans selection:bg-[#27A5BD] selection:text-white pt-24 sm:pt-28 pb-16 sm:pb-24"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 space-y-12">
        {/* Top Page Intro Header (Matching Impact & Publications Page) */}
        <div className="max-w-4xl">
          <span className="text-xs font-extrabold tracking-[0.18em] text-[#177E8E] uppercase block mb-2">
            {policiesBundle.settings.hero_eyebrow}
          </span>
          <h1 className="font-sans text-3xl sm:text-4xl lg:text-[44px] text-[#1A242B] font-extrabold leading-[1.08] tracking-tight mb-4">
            {policiesBundle.settings.hero_title}
          </h1>
          <p className="text-stone-600 text-base sm:text-lg leading-relaxed font-normal">
            {policiesBundle.settings.hero_description}
          </p>
        </div>

        {/* Sharp Editorial Commitment Strip with Signature Batik Pattern */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-white/15 bg-[#165B68] text-white relative overflow-hidden">
          <div
            className="absolute top-0 right-0 w-[35%] h-full pointer-events-none opacity-12"
            aria-hidden="true"
          >
            <SymmetricalPattern variant={2} color="#FFFFFF" />
          </div>
          {(policiesBundle.stats || []).map((stat) => (
            <div key={stat.id} className="p-6 sm:p-8 relative z-10">
              <div className="font-sans text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F8B416] mb-1">
                {stat.value}
                {stat.suffix}
              </div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-white">
                {stat.label}
              </div>
              <div className="text-xs text-white/75 font-normal mt-1">{stat.sublabel}</div>
            </div>
          ))}
        </div>

        {/* ========================================================= */}
        {/* POLICY DIRECTORY: Matching Publications Cover Card Grid   */}
        {/* ========================================================= */}
        <div className="pt-10 border-t border-stone-200">
          {/* Section Header + Category Filter Tabs */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-3xl space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#177E8E]">
                {policiesBundle.settings.library_eyebrow}
              </div>
              <h2 className="font-sans text-3xl sm:text-4xl text-[#1A242B] font-extrabold leading-[1.08] tracking-tight">
                {policiesBundle.settings.library_title}
              </h2>
              <p className="text-base text-stone-600 font-normal leading-relaxed">
                {policiesBundle.settings.library_description}
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none shrink-0">
              {(
                [
                  { id: 'all', label: 'All Policies' },
                  { id: 'safeguarding', label: 'Safeguarding & Protection' },
                  { id: 'governance', label: 'Governance & Ethics' },
                  { id: 'operations', label: 'Operations & Data' },
                ] as const
              ).map((tab) => {
                const isSelected = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedCategory(tab.id)}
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

          {/* 4-Column Sharp Rectangular Policy Cover Grid (Exact Match to Publications Page) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredPolicies.map((policy) => (
              <article
                key={policy.id}
                onClick={() => handleOpenPolicyModal(policy)}
                className="bg-white border border-stone-200 hover:border-[#177E8E] transition-colors flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  {/* Sharp Rectangular Cover Container */}
                  <div className="aspect-[3/4] bg-stone-200 overflow-hidden relative border-b border-stone-200">
                    {!failedImages[policy.coverImage] ? (
                      <img
                        src={policy.coverImage}
                        alt={policy.coverAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [policy.coverImage]: true }))
                        }
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 motion-reduce:transition-none"
                       loading="lazy" decoding="async" />
                    ) : (
                      <div className="w-full h-full bg-[#165B68] flex flex-col items-center justify-center p-6 text-center text-white">
                        <FileText className="w-10 h-10 text-[#FDE047] mb-3" />
                        <span className="text-xs font-extrabold uppercase tracking-wider">
                          {policy.code}
                        </span>
                      </div>
                    )}

                    {/* Left Book-Spine Accent */}
                    <div
                      className="absolute left-0 top-0 bottom-0 w-1.5 z-10"
                      style={{ backgroundColor: policy.coverAccent }}
                    />

                    {/* Top Category & Year Tag */}
                    <div className="absolute top-3 left-3.5 right-3 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 bg-[#165B68] text-[#FDE047] text-[10px] font-extrabold uppercase tracking-wider">
                        {policy.policyTypeLabel}
                      </span>
                      <span className="px-2 py-1 bg-black/70 text-white text-[10px] font-bold uppercase shrink-0">
                        {policy.year}
                      </span>
                    </div>

                    {/* Hover Overlay with Request via Email */}
                    <div className="absolute inset-0 bg-[#165B68]/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4">
                      <span className="px-4 py-2 bg-[#F8B416] text-[#221F1F] rounded-full text-xs font-bold flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" />
                        <span>Request via Email</span>
                      </span>
                    </div>
                  </div>

                  {/* Metadata Content */}
                  <div className="p-5 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#177E8E]">
                      {policy.year} · {policy.pageCount} pages · {policy.fileSize}
                    </div>

                    <h3 className="font-sans text-lg text-[#1A242B] font-extrabold leading-snug tracking-tight group-hover:text-[#177E8E] transition-colors line-clamp-2">
                      {policy.title}
                    </h3>

                    <p className="text-xs text-stone-600 font-normal leading-relaxed line-clamp-3 pt-1">
                      {policy.abstract}
                    </p>
                  </div>
                </div>

                {/* Request Policy via Email Footer CTA */}
                <div className="px-5 py-4 mt-2 border-t border-stone-200 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1A242B] group-hover:text-[#177E8E] transition-colors inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#177E8E]" />
                    <span>Request via Email</span>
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

        {/* Bottom Navigation & Safeguarding Reporting Callout */}
        <div className="pt-8 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-stone-600">
            <ShieldCheck className="w-5 h-5 text-[#165B68] shrink-0" />
            <span>
              Have a question about our policies or need to raise a confidential concern?
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenDrawer('contact')}
              className="px-6 py-2.5 bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Contact Policy &amp; Safeguarding Team →
            </button>

            <EditorialLink
              onClick={onBackToHome}
              size="base"
              theme="dark"
              className="text-[#1A242B] hover:text-[#177E8E] font-bold"
            >
              ← Back to Home
            </EditorialLink>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* POLICY DETAIL & EMAIL REQUEST MODAL                       */}
      {/* ========================================================= */}
      {selectedPolicy && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPolicy.documentTitle}
          className="fixed inset-0 z-[100] bg-black/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedPolicy(null)}
        >
          <div
            className="bg-white max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-stone-200 p-6 sm:p-10 space-y-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close policy details"
              onClick={() => setSelectedPolicy(null)}
              className="absolute top-6 right-6 p-2 rounded-full text-stone-400 hover:text-[#221F1F] hover:bg-stone-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2 pr-8">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#177E8E]">
                <span>{selectedPolicy.policyTypeLabel}</span>
                <span>·</span>
                <span>{selectedPolicy.code}</span>
                <span>·</span>
                <span>{selectedPolicy.dateEffective}</span>
              </div>

              <h2 className="font-sans text-2xl sm:text-3xl text-[#1A242B] font-extrabold leading-tight tracking-tight">
                {selectedPolicy.documentTitle}
              </h2>

              <p className="text-sm font-bold text-[#165B68]">
                {selectedPolicy.pageCount} pages PDF · {selectedPolicy.fileSize} · Bilingual Edition (ID / EN)
              </p>
            </div>

            {/* Policy Purpose & Scope */}
            <div className="p-5 bg-stone-50 border border-stone-200 border-t-2 border-t-[#165B68] space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1A242B]">
                Policy Purpose &amp; Scope
              </h4>
              <p className="text-sm text-stone-700 font-normal leading-relaxed">
                {selectedPolicy.purposeSummary}
              </p>
            </div>

            {/* Core Commitments */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#177E8E]">
                Core Institutional Commitments
              </h4>
              <ul className="space-y-2.5 list-none p-0 m-0">
                {selectedPolicy.coreCommitments.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-stone-700 font-normal"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#177E8E] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Applicability & Review Cycle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-600 pt-4 border-t border-stone-200">
              <div>
                <span className="font-extrabold text-[#1A242B] uppercase tracking-wider block mb-1">
                  Applicability
                </span>
                <p className="font-normal leading-relaxed">{selectedPolicy.applicability}</p>
              </div>
              <div>
                <span className="font-extrabold text-[#1A242B] uppercase tracking-wider block mb-1">
                  Governance &amp; Review Cycle
                </span>
                <p className="font-normal leading-relaxed">{selectedPolicy.reviewCycle}</p>
              </div>
            </div>

            {/* Request Full Policy via Email Form */}
            <div className="pt-5 border-t border-stone-200 space-y-4">
              {emailSentTo ? (
                <div className="p-6 bg-[#165B68] text-white text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#F8B416] mx-auto" />
                  <h4 className="font-sans text-base sm:text-lg font-extrabold">
                    Policy Document Request Received
                  </h4>
                  <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-lg mx-auto">
                    The complete copy of <strong>{selectedPolicy.documentTitle}</strong> (
                    {selectedPolicy.pageCount} pages PDF) has been queued for delivery to{' '}
                    <span className="font-bold underline text-[#FDE047]">{emailSentTo}</span>.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleRequestPolicyByEmail}
                  className="p-6 bg-stone-50 border border-stone-200 space-y-4"
                >
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#177E8E] flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      <span>Request Full Policy Document via Email</span>
                    </h4>
                    <p className="text-xs text-stone-600 mt-1">
                      Enter your email address to receive the complete policy document (
                      {selectedPolicy.pageCount} pages, {selectedPolicy.fileSize}) directly in your
                      inbox.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1A242B] mb-1">
                        Your Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={requestName}
                        onChange={(e) => setRequestName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-stone-300 bg-white focus:outline-none focus:border-[#177E8E]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1A242B] mb-1">
                        Organization / Institution (Optional)
                      </label>
                      <input
                        type="text"
                        value={requestOrg}
                        onChange={(e) => setRequestOrg(e.target.value)}
                        placeholder="Organization or Community"
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-stone-300 bg-white focus:outline-none focus:border-[#177E8E]"
                      />
                    </div>
                  </div>

                  {requestError && (
                    <div
                      role="alert"
                      className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
                    >
                      {requestError}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                    <div className="flex-1">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1A242B] mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={requestEmail}
                        onChange={(e) => setRequestEmail(e.target.value)}
                        placeholder="name@organization.org"
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-stone-300 bg-white focus:outline-none focus:border-[#177E8E]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmittingRequest}
                      className="px-6 py-2.5 bg-[#F8B416] hover:bg-[#E5A209] disabled:opacity-60 text-[#221F1F] rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 shrink-0"
                    >
                      {isSubmittingRequest ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>{isSubmittingRequest ? 'Sending...' : 'Send Policy'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
