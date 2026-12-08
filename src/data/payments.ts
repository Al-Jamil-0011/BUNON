export type PaymentChannelChip = {
  id: 'bkash' | 'nagad' | 'card'
  label_en: string
  label_bn: string
  /** TODO: Replace with official brand logo path from each provider's media kit. */
  logoSrc?: string
}

export type PaymentMethodConfig = {
  id: 'cod' | 'online'
  label_en: string
  label_bn: string
  body_en: string
  body_bn: string
  enabled: boolean
  comingSoon: boolean
  channels?: PaymentChannelChip[]
}

/**
 * DASHBOARD-READY PAYMENT METHODS CONFIG
 * Toggle `enabled` / `comingSoon` from the admin dashboard when bKash/Nagad/SSLCommerz are live.
 */
export const paymentMethods: PaymentMethodConfig[] = [
  {
    id: 'cod',
    label_en: 'Cash on Delivery',
    label_bn: 'ক্যাশ অন ডেলিভারি',
    body_en: 'Pay in cash when your order arrives. Our team may call to confirm.',
    body_bn: 'পণ্য হাতে পেয়ে নগদে মূল্য পরিশোধ করুন। অর্ডার নিশ্চিত করতে আমরা কল করতে পারি।',
    enabled: true,
    comingSoon: false,
  },
  {
    id: 'online',
    label_en: 'Online payment — coming soon',
    label_bn: 'অনলাইন পেমেন্ট — শীঘ্রই আসছে',
    body_en: 'Mobile wallets and cards will be enabled in the next release.',
    body_bn: 'মোবাইল ওয়ালেট ও কার্ড পেমেন্ট পরবর্তী আপডেটে চালু হবে।',
    enabled: false,
    comingSoon: true,
    channels: [
      { id: 'bkash', label_en: 'bKash', label_bn: 'বিকাশ' },
      { id: 'nagad', label_en: 'Nagad', label_bn: 'নগদ' },
      { id: 'card', label_en: 'Card', label_bn: 'কার্ড' },
    ],
  },
]
