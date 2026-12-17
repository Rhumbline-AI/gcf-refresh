import * as migration_20260306_120000_add_work2_cta from './20260306_120000_add_work2_cta';
import * as migration_20260306_140000_add_hero_background_video from './20260306_140000_add_hero_background_video';
import * as migration_20260306_180000_add_hero_about_headline_image from './20260306_180000_add_hero_about_headline_image';
import * as migration_20260409_000221_add_faq_block from './20260409_000221_add_faq_block';
import * as migration_20260626_000000_fix_contact_form_email from './20260626_000000_fix_contact_form_email';
import * as migration_20260707_000000_pov_articles_post_link from './20260707_000000_pov_articles_post_link';
import * as migration_20261208_165937_add_team_members from './20261208_165937_add_team_members';
import * as migration_20261211_160009_add_header_nav_dropdowns from './20261211_160009_add_header_nav_dropdowns';
import * as migration_20261214_191020_add_projects_seo from './20261214_191020_add_projects_seo';
import * as migration_20261214_193606_clean_slugs from './20261214_193606_clean_slugs';
import * as migration_20261214_213041_retire_growth_fuel from './20261214_213041_retire_growth_fuel';
import * as migration_20261216_165641_seo_meta_copy from './20261216_165641_seo_meta_copy';
import * as migration_20261217_171944_add_team_childhood_photo from './20261217_171944_add_team_childhood_photo';

export const migrations = [
  {
    up: migration_20260306_120000_add_work2_cta.up,
    down: migration_20260306_120000_add_work2_cta.down,
    name: '20260306_120000_add_work2_cta',
  },
  {
    up: migration_20260306_140000_add_hero_background_video.up,
    down: migration_20260306_140000_add_hero_background_video.down,
    name: '20260306_140000_add_hero_background_video',
  },
  {
    up: migration_20260306_180000_add_hero_about_headline_image.up,
    down: migration_20260306_180000_add_hero_about_headline_image.down,
    name: '20260306_180000_add_hero_about_headline_image',
  },
  {
    up: migration_20260409_000221_add_faq_block.up,
    down: migration_20260409_000221_add_faq_block.down,
    name: '20260409_000221_add_faq_block',
  },
  {
    up: migration_20260626_000000_fix_contact_form_email.up,
    down: migration_20260626_000000_fix_contact_form_email.down,
    name: '20260626_000000_fix_contact_form_email',
  },
  {
    up: migration_20260707_000000_pov_articles_post_link.up,
    down: migration_20260707_000000_pov_articles_post_link.down,
    name: '20260707_000000_pov_articles_post_link',
  },
  {
    up: migration_20261208_165937_add_team_members.up,
    down: migration_20261208_165937_add_team_members.down,
    name: '20261208_165937_add_team_members',
  },
  {
    up: migration_20261211_160009_add_header_nav_dropdowns.up,
    down: migration_20261211_160009_add_header_nav_dropdowns.down,
    name: '20261211_160009_add_header_nav_dropdowns',
  },
  {
    up: migration_20261214_191020_add_projects_seo.up,
    down: migration_20261214_191020_add_projects_seo.down,
    name: '20261214_191020_add_projects_seo',
  },
  {
    up: migration_20261214_193606_clean_slugs.up,
    down: migration_20261214_193606_clean_slugs.down,
    name: '20261214_193606_clean_slugs',
  },
  {
    up: migration_20261214_213041_retire_growth_fuel.up,
    down: migration_20261214_213041_retire_growth_fuel.down,
    name: '20261214_213041_retire_growth_fuel',
  },
  {
    up: migration_20261216_165641_seo_meta_copy.up,
    down: migration_20261216_165641_seo_meta_copy.down,
    name: '20261216_165641_seo_meta_copy',
  },
  {
    up: migration_20261217_171944_add_team_childhood_photo.up,
    down: migration_20261217_171944_add_team_childhood_photo.down,
    name: '20261217_171944_add_team_childhood_photo'
  },
];
