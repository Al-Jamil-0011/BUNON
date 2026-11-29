import { products } from '../data/products'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { Price } from '../components/common/Price'
import { BrandIcon } from '../components/brand/BrandIcon'
import { BrandLogo } from '../components/brand/BrandLogo'
import { ProductCard } from '../components/product/ProductCard'
import { QuantityStepper } from '../components/common/QuantityStepper'
import { useState } from 'react'
import s from './DesignSystemPage.module.css'

const palette = [
  { name: 'Forest', hex: '#183B32', role: 'Brand identity' },
  { name: 'Ivory', hex: '#F6F3ED', role: 'Primary canvas' },
  { name: 'Ink', hex: '#171A18', role: 'Primary text' },
  { name: 'Stone', hex: '#E7E0D6', role: 'Surfaces, rules' },
  { name: 'Brass', hex: '#B59A70', role: 'Accent — sparingly' },
  { name: 'White', hex: '#FFFFFF', role: 'Breathing space' },
]

const type = [
  { cls: 't-display-xl', label: 'Display XL', meta: 'Cormorant 400 · hero', text: 'Rooted in Tradition.' },
  { cls: 't-display-l', label: 'Display L', meta: 'Cormorant 400 · statements', text: 'Our most refined Panjabi.' },
  { cls: 't-display-m', label: 'Display M', meta: 'Cormorant 400 · section titles', text: 'New arrivals' },
  { cls: 't-heading', label: 'Heading', meta: 'Manrope 500', text: 'Delivery & exchange' },
  { cls: 't-body-l', label: 'Body L', meta: 'Manrope 400 · 1.65', text: 'Discover contemporary elegance through thoughtfully presented fashion.' },
  { cls: 't-body', label: 'Body', meta: 'Manrope 400 · 1.6', text: 'Soft, mid-weight cotton in a versatile charcoal.' },
  { cls: 't-label', label: 'Label', meta: 'Manrope 600 · tracked caps', text: 'The Festive Edit' },
]

/** Living style guide for the Step 1 design foundation. Route: /design-system */
export default function DesignSystemPage() {
  const [qty, setQty] = useState(1)
  return (
    <div className={`container ${s.page}`}>
      <p className="t-label t-subtle">Step 1 — Design foundation</p>
      <h1 className="t-display-l" style={{ margin: '16px 0 48px' }}>The BUNON <em>design system</em></h1>

      <section className={s.block}>
        <h2 className={`t-label ${s.blockTitle}`}>Identity</h2>
        <div style={{ display: 'grid', gap: 28 }}>
          <div className={s.row} style={{ gap: 40, alignItems: 'center' }}>
            <BrandLogo variant="default" height={78} animate />
            <BrandIcon variant="forest" height={68} />
            <span className="t-display-s" style={{ fontStyle: 'italic', color: 'var(--color-forest)' }}>Woven with Intention.</span>
          </div>
          <div className={s.row} style={{ gap: 36, alignItems: 'center' }}>
            <BrandLogo variant="forest" height={54} />
            <BrandLogo variant="ink" height={54} />
            <BrandIcon variant="ink" height={56} />
          </div>
          <div className={`${s.row} ${s.dark}`} style={{ gap: 40, alignItems: 'center' }}>
            <BrandLogo variant="white" height={60} />
            <BrandIcon variant="white" height={58} />
          </div>
        </div>
      </section>

      <section className={s.block}>
        <h2 className={`t-label ${s.blockTitle}`}>Colour</h2>
        <div className={s.swatches}>
          {palette.map((c) => (
            <div key={c.name} className={s.swatch}>
              <div className={s.chip} style={{ background: c.hex }} />
              <span className={s.chipName}>{c.name}</span>
              <span className="t-subtle">{c.hex} · {c.role}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={s.block}>
        <h2 className={`t-label ${s.blockTitle}`}>Typography</h2>
        <div>
          {type.map((t) => (
            <div key={t.label} className={s.typeRow}>
              <div><div className="t-small" style={{ fontWeight: 600 }}>{t.label}</div><div className={s.typeMeta}>{t.meta}</div></div>
              <div className={t.cls}>{t.text}</div>
            </div>
          ))}
        </div>
      </section>

      <section className={s.block}>
        <h2 className={`t-label ${s.blockTitle}`}>Buttons & controls</h2>
        <div style={{ display: 'grid', gap: 24 }}>
          <div className={s.row}>
            <Button arrow>Explore Collection</Button>
            <Button variant="secondary">Discover BUNON</Button>
            <Button variant="dark" size="sm">Add to bag</Button>
            <Button loading>Processing</Button>
            <Button disabled>Sold out</Button>
            <QuantityStepper value={qty} onChange={setQty} />
          </div>
          <div className={`${s.row} ${s.dark}`}>
            <Button variant="light" arrow>Shop Signature</Button>
            <Button variant="outlineLight">Read our story</Button>
          </div>
        </div>
      </section>

      <section className={s.block}>
        <h2 className={`t-label ${s.blockTitle}`}>Badges & pricing</h2>
        <div style={{ display: 'grid', gap: 20 }}>
          <div className={s.row}><Badge>New Arrival</Badge><Badge tone="brand">Signature</Badge><Badge tone="muted">Sold out</Badge></div>
          <div className={s.row} style={{ gap: 40 }}>
            <Price price={3490} />
            <Price price={3490} compareAtPrice={4500} showPercent />
            <Price price={7490} size="lg" />
          </div>
          <p className="t-small t-subtle">Original prices only appear when a genuine markdown exists in the product data.</p>
        </div>
      </section>

      <section className={s.block}>
        <h2 className={`t-label ${s.blockTitle}`}>Product card</h2>
        <div className={s.cards}>
          {[products[0], products[4], products[1], products[11]].map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className={s.block}>
        <h2 className={`t-label ${s.blockTitle}`}>Spacing (4px base)</h2>
        <div className={s.space}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
            <div key={n} className={s.spaceRow}><span>--space-{n}</span><span className={s.spaceBar} style={{ width: `var(--space-${n})` }} /></div>
          ))}
        </div>
      </section>
    </div>
  )
}
