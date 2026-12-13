import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Banknote, ChevronUp, Heart, RefreshCw, Truck } from 'lucide-react'
import type { Size } from '../types'
import { getProductBySlug, getProductById, products } from '../data/products'
import { fabricDetail } from '../data/images'
import { deliveryInfo, sizeChart } from '../data/sizeGuide'
import { useLanguage } from '../context/LanguageContext'
import { useStore } from '../context/StoreContext'
import { usePWA } from '../hooks/usePWA'
import { usePromotions, getLocalizedPromotionCopy } from '../hooks/usePromotions'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'
import { usePageTitle } from '../hooks/usePageTitle'
import { bnDeliveryInfo, localizeColor, localizeProduct } from '../i18n/catalog'
import { Breadcrumbs } from '../components/common/PageHeader'
import { ProductGallery } from '../components/product/ProductGallery'
import { ProductRail } from '../components/product/ProductRail'
import { SectionHeader } from '../components/common/SectionHeader'
import { Price } from '../components/common/Price'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { CodeChip, CountdownDisplay } from '../components/common/PromoPrimitives'
import { QuantityStepper } from '../components/common/QuantityStepper'
import { AccordionItem } from '../components/common/Accordion'
import { Modal } from '../components/common/Modal'
import { BottomSheet } from '../components/common/BottomSheet'
import { NotFoundPage } from './NotFoundPage'
import { cx, formatBDT, formatNumber } from '../utils/format'
import s from './ProductPage.module.css'

const deliveryIcons = [Truck, Banknote, RefreshCw]

