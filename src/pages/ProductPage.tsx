import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { motion } from 'motion/react'
import { Banknote, ChevronUp, Heart, RefreshCw, Truck } from 'lucide-react'
import type { Size } from '../types'
import { getProductBySlug, getProductById, products } from '../data/products'
import { fabricDetail } from '../data/images'
import { deliveryInfo, sizeChart } from '../data/sizeGuide'
import { useStore } from '../context/StoreContext'
import { usePWA } from '../hooks/usePWA'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'
import { usePageTitle } from '../hooks/usePageTitle'
import { Breadcrumbs } from '../components/common/PageHeader'
import { ProductGallery } from '../components/product/ProductGallery'
import { ProductRail } from '../components/product/ProductRail'
import { SectionHeader } from '../components/common/SectionHeader'
import { Price } from '../components/common/Price'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { QuantityStepper } from '../components/common/QuantityStepper'
import { AccordionItem } from '../components/common/Accordion'
import { Modal } from '../components/common/Modal'
import { BottomSheet } from '../components/common/BottomSheet'
import { NotFoundPage } from './NotFoundPage'
import { cx, formatBDT } from '../utils/format'
import s from './ProductPage.module.css'

const deliveryIcons = [Truck, Banknote, RefreshCw]

export default function ProductPage() {
  const { slug = '' } = useParams()
  const product = getProductBySlug(slug)
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen, notify } = useStore()
  const { trackProductView } = usePWA()
  const isMobile = useMediaQuery('(max-width: 767px)')

  const [prevProductId, setPrevProductId] = useState(product?.id)
  const [color, setColor] = useState(product?.colors[0].id ?? '')
  const [size, setSize] = useState<Size | null>(null)
  const [qty, setQty] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [guide, setGuide] = useState(false)
  const [sizeSheet, setSizeSheet] = useState(false)
  const [adding, setAdding] = useState(false)
  const recentIds = useRecentlyViewed(product?.id)
  usePageTitle(product?.name)

  if (prevProductId !== product?.id) {
    setPrevProductId(product?.id)
    setColor(product?.colors[0].id ?? '')
    setSize(null)
    setQty(1)
    setSizeError(false)
    setSizeSheet(false)
  }

  useEffect(() => {
    if (product?.slug) trackProductView(product.slug)
  }, [product?.slug, trackProductView])

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--mobile-product-bar-offset', isMobile && product ? '72px' : '0px')
    return () => {
      root.style.setProperty('--mobile-product-bar-offset', '0px')
    }
  }, [isMobile, product])

  const related = useMemo(() => {
    if (!product) return []
    const same = products.filter((p) => p.id !== product.id && p.collectionSlugs.some((c) => product.collectionSlugs.includes(c)))
    const rest = products.filter((p) => p.id !== product.id && !same.includes(p))
    return [...same, ...rest].slice(0, 8)
  }, [product])
  const recent = recentIds.map(getProductById).filter((p): p is NonNullable<typeof p> => !!p)

  if (!product) return <NotFoundPage />
  const gallery = [...product.images, fabricDetail[product.fabric]].filter(Boolean)
  const unavailable = new Set(product.unavailableSizes ?? [])
  const wished = isWishlisted(product.id)
  const colorName = product.colors.find((c) => c.id === color)?.name

  const commitAdd = (chosenSize: Size) => {
    setAdding(true)
    window.setTimeout(() => {
      addToCart(product.id, color, chosenSize, qty)
      setAdding(false)
      setSizeSheet(false)
      notify(`${product.name} — ${chosenSize} added to your bag`)
      setCartOpen(true)
    }, 360)
  }

  const add = () => {
    if (!product.inStock) return
    if (!size) {
      if (isMobile) {
        setSizeSheet(true)
      } else {
        setSizeError(true)
        document.getElementById('size-options')?.focus()
      }
      return
    }
    commitAdd(size)
  }

  const addButton = (
    <Button variant="dark" block onClick={add} loading={adding} disabled={!product.inStock}>
      {!product.inStock ? 'Sold out' : adding ? 'Adding' : size ? 'Add to bag' : isMobile ? 'Add to bag' : 'Select a size'}
    </Button>
  )

  return (
    <div className={`container ${s.page}`}>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Shop', href: '/shop' }, { label: product.category, href: `/shop/${product.categorySlug}` }, { label: product.name }]} />
      <div className={s.layout}>
        <ProductGallery images={gallery} name={product.name} />

        <motion.div className={s.info} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          {product.badge || !product.inStock ? (
            <div className={s.badges}>
              {product.badge ? <Badge tone={product.badge === 'Signature' ? 'brand' : 'muted'}>{product.badge}</Badge> : null}
              {!product.inStock ? <Badge tone="muted">Sold out</Badge> : null}
            </div>
          ) : null}
          <div>
            <h1 className={s.title}>{product.name}</h1>
            <p className={s.sku}>SKU {product.sku} · {product.fabric} · {product.fit}</p>
          </div>
          <Price price={product.price} compareAtPrice={product.compareAtPrice} size="lg" showPercent />
          <p className={s.short}>{product.shortDescription}</p>

          <div>
            <div className={s.optionHead}><strong>Colour</strong><span>{colorName}</span></div>
            <div className={s.colors} role="radiogroup" aria-label="Colour">
              {product.colors.map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={color === c.id} aria-label={c.name} title={c.name} className={cx(s.color, color === c.id && s.colorOn)} onClick={() => setColor(c.id)}>
                  <span style={{ background: c.hex }} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className={s.optionHead}><strong>Size</strong><button type="button" className={s.guide} onClick={() => setGuide(true)}>Size guide</button></div>
            <div id="size-options" tabIndex={-1} className={s.sizes} role="radiogroup" aria-label="Size" aria-describedby={sizeError ? 'size-error' : undefined}>
              {product.sizes.map((z) => (
                <button key={z} type="button" role="radio" aria-checked={size === z} disabled={unavailable.has(z) || !product.inStock} className={cx(s.size, size === z && s.sizeOn)} onClick={() => { setSize(z); setSizeError(false) }} aria-label={`${z}${unavailable.has(z) ? ' — unavailable' : ''}`}>{z}</button>
              ))}
            </div>
            {sizeError ? <p id="size-error" className={s.sizeError} role="alert">Please choose a size.</p> : null}
          </div>

          <p className={s.stock}>
            <span className={cx(s.stockDot, !product.inStock && s.stockOut)} aria-hidden />
            {product.inStock ? (unavailable.size ? `In stock · ${[...unavailable].join(', ')} currently unavailable` : 'In stock') : 'Currently sold out'}
          </p>

          <div className={s.buy}>
            <QuantityStepper value={qty} onChange={setQty} />
            {addButton}
            <button type="button" className={cx(s.wish, wished && s.wishOn)} aria-pressed={wished} aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'} onClick={() => { toggleWishlist(product.id); notify(wished ? 'Removed from wishlist' : 'Saved to wishlist') }}>
              <Heart aria-hidden />
            </button>
          </div>

          <div className={s.delivery}>
            {deliveryInfo.map((d, i) => {
              const Icon = deliveryIcons[i]
              return <div key={d.title} className={s.deliveryRow}><Icon aria-hidden /><div><strong>{d.title}</strong><span>{d.body}</span></div></div>
            })}
          </div>

          <div>
            <AccordionItem title="Description" defaultOpen><p>{product.description}</p></AccordionItem>
            <AccordionItem title="Fabric & fit">
              <dl className={s.specs}>
                <dt>Fabric</dt><dd>{product.fabric}</dd>
                <dt>Fit</dt><dd>{product.fit}</dd>
                <dt>Collar</dt><dd>Band collar</dd>
                <dt>Category</dt><dd>{product.category}</dd>
              </dl>
            </AccordionItem>
            <AccordionItem title="Care"><ul>{product.care.map((c) => <li key={c}>{c}</li>)}</ul></AccordionItem>
            <AccordionItem title="Size & measurements">
              <SizeTable />
              <p style={{ marginTop: 12 }}>Garment measurements in inches (demo chart).</p>
            </AccordionItem>
          </div>
        </motion.div>
      </div>

      <section className={s.rail} aria-labelledby="related-title">
        <SectionHeader id="related-title" kicker="You may also like" title={<>Complete the <em>look</em></>} />
        <ProductRail products={related} label="Related products" />
      </section>
      {recent.length ? (
        <section className={s.rail} aria-labelledby="recent-title">
          <SectionHeader id="recent-title" kicker="Your history" title="Recently viewed" />
          <ProductRail products={recent} label="Recently viewed products" />
        </section>
      ) : null}

      <div className={s.mobileBar} data-ui-chrome="true">
        <div className={s.mobilePriceWrap}>
          <Price price={product.price} compareAtPrice={product.compareAtPrice} />
        </div>
        {isMobile && product.inStock ? (
          <button
            type="button"
            className={s.mobileSizeTrigger}
            onClick={() => setSizeSheet(true)}
            aria-haspopup="dialog"
            aria-label={size ? `Selected size ${size}. Change size` : 'Choose size'}
          >
            <span>{size ? `Size ${size}` : 'Size'}</span>
            <ChevronUp size={14} aria-hidden />
          </button>
        ) : null}
        {addButton}
      </div>

      <BottomSheet
        open={sizeSheet}
        onClose={() => setSizeSheet(false)}
        label="Choose size"
        title="Select size"
        compact
      >
        <div className={s.sizeSheetBody}>
          <div className={s.optionHead}>
            <strong>Colour: {colorName}</strong>
            <button type="button" className={s.guide} onClick={() => { setSizeSheet(false); setGuide(true) }}>Size guide</button>
          </div>
          <div className={s.sizes} role="radiogroup" aria-label="Choose size">
            {product.sizes.map((z) => (
              <button
                key={z}
                type="button"
                role="radio"
                aria-checked={size === z}
                disabled={unavailable.has(z) || !product.inStock}
                className={cx(s.size, size === z && s.sizeOn)}
                onClick={() => { setSize(z); setSizeError(false) }}
                aria-label={`${z}${unavailable.has(z) ? ' — unavailable' : ''}`}
              >
                {z}
              </button>
            ))}
          </div>
          <div className={s.sizeSheetQty}>
            <span className="t-small">Quantity</span>
            <QuantityStepper size="sm" value={qty} onChange={setQty} />
          </div>
          <Button
            variant="dark"
            block
            loading={adding}
            disabled={!size || !product.inStock}
            onClick={() => size && commitAdd(size)}
          >
            {size ? `Add to bag · ${formatBDT(product.price * qty)}` : 'Choose a size'}
          </Button>
        </div>
      </BottomSheet>

      {isMobile ? (
        <BottomSheet open={guide} onClose={() => setGuide(false)} label="Size guide" title="Size guide">
          <div className={s.guideSheetBody}>
            <p className="t-small t-muted" style={{ marginBottom: 16 }}>Measurements are of the garment, in inches. Compare with a Panjabi that fits you well. (Demo chart.)</p>
            <SizeTable />
            <p className="t-small t-muted" style={{ marginTop: 16 }}>Between sizes? Choose the larger size for a relaxed drape, or the smaller for a closer fit.</p>
          </div>
        </BottomSheet>
      ) : (
        <Modal open={guide} onClose={() => setGuide(false)} title="Size guide">
          <p className="t-small t-muted" style={{ marginBottom: 16 }}>Measurements are of the garment, in inches. Compare with a Panjabi that fits you well. (Demo chart.)</p>
          <SizeTable />
          <p className="t-small t-muted" style={{ marginTop: 16 }}>Between sizes? Choose the larger size for a relaxed drape, or the smaller for a closer fit.</p>
        </Modal>
      )}
    </div>
  )
}

function SizeTable() {
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead><tr><th scope="col">Size</th><th scope="col">Chest</th><th scope="col">Length</th><th scope="col">Shoulder</th><th scope="col">Sleeve</th></tr></thead>
        <tbody>{sizeChart.map((r) => <tr key={r.size}><th scope="row">{r.size}</th><td>{r.chest}</td><td>{r.length}</td><td>{r.shoulder}</td><td>{r.sleeve}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
