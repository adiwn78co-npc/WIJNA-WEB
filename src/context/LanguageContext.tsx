import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  BilingualContentBundle,
  SupportedLanguage,
} from '../types/i18n';
import {
  DEFAULT_CMS_TRANSLATIONS,
  EMPTY_BILINGUAL_BUNDLE,
} from '../data/bilingualDefaults';
import { resolveCmsField, resolveUiString } from '../utils/localizeCms';

export interface BilingualCmsPatchEntry {
  section: string;
  recordId: string;
  en?: Record<string, string>;
  id?: Record<string, string>;
}

const STORAGE_KEY = 'wijna_language';
const ADMIN_TOKEN_KEY = 'wijna_admin_token';

interface LanguageContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  toggleLanguage: () => void;
  bilingualBundle: BilingualContentBundle;
  isLoadingI18n: boolean;
  isSavingI18n: boolean;
  t: (
    key: string,
    params?: Record<string, string | number>,
    fallback?: string
  ) => string;
  cmsField: (
    section: string,
    recordId: string,
    field: string,
    baseValue: string
  ) => string;
  getCmsIdField: (section: string, recordId: string, field: string) => string;
  refreshBilingualBundle: () => Promise<void>;
  saveBilingualBundle: (
    next: BilingualContentBundle
  ) => Promise<{ success: boolean; data?: BilingualContentBundle; error?: string }>;
  patchCmsTranslations: (
    entries: BilingualCmsPatchEntry[]
  ) => Promise<{ success: boolean; data?: BilingualContentBundle; error?: string }>;
  resetBilingualBundle: () => Promise<{
    success: boolean;
    data?: BilingualContentBundle;
    error?: string;
  }>;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function getInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'id' || stored === 'en') return stored;
  } catch {
    // Ignore storage access errors in private browsing / sandboxed iframes
  }
  return 'en';
}

function getAuthHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  try {
    const token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access errors
  }
  return headers;
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(getInitialLanguage);
  const [bilingualBundle, setBilingualBundle] = useState<BilingualContentBundle>(
    EMPTY_BILINGUAL_BUNDLE
  );
  const [isLoadingI18n, setIsLoadingI18n] = useState<boolean>(true);
  const [isSavingI18n, setIsSavingI18n] = useState<boolean>(false);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next: SupportedLanguage = prev === 'en' ? 'id' : 'en';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);

  // Keep <html lang="en|id"> synchronized for accessibility and browser tools
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const refreshBilingualBundle = useCallback(async () => {
    setIsLoadingI18n(true);
    try {
      const res = await fetch('/api/i18n', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as BilingualContentBundle;
        setBilingualBundle(data);
        // Apply site defaultLanguage if the visitor has not explicitly chosen a language yet
        try {
          const stored = window.localStorage.getItem(STORAGE_KEY);
          if (!stored && (data.defaultLanguage === 'en' || data.defaultLanguage === 'id')) {
            setLanguageState(data.defaultLanguage);
          }
        } catch {
          // Ignore storage access errors
        }
      }
    } catch {
      // Fall back gracefully to built-in translations
    } finally {
      setIsLoadingI18n(false);
    }
  }, []);

  useEffect(() => {
    void refreshBilingualBundle();
  }, [refreshBilingualBundle]);

  const saveBilingualBundle = useCallback(
    async (
      next: BilingualContentBundle
    ): Promise<{ success: boolean; data?: BilingualContentBundle; error?: string }> => {
      setIsSavingI18n(true);
      try {
        const res = await fetch('/api/i18n', {
          method: 'PUT',
          headers: getAuthHeaders(),
          credentials: 'include',
          body: JSON.stringify(next),
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          return {
            success: false,
            error:
              (errBody as { error?: string }).error ||
              'Failed to save bilingual translations.',
          };
        }
        const saved = (await res.json()) as BilingualContentBundle;
        setBilingualBundle(saved);
        return { success: true, data: saved };
      } catch (err) {
        return {
          success: false,
          error:
            err instanceof Error
              ? err.message
              : 'Network error while saving translations.',
        };
      } finally {
        setIsSavingI18n(false);
      }
    },
    []
  );

  const patchCmsTranslations = useCallback(
    async (
      entries: BilingualCmsPatchEntry[]
    ): Promise<{ success: boolean; data?: BilingualContentBundle; error?: string }> => {
      if (!entries.length) {
        return { success: true, data: bilingualBundle };
      }
      setIsSavingI18n(true);
      try {
        const res = await fetch('/api/i18n/cms', {
          method: 'PATCH',
          headers: getAuthHeaders(),
          credentials: 'include',
          body: JSON.stringify({ entries }),
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          return {
            success: false,
            error:
              (errBody as { error?: string }).error ||
              'Failed to save bilingual content fields.',
          };
        }
        const saved = (await res.json()) as BilingualContentBundle;
        setBilingualBundle(saved);
        return { success: true, data: saved };
      } catch (err) {
        return {
          success: false,
          error:
            err instanceof Error
              ? err.message
              : 'Network error while saving bilingual fields.',
        };
      } finally {
        setIsSavingI18n(false);
      }
    },
    [bilingualBundle]
  );

  const resetBilingualBundle = useCallback(async () => {
    setIsSavingI18n(true);
    try {
      const res = await fetch('/api/i18n/reset', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        return {
          success: false,
          error:
            (errBody as { error?: string }).error ||
            'Failed to reset bilingual translations.',
        };
      }
      const saved = (await res.json()) as BilingualContentBundle;
      setBilingualBundle(saved);
      return { success: true, data: saved };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : 'Network error while resetting translations.',
      };
    } finally {
      setIsSavingI18n(false);
    }
  }, []);

  const t = useCallback(
    (
      key: string,
      params?: Record<string, string | number>,
      fallback?: string
    ) => resolveUiString(key, language, bilingualBundle, params, fallback),
    [language, bilingualBundle]
  );

  const cmsField = useCallback(
    (section: string, recordId: string, field: string, baseValue: string) =>
      resolveCmsField(language, bilingualBundle, section, recordId, field, baseValue),
    [language, bilingualBundle]
  );

  const getCmsIdField = useCallback(
    (section: string, recordId: string, field: string): string => {
      const saved = bilingualBundle.cms?.id?.[section]?.[recordId]?.[field];
      if (typeof saved === 'string' && saved.trim().length > 0) return saved;
      const builtIn = DEFAULT_CMS_TRANSLATIONS.id?.[section]?.[recordId]?.[field];
      if (typeof builtIn === 'string' && builtIn.trim().length > 0) return builtIn;
      return '';
    },
    [bilingualBundle]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      bilingualBundle,
      isLoadingI18n,
      isSavingI18n,
      t,
      cmsField,
      getCmsIdField,
      refreshBilingualBundle,
      saveBilingualBundle,
      patchCmsTranslations,
      resetBilingualBundle,
    }),
    [
      language,
      setLanguage,
      toggleLanguage,
      bilingualBundle,
      isLoadingI18n,
      isSavingI18n,
      t,
      cmsField,
      getCmsIdField,
      refreshBilingualBundle,
      saveBilingualBundle,
      patchCmsTranslations,
      resetBilingualBundle,
    ]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
