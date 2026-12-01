# WIJNA CMS Modules & Community Voices Safeguarding — Firestore Security Specification

## 1. Data Invariants

1. **Default Deny Catch-All**: All paths not explicitly matched under `/navigation_menus/{menuId}`, `/hero_sections/{heroId}`, `/website_identity/{identityId}`, `/impact_thematic/{configId}`, `/thematic_areas/{areaId}`, `/stories/{storyId}`, `/featured_stories_config/{configId}`, `/community_voices/{voiceId}`, `/community_voices_consent/{voiceId}`, `/community_voices_config/{configId}`, `/impact_projects_config/{configId}`, `/strategic_pillars/{pillarId}`, `/footer_settings/{configId}`, `/footer_explore_menus/{menuId}`, `/footer_contacts/{contactId}`, `/organization_locations/{locationId}`, `/volunteers/{volunteerId}`, `/volunteer_stats/{statId}`, `/volunteer_section_settings/{configId}`, `/site_config/{configId}`, and `/admins/{adminId}` deny all reads and writes (`allow read, write: if false`).
2. **Verified Admin Write Exclusivity**: Only verified administrators (`request.auth != null && request.auth.token.email_verified == true` where either `request.auth.token.email == 'youare31@gmail.com'` or `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`) may create, update, or delete CMS documents. Only the bootstrapped super admin (`youare31@gmail.com` with `email_verified == true`) may manage `/admins/{adminId}`.
3. **Parent-Child Relational Integrity**: A submenu in `/navigation_menus/{menuId}` with a non-null `parent_id` cannot reference itself (`parent_id != id`) and can only be written if `/navigation_menus/$(parent_id)` exists.
4. **Singleton Global Config Invariants**: `/website_identity/{identityId}`, `/impact_thematic/{configId}`, `/featured_stories_config/{configId}`, `/community_voices_config/{configId}`, `/impact_projects_config/{configId}`, `/footer_settings/{configId}`, and `/volunteer_section_settings/{configId}` strictly enforce `id == 'global'`. Creating secondary config documents or deleting singleton configs is mathematically impossible.
5. **Story, Volunteer, Strategic Pillar & Footer Child Publication Isolation Invariant**:
   - In `/stories/{storyId}` and `/volunteers/{volunteerId}`, `status` must be in `['draft', 'published', 'archived']`, `slug` must match `^[a-z0-9\-]+$`, and `visibility` must equal `'public'` ONLY when `status == 'published'` (`'admin'` when `status in ['draft', 'archived']`). Public unauthenticated `get` reads on `/volunteers/{volunteerId}` succeed ONLY when `existing().status == 'published' && existing().visibility == 'public'`.
   - In `/volunteer_stats/{statId}`, `/strategic_pillars/{pillarId}`, `/footer_explore_menus/{menuId}`, `/footer_contacts/{contactId}`, and `/organization_locations/{locationId}`, `visibility` must equal `'public'` ONLY when `is_active == true` (`'admin'` when `is_active == false`), and public unauthenticated `get` reads succeed ONLY when `existing().is_active == true && existing().visibility == 'public'`.
   - In `/volunteer_section_settings/{configId}`, `visibility` must equal `'public'` ONLY when `is_active == true` (`'admin'` when `is_active == false`).
6. **Community Voices Consent Gate & Beneficiary PII Split-Collection Invariant**:
   - In `/community_voices/{voiceId}`, a voice CANNOT be saved with `status == 'published'` unless `consent_confirmed == true`, `consent_date.size() >= 1`, and `consent_type != 'none'`.
   - `visibility` must equal `'public'` ONLY when `status == 'published' && consent_confirmed == true` (and `'admin'` otherwise). Public unauthenticated `get` reads succeed ONLY when `existing().status == 'published' && existing().consent_confirmed == true && existing().visibility == 'public'`.
   - When `allow_real_name == false`, `identity_display_mode` CANNOT be `'real_name'`.
   - Confidential beneficiary `person_name` and internal `publication_permission` notes are isolated in `/community_voices_consent/{voiceId}`, which strictly restricts `get`, `create`, `update`, and `delete` exclusively to `isAdmin()` (zero public read access).
