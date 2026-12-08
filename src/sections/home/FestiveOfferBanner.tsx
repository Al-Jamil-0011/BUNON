import { useLanguage } from '../../context/LanguageContext'
import { getLocalizedPromotionCopy, usePromotions } from '../../hooks/usePromotions'
import { Button } from '../../components/common/Button'
import { Img } from '../../components/common/Img'
import { CountdownDisplay } from '../../components/common/PromoPrimitives'
import { DisplayText } from '../../components/common/DisplayText'
import { ImageReveal, Reveal } from '../../components/animations/Reveal'
import s from './FestiveOfferBanner.module.css'

/** Editorial festive campaign strip placed right below the homepage hero. */
export function FestiveOfferBanner() {
  const { lang, m } = useLanguage()
  const { banner } = usePromotions()

  if (!banner) return null
  const copy = getLocalizedPromotionCopy(banner, lang)

  return (
    <section className={s.section} aria-labelledby="festive-banner-title">
      <div className={`container ${s.layout}`}>
        <Reveal className={s.content}>
          <span className={`t-label ${s.kicker}`}>{m.offers.festiveBannerKicker}</span>
          <h2 id="festive-banner-title" className={s.title}><DisplayText text={copy.title} /></h2>
          <p className={`t-body ${s.body}`}>{copy.subtitle}</p>
          <div className={s.metaRow}>
            <div className={s.countdownBox}>
              <CountdownDisplay endsAt={banner.endsAt} prefix={m.offers.endsIn} />
            </div>
            <Button to={banner.ctaLink} arrow>{copy.ctaLabel}</Button>
          </div>
        </Reveal>
        {banner.image ? (
          <ImageReveal className={s.mediaWrap}>
            <Img image={banner.image} fill sizes="(min-width: 1024px) 42vw, 100vw" />
          </ImageReveal>
        ) : null}
      </div>
    </section>
  )
}
