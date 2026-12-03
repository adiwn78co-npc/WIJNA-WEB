import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  LayoutDashboard,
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
  Handshake,
  ShieldCheck,
  FileText,
  GraduationCap,
  HeartHandshake,
  Inbox,
  Image as ImageIcon,
  Shield,
  LogOut,
  Lock,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Menu,
  X,
  Languages,
  Wrench,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { BilingualSectionKey, SupportedLanguage } from '../types/i18n';
import { AdminOverviewDashboard } from './admin/AdminOverviewDashboard';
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
import { PartnersManager } from './admin/PartnersManager';
import { PoliciesManager } from './admin/PoliciesManager';
import { InstitutionalWorkManager } from './admin/InstitutionalWorkManager';
import { GlobalServiceLearningManager } from './admin/GlobalServiceLearningManager';
import { FaithBasedPartnerManager } from './admin/FaithBasedPartnerManager';
import { MediaLibraryManager } from './admin/MediaLibraryManager';
import { InquiriesManager } from './admin/InquiriesManager';
import { SystemGovernanceManager } from './admin/SystemGovernanceManager';
import { BilingualModuleEditor } from './admin/BilingualModuleEditor';
import { MaintenanceModeManager } from './admin/MaintenanceModeManager';

interface AdminPanelProps {
  onBackToSite: () => void;
}

type AdminModuleId =
  | 'overview'
  | 'navigation'
  | 'hero'
  | 'impact-thematic'
  | 'featured-stories'
  | 'community-voices'
  | 'partners'
  | 'policies'
  | 'institutional-work'
  | 'gsl-program'
  | 'faith-based-partner'
  | 'our-team'
  | 'international-volunteers'
  | 'impact-projects'
  | 'inquiries'
  | 'media-library'
  | 'footer-contact'
  | 'bilingual'
  | 'maintenance-mode'
  | 'website-settings'
  | 'system-governance';

const MODULE_TITLES: Record<AdminModuleId, string> = {
  overview: 'Overview Dashboard',
  navigation: 'Navigation Bar Management',
  hero: 'Hero Section Management',
  'impact-thematic': 'Impact & Thematic Areas Management',
  'featured-stories': 'Featured Stories / Voices & Dispatches',
  'community-voices': 'Community Feedback & Beneficiary Voices',
  partners: 'Partners & Grant Supporters Management',
  policies: 'Our Policy & Safeguarding Library',
  'institutional-work': 'Vision, Mission, What We Do & Publications',
  'gsl-program': 'Global Service Learning (MCC)',
  'faith-based-partner': 'Faith-Based Partner Program',
  'our-team': 'Website Content / Our Team',
  'international-volunteers': 'Website Content / International Volunteers',
  'impact-projects': 'Impact & Ongoing Projects Management',
  inquiries: 'Inquiries & Document Requests Inbox',
  'media-library': 'Central Media Library',
  'footer-contact': 'Footer & Contact Information Management',
  bilingual: 'Bilingual Content Manager (EN / ID)',
  'maintenance-mode': 'Website Maintenance Mode',
  'website-settings': 'Website Settings / Branding & Icons',
  'system-governance': 'System Governance, Users & Cloud Sync',
};

const MODULE_TO_BILINGUAL_SECTION: Partial<Record<AdminModuleId, BilingualSectionKey>> = {
  navigation: 'navigation',
  hero: 'hero',
  'impact-thematic': 'thematic',
  'featured-stories': 'stories',
  'community-voices': 'voices',
  partners: 'partners',
  policies: 'policies',
  'institutional-work': 'institutional',
  'gsl-program': 'gsl',
  'faith-based-partner': 'faithPartner',
  'our-team': 'team',
  'international-volunteers': 'volunteers',
  'impact-projects': 'impact',
  'footer-contact': 'footer',
};

