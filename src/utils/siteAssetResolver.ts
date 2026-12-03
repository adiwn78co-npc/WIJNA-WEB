import hostFamilyMealImg from '../assets/images/gsl_host_family_meal_1795425485193.webp';
import youthCreativeCircleImg from '../assets/images/gsl_youth_creative_circle_1795425486161.webp';
import culturalBatikCraftImg from '../assets/images/gsl_cultural_batik_craft_1795425486700.webp';
import friendshipGoldenHourImg from '../assets/images/gsl_friendship_golden_hour_1795425486324.webp';
import outboundLatinAmericaImg from '../assets/images/gsl_outbound_latin_america_1795604979287.webp';
import outboundSouthKoreaImg from '../assets/images/gsl_outbound_south_korea_1795604981909.webp';
import outboundAfricaImg from '../assets/images/gsl_outbound_africa_1795604981773.webp';
import outboundCanadaUsImg from '../assets/images/gsl_outbound_canada_us_1795604983431.webp';

import heroInterfaithImg from '../assets/images/fbp_interfaith_leaders_hero_1796100886048.webp';
import communityTrustImg from '../assets/images/fbp_community_trust_1796100888272.webp';
import collectiveNetworkImg from '../assets/images/fbp_collective_network_1796100888205.webp';
import capacitySafeguardingImg from '../assets/images/fbp_capacity_safeguarding_1796100889516.webp';
import peaceDialogueImg from '../assets/images/wijna_peace_dialogue_1795341858429.webp';
import peaceDayGatheringImg from '../assets/images/fbp_peace_day_gathering_1796103842166.webp';
import interfaithPrayerImg from '../assets/images/fbp_interfaith_prayer_reflection_1796103843211.webp';
import speakerForumImg from '../assets/images/fbp_speaker_forum_indonesia_1796103844115.webp';

import safeguardingCoverImg from '../assets/images/policy_safeguarding_community_1796104913185.webp';
import governanceEthicsCoverImg from '../assets/images/policy_ethics_governance_1796104914770.webp';
import dataStorytellingCoverImg from '../assets/images/policy_data_storytelling_1796104915379.webp';
import environmentCoverImg from '../assets/images/policy_environment_nature_1796104916183.webp';
import communityFeedbackCoverImg from '../assets/images/wijna_local_partnership_1795341858747.webp';
import antiFraudCoverImg from '../assets/images/pillar_project_quality_1794491973790.webp';

export const GSL_ASSET_MAP: Record<string, string> = {
  'asset:gsl-host-meal': hostFamilyMealImg,
  'asset:gsl-youth-circle': youthCreativeCircleImg,
  'asset:gsl-batik-craft': culturalBatikCraftImg,
  'asset:gsl-friendship': friendshipGoldenHourImg,
  'asset:gsl-outbound-latam': outboundLatinAmericaImg,
  'asset:gsl-outbound-korea': outboundSouthKoreaImg,
  'asset:gsl-outbound-africa': outboundAfricaImg,
  'asset:gsl-outbound-na': outboundCanadaUsImg,
};

export const FBP_ASSET_MAP: Record<string, string> = {
  'asset:fbp-hero-interfaith': heroInterfaithImg,
  'asset:fbp-community-trust': communityTrustImg,
  'asset:fbp-collective-network': collectiveNetworkImg,
  'asset:fbp-capacity-safeguarding': capacitySafeguardingImg,
  'asset:fbp-peace-dialogue': peaceDialogueImg,
  'asset:fbp-peace-day': peaceDayGatheringImg,
  'asset:fbp-interfaith-prayer': interfaithPrayerImg,
  'asset:fbp-speaker-forum': speakerForumImg,
};

export const POLICY_ASSET_MAP: Record<string, string> = {
  'asset:policy-safeguarding': safeguardingCoverImg,
  'asset:policy-pseah': capacitySafeguardingImg,
  'asset:policy-governance': governanceEthicsCoverImg,
  'asset:policy-antifraud': antiFraudCoverImg,
  'asset:policy-cfm': communityFeedbackCoverImg,
  'asset:policy-data': dataStorytellingCoverImg,
  'asset:policy-environment': environmentCoverImg,
  'asset:policy-volunteer': friendshipGoldenHourImg,
};

// Backwards-compatible aliases in case older saved records contain legacy keys
const LEGACY_ASSET_ALIASES: Record<string, string> = {
  'asset:fbp-hero-1': heroInterfaithImg,
  'asset:gsl-hospitality': hostFamilyMealImg,
  'asset:gsl-committee-1': '/branding/team/fuad-jamil.webp',
  'asset:policy-child-protection': safeguardingCoverImg,
};

export const ALL_SITE_ASSET_MAP: Record<string, string> = {
  ...GSL_ASSET_MAP,
  ...FBP_ASSET_MAP,
  ...POLICY_ASSET_MAP,
  ...LEGACY_ASSET_ALIASES,
};

/**
 * Resolves internal `asset:*` tokens into Vite-bundled asset URLs while leaving
 * `/uploads/...`, `/branding/...`, and external URLs intact.
 */
export function resolveSiteAsset(src?: string | null): string {
  const clean = String(src || '').trim();
  if (!clean) return '';
  return ALL_SITE_ASSET_MAP[clean] || clean;
}
