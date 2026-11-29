import { images } from '../../data/images'
import { productsInCollection } from '../../data/products'
import { Img } from '../../components/common/Img'
import { Button } from '../../components/common/Button'
import { ProductCard } from '../../components/product/ProductCard'
import { ImageReveal, Reveal, RevealGroup, RevealItem } from '../../components/animations/Reveal'
import { ThreadLines } from '../../components/animations/ThreadLines'
import s from './SignatureCollection.module.css'

export function SignatureCollection() {
  const items = productsInCollection('signature').slice(0, 4)
  return (
    <section className={s.section} data-surface="brand" aria-labelledby="signature-title">
      <ThreadLines className={s.threads} tone="brass" density={3} />
      <div className={`container ${s.layout}`}>
        <div className={s.visual}>
          <ImageReveal className={s.frame}>
            <Img image={images.signatureSilk} sizes="(min-width: 1024px) 40vw, 100vw" fill />
          </ImageReveal>
          <div className={s.caption}><span>Signature Silk Blend</span><span>Maroon · Saffron · Midnight</span></div>
        </div>
        <div className={s.content}>
          <Reveal>
            <span className={`t-label ${s.kicker}`}>The Signature Collection</span>
            <h2 id="signature-title" className="t-display-l">Our most <em>refined</em> Panjabi.</h2>
            <p className={`t-body-l ${s.body}`}>Fluid silk blends and tonal jacquards, cut with a tailored line and finished with quiet, tonal details. Pieces for the moments you will remember.</p>
          </Reveal>
          <RevealGroup className={s.grid}>
            {items.map((p) => (
              <RevealItem key={p.id}><ProductCard product={p} sizes="(min-width: 1024px) 22vw, 50vw" /></RevealItem>
            ))}
          </RevealGroup>
          <div className={s.cta}><Button to="/collections/signature" variant="light" arrow>Shop the Signature Collection</Button></div>
        </div>
      </div>
    </section>
  )
}
