import { Pool, RowDataPacket } from 'mysql2/promise';

export interface AppliedMigrationRecord {
  version: string;
  name: string;
}

interface MigrationRow extends RowDataPacket {
  version: string;
  name: string;
}

interface MigrationDefinition {
  version: string;
  name: string;
  statements: string[];
}

/**
 * Version-controlled, backward-compatible, strictly non-destructive MySQL migrations.
 * - Never drops existing production tables.
 * - Never truncates or deletes existing production records.
 * - Safe to execute repeatedly across deployments.
 */
export const MYSQL_MIGRATIONS: MigrationDefinition[] = [
  {
    version: '001_core_kv_and_governance',
    name: 'Core KV store, admin users, sessions, audit logs, revisions, and inquiries',
    statements: [
      `CREATE TABLE IF NOT EXISTS wijna_kv_store (
        store_key VARCHAR(120) NOT NULL PRIMARY KEY,
        payload LONGTEXT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_admin_users (
        uid VARCHAR(120) NOT NULL PRIMARY KEY,
        email VARCHAR(190) NOT NULL UNIQUE,
        username VARCHAR(120) DEFAULT NULL,
        display_name VARCHAR(160) NOT NULL,
        role VARCHAR(32) NOT NULL DEFAULT 'editor',
        password_hash TEXT DEFAULT NULL,
        created_at VARCHAR(48) NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_admin_role (role)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_admin_sessions (
        token_hash CHAR(64) NOT NULL PRIMARY KEY,
        token_prefix VARCHAR(24) NOT NULL DEFAULT '',
        username VARCHAR(120) NOT NULL,
        display_name VARCHAR(160) DEFAULT '',
        email VARCHAR(190) DEFAULT '',
        role VARCHAR(32) NOT NULL DEFAULT 'editor',
        created_at_ms BIGINT NOT NULL,
        expires_at_ms BIGINT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_sessions_expires (expires_at_ms)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_audit_logs (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        actor_name VARCHAR(160) NOT NULL,
        actor_role VARCHAR(32) NOT NULL,
        action VARCHAR(160) NOT NULL,
        target VARCHAR(190) NOT NULL,
        summary TEXT,
        publishing_status VARCHAR(32) DEFAULT 'system',
        created_at VARCHAR(48) NOT NULL,
        INDEX idx_wijna_audit_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_revisions (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        entity_type VARCHAR(64) NOT NULL DEFAULT 'homepage',
        entity_id VARCHAR(120) NOT NULL DEFAULT 'global',
        label VARCHAR(200) NOT NULL DEFAULT '',
        actor_name VARCHAR(160) NOT NULL DEFAULT 'Administrator',
        snapshot_json LONGTEXT NOT NULL,
        created_at VARCHAR(48) NOT NULL,
        INDEX idx_wijna_rev_entity (entity_type, entity_id),
        INDEX idx_wijna_rev_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_inquiries (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        category_key VARCHAR(64) NOT NULL,
        category_title VARCHAR(160) NOT NULL,
        name VARCHAR(160) NOT NULL,
        email VARCHAR(190) NOT NULL,
        organization VARCHAR(190) DEFAULT '',
        phone VARCHAR(64) DEFAULT '',
        location VARCHAR(160) DEFAULT '',
        message TEXT,
        details_json LONGTEXT,
        recipient_email VARCHAR(190) DEFAULT '',
        email_sent TINYINT(1) DEFAULT 0,
        email_provider VARCHAR(32) DEFAULT 'queued',
        status VARCHAR(32) DEFAULT 'new',
        admin_notes TEXT,
        created_at VARCHAR(48) NOT NULL,
        updated_at VARCHAR(48) DEFAULT NULL,
        INDEX idx_wijna_inq_status (status),
        INDEX idx_wijna_inq_category (category_key),
        INDEX idx_wijna_inq_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    ],
  },
  {
    version: '002_cms_pages_stories_media',
    name: 'Normalized media library, CMS pages, stories, story labels, and community voices',
    statements: [
      `CREATE TABLE IF NOT EXISTS wijna_media (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        file_name VARCHAR(255) NOT NULL,
        file_path VARCHAR(512) NOT NULL,
        mime_type VARCHAR(100) NOT NULL DEFAULT 'image/webp',
        size_bytes BIGINT NOT NULL DEFAULT 0,
        width INT DEFAULT NULL,
        height INT DEFAULT NULL,
        alt_text VARCHAR(255) DEFAULT '',
        caption TEXT,
        language VARCHAR(16) NOT NULL DEFAULT 'shared',
        category VARCHAR(100) NOT NULL DEFAULT 'Community Photography',
        associated_content_json LONGTEXT,
        display_order INT NOT NULL DEFAULT 0,
        publishing_status VARCHAR(32) NOT NULL DEFAULT 'published',
        uploaded_at VARCHAR(48) NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_media_category (category),
        INDEX idx_wijna_media_status (publishing_status),
        INDEX idx_wijna_media_order (display_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_story_labels (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        slug VARCHAR(140) NOT NULL UNIQUE,
        name VARCHAR(160) NOT NULL,
        description TEXT,
        color VARCHAR(32) DEFAULT '',
        display_order INT NOT NULL DEFAULT 0,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_pages (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        slug VARCHAR(190) NOT NULL UNIQUE,
        title VARCHAR(255) NOT NULL,
        subtitle TEXT,
        category VARCHAR(120) DEFAULT '',
        label_id VARCHAR(120) DEFAULT NULL,
        project_id VARCHAR(120) DEFAULT NULL,
        featured_image_url VARCHAR(512) DEFAULT '',
        status VARCHAR(32) NOT NULL DEFAULT 'published',
        blocks_json LONGTEXT,
        seo_json TEXT,
        metadata_json LONGTEXT,
        published_at VARCHAR(48) DEFAULT NULL,
        created_at VARCHAR(48) NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_pages_status (status),
        INDEX idx_wijna_pages_category (category)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_stories (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        slug VARCHAR(190) NOT NULL UNIQUE,
        title VARCHAR(255) NOT NULL,
        short_summary TEXT,
        full_content LONGTEXT,
        category VARCHAR(120) DEFAULT '',
        theme VARCHAR(120) DEFAULT '',
        story_type VARCHAR(64) DEFAULT 'impact',
        location VARCHAR(190) DEFAULT '',
        author VARCHAR(160) DEFAULT '',
        author_role VARCHAR(160) DEFAULT '',
        featured_image_url VARCHAR(512) DEFAULT '',
        image_alt VARCHAR(255) DEFAULT '',
        pull_quotes_json LONGTEXT,
        gallery_json LONGTEXT,
        inline_images_json LONGTEXT,
        status VARCHAR(32) NOT NULL DEFAULT 'published',
        is_featured TINYINT(1) NOT NULL DEFAULT 0,
        display_order INT NOT NULL DEFAULT 0,
        publication_date VARCHAR(48) DEFAULT '',
        created_at VARCHAR(48) NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_stories_status (status),
        INDEX idx_wijna_stories_featured (is_featured, display_order),
        INDEX idx_wijna_stories_category (category)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_community_voices (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        quote TEXT NOT NULL,
        attribution_name VARCHAR(160) DEFAULT '',
        location VARCHAR(160) DEFAULT '',
        role_label VARCHAR(160) DEFAULT '',
        photo_url VARCHAR(512) DEFAULT '',
        consent_type VARCHAR(64) DEFAULT '',
        identity_mode VARCHAR(64) DEFAULT '',
        status VARCHAR(32) NOT NULL DEFAULT 'published',
        display_order INT NOT NULL DEFAULT 0,
        created_at VARCHAR(48) NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_voices_status (status, display_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    ],
  },
  {
    version: '003_navigation_hero_projects_people',
    name: 'Navigation menus, hero sections, strategic pillars, projects, volunteers, and team members',
    statements: [
      `CREATE TABLE IF NOT EXISTS wijna_navigation_menus (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        parent_id VARCHAR(120) DEFAULT NULL,
        label VARCHAR(160) NOT NULL,
        destination_type VARCHAR(48) NOT NULL DEFAULT 'internal_page',
        target_page_id VARCHAR(160) DEFAULT NULL,
        custom_url VARCHAR(512) DEFAULT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        display_order INT NOT NULL DEFAULT 0,
        metadata_json TEXT,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_nav_parent (parent_id),
        INDEX idx_wijna_nav_order (display_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_hero_sections (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        image_url VARCHAR(512) DEFAULT '',
        image_alt VARCHAR(255) DEFAULT '',
        focal_position VARCHAR(48) DEFAULT 'center',
        cta_buttons_json LONGTEXT,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        display_order INT NOT NULL DEFAULT 0,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_hero_active_order (is_active, display_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_strategic_pillars (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        summary TEXT,
        category VARCHAR(120) DEFAULT '',
        image_url VARCHAR(512) DEFAULT '',
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        display_order INT NOT NULL DEFAULT 0,
        metadata_json LONGTEXT,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_pillars_order (display_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_projects (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        slug VARCHAR(190) NOT NULL,
        title VARCHAR(255) NOT NULL,
        summary TEXT,
        category VARCHAR(120) DEFAULT '',
        location VARCHAR(190) DEFAULT '',
        status VARCHAR(48) NOT NULL DEFAULT 'active',
        pillar_id VARCHAR(120) DEFAULT NULL,
        image_url VARCHAR(512) DEFAULT '',
        details_json LONGTEXT,
        display_order INT NOT NULL DEFAULT 0,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_projects_status (status),
        INDEX idx_wijna_projects_slug (slug)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_volunteers (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        slug VARCHAR(190) NOT NULL,
        name VARCHAR(160) NOT NULL,
        country VARCHAR(120) DEFAULT '',
        placement_location VARCHAR(190) DEFAULT '',
        period VARCHAR(120) DEFAULT '',
        role_title VARCHAR(190) DEFAULT '',
        quote TEXT,
        story_summary LONGTEXT,
        photo_url VARCHAR(512) DEFAULT '',
        status VARCHAR(32) NOT NULL DEFAULT 'published',
        display_order INT NOT NULL DEFAULT 0,
        metadata_json LONGTEXT,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_volunteers_status (status, display_order),
        INDEX idx_wijna_volunteers_slug (slug)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_team_members (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        name VARCHAR(160) NOT NULL,
        role_title VARCHAR(190) DEFAULT '',
        member_group VARCHAR(64) NOT NULL DEFAULT 'core_team',
        bio TEXT,
        photo_url VARCHAR(512) DEFAULT '',
        status VARCHAR(32) NOT NULL DEFAULT 'published',
        display_order INT NOT NULL DEFAULT 0,
        metadata_json LONGTEXT,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_team_group_order (member_group, display_order),
        INDEX idx_wijna_team_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    ],
  },
  {
    version: '004_bilingual_maintenance_settings',
    name: 'Bilingual translations (ID/EN), website maintenance settings, and site configuration settings',
    statements: [
      `CREATE TABLE IF NOT EXISTS wijna_translations (
        id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        scope VARCHAR(32) NOT NULL DEFAULT 'cms',
        module_key VARCHAR(100) NOT NULL,
        entry_key VARCHAR(160) NOT NULL,
        lang VARCHAR(8) NOT NULL DEFAULT 'id',
        content_value LONGTEXT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_wijna_translation (scope, module_key, entry_key, lang),
        INDEX idx_wijna_trans_module_lang (module_key, lang)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_maintenance_settings (
        id VARCHAR(32) NOT NULL PRIMARY KEY,
        enabled TINYINT(1) NOT NULL DEFAULT 0,
        title_en VARCHAR(255) NOT NULL,
        title_id VARCHAR(255) NOT NULL,
        description_en TEXT NOT NULL,
        description_id TEXT NOT NULL,
        additional_info_en TEXT,
        additional_info_id TEXT,
        estimated_completion_en VARCHAR(190) DEFAULT '',
        estimated_completion_id VARCHAR(190) DEFAULT '',
        show_estimated_completion TINYINT(1) NOT NULL DEFAULT 0,
        footer_text VARCHAR(255) NOT NULL DEFAULT 'Wahana Wijnamurni Indonesia (WIJNA)',
        illustration_style VARCHAR(32) NOT NULL DEFAULT 'default_svg',
        illustration_url VARCHAR(512) DEFAULT '',
        illustration_alt VARCHAR(255) DEFAULT '',
        retry_after_seconds INT NOT NULL DEFAULT 3600,
        updated_at VARCHAR(48) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS wijna_site_settings (
        setting_key VARCHAR(120) NOT NULL PRIMARY KEY,
        category VARCHAR(64) NOT NULL DEFAULT 'general',
        payload_json LONGTEXT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wijna_settings_cat (category)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    ],
  },
];

export const TOTAL_RELATIONAL_TABLES = 19;

export async function runSafeMysqlMigrations(pool: Pool): Promise<AppliedMigrationRecord[]> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS wijna_schema_migrations (
      version VARCHAR(64) NOT NULL PRIMARY KEY,
      name VARCHAR(190) NOT NULL,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [existingRows] = await pool.query<MigrationRow[]>(
    'SELECT version, name FROM wijna_schema_migrations ORDER BY version ASC'
  );
  const appliedSet = new Set(existingRows.map((r) => r.version));

  for (const migration of MYSQL_MIGRATIONS) {
    // Always execute CREATE TABLE IF NOT EXISTS idempotently if migration not yet recorded
    if (!appliedSet.has(migration.version)) {
      for (const sql of migration.statements) {
        await pool.query(sql);
      }
      await pool.execute(
        `INSERT INTO wijna_schema_migrations (version, name)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        [migration.version, migration.name]
      );
      appliedSet.add(migration.version);
      console.log(`[MySQL Migration] Applied ${migration.version}: ${migration.name}`);
    }
  }

  const [finalRows] = await pool.query<MigrationRow[]>(
    'SELECT version, name FROM wijna_schema_migrations ORDER BY version ASC'
  );
  return finalRows.map((r) => ({ version: r.version, name: r.name }));
}
