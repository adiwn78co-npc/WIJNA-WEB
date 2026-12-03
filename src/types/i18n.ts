export type SupportedLanguage = 'en' | 'id';

/**
 * cms[lang][sectionKey][recordId][fieldKey] = translated string
 * Array fields (such as highlights, coreCommitments, keyFindings, narrative, keyInsights)
 * are stored as newline-separated strings so administrators can edit them cleanly in textareas.
 */
export type BilingualCmsRecordsMap = Record<string, Record<string, string>>;
export type BilingualCmsSectionsMap = Record<string, BilingualCmsRecordsMap>;

export interface BilingualContentBundle {
  defaultLanguage: SupportedLanguage;
  ui: Record<SupportedLanguage, Record<string, string>>;
  cms: Record<SupportedLanguage, BilingualCmsSectionsMap>;
  updatedAt: string;
}

export type BilingualSectionKey =
  | 'navigation'
  | 'header'
  | 'hero'
  | 'thematic'
  | 'stories'
  | 'voices'
  | 'volunteers'
  | 'impact'
  | 'team'
  | 'policies'
  | 'partners'
  | 'institutional'
  | 'gsl'
  | 'faithPartner'
  | 'footer'
  | 'ui';

export interface BilingualSectionMeta {
  key: BilingualSectionKey;
  labelEn: string;
  labelId: string;
  descriptionEn: string;
  descriptionId: string;
}
