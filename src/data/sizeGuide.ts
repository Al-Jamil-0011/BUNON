import type { Size } from '../types'

/** DEMO size chart (inches) — replace with BUNON's real pattern measurements. */
export const sizeChart: Array<{ size: Size; chest: number; length: number; shoulder: number; sleeve: number }> = [
  { size: 'S', chest: 40, length: 40, shoulder: 17, sleeve: 24 },
  { size: 'M', chest: 42, length: 41, shoulder: 17.5, sleeve: 24.5 },
  { size: 'L', chest: 44, length: 42, shoulder: 18, sleeve: 25 },
  { size: 'XL', chest: 46, length: 43, shoulder: 18.5, sleeve: 25.5 },
  { size: 'XXL', chest: 48, length: 44, shoulder: 19, sleeve: 26 },
]

export const deliveryInfo = [
  { title: 'Delivery', body: 'Inside Dhaka ৳80 · Outside Dhaka ৳150 (demo rates).' },
  { title: 'Cash on Delivery', body: 'Pay in cash when your order arrives (demo).' },
  { title: 'Exchange', body: 'Size exchange on unworn pieces with tags — see our exchange policy.' },
]
