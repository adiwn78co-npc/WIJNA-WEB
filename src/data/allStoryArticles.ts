export interface StorySection {
  id: string;
  heading?: string;
  subheading?: string;
  paragraphs: string[];
  inlineImage?: {
    url: string;
    alt: string;
    caption: string;
    credit?: string;
  };
  inlineImages?: Array<{
    id?: string;
    url: string;
    alt: string;
    caption: string;
    credit?: string;
  }>;
  pullQuote?: {
    quote: string;
    author: string;
    role: string;
    affiliation?: string;
  };
  editorialQuotes?: Array<{
    id: string;
    quote: string;
  }>;
  calloutBox?: {
    badge: string;
    title: string;
    text: string;
    items?: string[];
    accentColor?: string;
  };
  takeaways?: {
    title: string;
    items: string[];
  };
}

export interface StoryArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  topicBadge: string;
  location: string;
  region: string;
  country: string;
  date: string;
  publishedDateISO: string;
  readTimeMinutes: number;
  author: {
    name: string;
    role: string;
    organization: string;
    avatarUrl?: string;
    bio?: string;
  };
  photographer: {
    name: string;
    role: string;
    creditText: string;
  };
  heroImage: {
    url: string;
    alt: string;
    caption: string;
    credit: string;
  };
  galleryImages?: {
    id?: string;
    url: string;
    alt: string;
    caption: string;
    credit?: string;
  }[];
  topQuotes?: Array<{
    id: string;
    quote: string;
  }>;
  sections: StorySection[];
  sidebar: {
    partnerName: string;
    partnerRole: string;
    focusAreas: string[];
    beneficiaries: string;
    programDuration: string;
    locationDetails: string;
    sdgs: { code: string; name: string }[];
  };
  tags: string[];
  relatedStorySlugs: string[];
}

