import { useMemo, useState } from 'react'
import type { Promotion, PromotionType } from '../types'
import { promotions, storeSettings } from '../data/promotions'
import type { Lang } from '../i18n/messages'

export type CouponEvaluation =
  | { ok: true; promotion: Promotion; discountAmount: number; code: string }
  | { ok: false; reason: 'empty' | 'invalid' | 'expired' | 'minOrder' | 'notEligible'; minOrder?: number; code: string }

function isWithinWindow(p: Promotion, nowMs: number): boolean {
  const start = Date.parse(p.startsAt)
  const end = Date.parse(p.endsAt)
  return Number.isFinite(start) && Number.isFinite(end) && nowMs >= start && nowMs <= end
}

export function getLocalizedPromotionCopy(p: Promotion, lang: Lang) {
  return {
    title: lang === 'bn' ? p.title_bn : p.title_en,
    subtitle: lang === 'bn' ? p.subtitle_bn : p.subtitle_en,
    ctaLabel: lang === 'bn' ? p.ctaLabel_bn : p.ctaLabel_en,
  }
}

export function computeBundleDiscount(itemCount: number, subtotal: number): number {
  if (itemCount < storeSettings.bundleMinQty || subtotal <= 0) return 0
  return Math.round((subtotal * storeSettings.bundleDiscountPercent) / 100)
}

/**
 * `subtotal` is the whole bag (used for the minimum order); `eligibleFor` returns the part of the
 * bag a scoped code (category / collection / chosen products) applies to. Mirrors place_order() in SQL.
 */
export function evaluateCouponCode(
  rawCode: string,
  subtotal: number,
  nowMs = Date.now(),
  eligibleFor?: (p: Promotion) => number,
): CouponEvaluation {
  const eligibleSubtotal = subtotal
  const code = rawCode.trim().toUpperCase()
  if (!code) return { ok: false, reason: 'empty', code: '' }

  const matching = promotions
    .filter((p) => p.active && p.code && p.code.toUpperCase() === code && p.type !== 'banner' && p.type !== 'collectionOffer')
    .sort((a, b) => b.priority - a.priority)

  if (!matching.length) return { ok: false, reason: 'invalid', code }

  const activeNow = matching.find((p) => isWithinWindow(p, nowMs))
  if (!activeNow) return { ok: false, reason: 'expired', code }

  if (activeNow.minOrder && eligibleSubtotal < activeNow.minOrder) {
    return { ok: false, reason: 'minOrder', minOrder: activeNow.minOrder, code }
  }

  const base = eligibleFor && activeNow.scope && activeNow.scope !== 'all' ? eligibleFor(activeNow) : subtotal
  if (base <= 0) return { ok: false, reason: 'notEligible', code }

  const rawDiscount =
    activeNow.discountType === 'percent'
      ? Math.round((base * activeNow.value) / 100)
      : activeNow.value

  return {
    ok: true,
    promotion: activeNow,
    discountAmount: Math.max(0, Math.min(base, rawDiscount)),
    code,
  }
}

/**
 * Single point of truth for all promotional placements.
 * Filters by active + date window + priority so every component stays dashboard/API agnostic.
 */
export function usePromotions() {
  const [mountTime] = useState(() => Date.now())

  return useMemo(() => {
    const active = promotions
      .filter((p) => p.active && isWithinWindow(p, mountTime))
      .sort((a, b) => b.priority - a.priority)

    const byType = (type: PromotionType) => active.filter((p) => p.type === type)
    const firstByType = (type: PromotionType) => active.find((p) => p.type === type) ?? null

    // Deduplicate active codes across coupons/collection/welcome offers for listings & PDP
    const codeOffers = active.filter((p, idx, arr) => p.code && p.showOnOffers !== false && arr.findIndex((o) => o.code === p.code) === idx)

    return {
      settings: storeSettings,
      active,
      announcements: byType('announcement'),
      popup: firstByType('popup'),
      banner: firstByType('banner'),
      collectionOffers: byType('collectionOffer'),
      signatureOffer: active.find((p) => p.type === 'collectionOffer' && p.targetCollection === 'signature') ?? firstByType('collectionOffer'),
      flashSale: firstByType('flashSale'),
      coupons: byType('coupon').filter((p) => p.showOnOffers !== false),
      codeOffers,
      byType,
      evaluateCoupon: (code: string, subtotal: number) => evaluateCouponCode(code, subtotal),
      bundleDiscount: computeBundleDiscount,
    }
  }, [mountTime])
}
