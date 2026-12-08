import { useMemo, useState } from 'react'
import { CheckCircle2, Star } from 'lucide-react'
import { getReviewSummary } from '../../data/reviews'
import { useLanguage } from '../../context/LanguageContext'
import { localizeDistrict } from '../../i18n/catalog'
import type { ImageAsset } from '../../types'
import { formatNumber } from '../../utils/format'
import { cx } from '../../utils/format'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'
import s from './ProductReviews.module.css'

type Filter = 'all' | 'photos' | '5' | '4' | '3below'

function StarRow({ rating }: { rating: number }) {
  return (
    <span className={s.stars} aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={15}
          fill={n <= Math.round(rating) ? 'currentColor' : 'none'}
          strokeWidth={1.6}
          aria-hidden
        />
      ))}
    </span>
  )
}

export function ProductReviews({ productId }: { productId: string }) {
  const { lang, m } = useLanguage()
  const { count, average, distribution, dominantFit, approved } = getReviewSummary(productId)
  const [filter, setFilter] = useState<Filter>('all')
  const [showAll, setShowAll] = useState(false)
  const [lightbox, setLightbox] = useState<ImageAsset | null>(null)

  const filtered = useMemo(() => {
    switch (filter) {
      case 'photos':
        return approved.filter((r) => r.photos && r.photos.length > 0)
      case '5':
        return approved.filter((r) => r.rating === 5)
      case '4':
        return approved.filter((r) => r.rating === 4)
      case '3below':
        return approved.filter((r) => r.rating <= 3)
      default:
        return approved
    }
  }, [approved, filter])

  const visible = showAll ? filtered : filtered.slice(0, 3)

  return (
    <section className={s.section} aria-labelledby="reviews-title">
      <div className={s.header}>
        <div>
          <span className="t-label t-subtle">{m.reviews.sectionKicker}</span>
          <h2 id="reviews-title" className={s.title}>{m.reviews.sectionTitle}</h2>
        </div>
      </div>

      {count === 0 ? (
        <div className={s.empty}>{m.reviews.emptyNote}</div>
      ) : (
        <>
          <div className={s.summary}>
            <div className={s.avgBlock}>
              <span className={s.avgNum}>{formatNumber(average, lang, 1)}</span>
              <StarRow rating={average} />
              <span className="t-caption t-subtle">{m.reviews.basedOn(count)}</span>
              {dominantFit ? <p className={s.fitNote}>{m.reviews.fitSummary(dominantFit)}</p> : null}
            </div>

            <div className={s.bars}>
              {([5, 4, 3, 2, 1] as const).map((star) => {
                const n = distribution[star]
                const pct = count ? Math.round((n / count) * 100) : 0
                return (
                  <div key={star} className={s.barRow}>
                    <span>{formatNumber(star, lang)} ★</span>
                    <div className={s.barTrack} aria-hidden>
                      <div className={s.barFill} style={{ width: `${pct}%` }} />
                    </div>
                    <span>{formatNumber(n, lang)}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className={s.filters} role="group" aria-label={m.reviews.sectionTitle}>
            {([
              ['all', m.reviews.filterAll],
              ['photos', m.reviews.filterPhotos],
              ['5', m.reviews.filterFive],
              ['4', m.reviews.filterFour],
              ['3below', m.reviews.filterThreeBelow],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={cx(s.chip, filter === key && s.chipActive)}
                aria-pressed={filter === key}
                onClick={() => { setFilter(key); setShowAll(false) }}
              >
                {label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className={s.empty}>{m.reviews.noFilterMatch}</div>
          ) : (
            <div className={s.list}>
              {visible.map((rev) => (
                <article key={rev.id} className={s.card}>
                  <div className={s.cardTop}>
                    <div className={s.reviewer}>
                      <span>{rev.customerName}</span>
                      <span className={s.verified}>
                        <CheckCircle2 size={12} aria-hidden />
                        {m.reviews.verifiedPurchase}
                      </span>
                    </div>
                    <StarRow rating={rev.rating} />
                  </div>

                  <div className={s.meta}>
                    {rev.sizeBought ? <span>{m.reviews.sizeBought(rev.sizeBought)}</span> : null}
                    {rev.fit ? <span>{m.reviews.fitLabels[rev.fit]}</span> : null}
                    {rev.district ? <span>{localizeDistrict(rev.district, lang)}</span> : null}
                    <span>{rev.createdAt.slice(0, 10)}</span>
                  </div>

                  {rev.title ? <h3 className={s.cardTitle}>{rev.title}</h3> : null}
                  <p className={s.cardBody}>{rev.body}</p>

                  {rev.photos?.length ? (
                    <div className={s.photos}>
                      {rev.photos.slice(0, 3).map((ph, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className={s.photoBtn}
                          onClick={() => setLightbox(ph)}
                          aria-label={ph.alt || `Review photo ${idx + 1}`}
                        >
                          <img src={ph.src} alt={ph.alt || ''} loading="lazy" />
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {rev.adminReply ? (
                    <div className={s.reply}>
                      <span className={s.replyHead}>{m.reviews.bunonReply}</span>
                      <p>{rev.adminReply.body}</p>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}

          {filtered.length > 3 ? (
            <div className={s.moreWrap}>
              <Button variant="secondary" onClick={() => setShowAll((v) => !v)}>
                {showAll ? m.reviews.showLess : m.reviews.seeAll(filtered.length)}
              </Button>
            </div>
          ) : null}
        </>
      )}

      <Modal open={!!lightbox} onClose={() => setLightbox(null)} title={m.reviews.sectionTitle}>
        {lightbox ? <img src={lightbox.src} alt={lightbox.alt} className={s.lightboxImg} /> : null}
      </Modal>
    </section>
  )
}
