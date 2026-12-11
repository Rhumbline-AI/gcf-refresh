export const TEAM_PHOTO_VARIANTS = ['slide', 'rise', 'focus', 'drift'] as const
export type TeamPhotoVariant = (typeof TEAM_PHOTO_VARIANTS)[number]
