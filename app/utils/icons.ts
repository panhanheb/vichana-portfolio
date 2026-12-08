import type { SocialLink } from '#shared/portfolio'

/** Iconify names (@nuxt/icon) for brand logos. UI glyphs use Material Symbols instead. */
const BRAND_ICONS: Record<SocialLink['icon'], string> = {
  linkedin: 'mdi:linkedin',
  github: 'mdi:github',
  instagram: 'mdi:instagram',
  tiktok: 'ic:baseline-tiktok',
  mail: 'mdi:email-outline',
}

export const brandIcon = (name: SocialLink['icon']) => BRAND_ICONS[name]