const resolveModuleFromHash = (rawHash: string): AdminModuleId => {
  const hash = rawHash.toLowerCase();
  if (hash.includes('our-team') || hash.includes('/team')) return 'our-team';
  if (hash.includes('volunteer')) return 'international-volunteers';
  if (hash.includes('footer')) return 'footer-contact';
  if (hash.includes('branding') || hash.includes('settings')) return 'website-settings';
  if (hash.includes('impact-projects')) return 'impact-projects';
  if (hash.includes('partner') && !hash.includes('faith')) return 'partners';
  if (hash.includes('faith')) return 'faith-based-partner';
  if (hash.includes('polic')) return 'policies';
  if (hash.includes('institutional') || hash.includes('publication')) return 'institutional-work';
  if (hash.includes('gsl') || hash.includes('global-service')) return 'gsl-program';
  if (hash.includes('inquir')) return 'inquiries';
  if (hash.includes('media')) return 'media-library';
  if (hash.includes('governance') || hash.includes('users') || hash.includes('audit'))
    return 'system-governance';
  if (hash.includes('bilingual') || hash.includes('i18n') || hash.includes('language'))
    return 'bilingual';
  if (hash.includes('maintenance')) return 'maintenance-mode';
  if (hash.includes('navigation')) return 'navigation';
  if (hash.includes('hero')) return 'hero';
  return 'overview';
};

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBackToSite }) => {
  const {
    user,
    inquiries,
    maintenanceConfig,
    login,
    loginWithGoogle,
    setupInitialPassword,
    logout,
    fetchInquiries,
  } = useCms();

  const [activeModule, setActiveModule] = useState<AdminModuleId>(() =>
    resolveModuleFromHash(window.location.hash)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminEditingLang, setAdminEditingLang] = useState<SupportedLanguage>('id');
  const [bilingualFocusSection, setBilingualFocusSection] =
    useState<BilingualSectionKey>('navigation');

  // Auth Gate state
  const [hasConfiguredPassword, setHasConfiguredPassword] = useState<boolean>(true);
  const [authMode, setAuthMode] = useState<'login' | 'setup'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash.toLowerCase().startsWith('#/admin')) {
        setActiveModule(resolveModuleFromHash(window.location.hash));
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!user) {
      fetch('/api/auth/status')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.hasConfiguredPassword === 'boolean') {
            setHasConfiguredPassword(data.hasConfiguredPassword);
            if (!data.hasConfiguredPassword) {
              setAuthMode('setup');
            }
          }
        })
        .catch(() => {});
    } else {
      fetchInquiries();
    }
  }, [user, fetchInquiries]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    setAuthLoading(true);
    const res = await login(username.trim(), password);
    setAuthLoading(false);
    if (!res.success) {
      setAuthError(res.error || 'Invalid credentials.');
    } else {
      setPassword('');
    }
  };

  const handleInitialSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    if (password.length < 8) {
      setAuthError('Please choose a password with at least 8 characters.');
      return;
    }
    if (password !== setupConfirm) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    const res = await setupInitialPassword(username.trim() || 'youare31@gmail.com', password);
    setAuthLoading(false);
    if (!res.success) {
      setAuthError(res.error || 'Could not configure initial password.');
    } else {
      setHasConfiguredPassword(true);
      setAuthMode('login');
      setPassword('');
      setSetupConfirm('');
      setAuthInfo('Admin password configured. You are now signed in.');
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthInfo(null);
    setAuthLoading(true);
    const res = await loginWithGoogle();
    setAuthLoading(false);
    if (!res.success) {
      setAuthError(res.error || 'Google Sign-In was cancelled or not authorized.');
    }
  };

  const unreadInquiryCount = inquiries.filter((i) => !i.status || i.status === 'new').length;

  // --- AUTHENTICATION GATE ---
  if (!user) {
    return (
      <div className="min-h-screen w-full bg-stone-50 flex flex-col items-center justify-center p-6 font-sans text-[#221F1F]">
        <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200 shadow-sm p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-11 h-11 rounded-full bg-[#165B68] text-white font-extrabold text-base flex items-center justify-center mx-auto">
              W
            </div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#221F1F]">
              WIJNA Admin Portal
            </h1>
            <p className="text-xs text-stone-500">
              Sign in with an authorized administrator account to manage WIJNA website content and operations.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {authInfo && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authInfo}</span>
            </div>
          )}

          {/* Google Sign-In */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authLoading}
            className="w-full py-2.5 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-bold text-[#221F1F] flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.29A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
              />
              <path
                fill="#EA4335"
                d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
              />
            </svg>
            <span>Continue with Authorized Google Account</span>
          </button>

          <div className="relative flex items-center">
            <div className="flex-1 border-t border-stone-200" />
            <span className="px-3 text-[11px] font-semibold text-stone-400">
              or use admin password
            </span>
            <div className="flex-1 border-t border-stone-200" />
          </div>

          {!hasConfiguredPassword && authMode === 'setup' ? (
            <form onSubmit={handleInitialSetup} className="space-y-3.5">
              <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200/70 text-[11px] text-[#165B68] font-medium flex items-start gap-2">
                <KeyRound className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  First-time setup: No local admin password has been set yet. Create one below for the primary administrator account.
                </span>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Admin Email or Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="youare31@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#165B68]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  New Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#165B68]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={setupConfirm}
                  onChange={(e) => setSetupConfirm(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#165B68]"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {authLoading ? 'Configuring...' : 'Set Password & Sign In'}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className="w-full text-center text-[11px] font-semibold text-stone-500 hover:text-[#165B68] cursor-pointer"
              >
                Already have a password? Switch to Login
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Email or Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin email or username"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#165B68]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#165B68]"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{authLoading ? 'Signing in...' : 'Sign In to Admin Panel'}</span>
              </button>
              {!hasConfiguredPassword && (
                <button
                  type="button"
                  onClick={() => setAuthMode('setup')}
                  className="w-full text-center text-[11px] font-semibold text-[#165B68] hover:underline cursor-pointer"
                >
                  First-time setup? Configure initial admin password
                </button>
              )}
            </form>
          )}

          <div className="pt-3 border-t border-stone-100 text-center">
            <button
              type="button"
              onClick={onBackToSite}
              className="text-xs font-bold text-stone-500 hover:text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to WIJNA Public Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED SIDEBAR NAVIGATION GROUPS ---
  const navGroups: {
    label: string;
    items: {
      id: AdminModuleId;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
    }[];
  }[] = [
    {
      label: 'Overview',
      items: [{ id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard }],
    },
    {
      label: 'Homepage & Navigation',
      items: [
        { id: 'navigation', label: 'Navigation Bar', icon: Compass },
        { id: 'hero', label: 'Hero Section', icon: Layers },
        { id: 'impact-thematic', label: 'Impact & Thematic Areas', icon: Target },
        { id: 'featured-stories', label: 'Featured Stories', icon: BookOpen },
        { id: 'community-voices', label: 'Community Voices', icon: MessageSquareHeart },
      ],
    },
    {
      label: 'Pages & Programs',
      items: [
        { id: 'partners', label: 'Partners & Grants', icon: Handshake },
        { id: 'policies', label: 'Our Policy Library', icon: ShieldCheck },
        { id: 'institutional-work', label: 'Vision, Mission & Reports', icon: FileText },
        { id: 'gsl-program', label: 'Global Service Learning', icon: GraduationCap },
        { id: 'faith-based-partner', label: 'Faith-Based Partner', icon: HeartHandshake },
        { id: 'our-team', label: 'Our Team', icon: Users },
        { id: 'international-volunteers', label: 'International Volunteers', icon: Globe2 },
        { id: 'impact-projects', label: 'Impact & Ongoing Projects', icon: FolderKanban },
      ],
    },
    {
      label: 'Operations & Assets',
      items: [
        {
          id: 'inquiries',
          label: 'Inquiries Inbox',
          icon: Inbox,
          badge: unreadInquiryCount > 0 ? unreadInquiryCount : undefined,
        },
        { id: 'media-library', label: 'Media Library', icon: ImageIcon },
        { id: 'footer-contact', label: 'Footer & Contact', icon: PanelBottom },
      ],
    },
    {
      label: 'System & Governance',
      items: [
        { id: 'bilingual', label: 'Bilingual (EN / ID)', icon: Languages },
        { id: 'maintenance-mode', label: 'Website Maintenance', icon: Wrench },
        { id: 'website-settings', label: 'Branding & Icons', icon: Settings2 },
        { id: 'system-governance', label: 'Users, Audit & Cloud', icon: Shield },
      ],
    },
  ];

  const handleSelectModule = (id: AdminModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  const contextualBilingualSection = MODULE_TO_BILINGUAL_SECTION[activeModule];

  const handleOpenTranslationForSection = (
    section: BilingualSectionKey,
    lang?: SupportedLanguage
  ) => {
    if (lang) setAdminEditingLang(lang);
    setBilingualFocusSection(section);
    setActiveModule('bilingual');
    setMobileMenuOpen(false);
  };

  return (
    <div
      id="wijna-admin-panel"
      className="min-h-screen w-full bg-white text-[#221F1F] font-sans flex flex-col md:flex-row"
    >
      {/* Sidebar Admin Dashboard */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-stone-200 bg-stone-50 flex flex-col justify-between shrink-0">
        <div className="flex flex-col min-h-0 flex-1">
          <div className="h-16 px-5 border-b border-stone-200 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#165B68] flex items-center justify-center text-white font-bold text-xs">
                W
              </span>
              <span className="font-sans text-base font-extrabold tracking-tight text-[#221F1F] whitespace-nowrap">
                WIJNA Admin
              </span>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-1.5 rounded-lg border border-stone-200 bg-white text-stone-700"
              aria-label="Toggle admin menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

          <nav
            aria-label="Admin sidebar navigation"
            className={`${
              mobileMenuOpen ? 'block' : 'hidden'
            } md:block p-3 space-y-4 overflow-y-auto flex-1`}
          >
            {navGroups.map((group) => (
              <div key={group.label} className="space-y-1">
                <div className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      id={`admin-nav-${item.id}`}
                      onClick={() => handleSelectModule(item.id)}
                      className={`w-full px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#165B68] text-white'
                          : 'text-stone-700 hover:bg-stone-200/70 hover:text-[#221F1F]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* User & Logout Footer */}
        <div className="hidden md:block p-3.5 border-t border-stone-200 space-y-2 shrink-0 bg-stone-50">
          <div className="px-2 py-1.5 rounded-lg bg-white border border-stone-200">
            <p className="text-xs font-extrabold text-[#221F1F] truncate">
              {user.displayName || user.username}
            </p>
            <div className="flex items-center justify-between gap-1 mt-0.5">
              <span className="text-[10px] text-stone-500 truncate">{user.email}</span>
              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-teal-50 text-[#165B68] shrink-0">
                {user.role.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBackToSite}
              className="flex-1 px-2.5 py-2 text-[11px] font-bold text-stone-600 hover:text-[#221F1F] hover:bg-stone-200/60 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Website</span>
            </button>
            <button
              type="button"
              onClick={() => logout()}
              className="px-2.5 py-2 text-[11px] font-bold text-red-600 hover:bg-red-50 rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        <header className="h-16 px-6 sm:px-8 border-b border-stone-200 bg-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-sm text-stone-500 whitespace-nowrap truncate">
            <span className="font-semibold text-stone-600">WIJNA CMS</span>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-[#221F1F]">{MODULE_TITLES[activeModule]}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {maintenanceConfig.enabled && (
              <button
                type="button"
                onClick={() => handleSelectModule('maintenance-mode')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
                title="Website Maintenance Mode is currently active for visitors"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Maintenance Aktif (503)</span>
              </button>
            )}

            {contextualBilingualSection && (
              <button
                type="button"
                onClick={() => handleOpenTranslationForSection(contextualBilingualSection, 'id')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-teal-200 bg-teal-50/70 hover:bg-teal-100/70 text-[#165B68] text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
                title="Edit English & Bahasa Indonesia translations for this section"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>Translate (EN / ID)</span>
              </button>
            )}

            {activeModule === 'bilingual' && (
              <div
                className="hidden sm:inline-flex items-center rounded-lg border border-stone-200 bg-stone-50 p-0.5"
                role="group"
                aria-label="Editing language switcher"
              >
                <button
                  type="button"
                  onClick={() => setAdminEditingLang('en')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer ${
                    adminEditingLang === 'en'
                      ? 'bg-[#165B68] text-white'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setAdminEditingLang('id')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer ${
                    adminEditingLang === 'id'
                      ? 'bg-[#165B68] text-white'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  ID
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => logout()}
              className="md:hidden px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-bold inline-flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="px-3.5 py-2 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Lihat Website Publik</span>
            </button>
          </div>
        </header>

        <main id="admin-main-canvas" className="flex-1 p-6 sm:p-10 bg-white overflow-y-auto">
          {activeModule === 'overview' && (
            <AdminOverviewDashboard
              onNavigateModule={(mod) => handleSelectModule(mod as AdminModuleId)}
            />
          )}
          {activeModule === 'navigation' && <NavigationBarManager />}
          {activeModule === 'hero' && <HeroSectionManager />}
          {activeModule === 'impact-thematic' && <ImpactThematicManager />}
          {activeModule === 'featured-stories' && <FeaturedStoriesManager />}
          {activeModule === 'community-voices' && <CommunityVoicesManager />}
          {activeModule === 'partners' && <PartnersManager />}
          {activeModule === 'policies' && <PoliciesManager />}
          {activeModule === 'institutional-work' && <InstitutionalWorkManager />}
          {activeModule === 'gsl-program' && <GlobalServiceLearningManager />}
          {activeModule === 'faith-based-partner' && <FaithBasedPartnerManager />}
          {activeModule === 'our-team' && <OurTeamManager />}
          {activeModule === 'international-volunteers' && <InternationalVolunteersManager />}
          {activeModule === 'impact-projects' && <ImpactProjectsManager />}
          {activeModule === 'inquiries' && <InquiriesManager />}
          {activeModule === 'media-library' && <MediaLibraryManager />}
          {activeModule === 'footer-contact' && (
            <FooterContactManager
              onOpenWebsiteSettings={() => setActiveModule('website-settings')}
            />
          )}
          {activeModule === 'bilingual' && (
            <BilingualModuleEditor
              initialSection={bilingualFocusSection}
              editingLang={adminEditingLang}
              onChangeEditingLang={setAdminEditingLang}
            />
          )}
          {activeModule === 'maintenance-mode' && <MaintenanceModeManager />}
          {activeModule === 'website-settings' && (
            <WebsiteBrandingPage
              onOpenFooterManager={() => setActiveModule('footer-contact')}
              onOpenNavigationManager={() => setActiveModule('navigation')}
            />
          )}
          {activeModule === 'system-governance' && <SystemGovernanceManager />}
        </main>
      </div>
    </div>
  );
};
