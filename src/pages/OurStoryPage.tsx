import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useLanguage } from '../context/LanguageContext'
import { images } from '../data/images'
import { story } from '../data/live'
import { Img } from '../components/common/Img'
import { Button } from '../components/common/Button'
import { ImageReveal, Reveal, RevealGroup, RevealItem } from '../components/animations/Reveal'
import { ThreadLines } from '../components/animations/ThreadLines'
import { BrandIcon } from '../components/brand/BrandIcon'
import { Breadcrumbs } from '../components/common/PageHeader'
import { usePageTitle } from '../hooks/usePageTitle'
import { formatNumber } from '../utils/format'
import s from './OurStoryPage.module.css'

export default function OurStoryPage() {
  const { lang, m } = useLanguage()
  usePageTitle(m.ourStory.pageTitle)
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '20%'])

  return (
    <>
      <section ref={ref} className={s.hero}>
        <motion.div className={s.heroMedia} style={reduce ? undefined : { y }}>
          <Img image={story.heroImage ? { src: story.heroImage, alt: 'BUNON — our story' } : images.heroPortrait} fill priority sizes="100vw" />
        </motion.div>
        <div className={s.heroShade} aria-hidden />
        <div className={`container ${s.heroContent}`}>
          <Breadcrumbs items={[{ label: m.common.home, href: '/' }, { label: m.ourStory.pageTitle }]} className={s.crumbs} />
          <Reveal>
            <p className="t-label" style={{ opacity: 0.85 }}>{m.ourStory.heroKicker}</p>
            <h1 className={s.heroTitle}>{m.ourStory.heroTitlePrefix}<em>{m.ourStory.heroTitleEm}</em></h1>
          </Reveal>
        </div>
      </section>

      <section className={`container ${s.intro}`}>
        <ThreadLines className={s.threads} tone="brass" density={4} />
        <Reveal>
          <BrandIcon variant="forest" height={54} className={s.introMark} decorative />
          <p className={s.statement}>{m.home.storyStatement}</p>
        </Reveal>
      </section>

      <section className={`container ${s.chapters}`}>
        {m.ourStory.chapters.map((c, i) => (
          <div key={i} className={s.chapter}>
            <ImageReveal className={s.chapterMedia} delay={0.05}>
              <Img image={story.chapterImages[i] ? { src: story.chapterImages[i], alt: c.title } : [images.storyA, images.everydayCotton, images.craftDetail][i % 3]} fill sizes="(min-width: 1024px) 45vw, 100vw" />
            </ImageReveal>
            <Reveal className={s.chapterText}>
              <span className={s.num}>{lang === 'bn' ? `০${formatNumber(i + 1, lang)}` : String(i + 1).padStart(2, '0')}</span>
              <span className="t-label t-subtle">{c.kicker}</span>
              <h2 className="t-display-m" lang={lang === 'en' && i === 0 ? 'bn' : undefined}>{c.title}</h2>
              <p className="t-body-l t-muted">{c.body}</p>
            </Reveal>
          </div>
        ))}
      </section>

      <section className="surface-brand section" data-surface="brand">
        <div className="container">
          <Reveal><p className="t-label" style={{ color: 'var(--color-brass)', marginBottom: 24 }}>{m.home.craftKicker}</p></Reveal>
          <RevealGroup className={s.pillars}>
            {m.home.craftPillars.map((p, i) => (
              <RevealItem key={i} className={s.pillar}>
                <h3 className="t-display-s">{p.title}</h3>
                <p>{p.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className={`container ${s.cta}`}>
        <Reveal>
          <h2 className="t-display-l">{m.site.tagline}</h2>
          <div style={{ marginTop: 32, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button to="/shop" arrow>{m.cart.exploreCollection}</Button>
            <Button to="/contact" variant="secondary">{m.ourStory.contactUs}</Button>
          </div>
        </Reveal>
      </section>
    </>
  )
}
