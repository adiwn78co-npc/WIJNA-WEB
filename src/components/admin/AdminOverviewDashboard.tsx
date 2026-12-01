import React, { useEffect, useState } from 'react';
import {
  Cloud,
  CloudCheck,
  Download,
  RefreshCw,
  Compass,
  Layers,
  BookOpen,
  Users,
  Globe2,
  FolderKanban,
  Handshake,
  ShieldCheck,
  FileText,
  GraduationCap,
  HeartHandshake,
  Image as ImageIcon,
  Inbox,
  History,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';

interface AdminOverviewDashboardProps {
  onNavigateModule: (moduleId: string) => void;
}

export const AdminOverviewDashboard: React.FC<AdminOverviewDashboardProps> = ({
  onNavigateModule,
}) => {
  const {
    user,
    navigationMenus,
    heroSections,
    featuredStoriesBundle,
    communityVoicesBundle,
    ourTeamBundle,
    volunteersBundle,
    impactProjectsBundle,
    siteContent,
    media,
    inquiries,
    auditLogs,
    isFirebaseCloudConnected,
    syncAllToFirestoreCloud,
    exportSystemBackup,
    refreshAll,
    fetchInquiries,
    fetchAuditLogs,
  } = useCms();

  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    fetchInquiries();
    fetchAuditLogs();
  }, [fetchInquiries, fetchAuditLogs]);

  const unreadInquiries = inquiries.filter((inq) => !inq.status || inq.status === 'new').length;
  const activePartnersCount = siteContent.partners.ngoPartners.filter((p) => p.is_active).length;
  const activeGrantPartnersCount = siteContent.partners.grantPartners.filter(
    (p) => p.is_active
  ).length;
  const activePoliciesCount = siteContent.policies.policies.filter((p) => p.is_active).length;
  const activePublicationsCount = siteContent.institutionalWork.publications.filter(
    (p) => p.is_active
  ).length;

  const handleCloudSync = async () => {
    setIsSyncingCloud(true);
    setStatusMessage(null);
    const res = await syncAllToFirestoreCloud();
    setIsSyncingCloud(false);
    if (res.success) {
      setStatusMessage({
        type: 'success',
        text: `Cloud Firestore synchronized (${res.syncedModules.length} modules pushed).`,
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: res.error || 'Could not sync to Cloud Firestore. Sign in with Google to enable cloud sync.',
      });
    }
  };

  const handleExportBackup = async () => {
    setIsExporting(true);
    setStatusMessage(null);
    const res = await exportSystemBackup();
    setIsExporting(false);
    if (res.success && res.data) {
      const blob = new Blob([JSON.stringify(res.data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `wijna-cms-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage({
        type: 'success',
        text: `Full CMS database backup downloaded (wijna-cms-backup-${stamp}.json).`,
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: res.error || 'Failed to generate backup archive.',
      });
    }
  };

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    setStatusMessage(null);
    await Promise.all([refreshAll(), fetchInquiries(), fetchAuditLogs()]);
    setIsRefreshing(false);
    setStatusMessage({
      type: 'success',
      text: 'All CMS modules refreshed from persistent storage.',
    });
  };

  const kpiCards = [
    {
      label: 'Unread Inquiries',
      value: unreadInquiries,
      sub: `${inquiries.length} total submissions`,
      icon: Inbox,
      accent: unreadInquiries > 0 ? 'text-amber-700 bg-amber-50 border-amber-200' : 'text-[#165B68] bg-teal-50/70 border-teal-200/60',
      moduleId: 'inquiries',
    },
    {
      label: 'Stories & Voices',
      value: featuredStoriesBundle.stories.length + communityVoicesBundle.voices.length,
      sub: `${featuredStoriesBundle.stories.length} stories · ${communityVoicesBundle.voices.length} voices`,
      icon: BookOpen,
      accent: 'text-[#165B68] bg-teal-50/70 border-teal-200/60',
      moduleId: 'featured-stories',
    },
    {
      label: 'Partners & Grants',
      value: activePartnersCount + activeGrantPartnersCount,
      sub: `${activePartnersCount} NGOs · ${activeGrantPartnersCount} grant partners`,
      icon: Handshake,
      accent: 'text-[#165B68] bg-teal-50/70 border-teal-200/60',
      moduleId: 'partners',
    },
    {
      label: 'Policies & Research',
      value: activePoliciesCount + activePublicationsCount,
      sub: `${activePoliciesCount} policies · ${activePublicationsCount} publications`,
      icon: ShieldCheck,
      accent: 'text-[#165B68] bg-teal-50/70 border-teal-200/60',
      moduleId: 'policies',
    },
    {
      label: 'People & Volunteers',
      value: ourTeamBundle.members.length + volunteersBundle.volunteers.length,
      sub: `${ourTeamBundle.members.length} team · ${volunteersBundle.volunteers.length} volunteers`,
      icon: Users,
      accent: 'text-[#165B68] bg-teal-50/70 border-teal-200/60',
      moduleId: 'our-team',
    },
    {
      label: 'Media Assets',
      value: media.length,
      sub: 'Centralized WebP & image library',
      icon: ImageIcon,
      accent: 'text-[#165B68] bg-teal-50/70 border-teal-200/60',
      moduleId: 'media-library',
    },
  ];

  const quickModules = [
    {
      id: 'navigation',
      title: 'Navigation Bar',
      desc: `${navigationMenus.length} menu links & typography`,
      icon: Compass,
    },
    {
      id: 'hero',
      title: 'Hero Carousel',
      desc: `${heroSections.length} slides & CTA routing`,
      icon: Layers,
    },
    {
      id: 'partners',
      title: 'Partners & Grants',
      desc: `${siteContent.partners.ngoPartners.length} NGOs · ${siteContent.partners.grantPartners.length} grant supporters`,
      icon: Handshake,
    },
    {
      id: 'policies',
      title: 'Our Policy Library',
      desc: `${siteContent.policies.policies.length} policies & 4 governance metrics`,
      icon: ShieldCheck,
    },
    {
      id: 'institutional-work',
      title: 'Vision, Mission & Publications',
      desc: `${siteContent.institutionalWork.missionStatements.length} missions · ${siteContent.institutionalWork.publications.length} reports`,
      icon: FileText,
    },
    {
      id: 'gsl-program',
      title: 'Global Service Learning',
      desc: `${siteContent.programs.gsl.programs.length} MCC programs · ${siteContent.programs.gsl.selectionCommittee.length} committee members`,
      icon: GraduationCap,
    },
    {
      id: 'faith-based-partner',
      title: 'Faith-Based Partner',
      desc: `${siteContent.programs.faithBasedPartner.heroSlides.length} hero slides · ${siteContent.programs.faithBasedPartner.highlightStories.length} stories`,
      icon: HeartHandshake,
    },
    {
      id: 'impact-projects',
      title: 'Impact & Projects',
      desc: `${impactProjectsBundle.strategic_pillars.length} strategic work pillars`,
      icon: FolderKanban,
    },
    {
      id: 'international-volunteers',
      title: 'International Volunteers',
      desc: `${volunteersBundle.volunteers.length} fellows & impact counters`,
      icon: Globe2,
    },
    {
      id: 'inquiries',
      title: 'Inquiries & Requests Inbox',
      desc: `${inquiries.length} submissions (${unreadInquiries} new)`,
      icon: Inbox,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header & Operations Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#165B68] mb-1">
            Centralized WIJNA CMS
          </span>
          <h1 className="text-2xl font-extrabold text-[#221F1F] tracking-tight">
            Welcome back, {user?.displayName || user?.username || 'Administrator'}
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Manage all public pages, institutional publications, partner directories, programs, and community inquiries from one database-backed system.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={isRefreshing}
            className="px-3.5 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>

          <button
            type="button"
            onClick={handleCloudSync}
            disabled={isSyncingCloud}
            className="px-3.5 py-2 rounded-lg border border-[#165B68]/30 bg-teal-50/70 hover:bg-teal-100/70 text-xs font-bold text-[#165B68] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {isFirebaseCloudConnected ? (
              <CloudCheck className="w-3.5 h-3.5" />
            ) : (
              <Cloud className="w-3.5 h-3.5" />
            )}
            <span>{isSyncingCloud ? 'Syncing Cloud...' : 'Sync All to Cloud'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportBackup}
            disabled={isExporting}
            className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Exporting...' : 'Export JSON Backup'}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateModule(card.moduleId)}
              className="text-left p-5 rounded-xl border border-stone-200 bg-white hover:border-[#165B68]/40 hover:shadow-sm transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                    {card.label}
                  </p>
                  <p className="text-3xl font-extrabold text-[#221F1F] mt-1.5">{card.value}</p>
                  <p className="text-xs text-stone-500 mt-1">{card.sub}</p>
                </div>
                <div className={`p-2.5 rounded-lg border ${card.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Module Directory */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[#221F1F] uppercase tracking-wider">
            Website Management Modules
          </h2>
          <span className="text-xs text-stone-500">
            Click any module to edit live website content
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigateModule(mod.id)}
                className="flex items-center justify-between p-4 rounded-xl border border-stone-200 bg-stone-50/40 hover:bg-white hover:border-[#165B68]/40 transition-all text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-[#165B68] shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#221F1F] truncate">{mod.title}</h3>
                    <p className="text-xs text-stone-500 truncate">{mod.desc}</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-stone-400 group-hover:text-[#165B68] shrink-0 ml-2 transition-colors" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Activity Audit Preview */}
      <section className="rounded-xl border border-stone-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/50">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#165B68]" />
            <h2 className="text-sm font-extrabold text-[#221F1F]">Recent Administrative Activity</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateModule('system-governance')}
            className="text-xs font-bold text-[#165B68] hover:underline cursor-pointer"
          >
            View full audit log →
          </button>
        </div>

        {auditLogs.length === 0 ? (
          <div className="p-6 text-center text-xs text-stone-500">
            No administrative changes recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {auditLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold text-[#221F1F]">{log.actorName}</span>{' '}
                  <span className="text-stone-600">{log.summary}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-stone-400 shrink-0">
                  <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-600 font-semibold">
                    {log.target}
                  </span>
                  <span>{new Date(log.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
