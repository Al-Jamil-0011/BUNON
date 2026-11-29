import { useLanguage } from '../../context/LanguageContext'
import { images } from '../../data/images'
import { productsInCollection } from '../../data/products'
import { Img } from '../../components/common/Img'
import { Button } from '../../components/common/Button'
import { ProductCard } from '../../components/product/ProductCard'
import { ImageReveal, Reveal, RevealGroup, RevealItem } from '../../components/animations/Reveal'
import { ThreadLines } from '../../components/animations/ThreadLines'
import s from './SignatureCollection.module.css'

export function SignatureCollection() {
  const { m } = useLanguage()
  const items = productsInCollection('signature').slice(0, 4)
  return (
    <section className={s.section} data-surface="brand" aria-labelledby="signature-title">
      <svg className={s.topCurve} viewBox="0 0 1440 68" preserveAspectRatio="none" aria-hidden>
        <path d="M0,0 L1440,0 L1440,8 Q720,66 0,8 Z" fill="var(--color-ivory)" />
        <path d="M0,8 Q720,66 1440,8" fill="none" stroke="var(--color-brass)" strokeWidth="1.2" opacity="0.65" />
      </svg>
      <ThreadLines className={s.threads} tone="brass" density={3} />
      <div className={`container ${s.layout}`}>
        <div className={s.visual}>
          <ImageReveal className={s.frame}>
            <Img image={images.signatureSilk} sizes="(min-width: 1024px) 40vw, 100vw" fill />
          </ImageReveal>
          <div className={s.caption}><span>{m.home.signatureCaptionLeft}</span><span>{m.home.signatureCaptionRight}</span></div>
        </div>
        <div className={s.content}>
          <Reveal>
            <span className={`t-label ${s.kicker}`}>{m.home.signatureKicker}</span>
            <h2 id="signature-title" className="t-display-l">
              {m.home.signatureTitlePrefix}
              <em>{m.home.signatureTitleEm}</em>
              {m.home.signatureTitleSuffix}
            </h2>
            <p className={`t-body-l ${s.body}`}>{m.home.signatureBody}</p>
          </Reveal>
          <RevealGroup className={s.grid}>
            {items.map((p) => (
              <RevealItem key={p.id}><ProductCard product={p} sizes="(min-width: 1024px) 22vw, 50vw" /></RevealItem>
            ))}
          </RevealGroup>
          <div className={s.cta}><Button to="/collections/signature" variant="light" arrow>{m.home.signatureCta}</Button></div>
        </div>
      </div>
    </section>
  )
}