export const ALL_STORY_ARTICLES: StoryArticle[] = [
  {
    id: 'envisioning-better-future',
    slug: 'envisioning-better-future',
    title: 'Envisioning a Better Future: Restoring Dignity, Agroecology and Community Peace in Sigi Valley',
    subtitle: 'After earthquakes, soil liquefaction, and decades of commercial chemical dependency, smallholder farming families in Central Sulawesi are rebuilding their soil, renewing customary solidarity, and reclaiming their food sovereignty.',
    category: 'Food Sovereignty & Peace',
    topicBadge: 'AGROECOLOGY · COMMUNITY RESILIENCE',
    location: 'Sigi Valley, Central Sulawesi',
    region: 'Central Sulawesi',
    country: 'Indonesia',
    date: 'August 2026',
    publishedDateISO: '2026-08-20',
    readTimeMinutes: 5,
    author: {
      name: 'Ibu Nurhayati & Denny Kristianto',
      role: 'Community Agroecology Organizer & WIJNA Field Lead',
      organization: 'Yayasan Wahana Wijnamurti Indonesia',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=75&w=400&auto=format&fit=crop',
      bio: 'Nurhayati leads the Women Farmer Seed Guardians in Sigi. Denny Kristianto has accompanied grassroots community resilience programs across Eastern Indonesia since 2018.'
    },
    photographer: {
      name: 'Denny Kristianto & WIJNA Documentation Team',
      role: 'Field Documentarian',
      creditText: 'WIJNA / Denny Kristianto'
    },
    heroImage: {
      url: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?q=75&w=1440&auto=format&fit=crop',
      alt: 'Lush green terraced organic rice paddies in Sigi Valley, Central Sulawesi against misty mountains',
      caption: 'Sigi Valley, Central Sulawesi — Community members and women farmers walking through organic agroecological demonstration fields restored after the 2018 disaster.',
      credit: 'Photo: WIJNA / Denny Kristianto'
    },
    galleryImages: [
      {
        id: 'env-slide-2',
        url: '/branding/pillars/pillar-local-action.webp',
        alt: 'Community farmers holding agroecology seedlings together on terraced hills in Central Sulawesi',
        caption: 'Para petani perempuan dan tokoh desa bergotong royong merawat bibit padi lokal dan tanaman pangan tahan kekeringan di Lembah Sigi.',
        credit: 'Photo: WIJNA / Denny Kristianto'
      },
      {
        id: 'env-slide-3',
        url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=78',
        alt: 'Soil stewardship and community seed preparation',
        caption: 'Sesi pelatihan pembuatan pupuk hayati organik bersama keluarga petani untuk mengurangi ketergantungan pada pupuk kimia.',
        credit: 'Photo: WIJNA Field Archive'
      }
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'When the Earth Shifted, Hope Took Root',
        paragraphs: [
          'In September 2018, when the major earthquake and catastrophic soil liquefaction struck the Sigi Valley in Central Sulawesi, it did not merely damage houses—it shattered the fundamental irrigation canals and fertile riverbanks that had fed local families for over six generations.',
          'In the months that followed, international relief shipments arrived with instant noodles and canned goods. While vital in the first acute weeks, this external aid did not answer the deeper, long-term question that elders and young mothers asked: How will we feed our children with dignity once the relief trucks leave?',
          'Wahana Wijnamurti Indonesia (WIJNA), working in close kinship with local customary councils and women farming collectives, chose a different path: listening first, and asking the community to envision what a truly resilient and peaceful future looks like.'
        ],
        inlineImage: {
          url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=78',
          alt: 'Women farmers gathering seeds in bamboo baskets during morning harvest',
          caption: 'Women farmers in Jono Oge, Sigi examine harvested heirloom grain varieties preserved during disaster rehabilitation.',
          credit: 'Photo: WIJNA Field Archive'
        }
      },
      {
        id: 'sec-2',
        heading: 'Reclaiming Heirloom Seeds from Forgotten Granaries',
        paragraphs: [
          'For thirty years prior to the disaster, commercial hybrid seeds and chemical fertilizer packages had dominated local agriculture. Farmers had become deeply indebted to agricultural middlemen, and the natural biodiversity of indigenous rice cultivars had quietly vanished from the valley floor.',
          'During community peace and livelihood reflection circles facilitated by WIJNA, village elders remembered that high in the surrounding hills, customary families still stored ancestral heirloom seeds in traditional woven bamboo granaries (gumbang). These native varieties required zero chemical fertilizers, withstood dry spells, and possessed deep natural pest resistance.',
          'Together, women farmers founded the "Lumbung Benih Berdaulat" (Sovereign Seed Bank). Starting with just seven families sharing small handfuls of seed grain, the initiative quickly expanded across eight neighboring villages.'
        ],
        pullQuote: {
          quote: 'When you buy someone else’s seed and chemical fertilizer every season, you are never truly free. When we hold our own seeds, the soil heals, our children are healthy, and our community stands tall.',
          author: 'Ibu Nurhayati',
          role: 'Head of Sigi Women Agroecology Collective',
          affiliation: 'Sigi Valley, Central Sulawesi'
        }
      },
      {
        id: 'sec-3',
        heading: 'Soil as the Foundation for Peaceful Coexistence',
        paragraphs: [
          'Agroecology in Sigi is not simply about farming techniques; it has become an instrument for social reconciliation and community peace. Sigi Valley borders diverse ethnic and faith communities that had experienced historical friction over water rights and land borders.',
          'To restore the destroyed irrigation canals, neighboring Muslim and Christian farmer groups formed joint "Gotong Royong" (mutual aid) working rotas. They shared compost-making duties, established a common seed lending system, and agreed upon fair rotational water distribution overseen by interfaith customary elders.',
          'The results speak for themselves: over 85 hectares of farmland have transitioned entirely away from expensive synthetic chemicals, lowering household farming costs by 62% while yielding abundant, nutritious harvests.'
        ],
        calloutBox: {
          badge: 'COMMUNITY IMPACT',
          title: 'Sigi Agroecology at a Glance',
          text: 'Over four years of localized accompaniment and community leadership, the Sigi Agroecology network has established durable grassroots sovereignty:',
          items: [
            '14 heirloom rice and tuber varieties systematically preserved in community seed banks.',
            '420 farming households actively producing their own bio-organic liquid fertilizers.',
            '62% reduction in seasonal agricultural production debt per household.',
            'Zero inter-village resource disputes recorded along the restored communal water lines.'
          ],
          accentColor: '#00A896'
        }
      },
      {
        id: 'sec-4',
        heading: 'Envisioning the Next Generation of Stewards',
        paragraphs: [
          'Today, youth who had once left the valley for precarious low-wage urban labor are returning home. They are learning natural fermentation methods, cataloging indigenous soil microbes, and using mobile phones to document oral agricultural wisdom passed down from village grandmothers.',
          '"When we look at this valley now," reflections Denny Kristianto, WIJNA Field Lead, "we do not see a disaster zone. We see a vibrant classroom of ecological hope and human dignity. This is what happens when we trust communities to lead their own recovery."',
          'As climate extremes intensify across the Indonesian archipelago, the model born in Sigi offers an inspiring blueprint: genuine peace and lasting resilience are cultivated from the ground up, one living seed at a time.'
        ],
        takeaways: {
          title: 'Key Learnings from the Sigi Valley Transformation',
          items: [
            'Dignity-Centered Recovery: Effective disaster response must prioritize long-term autonomy over ongoing external dependency.',
            'Indigenous Seed Sovereignty: Heirloom genetic biodiversity is a frontline defense against climate disruptions.',
            'Shared Resource Stewardship: Managing common ecological commons collaboratively dissolves historical social tensions.',
            'Intergenerational Knowledge: Pairing youth digital literacy with elder agricultural wisdom revitalizes rural futures.'
          ]
        }
      }
    ],
    sidebar: {
      partnerName: 'Kelompok Tani Perempuan Sigi & Majelis Adat Lembah Palu',
      partnerRole: 'Grassroots Community Partner',
      focusAreas: ['Agroecology', 'Food Sovereignty', 'Disaster Resilience', 'Interfaith Peace'],
      beneficiaries: '420 Farming Families (approx. 2,100 people)',
      programDuration: '2019 – Present (Ongoing Accompaniment)',
      locationDetails: 'Sigi Regency, Central Sulawesi, Indonesia',
      sdgs: [
        { code: 'SDG 2', name: 'Zero Hunger' },
        { code: 'SDG 13', name: 'Climate Action' },
        { code: 'SDG 16', name: 'Peace, Justice & Strong Institutions' },
        { code: 'SDG 5', name: 'Gender Equality' }
      ]
    },
    tags: ['Agroecology', 'Food Sovereignty', 'Central Sulawesi', 'Disaster Resilience', 'Peacebuilding', 'Women Leadership', 'Sigi Valley'],
    relatedStorySlugs: ['voices-of-peace-ambon', 'sasi-laut-flores', 'tenun-gandong-maluku']
  },
  {
    id: 'voices-of-peace-ambon',
    slug: 'voices-of-peace-ambon',
    title: 'Peace Begins With the Courage to Listen: The Ambon Maritime Cooperative',
    subtitle: 'In the waters of Ambon Bay, former polarized youth from Muslim and Christian villages have formed joint fishing enterprises, revitalizing sacred Pela Gandong peace covenants through mutual economic solidarity.',
    category: 'Peacebuilding & Youth',
    topicBadge: 'INTERFAITH PEACE · YOUTH COOPERATIVES',
    location: 'Ambon Bay, Maluku',
    region: 'Maluku Islands',
    country: 'Indonesia',
    date: 'February 2026',
    publishedDateISO: '2026-02-15',
    readTimeMinutes: 4,
    author: {
      name: 'Rev. Pieter Tuhumena & Ustadz Farhan Latuconsina',
      role: 'Interfaith Dialogue Coordinators',
      organization: 'Maluku Peace Alliance & WIJNA',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=75&w=400&auto=format&fit=crop',
      bio: 'Pieter and Farhan have facilitated grassroots youth peace forums across the Moluccas since 2012.'
    },
    photographer: {
      name: 'Mona Salampessy',
      role: 'Maluku Community Media',
      creditText: 'WIJNA / Mona Salampessy'
    },
    heroImage: {
      url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=75&w=1440&auto=format&fit=crop',
      alt: 'Traditional wooden fishing outrigger in Ambon Bay at dawn with golden sun rays over water',
      caption: 'Ambon Bay, Maluku — Young Christian and Muslim fishermen navigating their joint fishing outrigger at dawn.',
      credit: 'Photo: WIJNA / Mona Salampessy'
    },
    galleryImages: [
      {
        id: 'ambon-slide-2',
        url: '/branding/pillars/pillar-project-quality.webp',
        alt: 'Facilitators and village youth collaborating around a community resource map in an open-air bamboo hall in Maluku',
        caption: 'Pertemuan pemuda lintas desa di balai komunitas Maluku memetakan zona tangkap berkelanjutan dan fasilitas penyimpanan ikan bersama.',
        credit: 'Photo: WIJNA / Mona Salampessy'
      },
      {
        id: 'ambon-slide-3',
        url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=75&w=1200&auto=format&fit=crop',
        alt: 'Youth dialogue circle along the coastal harbor',
        caption: 'Lingkar cerita bersama pemuda Passo dan Batumerah merawat perjanjian adat Pela Gandong melalui solidaritas ekonomi maritim.',
        credit: 'Photo: WIJNA Field Archive'
      }
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'Healing the Wounds of the Past Through the Sea',
        paragraphs: [
          'For centuries, the islands of Maluku lived under the sacred ancestral covenant of Pela Gandong—a traditional kinship pact binding Christian and Muslim villages together in mutual protection and hospitality. However, the painful sectarian conflicts of 1999–2002 left deep physical and psychological boundaries.',
          'In many harbors along Ambon Bay, fishing zones were segregated. Young boat operators were taught to stay strictly on their own side of the shoreline, even when weather conditions endangered their lives.',
          'In 2022, WIJNA helped facilitate the "Ruang Cerita Bersama" (Shared Story Circles), gathering young boat captains and fish vendors in neutral seaside spots. By speaking honestly about their daily struggles with fuel prices, market monopolies, and climate shifts, these young leaders realized their real challenges were identical.'
        ]
      },
      {
        id: 'sec-2',
        heading: 'Building Shared Infrastructure for Lasting Peace',
        paragraphs: [
          'Rather than remaining an abstract dialogue, the youth decided to create something tangible: a joint cooperative maritime enterprise. Supported by WIJNA and local mentors, they co-founded shared solar-powered cold storage hubs on the border between Passo (Christian) and Batumerah (Muslim).',
          'Fish catches are now pooled and sold directly to fair-price markets, eliminating exploitative middlemen and increasing average fisher incomes by 38%.'
        ],
        pullQuote: {
          quote: 'When the sea turns rough at midnight and the engine stalls, waves do not ask whether you are Christian or Muslim. The only thing that saves the crew is trusting your brother at the rudder.',
          author: 'Bapak Marcus Patty',
          role: 'Elder Fisher, Passo-Batumerah Alliance',
          affiliation: 'Ambon, Maluku'
        }
      },
      {
        id: 'sec-3',
        heading: 'Pela Gandong Reborn for a New Era',
        paragraphs: [
          'Today, more than 60 young captains have completed conflict mediation training. Whenever tensions flare on social media or in city centers, these maritime ambassadors act as rapid communication channels to prevent misunderstandings.',
          'Through music, oral storytelling, and collective marine patrols, the youth of Ambon are demonstrating that peace is not merely the absence of violence—it is the active, daily practice of building a shared future together.'
        ],
        takeaways: {
          title: 'Key Outcomes from the Ambon Maritime Peace Alliance',
          items: [
            'Joint Economic Enterprise: Shared cold storage and pooled fish marketing bridging historic village divisions.',
            'Cultural Heritage Renewal: Revitalizing Pela Gandong kinship rituals among digital-era youth.',
            'Early-Warning & Rapid De-escalation: 60+ boat captains serving as community peace focal points.',
            'Zero Violent Incidents: Full elimination of territorial fishing confrontations across the bay over the past 4 years.'
          ]
        }
      }
    ],
    sidebar: {
      partnerName: 'Aliansi Perdamaian Maluku & Forum Pemuda Pela Gandong',
      partnerRole: 'Interfaith Grassroots Partner',
      focusAreas: ['Interfaith Peacebuilding', 'Maritime Livelihoods', 'Youth Leadership', 'Customary Law (Pela Gandong)'],
      beneficiaries: '320 Fishing Households & 60 Youth Mediators',
      programDuration: '2022 – Present',
      locationDetails: 'Ambon City & Central Maluku Regency',
      sdgs: [
        { code: 'SDG 16', name: 'Peace, Justice & Strong Institutions' },
        { code: 'SDG 8', name: 'Decent Work & Economic Growth' },
        { code: 'SDG 14', name: 'Life Below Water' }
      ]
    },
    tags: ['Peacebuilding', 'Maluku', 'Interfaith Dialogue', 'Pela Gandong', 'Youth Leadership', 'Maritime Economy'],
    relatedStorySlugs: ['envisioning-better-future', 'tenun-gandong-maluku', 'sasi-laut-flores']
  },
  {
    id: 'sasi-laut-flores',
    slug: 'sasi-laut-flores',
    title: 'Restoring Living Reefs and Fisherfolk Trust: Customary Marine Stewardship in Flores',
    subtitle: 'In the coastal hamlets of East Flores and Lembata, indigenous fisherwomen and customary councils revived the ancient Sasi Laut practice, regenerating marine life and safeguarding coastal waters from destructive exploitation.',
    category: 'Climate & Ecological Resilience',
    topicBadge: 'MARINE ECOLOGY · CUSTOMARY GOVERNANCE',
    location: 'East Flores & Lembata, NTT',
    region: 'East Nusa Tenggara',
    country: 'Indonesia',
    date: 'July 2026',
    publishedDateISO: '2026-07-10',
    readTimeMinutes: 5,
    author: {
      name: 'Mama Bernadetha & Yulius Boli',
      role: 'Fisherwomen Cooperative Leader & WIJNA NTT Program Officer',
      organization: 'Yayasan Wahana Wijnamurti Indonesia',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=75&w=400&auto=format&fit=crop',
      bio: 'Mama Bernadetha leads customary sasi conservation across 14 coastal hamlets in Solor and Lembata.'
    },
    photographer: {
      name: 'Yulius Boli',
      role: 'NTT Field Coordinator',
      creditText: 'WIJNA / Yulius Boli'
    },
    heroImage: {
      url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1440&q=78',
      alt: 'Scenic coastal landscape with crystal blue sea and lush headlands in Flores, East Nusa Tenggara',
      caption: 'East Flores, East Nusa Tenggara — Community members preparing customary markers for Sasi Laut marine sanctuary.',
      credit: 'Photo: WIJNA / Yulius Boli'
    },
    galleryImages: [
      {
        id: 'flores-slide-2',
        url: '/branding/pillars/pillar-learning-impact.webp',
        alt: 'Women elders and community facilitators sharing field notes in Flores',
        caption: 'Ibu-ibu pengolah ikan dan tetua adat Kewang mendokumentasikan masa tutup dan buka Sasi Laut di pesisir Solor.',
        credit: 'Photo: WIJNA / Yulius Boli'
      },
      {
        id: 'flores-slide-3',
        url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=75&w=1200&auto=format&fit=crop',
        alt: 'Artisanal wooden boat patrolling customary reef sanctuary',
        caption: 'Perahu patroli komunitas menjaga kawasan terumbu karang dari penangkapan merusak agar stok ikan dapat pulih alami.',
        credit: 'Photo: WIJNA Field Archive'
      }
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'When the Reefs Fell Silent',
        paragraphs: [
          'For over two decades, the rich coral reefs of Solor Strait suffered from industrial trawling, blast fishing, and over-harvesting by outside fleets. Local fisher families, who depend on small wooden outriggers, found themselves spending ten hours at sea only to return with half-empty baskets.',
          'Recognizing that statutory maritime enforcement was stretched thin across thousands of small islands, customary councils (Kewang) and women dried-fish processors in Flores decided to re-activate their most revered ecological law: Sasi Laut.'
        ]
      },
      {
        id: 'sec-2',
        heading: 'Sasi: The Sacred Periodic Rest of the Ocean',
        paragraphs: [
          'Under Sasi, designated coral reef lagoons are declared strictly off-limits for fishing for periods of six to twelve months. During the closing ritual, elders plant woven palm markers on the reef crest, invoking customary blessings.',
          'With support from WIJNA, community youth established solar-powered observation huts and community patrol skiffs to guard the sanctuaries against illegal night-trawlers.',
          'When the Sasi is ceremonially opened ("Buka Sasi"), fish abundance increases by more than 40%, allowing every family to harvest sustainably while preserving spawning populations.'
        ],
        pullQuote: {
          quote: 'The ocean is not a commodity to be conquered. She is our mother. If we give her time to breathe and rest, she feeds our children for a thousand years.',
          author: 'Mama Bernadetha',
          role: 'Customary Elder & Fisherwomen Cooperative Leader',
          affiliation: 'East Flores, NTT'
        }
      }
    ],
    sidebar: {
      partnerName: 'Lembaga Adat Kewang Flores Timur & Koperasi Nelayan Tradisional',
      partnerRole: 'Customary Marine Partner',
      focusAreas: ['Customary Marine Conservation', 'Sasi Laut', 'Fisherwomen Livelihoods', 'Reef Protection'],
      beneficiaries: '14 Coastal Hamlets (approx. 3,800 people)',
      programDuration: '2020 – Present',
      locationDetails: 'Solor Strait & Lembata Island, NTT',
      sdgs: [
        { code: 'SDG 14', name: 'Life Below Water' },
        { code: 'SDG 13', name: 'Climate Action' },
        { code: 'SDG 1', name: 'No Poverty' }
      ]
    },
    tags: ['Sasi Laut', 'East Nusa Tenggara', 'Marine Conservation', 'Flores', 'Customary Law', 'Fisherwomen'],
    relatedStorySlugs: ['envisioning-better-future', 'voices-of-peace-ambon', 'tenun-gandong-maluku']
  },
  {
    id: 'tenun-gandong-maluku',
    slug: 'tenun-gandong-maluku',
    title: 'Women Weavers Reclaiming Traditional Peace Narratives: The Tenun Gandong of Maluku',
    subtitle: 'Through sacred textile patterns blending motifs from Christian and Muslim traditions, women weavers in Ambon and Lease Islands weave living peace treaties between communities.',
    category: 'Women & Cultural Heritage',
    topicBadge: 'INDIGENOUS WEAVING · WOMEN-LED PEACE',
    location: 'Lease Islands, Maluku',
    region: 'Maluku',
    country: 'Indonesia',
    date: 'June 2026',
    publishedDateISO: '2026-06-18',
    readTimeMinutes: 4,
    author: {
      name: 'Ibu Rahma & Ibu Elsye',
      role: 'Master Weavers & Cultural Peace Custodians',
      organization: 'Kolektif Tenun Gandong & WIJNA',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=75&w=400&auto=format&fit=crop',
      bio: 'Rahma and Elsye lead inter-village weaving circles in Maluku, mentoring over 120 young apprentice weavers.'
    },
    photographer: {
      name: 'Denny Kristianto',
      role: 'WIJNA Documentation',
      creditText: 'WIJNA / Denny Kristianto'
    },
    heroImage: {
      url: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1440&q=78',
      alt: 'Indonesian women artisans collaborating in a weaving circle and sharing interfaith dialogue',
      caption: 'Maluku Islands — Master weavers Rahma and Elsye spinning hand-dyed cotton thread for Tenun Gandong cloth.',
      credit: 'Photo: WIJNA / Denny Kristianto'
    },
    galleryImages: [
      {
        id: 'tenun-slide-2',
        url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=75&w=1200&auto=format&fit=crop',
        alt: 'Hands of an elder weaver crafting natural-dyed textile motif',
        caption: 'Detail motif Tenun Gandong yang memadukan simbol cengkeh dan jangkar bahari dengan pewarna alami nila dan secang.',
        credit: 'Photo: WIJNA Field Archive'
      },
      {
        id: 'tenun-slide-3',
        url: '/branding/pillars/pillar-learning-impact.webp',
        alt: 'Women weavers mentoring younger artisans in community pavilion',
        caption: 'Generasi muda belajar teknik menenun tradisional sambil mendengarkan kisah rekonsiliasi dari para penenun senior.',
        credit: 'Photo: WIJNA Field Archive'
      }
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'Threads of Reconciliation',
        paragraphs: [
          'In traditional Maluku culture, cloth is far more than everyday clothing—it is a sacred medium of diplomacy, storytelling, and covenant. When inter-community strife erupted decades ago, many traditional loom circles were abandoned as villages segregated.',
          'In 2023, Ibu Rahma (from Muslim Batumerah) and Ibu Elsye (from Christian Passo) initiated a joint weaving guild. Sitting side-by-side on bamboo verandas, they combined the ancient clove-flower motif with the sacred dove and maritime anchor symbols, creating a unified textile named "Tenun Gandong".'
        ]
      },
      {
        id: 'sec-2',
        heading: 'Fair Trade and Economic Sovereignty for Women',
        paragraphs: [
          'Using solely natural botanical dyes harvested from local forest leaves and roots (secang, indigo, and turmeric), the weavers established direct ethical trade partnerships. Every cloth sold directly funds community peace education programs and local health clinics.',
          '"Every thread woven," says Ibu Elsye, "is a prayer that our daughters will inherit peace, not division."'
        ],
        pullQuote: {
          quote: 'When our hands are busy weaving peace together, there is no room left for anger. The loom teaches us that harmony requires different colored threads to make a beautiful cloth.',
          author: 'Ibu Rahma & Ibu Elsye',
          role: 'Master Weavers of Ambon',
          affiliation: 'Maluku Islands'
        }
      }
    ],
    sidebar: {
      partnerName: 'Kolektif Tenun Gandong Maluku & Yayasan Kebudayaan Nusantara',
      partnerRole: 'Artisan & Cultural Partner',
      focusAreas: ['Women Peace Leadership', 'Indigenous Weaving', 'Natural Dyes', 'Economic Empowerment'],
      beneficiaries: '120 Women Weavers & Apprentice Youth',
      programDuration: '2023 – Present',
      locationDetails: 'Ambon, Saparua, & Haruku Islands',
      sdgs: [
        { code: 'SDG 5', name: 'Gender Equality' },
        { code: 'SDG 8', name: 'Decent Work' },
        { code: 'SDG 16', name: 'Peace & Justice' }
      ]
    },
    tags: ['Weaving', 'Maluku', 'Women Leadership', 'Tenun Gandong', 'Cultural Heritage', 'Peacebuilding'],
    relatedStorySlugs: ['voices-of-peace-ambon', 'envisioning-better-future', 'sasi-laut-flores']
  },
  {
    id: 'clara-muller-volunteer',
    slug: 'clara-muller-volunteer',
    title: 'Walking in Kinship: Clara Müller’s Volunteer Journey in Flores',
    subtitle: 'A twelve-month international volunteer immersion documenting botanical natural dye knowledge alongside elder weavers in Maumere, East Nusa Tenggara.',
    category: 'International Volunteer Dispatch',
    topicBadge: 'VOLUNTEER REFLECTION · CULTURAL IMMERSION',
    location: 'Maumere, East Nusa Tenggara',
    region: 'Flores',
    country: 'Indonesia / Germany',
    date: 'December 2025',
    publishedDateISO: '2025-12-05',
    readTimeMinutes: 6,
    author: {
      name: 'Clara Müller',
      role: 'International Volunteer (Germany)',
      organization: 'Eirene Peace Corps & WIJNA Partner Program',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=75&w=400&auto=format&fit=crop',
      bio: 'Clara Müller served for 12 months with the women weavers of Sikka in Maumere, NTT.'
    },
    photographer: {
      name: 'Clara Müller & Sikka Weavers',
      role: 'Volunteer Documentarian',
      creditText: 'WIJNA / Clara Müller'
    },
    heroImage: {
      url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=75&w=1440&auto=format&fit=crop',
      alt: 'Hands of an elder weaver in Flores weaving traditional ikat textile',
      caption: 'Maumere, Flores — Clara Müller learning the natural fermentation of indigo leaves with Mama Theresia.',
      credit: 'Photo: WIJNA / Clara Müller'
    },
    sections: [
      {
        id: 'sec-1',
        heading: 'Arriving as a Learner, Not an Expert',
        paragraphs: [
          'When I left Germany for a 12-month placement with WIJNA in Flores, I brought a notebook full of academic methodologies on ethnobotanical documentation. Within forty-eight hours of arriving in the village of Watublapi, Mama Theresia looked at my tidy spreadsheets, smiled gently, and handed me an earthen pot filled with fermented indigo leaves.',
          '"Clara," she said, "you cannot document plants from a computer screen. You must smell the fermentation, feel the soil where the roots grow, and understand why we sing when we harvest."',
          'That moment redefined my entire year of volunteering. With WIJNA, volunteering is never about external saviors teaching local communities; it is an act of deep mutual presence, humbleness, and relational solidarity.'
        ]
      },
      {
        id: 'sec-2',
        heading: 'Living Wisdom in Every Pattern',
        paragraphs: [
          'Together with young village women, we co-created a living bilingual field guide cataloging 48 indigenous dye plants. More importantly, we built a community seed sanctuary protecting rare botanical species threatened by deforestation.',
          'Leaving Flores was the hardest departure of my life. I did not leave behind a completed project; I left behind a family, grandmothers who adopted me into their clan, and a profound respect for the resilience of Indonesian indigenous communities.'
        ],
        pullQuote: {
          quote: 'International accompaniment is not about what you can give. It is about whether you are willing to sit quietly on the bamboo mat, listen with an open heart, and allow your worldview to be transformed.',
          author: 'Clara Müller',
          role: 'International Volunteer (2024–2025)',
          affiliation: 'Eirene Peace Corps / WIJNA'
        }
      }
    ],
    sidebar: {
      partnerName: 'Sanggar Tenun Watublapi & Eirene International Peace Service',
      partnerRole: 'Hosting Community & Volunteer Sending Partner',
      focusAreas: ['Ethnobotanical Documentation', 'Youth Cultural Mentorship', 'Cross-Cultural Kinship'],
      beneficiaries: 'Watublapi Weaving Community',
      programDuration: '12 Months Placement',
      locationDetails: 'Sikka Regency, Flores, NTT',
      sdgs: [
        { code: 'SDG 17', name: 'Partnerships for the Goals' },
        { code: 'SDG 4', name: 'Quality Education' }
      ]
    },
    tags: ['Volunteer', 'Flores', 'Cultural Immersion', 'Natural Dyes', 'International Solidarity', 'Watublapi'],
    relatedStorySlugs: ['sasi-laut-flores', 'tenun-gandong-maluku', 'envisioning-better-future']
  },
  {
    id: 'marcus-thorne-volunteer',
    slug: 'marcus-thorne-volunteer',
    title: 'Building Bridges Across the Pacific: Marcus Thorne’s Accompaniment in Ambon',
    subtitle: 'A Canadian peace researcher’s reflections on community-led dialogue circles, restorative justice, and youth digital peace archives in Maluku.',
    category: 'International Volunteer Dispatch',
    topicBadge: 'PEACE ARCHIVES · RESTORATIVE JUSTICE',
    location: 'Ambon, Maluku',
    region: 'Maluku',
    country: 'Indonesia / Canada',
    date: 'January 2026',
    publishedDateISO: '2026-01-20',
    readTimeMinutes: 5,
    author: {
      name: 'Marcus Thorne',
      role: 'Peacebuilding Volunteer & Research Fellow',
      organization: 'Mennonite Central Committee / WIJNA Partner Program',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=75&w=400&auto=format&fit=crop',
      bio: 'Marcus Thorne served with WIJNA in Ambon assisting community peace archives and youth media training.'
    },
    photographer: {
      name: 'Marcus Thorne',
      role: 'Field Researcher',
      creditText: 'WIJNA / Marcus Thorne'
    },
    heroImage: {
      url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=75&w=1440&auto=format&fit=crop',
      alt: 'Young people in circle engaged in dialogue and listening',
      caption: 'Ambon, Maluku — Marcus Thorne participating in a youth peace oral history recording workshop.',
      credit: 'Photo: WIJNA / Marcus Thorne'
    },
    sections: [
      {
        id: 'sec-1',
        heading: 'Preserving Oral Histories of Courage',
        paragraphs: [
          'In many academic discussions on peacebuilding in the Global North, conflict resolution is often framed around legal treaties and formal diplomacy. In Ambon, I witnessed that true, enduring peace is held together by quiet acts of courage: grandmothers who sheltered neighbors during riots, boat captains who ferried children across conflict lines, and youth who refused to inherit old enmities.',
          'Working alongside WIJNA facilitators, our goal was not to interpret their stories, but to provide young local archivists with audio equipment and digital tools to preserve these oral testimonies for generations to come.'
        ]
      }
    ],
    sidebar: {
      partnerName: 'Lembaga Antar Iman Maluku & Mennonite Central Committee',
      partnerRole: 'International Partner Placement',
      focusAreas: ['Oral History Peace Archives', 'Restorative Justice', 'Youth Media'],
      beneficiaries: 'Youth Peace Network of Maluku',
      programDuration: '10 Months Placement',
      locationDetails: 'Ambon City, Maluku',
      sdgs: [
        { code: 'SDG 16', name: 'Peace & Justice' },
        { code: 'SDG 17', name: 'Partnerships' }
      ]
    },
    tags: ['Volunteer', 'Maluku', 'Peace Archives', 'Oral History', 'Youth Solidarity'],
    relatedStorySlugs: ['voices-of-peace-ambon', 'envisioning-better-future', 'clara-muller-volunteer']
  },
  {
    id: 'youth-early-warning-marapi',
    slug: 'youth-early-warning-marapi',
    title: 'Youth-Led Early Warning Circles in Disaster Zones: The Mount Marapi Volunteers',
    subtitle: 'High in the cloud-draped highlands of West Sumatra, young rural facilitators have mapped disaster corridors and established independent VHF radio networks to protect mountain hamlets.',
    category: 'Humanitarian Response & Youth',
    topicBadge: 'DISASTER RESILIENCE · YOUTH FIRST RESPONDERS',
    location: 'Mount Marapi Slopes, West Sumatra',
    region: 'West Sumatra',
    country: 'Indonesia',
    date: 'May 2026',
    publishedDateISO: '2026-05-12',
    readTimeMinutes: 5,
    author: {
      name: 'Andi Pratama & Siti Rahmawati',
      role: 'Youth Disaster Response Captains',
      organization: 'Relawan Siaga Nagari & WIJNA',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=75&w=400&auto=format&fit=crop',
      bio: 'Andi and Siti coordinate community-based disaster risk reduction across 12 highland villages in Agam and Tanah Datar.'
    },
    photographer: {
      name: 'Denny Kristianto',
      role: 'WIJNA Documentation',
      creditText: 'WIJNA / Denny Kristianto'
    },
    heroImage: {
      url: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1440&q=78',
      alt: 'Young community facilitators coordinating emergency evacuation routes in West Sumatra',
      caption: 'West Sumatra — Youth disaster volunteer teams coordinating radio frequencies for flash flood early warnings.',
      credit: 'Photo: WIJNA / Denny Kristianto'
    },
    galleryImages: [
      {
        id: 'marapi-slide-2',
        url: '/branding/pillars/pillar-project-quality.webp',
        alt: 'Youth volunteer mapping disaster evacuation corridors with community elders',
        caption: 'Pemetaan jalur evakuasi inklusif disabilitas di lereng Gunung Marapi bersama pemuda dan perangkat nagari.',
        credit: 'Photo: WIJNA Field Archive'
      },
      {
        id: 'marapi-slide-3',
        url: 'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=1200&q=78',
        alt: 'Youth emergency response team briefing',
        caption: 'Pelatihan kesiapsiagaan bencana dan pengoperasian radio komunikasi VHF bertenaga surya bagi relawan muda.',
        credit: 'Photo: WIJNA Field Archive'
      }
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'Preparedness is an Act of Love',
        paragraphs: [
          'When cold lava lahars and flash floods tore through highland river valleys around Mount Marapi, remote hamlets found themselves cut off from cellular communications. Rather than waiting for external emergency teams, youth in Nagari Bukit Batabuah organized their own rapid response brigades.',
          'With WIJNA accompaniment, they established community radio repeater stations powered by solar panels and trained over 350 teenagers in inclusive evacuation mapping—prioritizing elderly residents, persons with disabilities, and livestock.'
        ]
      }
    ],
    sidebar: {
      partnerName: 'Forum Pengurangan Risiko Bencana Nagari Marapi',
      partnerRole: 'Community Disaster Preparedness Partner',
      focusAreas: ['Community Early Warning', 'VHF Radio Networks', 'Disability-Inclusive Evacuation', 'Youth Leadership'],
      beneficiaries: '12 Highland Villages (approx. 6,500 residents)',
      programDuration: '2024 – Present',
      locationDetails: 'Agam & Tanah Datar Regencies, West Sumatra',
      sdgs: [
        { code: 'SDG 11', name: 'Sustainable Cities & Communities' },
        { code: 'SDG 13', name: 'Climate Action' }
      ]
    },
    tags: ['Disaster Preparedness', 'West Sumatra', 'Youth', 'Early Warning', 'Mount Marapi', 'Community Resilience'],
    relatedStorySlugs: ['envisioning-better-future', 'sasi-laut-flores', 'voices-of-peace-ambon']
  },
  {
    id: 'indigenous-agroecology-papua',
    slug: 'indigenous-agroecology-papua',
    title: 'From Seeds to Sovereignty: Indigenous Agroecology in Keerom, Papua',
    subtitle: 'Customary clans in Keerom protect ancient forest gardens and preserve heirloom tuber varieties to safeguard nutritional autonomy and forest protection against extractive pressures.',
    category: 'Food Sovereignty & Indigenous Rights',
    topicBadge: 'INDIGENOUS FORESTRY · TUBER SEED BANKS',
    location: 'Keerom Regency, Papua',
    region: 'Papua',
    country: 'Indonesia',
    date: 'April 2026',
    publishedDateISO: '2026-04-14',
    readTimeMinutes: 5,
    author: {
      name: 'Mama Agustina Warkawani & Paulus Tebay',
      role: 'Customary Clan Steward & WIJNA Papua Lead',
      organization: 'Aliansi Masyarakat Adat Keerom & WIJNA',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=75&w=400&auto=format&fit=crop',
      bio: 'Mama Agustina protects 28 heirloom sweet potato and taro cultivars in customary ancestral forest gardens.'
    },
    photographer: {
      name: 'Paulus Tebay',
      role: 'Papua Field Lead',
      creditText: 'WIJNA / Paulus Tebay'
    },
    heroImage: {
      url: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1440&q=78',
      alt: 'Papuan farming family cultivating endemic sweet potato varieties and forest gardens',
      caption: 'Keerom, Papua — Mama Agustina harvesting endemic sweet potato in customary forest gardens.',
      credit: 'Photo: WIJNA / Paulus Tebay'
    },
    galleryImages: [
      {
        id: 'papua-slide-2',
        url: '/branding/pillars/pillar-local-action.webp',
        alt: 'Farmers preserving native tubers and forest biodiversity',
        caption: 'Koleksi umbi-umbian endemik dan bibit sagu yang dijaga oleh delapan marga adat dalam Lumbung Pangan Adat.',
        credit: 'Photo: WIJNA / Paulus Tebay'
      },
      {
        id: 'papua-slide-3',
        url: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?q=75&w=1200&auto=format&fit=crop',
        alt: 'Lush green agroecological cultivation landscape',
        caption: 'Lanskap kebun hutan polikultur yang menjaga keanekaragaman hayati sekaligus ketahanan gizi keluarga adat.',
        credit: 'Photo: WIJNA Field Archive'
      }
    ],
    sections: [
      {
        id: 'sec-1',
        heading: 'The Forest is Our Mother and Market',
        paragraphs: [
          'In the lush rainforest valleys of Keerom near the Papua New Guinea border, customary families have cultivated polyculture forest gardens for centuries. When oil palm concessions began encroaching on ancestral territories, the women elders of Keerom took action.',
          'They established the "Lumbung Pangan Adat" (Customary Food Sanctuary), mapping customary borders through participatory GPS mapping and cataloging 28 endemic sweet potato, taro, and sago palm varieties. This food autonomy ensures that clans remain self-sufficient and resilient.'
        ]
      }
    ],
    sidebar: {
      partnerName: 'Dewan Adat Keerom & Solidaritas Perempuan Adat Papua',
      partnerRole: 'Indigenous Customary Council',
      focusAreas: ['Customary Forest Protection', 'Tuber Gene Banks', 'Food Sovereignty', 'Indigenous Rights'],
      beneficiaries: '8 Customary Clans (approx. 1,400 members)',
      programDuration: '2021 – Present',
      locationDetails: 'Keerom Regency, Papua, Indonesia',
      sdgs: [
        { code: 'SDG 2', name: 'Zero Hunger' },
        { code: 'SDG 15', name: 'Life on Land' },
        { code: 'SDG 16', name: 'Peace, Justice & Strong Institutions' }
      ]
    },
    tags: ['Papua', 'Indigenous Rights', 'Food Sovereignty', 'Customary Forest', 'Agroecology', 'Keerom'],
    relatedStorySlugs: ['envisioning-better-future', 'sasi-laut-flores', 'voices-of-peace-ambon']
  }
];

export function getStoryBySlugOrId(identifier: string): StoryArticle | undefined {
  if (!identifier) return undefined;
  const clean = identifier.toLowerCase().trim();
  return ALL_STORY_ARTICLES.find(
    (s) => s.slug.toLowerCase() === clean || s.id.toLowerCase() === clean
  );
}

export function getAllStories(): StoryArticle[] {
  return ALL_STORY_ARTICLES;
}
