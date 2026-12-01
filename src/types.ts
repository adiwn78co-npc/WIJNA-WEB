export interface StorySlideData {
  id: string;
  number: string;
  category?: string;
  headline: string;
  leadNarrative?: string;
  supportingText: string;
  ctaText: string;
  secondaryCtaText?: string;
  ctaDestination?: string;
  imageUrl: string;
  imageAlt: string;
  imageCaption?: string;
  location?: string;
  // Detail story for deep editorial exploration modal
  details?: {
    overview: string;
    pillars?: string[];
    quotes?: { text: string; author: string; role: string }[];
    fieldNotes?: string;
  };
}

export interface FeaturedStoryData {
  id: string;
  title: string;
  category: string;
  location: string;
  date: string;
  storyType: string;
  imageUrl: string;
  imageAlt: string;
  details?: {
    overview: string;
    pillars?: string[];
    quotes?: { text: string; author: string; role: string }[];
    fieldNotes?: string;
  };
}

export interface VolunteerStoryData {
  id: string;
  name: string;
  nickname?: string;
  country: string;
  placement: string;
  duration: string;
  year: string;
  quote: string;
  storyLinkText: string;
  imageUrl: string;
  imageAlt: string;
  countryPair: string;
  rotationDeg?: number;
  backdropColor?: string;
  details?: {
    narrative: string;
    learnings: string[];
    localHost: string;
    fieldNotes: string;
  };
}

export type ActiveDrawer = 'about' | 'work' | 'stories' | 'impact' | 'contact' | 'partner' | 'partners' | 'volunteers' | 'exchange' | 'faith-partner' | 'policy' | null;
