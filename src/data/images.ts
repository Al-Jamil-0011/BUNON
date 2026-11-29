import type { ImageAsset } from '../types'

/**
 * CENTRAL IMAGE REGISTRY — DEMO IMAGERY
 * ------------------------------------------------------------------
 * Every photograph on the site is referenced from here by key.
 *
 * Current source: free photos from Pexels (https://www.pexels.com/license/),
 * hot-linked from the Pexels CDN with responsive sizes. Pexels allows free
 * commercial use without attribution; credits are kept below anyway.
 *
 * To launch with real BUNON photography, put files in /public/images and
 * replace a `pexels(...)` call with `local('file.jpg', alt)` — no component
 * changes are needed.
 */

const WIDTHS = [480, 800, 1200, 1600, 2200]

/** Builds a Pexels CDN asset with a responsive srcset. */
function pexels(id: number, alt: string, position = 'center', credit?: string): ImageAsset {
  const url = (w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`
  return {
    src: url(1200),
    srcSet: WIDTHS.map((w) => `${url(w)} ${w}w`).join(', '),
    alt,
    position,
    credit: credit ? { name: credit, url: `https://www.pexels.com/photo/${id}/`, source: 'Pexels' } : undefined,
  }
}

/** Local file in /public/images (for real BUNON photography). */
export function local(file: string, alt: string, position = 'center'): ImageAsset {
  return { src: `/images/${file}`, alt, position }
}

// ---- Photo pool (Pexels IDs) ------------------------------------------------
const P = {
  whiteDoorway: pexels(40366338, 'Man in an ivory Panjabi standing by an ornate doorway', '50% 30%', 'Ali Jafar'),
  blackArchitecture: pexels(40366359, 'Man in a black Panjabi in a classical architectural setting', '50% 30%', 'Ali Jafar'),
  embroideryDetail: pexels(40341347, 'Close-up of fine embroidery on a white Panjabi', 'center', 'Rajeshwari Banik'),
  whiteStudioStool: pexels(17585738, 'Man in a white Panjabi seated on a stool in a light studio', '50% 30%'),
  whiteStudio: pexels(17585737, 'Man in a white Panjabi against a light studio backdrop', '50% 30%'),
  whiteGreenery: pexels(37045884, 'Man in a white Panjabi surrounded by greenery', '50% 30%'),
  whiteOutdoor: pexels(36697919, 'Man in white traditional attire outdoors', '50% 30%'),
  beigePark: pexels(28758558, 'Man in a beige Panjabi in a green park', '50% 30%'),
  beigeSmile: pexels(5938772, 'Smiling man in a beige Panjabi on a sunny day', '50% 30%'),
  blackOutdoor: pexels(9474563, 'Man in a black Panjabi adjusting his sleeve outdoors', '50% 30%'),
  blackStudio: pexels(8770930, 'Man in a black Panjabi with a brown scarf on a white background', '50% 30%', 'Gustavo Fring'),
  blackStudioWide: pexels(8770930, 'Man in a black Panjabi with a brown scarf on a white background', '68% 30%', 'Gustavo Fring'),
  maroonEmbroidered: pexels(8217656, 'Man in an embroidered festive Panjabi', '50% 30%'),
  mustard: pexels(18418574, 'Man in a mustard Panjabi leaning against a tree', '50% 30%'),
  saffronEmbroidered: pexels(7956933, 'Man in a saffron embroidered Panjabi against a dark backdrop', '50% 30%'),
  embroideredStudio: pexels(8217656, 'Man in an embroidered Panjabi against a dark studio backdrop', '50% 30%'),
  blueIndoor: pexels(36697919, 'Man in tailored traditional attire outdoors', '50% 30%'),
  twoMenWhite: pexels(16777497, 'Two men in white Panjabi outdoors', '50% 35%', 'Ali Photographer'),
  // Fabric & texture
  wovenBeige: pexels(6276056, 'Close-up of beige woven fabric', 'center'),
  wovenBeigeFocus: pexels(6276020, 'Beige woven fabric in selective focus', 'center'),
  brownPattern: pexels(6276056, 'Close-up detail of textured woven fabric', 'center'),
  darkWeave: pexels(7598386, 'Close-up of a dark woven fabric', 'center'),
  greenFabric: pexels(7641151, 'Dark green fabric texture', 'center'),
  whiteFabric: pexels(6979822, 'Textured white fabric', 'center'),
  blackFabric: pexels(4863008, 'Black fabric macro', 'center'),
  blueFabric: pexels(13368318, 'Textured blue fabric', 'center'),
  satin: pexels(1487809, 'Dark satin with a soft sheen', 'center'),
}

export const images = {
  heroMain: P.twoMenWhite,
  heroPortrait: P.whiteDoorway,
  heroInset: P.embroideryDetail,
  featured: P.blackArchitecture,
  featuredDetail: P.brownPattern,
  everydayCotton: P.whiteGreenery,
  festiveJacquard: P.blackArchitecture,
  signatureSilk: P.embroideredStudio,
  storyA: P.wovenBeige,
  storyB: P.whiteDoorway,
  campaign: P.blackStudioWide,
  craftMain: P.wovenBeigeFocus,
  craftDetail: P.brownPattern,
} satisfies Record<string, ImageAsset>

export type ImageKey = keyof typeof images

/** Product photography (front view, alternate/detail view). */
export const productPhotos = {
  ivoryJacquard: [P.whiteStudioStool, P.embroideryDetail],
  maroonSilk: [P.maroonEmbroidered, P.satin],
  sandLinen: [P.beigePark, P.wovenBeige],
  charcoalCotton: [P.blackOutdoor, P.darkWeave],
  khadi: [P.beigeSmile, P.whiteFabric],
  mustard: [P.mustard, P.brownPattern],
  midnight: [P.blackArchitecture, P.darkWeave],
  pearlLinen: [P.whiteGreenery, P.wovenBeigeFocus],
  white: [P.whiteStudio, P.whiteFabric],
  saffron: [P.saffronEmbroidered, P.brownPattern],
  ink: [P.blackStudio, P.blackFabric],
  mist: [P.blueIndoor, P.blueFabric],
} satisfies Record<string, ImageAsset[]>

/** A third gallery view per fabric (texture close-up). */
export const fabricDetail: Record<string, ImageAsset> = {
  Cotton: P.wovenBeigeFocus,
  'Linen Blend': P.wovenBeige,
  Khadi: P.whiteFabric,
  Jacquard: P.brownPattern,
  'Silk Blend': P.satin,
}

/** Credit list (rendered nowhere by default; kept for licensing records). */
export const imageCredits = Object.values(P).map((i) => ({ alt: i.alt, ...i.credit, src: i.src }))
