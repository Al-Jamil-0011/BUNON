import primaryDefaultUrl from '../../assets/brand/bunon-primary-logo.svg'
import primaryForestUrl from '../../assets/brand/bunon-primary-logo-dark.svg'
import primaryWhiteUrl from '../../assets/brand/bunon-primary-logo-white.svg'
import primaryInkUrl from '../../assets/brand/bunon-primary-logo-ink.svg'

import iconDefaultUrl from '../../assets/brand/bunon-brand-icon.svg'
import iconDarkUrl from '../../assets/brand/bunon-brand-icon-dark.svg'
import iconWhiteUrl from '../../assets/brand/bunon-brand-icon-white.svg'
import iconInkUrl from '../../assets/brand/bunon-brand-icon-ink.svg'

export type PrimaryLogoVariant = 'default' | 'forest' | 'dark' | 'white' | 'ink'
export type BrandIconVariant = 'default' | 'forest' | 'dark' | 'white' | 'ink'

/** Exact intrinsic dimensions from the vectorized SVG viewBoxes (no stretching). */
export const PRIMARY_LOGO_SIZE = {
  width: 823,
  height: 503.8,
  ratio: 823 / 503.8,
} as const

export const BRAND_ICON_SIZE = {
  width: 604.6,
  height: 494.8,
  ratio: 604.6 / 494.8,
} as const

export const PRIMARY_LOGO_ASSETS: Record<PrimaryLogoVariant, string> = {
  default: primaryDefaultUrl,
  forest: primaryForestUrl,
  dark: primaryForestUrl,
  white: primaryWhiteUrl,
  ink: primaryInkUrl,
}

export const BRAND_ICON_ASSETS: Record<BrandIconVariant, string> = {
  default: iconDefaultUrl,
  forest: iconDefaultUrl,
  dark: iconDarkUrl,
  white: iconWhiteUrl,
  ink: iconInkUrl,
}

export const PUBLIC_BRAND_ASSETS = {
  primaryLogoSvg: '/brand/bunon-primary-logo.svg',
  primaryLogoDarkSvg: '/brand/bunon-primary-logo-dark.svg',
  primaryLogoWhiteSvg: '/brand/bunon-primary-logo-white.svg',
  primaryLogoInkSvg: '/brand/bunon-primary-logo-ink.svg',
  brandIconSvg: '/brand/bunon-brand-icon.svg',
  brandIconDarkSvg: '/brand/bunon-brand-icon-dark.svg',
  brandIconWhiteSvg: '/brand/bunon-brand-icon-white.svg',
  brandIconInkSvg: '/brand/bunon-brand-icon-ink.svg',
  faviconSvg: '/brand/bunon-favicon.svg',
  faviconPng: '/brand/bunon-favicon.png',
  primaryLogoPng: '/brand/bunon-primary-logo.png',
  brandIconPng: '/brand/bunon-brand-icon.png',
  ogImage: '/brand/bunon-og.png',
} as const