export default function ProductPage() {
  const { lang, m } = useLanguage()
  const { slug = '' } = useParams()
  const product = getProductBySlug(slug)
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen, applyCoupon, notify } = useStore()
  const { trackProductView } = usePWA()
  const { codeOffers } = usePromotions()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const isCompactBar = useMediaQuery('(max-width: 1023px)')

  const [prevProductId, setPrevProductId] = useState(product?.id)
  const [color, setColor] = useState(product?.colors[0].id ?? '')
  const [size, setSize] = useState<Size | null>(null)
  const [qty, setQty] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [guide, setGuide] = useState(false)
  const [sizeSheet, setSizeSheet] = useState(false)
  const [adding, setAdding] = useState(false)
  const [showStickyBar, setShowStickyBar] = useState(false)
  const mainBuyRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const recentIds = useRecentlyViewed(product?.id)
  const loc = product ? localizeProduct(product, lang) : null
  usePageTitle(loc?.name)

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
    if (!isCompactBar || !product || !mainBuyRef.current) {
      setShowStickyBar(false)
      return
    }
    const el = mainBuyRef.current
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar only after the user scrolls past the main CTA
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0)
      },
      { threshold: 0.05 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [isCompactBar, product])

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--mobile-product-bar-offset', isCompactBar && product && showStickyBar ? '72px' : '0px')
    return () => {
      root.style.setProperty('--mobile-product-bar-offset', '0px')
    }
  }, [isCompactBar, product, showStickyBar])

  const related = useMemo(() => {
    if (!product) return []
    const same = products.filter((p) => p.id !== product.id && p.collectionSlugs.some((c) => product.collectionSlugs.includes(c)))
    const rest = products.filter((p) => p.id !== product.id && !same.includes(p))
    return [...same, ...rest].slice(0, 8)
  }, [product])
  const recent = recentIds.map(getProductById).filter((p): p is NonNullable<typeof p> => !!p)

  if (!product || !loc) return <NotFoundPage />
  const gallery = [...product.images, fabricDetail[product.fabric]].filter(Boolean)
  const unavailable = new Set(product.unavailableSizes ?? [])
  const wished = isWishlisted(product.id)
  const selectedColor = product.colors.find((c) => c.id === color)
  const colorName = selectedColor ? localizeColor(selectedColor.id, selectedColor.name, lang) : ''
  const localizedDelivery = lang === 'bn' ? bnDeliveryInfo : deliveryInfo
  const savings =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? product.compareAtPrice - product.price
      : 0
  const applicableCodes = codeOffers.slice(0, 2)

  const commitAdd = (chosenSize: Size) => {
    setAdding(true)
    window.setTimeout(() => {
      addToCart(product.id, color, chosenSize, qty)
      setAdding(false)
      setSizeSheet(false)
      notify(m.common.addedToBagNotify(loc.name, chosenSize))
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
      {!product.inStock ? m.common.soldOut : adding ? m.product.adding : size ? m.product.addToBag : isMobile ? m.product.addToBag : m.product.selectSize}
    </Button>
  )

  return (
    <div className={`container ${s.page}`}>
      <Breadcrumbs items={[{ label: m.common.home, href: '/' }, { label: m.common.shop, href: '/shop' }, { label: loc.category, href: `/shop/${product.categorySlug}` }, { label: loc.name }]} />
      <div className={s.layout}>
        <ProductGallery images={gallery} name={loc.name} />

        <motion.div className={s.info} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          {loc.badge || product.discountPercent || !product.inStock ? (
            <div className={s.badges}>
              {product.inStock && product.discountPercent ? (
                <Badge tone="accent">−{formatNumber(product.discountPercent, lang)}%</Badge>
              ) : null}
              {loc.badge ? <Badge tone={product.badge === 'Signature' ? 'brand' : 'muted'}>{loc.badge}</Badge> : null}
              {!product.inStock ? <Badge tone="muted">{m.common.soldOut}</Badge> : null}
            </div>
          ) : null}
          <div>
            <h1 className={s.title}>{loc.name}</h1>
            <p className={s.sku}>{m.product.sku} {product.sku} · {loc.fabric} · {loc.fit}</p>
          </div>
          <div className={s.priceBlock}>
            <Price price={product.price} compareAtPrice={product.compareAtPrice} size="lg" showPercent />
            {savings > 0 ? <span className={s.savingsPill}>{m.offers.saveAmount(formatBDT(savings, lang))}</span> : null}
            {product.offerEndsAt && product.inStock ? (
              <CountdownDisplay endsAt={product.offerEndsAt} prefix={m.offers.endsIn} className={s.pdpCountdown} />
            ) : null}
          </div>
          <p className={s.short}>{loc.shortDescription}</p>

          <div>
            <div className={s.optionHead}><strong>{m.product.colour}</strong><span>{colorName}</span></div>
            <div className={s.colors} role="radiogroup" aria-label={m.product.colour}>
              {product.colors.map((c) => {
                const cname = localizeColor(c.id, c.name, lang)
                return (
                  <button key={c.id} type="button" role="radio" aria-checked={color === c.id} aria-label={cname} title={cname} className={cx(s.color, color === c.id && s.colorOn)} onClick={() => setColor(c.id)}>
                    <span style={{ background: c.hex }} />
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div className={s.optionHead}><strong>{m.product.size}</strong><button type="button" className={s.guide} onClick={() => setGuide(true)}>{m.product.sizeGuide}</button></div>
            <div id="size-options" tabIndex={-1} className={s.sizes} role="radiogroup" aria-label={m.product.size} aria-describedby={sizeError ? 'size-error' : undefined}>
              {product.sizes.map((z) => (
                <button key={z} type="button" role="radio" aria-checked={size === z} disabled={unavailable.has(z) || !product.inStock} className={cx(s.size, size === z && s.sizeOn)} onClick={() => { setSize(z); setSizeError(false) }} aria-label={`${z}${unavailable.has(z) ? ` — ${m.common.unavailable}` : ''}`}>{z}</button>
              ))}
            </div>
            {sizeError ? <p id="size-error" className={s.sizeError} role="alert">{m.product.chooseSizeError}</p> : null}
          </div>

          <div className={s.stockWrap}>
            <p className={s.stock}>
              <span className={cx(s.stockDot, !product.inStock && s.stockOut)} aria-hidden />
              {product.inStock ? (unavailable.size ? m.product.inStockExcept([...unavailable].join(', ')) : m.product.inStock) : m.product.currentlySoldOut}
            </p>
            {product.inStock && product.lowStockNote ? (
              <p className={s.lowStock}>
                <span className={s.lowStockDot} aria-hidden />
                {m.offers.pdpLowStock(product.lowStockNote.size, product.lowStockNote.left)}
              </p>
            ) : null}
          </div>

          <div className={s.offerBox}>
            <p className={`t-label ${s.offerBoxTitle}`}>{m.offers.pdpOfferBoxTitle}</p>
            <ul className={s.offerList}>
              <li>{m.offers.pdpBundleRule}</li>
              <li>{m.offers.pdpFreeShipRule}</li>
              {applicableCodes.map((promo) => {
                const copy = getLocalizedPromotionCopy(promo, lang)
                return (
                  <li key={promo.id} className={s.offerCodeItem}>
                    <span>{copy.title}</span>
                    {promo.code ? (
                      <CodeChip
                        code={promo.code}
                        onCopied={(code) => {
                          applyCoupon(code)
                          notify(m.offers.copied)
                        }}
                      />
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </div>

          <div ref={mainBuyRef} className={s.buy}>
            <QuantityStepper value={qty} onChange={setQty} />
            {addButton}
            <button type="button" className={cx(s.wish, wished && s.wishOn)} aria-pressed={wished} aria-label={wished ? m.common.removeFromWishlist(loc.name) : m.common.saveToWishlist(loc.name)} onClick={() => { toggleWishlist(product.id); notify(wished ? m.common.removedFromWishlist : m.common.savedToWishlist) }}>
              <Heart aria-hidden />
            </button>
          </div>

          <div className={s.delivery}>
            {localizedDelivery.map((d, i) => {
              const Icon = deliveryIcons[i]
              return <div key={d.title} className={s.deliveryRow}><Icon aria-hidden /><div><strong>{d.title}</strong><span>{d.body}</span></div></div>
            })}
          </div>

          <div>
            <AccordionItem title={m.product.description} defaultOpen><p>{loc.description}</p></AccordionItem>
            <AccordionItem title={m.product.fabricAndFit}>
              <dl className={s.specs}>
                <dt>{m.listing.fabric}</dt><dd>{loc.fabric}</dd>
                <dt>{m.product.fit}</dt><dd>{loc.fit}</dd>
                <dt>{m.product.collar}</dt><dd>{m.product.bandCollar}</dd>
                <dt>{m.product.category}</dt><dd>{loc.category}</dd>
              </dl>
            </AccordionItem>
            <AccordionItem title={m.product.care}><ul>{loc.care.map((c) => <li key={c}>{c}</li>)}</ul></AccordionItem>
            <AccordionItem title={m.product.sizeAndMeasurements}>
              <SizeTable lang={lang} headers={m.product.sizeTableHeaders} />
              <p style={{ marginTop: 12 }}>{m.product.demoMeasurementsNote}</p>
            </AccordionItem>
            {(product.faq ?? []).map((f, i) => {
              const q = lang === 'bn' ? f.q_bn || f.q_en : f.q_en || f.q_bn
              const ans = lang === 'bn' ? f.a_bn || f.a_en : f.a_en || f.a_bn
              return q ? <AccordionItem key={`faq-${i}`} title={q}><p>{ans}</p></AccordionItem> : null
            })}
          </div>
        </motion.div>
      </div>

      <section className={s.rail} aria-labelledby="related-title">
        <SectionHeader id="related-title" kicker={m.product.relatedKicker} title={<>{m.product.relatedTitlePrefix}<em>{m.product.relatedTitleEm}</em></>} />
        <ProductRail products={related} label={m.product.relatedLabel} />
      </section>
      {recent.length ? (
        <section className={s.rail} aria-labelledby="recent-title">
          <SectionHeader id="recent-title" kicker={m.product.recentKicker} title={m.product.recentTitle} />
          <ProductRail products={recent} label={m.product.recentLabel} />
        </section>
      ) : null}

      <AnimatePresence>
        {isCompactBar && showStickyBar ? (
          <motion.div
            className={s.mobileBar}
            data-ui-chrome="true"
            initial={reduce ? false : { y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={s.mobilePriceWrap}>
              <Price price={product.price} compareAtPrice={product.compareAtPrice} />
            </div>
            {isMobile && product.inStock ? (
              <button
                type="button"
                className={s.mobileSizeTrigger}
                onClick={() => setSizeSheet(true)}
                aria-haspopup="dialog"
                aria-label={m.product.changeSizeAria(size ?? undefined)}
              >
                <span>{size ? `${m.common.sizePrefix} ${size}` : m.product.size}</span>
                <ChevronUp size={14} aria-hidden />
              </button>
            ) : null}
            {addButton}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <BottomSheet
        open={sizeSheet}
        onClose={() => setSizeSheet(false)}
        label={m.product.chooseSizeLabel}
        title={m.product.selectSizeTitle}
        compact
      >
        <div className={s.sizeSheetBody}>
          <div className={s.optionHead}>
            <strong>{m.product.colour}: {colorName}</strong>
            <button type="button" className={s.guide} onClick={() => { setSizeSheet(false); setGuide(true) }}>{m.product.sizeGuide}</button>
          </div>
          <div className={s.sizes} role="radiogroup" aria-label={m.product.chooseSizeLabel}>
            {product.sizes.map((z) => (
              <button
                key={z}
                type="button"
                role="radio"
                aria-checked={size === z}
                disabled={unavailable.has(z) || !product.inStock}
                className={cx(s.size, size === z && s.sizeOn)}
                onClick={() => { setSize(z); setSizeError(false) }}
                aria-label={`${z}${unavailable.has(z) ? ` — ${m.common.unavailable}` : ''}`}
              >
                {z}
              </button>
            ))}
          </div>
          <div className={s.sizeSheetQty}>
            <span className="t-small">{m.product.quantity}</span>
            <QuantityStepper size="sm" value={qty} onChange={setQty} />
          </div>
          <Button
            variant="dark"
            block
            loading={adding}
            disabled={!size || !product.inStock}
            onClick={() => size && commitAdd(size)}
          >
            {size ? `${m.product.addToBag} · ${formatBDT(product.price * qty, lang)}` : m.product.chooseSize}
          </Button>
        </div>
      </BottomSheet>

      {isMobile ? (
        <BottomSheet open={guide} onClose={() => setGuide(false)} label={m.product.sizeGuide} title={m.product.sizeGuide}>
          <div className={s.guideSheetBody}>
            <p className="t-small t-muted" style={{ marginBottom: 16 }}>{m.product.sizeGuideIntro}</p>
            <SizeTable lang={lang} headers={m.product.sizeTableHeaders} />
            <p className="t-small t-muted" style={{ marginTop: 16 }}>{m.product.sizeGuideTip}</p>
          </div>
        </BottomSheet>
      ) : (
        <Modal open={guide} onClose={() => setGuide(false)} title={m.product.sizeGuide}>
          <p className="t-small t-muted" style={{ marginBottom: 16 }}>{m.product.sizeGuideIntro}</p>
          <SizeTable lang={lang} headers={m.product.sizeTableHeaders} />
          <p className="t-small t-muted" style={{ marginTop: 16 }}>{m.product.sizeGuideTip}</p>
        </Modal>
      )}
    </div>
  )
}

function SizeTable({ lang, headers }: { lang: 'en' | 'bn'; headers: { size: string; chest: string; length: string; shoulder: string; sleeve: string } }) {
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead><tr><th scope="col">{headers.size}</th><th scope="col">{headers.chest}</th><th scope="col">{headers.length}</th><th scope="col">{headers.shoulder}</th><th scope="col">{headers.sleeve}</th></tr></thead>
        <tbody>{sizeChart.map((r) => <tr key={r.size}><th scope="row">{r.size}</th><td>{formatNumber(r.chest, lang, 1)}</td><td>{formatNumber(r.length, lang, 1)}</td><td>{formatNumber(r.shoulder, lang, 1)}</td><td>{formatNumber(r.sleeve, lang, 1)}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
