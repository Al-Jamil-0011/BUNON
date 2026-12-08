/**
 * Supporting-page content. These are DRAFT TEMPLATES written for the demo —
 * the business owner must review and replace them (especially policies) before launch.
 *
 * DASHBOARD TARGET SHAPE (API migration):
 * FaqGroup: { group_en, group_bn, items: Array<{ q_en, q_bn, a_en, a_bn }> }
 * ContentSection: { heading_en, heading_bn, body_en[], body_bn[] }
 */
export type ContentSection = { heading: string; body: string[] }

export const faqs: Array<{ group: string; items: Array<{ q: string; a: string }> }> = [
  {
    group: 'Orders & payment',
    items: [
      { q: 'How do I place an order?', a: 'Add pieces to your bag, open the bag and choose “Proceed to checkout”. Enter your contact and delivery details, review the summary and confirm. (In this demo no real order is placed.)' },
      { q: 'Which payment methods do you accept?', a: 'Cash on Delivery is planned at launch. Online payment options will be added in a later phase.' },
      { q: 'Can I change or cancel my order?', a: 'Contact us as soon as possible with your order reference and we will do our best to help before dispatch.' },
    ],
  },
  {
    group: 'Delivery',
    items: [
      { q: 'Where do you deliver?', a: 'We plan to deliver across Bangladesh. Delivery charges are shown at checkout before you confirm.' },
      { q: 'How long does delivery take?', a: 'Delivery times depend on your district and courier partner. Final timelines will be confirmed before launch.' },
    ],
  },
  {
    group: 'Sizing & care',
    items: [
      { q: 'How do I choose my size?', a: 'Every product page has a size guide with garment measurements. Compare them with a Panjabi that fits you well.' },
      { q: 'How should I care for my Panjabi?', a: 'Care instructions are listed on each product page. As a rule, wash gently in cold water, dry in shade and iron on the reverse.' },
    ],
  },
  {
    group: 'Exchanges',
    items: [
      { q: 'Can I exchange a size?', a: 'Our intended policy is size exchange on unworn pieces with original tags. Please see the Returns & Exchange page for the full draft policy.' },
    ],
  },
]

export const policies: Record<string, { title: string; intro: string; sections: ContentSection[] }> = {
  shipping: {
    title: 'Shipping information',
    intro: 'How delivery will work at BUNON. Rates below are demo values and will be confirmed before launch.',
    sections: [
      { heading: 'Delivery areas', body: ['We intend to deliver to all 64 districts of Bangladesh through courier partners.'] },
      { heading: 'Delivery charges (demo)', body: ['Inside Dhaka: ৳80.', 'Outside Dhaka: ৳150.', 'Express: ৳200.', 'Standard delivery is complimentary on orders over ৳6,000 (demo rule).'] },
      { heading: 'Order confirmation', body: ['After you order, our team may call the number you provide to confirm details before dispatch.'] },
      { heading: 'Tracking', body: ['Tracking details will be shared once courier integration is available.'] },
    ],
  },
  returns: {
    title: 'Returns & exchange',
    intro: 'Our draft policy for exchanges and returns — to be finalised by BUNON before launch.',
    sections: [
      { heading: 'Size exchange', body: ['Unworn pieces with original tags and packaging may be exchanged for a different size, subject to availability.'] },
      { heading: 'Damaged or incorrect items', body: ['If an item arrives damaged or is not what you ordered, contact us with photos and your order reference so we can make it right.'] },
      { heading: 'How to request', body: ['Contact us through the Contact page with your order reference, the item and the reason for the request.'] },
      { heading: 'Not eligible', body: ['Worn, washed or altered items, and items without original tags.'] },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    intro: 'A draft summary of how BUNON intends to handle personal information. This must be reviewed by the business (and legal counsel) before launch.',
    sections: [
      { heading: 'What we collect', body: ['Information you provide when you order or contact us: name, phone number, email (optional) and delivery address.'] },
      { heading: 'How we use it', body: ['To process and deliver orders, provide customer service and — only if you subscribe — send newsletters.'] },
      { heading: 'This demo', body: ['This demonstration storefront stores your bag, wishlist and recently viewed items only in your own browser (localStorage). Nothing is sent to a server.'] },
      { heading: 'Your choices', body: ['You can ask us to update or delete your information, and you can unsubscribe from emails at any time.'] },
    ],
  },
  terms: {
    title: 'Terms & conditions',
    intro: 'Draft terms for using the BUNON website. To be reviewed and finalised before launch.',
    sections: [
      { heading: 'Using this website', body: ['By using this website you agree to these terms. Content and imagery are for personal, non-commercial use.'] },
      { heading: 'Products & pricing', body: ['Prices are shown in Bangladeshi Taka (৳). We aim to display colours and details accurately, but screens may vary.'] },
      { heading: 'Orders', body: ['An order is confirmed only when BUNON accepts it. We may decline or cancel an order, for example if an item becomes unavailable.'] },
      { heading: 'Demo notice', body: ['The current website is a frontend demonstration. No orders are processed and no payments are taken.'] },
    ],
  },
}
