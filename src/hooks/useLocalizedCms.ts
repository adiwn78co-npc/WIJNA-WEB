import { useMemo } from 'react';
import { useCms } from '../context/CmsContext';
import { useLanguage } from '../context/LanguageContext';
import {
  localizeCommunityVoicesBundle,
  localizeFeaturedStoriesBundle,
  localizeFooterBundle,
  localizeHeaderConfig,
  localizeHeroSections,
  localizeImpactProjectsBundle,
  localizeImpactThematic,
  localizeNavigationMenus,
  localizeOurTeamBundle,
  localizeSiteContent,
  localizeVolunteersBundle,
} from '../utils/localizeCms';

/**
 * Provides memoized localized versions of all live CMS bundles based on the active language (EN | ID).
 * Raw CmsContext data remains untouched for canonical Admin Panel editors.
 */
export function useLocalizedCms() {
  const cms = useCms();
  const { language, bilingualBundle, t, cmsField } = useLanguage();

  const navigationMenus = useMemo(
    () => localizeNavigationMenus(cms.navigationMenus, language, bilingualBundle),
    [cms.navigationMenus, language, bilingualBundle]
  );

  const headerConfig = useMemo(
    () => localizeHeaderConfig(cms.content.headerConfig, language, bilingualBundle),
    [cms.content.headerConfig, language, bilingualBundle]
  );

  const heroSections = useMemo(
    () => localizeHeroSections(cms.heroSections, language, bilingualBundle),
    [cms.heroSections, language, bilingualBundle]
  );

  const impactThematic = useMemo(
    () => localizeImpactThematic(cms.impactThematic, language, bilingualBundle),
    [cms.impactThematic, language, bilingualBundle]
  );

  const featuredStoriesBundle = useMemo(
    () =>
      localizeFeaturedStoriesBundle(
        cms.featuredStoriesBundle,
        language,
        bilingualBundle
      ),
    [cms.featuredStoriesBundle, language, bilingualBundle]
  );

  const communityVoicesBundle = useMemo(
    () =>
      localizeCommunityVoicesBundle(
        cms.communityVoicesBundle,
        language,
        bilingualBundle
      ),
    [cms.communityVoicesBundle, language, bilingualBundle]
  );

  const volunteersBundle = useMemo(
    () => localizeVolunteersBundle(cms.volunteersBundle, language, bilingualBundle),
    [cms.volunteersBundle, language, bilingualBundle]
  );

  const impactProjectsBundle = useMemo(
    () =>
      localizeImpactProjectsBundle(
        cms.impactProjectsBundle,
        language,
        bilingualBundle
      ),
    [cms.impactProjectsBundle, language, bilingualBundle]
  );

  const ourTeamBundle = useMemo(
    () => localizeOurTeamBundle(cms.ourTeamBundle, language, bilingualBundle),
    [cms.ourTeamBundle, language, bilingualBundle]
  );

  const footerBundle = useMemo(
    () => localizeFooterBundle(cms.footerBundle, language, bilingualBundle),
    [cms.footerBundle, language, bilingualBundle]
  );

  const siteContent = useMemo(
    () => localizeSiteContent(cms.siteContent, language, bilingualBundle),
    [cms.siteContent, language, bilingualBundle]
  );

  const content = useMemo(
    () => ({
      ...cms.content,
      headerConfig,
    }),
    [cms.content, headerConfig]
  );

  return {
    ...cms,
    language,
    t,
    cmsField,
    content,
    navigationMenus,
    heroSections,
    impactThematic,
    featuredStoriesBundle,
    communityVoicesBundle,
    volunteersBundle,
    impactProjectsBundle,
    ourTeamBundle,
    footerBundle,
    siteContent,
  };
}
