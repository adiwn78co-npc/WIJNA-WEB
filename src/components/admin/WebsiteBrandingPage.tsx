import React, { useState } from 'react';
import { WebsiteIdentitySection } from './WebsiteIdentitySection';
import { Check, AlertCircle, X, ArrowRight, Lock } from 'lucide-react';

interface WebsiteBrandingPageProps {
  onOpenFooterManager?: () => void;
  onOpenNavigationManager?: () => void;
}

export const WebsiteBrandingPage: React.FC<WebsiteBrandingPageProps> = ({
  onOpenFooterManager,
  onOpenNavigationManager,
}) => {
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleNotify = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
  };

  return (
    <div id="admin-website-branding-page" className="max-w-5xl mx-auto space-y-8 pb-16">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-6 border-b border-stone-200">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
            <span>Website Settings</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#165B68] font-bold">Branding &amp; Icons</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-stone-500">
              <Lock className="w-3 h-3" />
              <span>Global Brand Sync</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#221F1F]">
            Branding &amp; Icons
          </h1>
          <p className="text-sm text-stone-600 max-w-2xl leading-relaxed">
            Pusat pengaturan identitas visual utama website WIJNA. Perubahan pada{' '}
            <strong>Primary Website Logo</strong> dan <strong>Website Icon / Favicon</strong>{' '}
            secara otomatis tersinkronisasi ke Navigation Bar, tab browser, serta logo organisasi
            pada Footer global.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onOpenNavigationManager && (
            <button
              type="button"
              onClick={onOpenNavigationManager}
              className="px-3.5 py-2 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-bold text-stone-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Navigation Bar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onOpenFooterManager && (
            <button
              type="button"
              onClick={onOpenFooterManager}
              className="px-3.5 py-2 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-bold text-[#165B68] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Footer &amp; Contact</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Inline Status Notification */}
      {notification && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg border flex items-start justify-between gap-3 text-xs sm:text-sm font-medium ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {notification.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="p-1 rounded hover:bg-black/5 text-current cursor-pointer shrink-0"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Core Website Identity Editor */}
      <WebsiteIdentitySection onNotify={handleNotify} />
    </div>
  );
};
