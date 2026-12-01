import { FeaturedStoryData } from '../types';

export const FEATURED_STORIES: FeaturedStoryData[] = [
  {
    id: 'featured-1',
    title: 'They built their future together.',
    category: 'Peace · Community Development',
    location: 'Central Sulawesi, Indonesia',
    date: 'August 2026',
    storyType: 'Field Story →',
    imageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1440&q=78',
    imageAlt: 'Indonesian community leaders and neighbors gathering to build local village infrastructure and peace',
    details: {
      overview: 'In the hills of Central Sulawesi, neighboring villages that once experienced historical tension now gather regularly to coordinate shared clean water infrastructure and community grain reserves.',
      pillars: [
        'Inter-village Infrastructure Committees',
        'Youth Peace Guardians',
        'Shared Water Resource Stewardship'
      ],
      quotes: [
        {
          text: 'When we build together with our own hands, trust grows naturally from the earth.',
          author: 'Pak Wayan & Pak Hasan',
          role: 'Village Elder Council'
        }
      ],
      fieldNotes: 'Project supported jointly through WIJNA localized accompaniment and municipal civil society grants.'
    }
  },
  {
    id: 'featured-2',
    title: 'Restoring living reefs and village fisherfolk trust.',
    category: 'Climate & Ecological Resilience',
    location: 'East Nusa Tenggara, Indonesia',
    date: 'July 2026',
    storyType: 'Impact Story →',
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1440&q=78',
    imageAlt: 'Coastal community members working together on marine conservation in East Nusa Tenggara',
    details: {
      overview: 'Coastal customary councils in Flores established customary marine protection zones (sasi laut) that have increased fish stocks by 40% while preventing illegal offshore trawling.',
      pillars: [
        'Customary Sasi Laut Revitalization',
        'Community Reef Patrolling Teams',
        'Solar Drying Fish Processing Cooperatives'
      ],
      quotes: [
        {
          text: 'The sea does not belong to one group alone. It is our children’s lifeblood.',
          author: 'Mama Bernadetha',
          role: 'Fisherwomen Cooperative Leader'
        }
      ],
      fieldNotes: 'Covering 14 coastal hamlets across East Flores and Lembata.'
    }
  },
  {
    id: 'featured-3',
    title: 'Women weavers reclaiming traditional peace narratives.',
    category: 'Women & Cultural Heritage',
    location: 'Maluku Islands, Indonesia',
    date: 'June 2026',
    storyType: 'Field Story →',
    imageUrl: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1440&q=78',
    imageAlt: 'Indonesian women artisans collaborating in a weaving circle and sharing interfaith dialogue',
    details: {
      overview: 'Through sacred textile patterns that blend motifs from Christian and Muslim traditions, women weavers in Maluku created "Tenun Gandong"—woven cloths that serve as living peace treaties between communities.',
      pillars: [
        'Interfaith Textile Weaving Circles',
        'Direct Fair-Trade Artisan Marketplaces',
        'Oral History Documentation through Motifs'
      ],
      quotes: [
        {
          text: 'Every thread woven is a promise that our grandchildren will never know the hatred of the past.',
          author: 'Ibu Rahma & Ibu Elsye',
          role: 'Master Weavers of Ambon'
        }
      ],
      fieldNotes: 'Documented in the National Living Peace Archive and supported by WIJNA cultural development desk.'
    }
  },
  {
    id: 'featured-4',
    title: 'Youth-led early warning circles in disaster zones.',
    category: 'Humanitarian Response & Youth',
    location: 'West Sumatra, Indonesia',
    date: 'May 2026',
    storyType: 'Community Dispatch →',
    imageUrl: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1440&q=78',
    imageAlt: 'Young Indonesian community facilitators coordinating emergency evacuation routes and shelter preparedness',
    details: {
      overview: 'In landslide-prone valleys around Mount Marapi, young volunteers map safe evacuation corridors and maintain radio communications connected directly to remote mountain hamlets.',
      pillars: [
        'Community VHF Radio Networks',
        'School-Based Disaster Simulation Drills',
        'Inclusive Evacuation Route Mapping'
      ],
      quotes: [
        {
          text: 'Preparedness is not panic; it is the deepest form of love for our elders and neighbors.',
          author: 'Andi Pratama',
          role: 'Youth Disaster Response Captain'
        }
      ],
      fieldNotes: 'Trained over 350 youth volunteers across 12 highland villages.'
    }
  },
  {
    id: 'featured-5',
    title: 'From seeds to sovereignty: Indigenous agroecology.',
    category: 'Food Sovereignty & Peace',
    location: 'West Papua, Indonesia',
    date: 'April 2026',
    storyType: 'Field Story →',
    imageUrl: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1440&q=78',
    imageAlt: 'Papuan farming family cultivating endemic sweet potato varieties and forest gardens',
    details: {
      overview: 'Protecting customary forest gardens and preserving heirloom tuber seed varieties to safeguard nutritional autonomy and forest protection against extractive concessions.',
      pillars: [
        'Heirloom Tuber Gene Banks',
        'Customary Boundary Mapping',
        'Inter-clan Food Sharing Protocols'
      ],
      quotes: [
        {
          text: 'When the forest is safe, our bellies are full and our children can sleep in peace.',
          author: 'Mama Agustina',
          role: 'Customary Clan Steward'
        }
      ],
      fieldNotes: 'Preserving 28 native sweet potato and taro cultivars with customary forest certification.'
    }
  }
];
