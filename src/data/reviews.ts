import type { Review } from '../types'

/**
 * VERIFIED-BUYER REVIEWS
 * Reviews come only from customers after an order is delivered and moderated in the admin dashboard.
 * Kept as an empty array until the backend API is connected.
 */
export const reviews: Review[] = []

export function getApprovedReviews(productId: string): Review[] {
  return reviews
    .filter((r) => r.productId === productId && r.status === 'approved')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getReviewSummary(productId: string) {
  const approved = getApprovedReviews(productId)
  const count = approved.length
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  const fitCounts = { small: 0, true: 0, large: 0 }

  let sum = 0
  for (const r of approved) {
    sum += r.rating
    distribution[r.rating] += 1
    if (r.fit) fitCounts[r.fit] += 1
  }

  const average = count ? Number((sum / count).toFixed(1)) : 0
  const totalFit = fitCounts.small + fitCounts.true + fitCounts.large
  let dominantFit: 'small' | 'true' | 'large' | null = null
  if (totalFit > 0) {
    dominantFit = (['true', 'small', 'large'] as const).reduce((best, cur) =>
      fitCounts[cur] > fitCounts[best] ? cur : best,
    )
  }

  return { count, average, distribution, dominantFit, approved }
}