7. **Content Editable, Design Locked Invariant**:
   - All CMS collections (including `/volunteers/{volunteerId}`, `/volunteer_stats/{statId}`, `/volunteer_section_settings/{configId}`, `/impact_projects_config/{configId}`, `/strategic_pillars/{pillarId}`, `/footer_settings/{configId}`, `/footer_explore_menus/{menuId}`, `/footer_contacts/{contactId}`, and `/organization_locations/{locationId}`) strictly allowlist editorial content, CTA/menu routing, target, active toggles, optimized WebP image metadata, and `focal_position` / `focal_position_x` / `focal_position_y`. Any injected styling/design keys (`cardBgColor`, `footerBg`, `cardColor`, `panelBg`, `headlineColor`, `buttonColor`, `fontFamily`, `iconColor`, etc.) are rejected via `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`.
8. **Temporal & Identity Immutability**: `createdAt` and `updatedAt` must equal server `request.time` on creation; `id` and `createdAt` are immutable on updates while `updatedAt == request.time` and `authorUid == request.auth.uid`.
9. **Zero Unbounded List Queries**: `allow list` is disabled across all collections; public website lookups use bounded `get` reads.

## 2. The "Dirty Dozen" Adversarial Payloads (Plus Extended Module Vectors)

1. **Payload 01 — Unverified Email Spoof**: `{ auth: { uid: "att-1", email: "youare31@gmail.com", email_verified: false } }` attempting `create` on `/navigation_menus/nav-spoof` → `PERMISSION_DENIED`.
2. **Payload 02 — Shadow Color Field Injection on Nav**: Valid admin payload adding `"textColor": "#FF0000"` on `/navigation_menus/nav-home` → `PERMISSION_DENIED`.
3. **Payload 03 — Author UID Spoofing**: Valid admin (`uid: "admin-1"`) setting `"authorUid": "other-uid"` → `PERMISSION_DENIED`.
4. **Payload 04 — Client Timestamp Forgery**: Setting `createdAt` or `updatedAt` to a past/future timestamp (`!= request.time`) → `PERMISSION_DENIED`.
5. **Payload 05 — Immutable `createdAt` Mutation**: Updating `title` while mutating `createdAt` on `/hero_sections/hero-slide-01` → `PERMISSION_DENIED`.
6. **Payload 06 — Orphaned Submenu Creation**: Setting `parent_id: "non-existent-parent"` where `/navigation_menus/non-existent-parent` does not exist → `PERMISSION_DENIED`.
7. **Payload 07 — Oversized Title Denial-of-Wallet**: Setting `title` to a 5,000-character string → `PERMISSION_DENIED`.
8. **Payload 08 — Duplicate Global Config (`id != 'global'`)**: Valid admin attempting `create` on `/community_voices_config/secondary` → `PERMISSION_DENIED`.
9. **Payload 09 — Community Voices Design-Lock Bypass (`panelBg`)**: Valid admin injecting `"panelBg": "#FF00FF"` into `/community_voices_config/global` → `PERMISSION_DENIED`.
10. **Payload 10 — Unconsented Beneficiary Voice Publication**: Valid admin attempting to set `status: "published"` with `consent_confirmed: false` in `/community_voices/voice-01` → `PERMISSION_DENIED`.
11. **Payload 11 — Real-Name Override Without Consent**: Valid admin setting `allow_real_name: false` together with `identity_display_mode: "real_name"` in `/community_voices/voice-01` → `PERMISSION_DENIED`.
12. **Payload 12 — Unauthorized PII Consent Read Attempt**: Unauthenticated or non-admin authenticated user attempting `get` on `/community_voices_consent/voice-01` → `PERMISSION_DENIED`.
13. **Payload 17 — Draft Volunteer Marked Public Leak Attempt**: Valid admin saving `/volunteers/vol-draft` with `status: "draft"` and `visibility: "public"` → `PERMISSION_DENIED`.
14. **Payload 18 — Volunteer Section Design-Lock Bypass (`carouselArrowColor`)**: Valid admin injecting `"carouselArrowColor": "#FF00FF"` into `/volunteer_section_settings/global` → `PERMISSION_DENIED`.
15. **Payload 19 — Arbitrary Site Page Key Injection**: Valid admin attempting `create` on `/site_pages/arbitrary_key` outside `['partners', 'policies', 'institutional_work', 'programs']` → `PERMISSION_DENIED`.
16. **Payload 20 — Site Page Content Shadow Field Injection**: Valid admin injecting an unrecognized top-level field into `/site_pages/partners.content` → `PERMISSION_DENIED`.
17. **Payload 21 — Unauthenticated Site Page Mutation**: Unauthenticated or non-admin user attempting `update` or `delete` on `/site_pages/policies` → `PERMISSION_DENIED`.

