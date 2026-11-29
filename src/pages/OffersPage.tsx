import { Link } from 'react-router'
import { useLanguage } from '../context/LanguageContext'
import { useStore } from '../context/StoreContext'
import { products } from '../data/products'
import { getLocalizedPromotionCopy, usePromotions } from '../hooks/usePromotions'
import { usePageTitle } from '../hooks/usePageTitle'
import { PageHeader } from '../components/common/PageHeader'
import { CodeChip, CountdownDisplay } from '../components/common/PromoPrimitives'
import { ProductCard } from '../components/product/ProductCard'
import { formatBDT } from '../utils/format'
import s from './OffersPage.module.css'

/** Curated Offers Directory presenting active seasonal codes, time-limited releases and discounted Panjabis. */
export default function OffersPage() {
  const { lang, m } = useLanguage()
  const { codeOffers, flashSale } = usePromotions()
  const { applyCoupon, notify } = useStore()
  usePageTitle(m.offers.pageTitle)

  const discountedProducts = products
    .filter((p) => p.compareAtPrice && p.compareAtPrice > p.price)
    .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))

  const highlights = [
    ...(flashSale && !codeOffers.some((c) => c.id === flashSale.id) ? [flashSale] : []),
    ...codeOffers,
  ]

  return (
    <>
      <PageHeader
        crumbs={[{ label: m.offers.pageCrumb }]}
        kicker={m.offers.curatedKicker}
        title={<>{m.offers.pageTitlePrefix}<em>{m.offers.pageTitleEm}</em></>}
        intro={m.offers.pageIntro}
      />

      <div className={`container ${s.page}`}>
        {highlights.length ? (
          <section className={s.codesSection} aria-labelledby="active-codes-heading">
            <div className={s.secHead}>
              <h2 id="active-codes-heading" className="t-label t-subtle">{m.offers.activeCodesTitle}</h2>
            </div>
            <div className={s.codesGrid}>
              {highlights.map((promo) => {
                const copy = getLocalizedPromotionCopy(promo, lang)
                return (
                  <article key={promo.id} className={s.card}>
                    <div className={s.cardTop}>
                      <span className={`t-label ${s.cardKicker}`}>
                        {promo.discountType === 'percent'
                          ? m.common.percentOff(promo.value)
                          : m.offers.saveAmount(formatBDT(promo.value, lang))}
                      </span>
                      <h3 className={s.cardTitle}>{copy.title}</h3>
                      <p className={s.cardBody}>{copy.subtitle}</p>
                      {promo.minOrder ? (
                        <p className={s.cardMeta}>{m.offers.minOrderNote(formatBDT(promo.minOrder, lang))}</p>
                      ) : null}
                    </div>
                    <div className={s.cardFoot}>
                      {promo.code ? (
                        <CodeChip
                          code={promo.code}
                          onCopied={(code) => {
                            applyCoupon(code)
                            notify(m.offers.copied)
                          }}
                        />
                      ) : (
                        <CountdownDisplay endsAt={promo.endsAt} prefix={m.offers.endsIn} compact />
                      )}
                      <Link to={promo.ctaLink} className="link-underline t-small">
                        {copy.ctaLabel}
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        ) : null}

        <section aria-labelledby="reduced-pieces-heading">
          <div className={s.secHead}>
            <h2 id="reduced-pieces-heading" className="t-display-s">{m.offers.discountedPiecesTitle}</h2>
          </div>
          <div className={s.grid}>
            {discountedProducts.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} sizes="(min-width: 1024px) 25vw, 50vw" />
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
