import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { site } from '../data/site'
import { images } from '../data/images'
import { Img } from '../components/common/Img'
import { Button } from '../components/common/Button'
import { ImageReveal, Reveal, RevealGroup, RevealItem } from '../components/animations/Reveal'
import { ThreadLines } from '../components/animations/ThreadLines'
import { Breadcrumbs } from '../components/common/PageHeader'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './OurStoryPage.module.css'

/** Brand story. All copy is editable in data/site.ts and below — no historical or sourcing claims are made. */
const chapters = [
  { kicker: 'The name', title: 'বুনন — to weave.', body: 'Weaving is patient work: thread by thread, over and under, until something whole appears. We chose the word because it describes how we want to build BUNON — deliberately, one considered piece at a time.' },
  { kicker: 'The garment', title: 'Beginning with the Panjabi.', body: 'The Panjabi is worn at the moments that matter — Eid mornings, weddings, Fridays, family gatherings. We begin here, giving a familiar garment the attention to cut, fabric and finish usually reserved for modern menswear.' },
  { kicker: 'The approach', title: 'Contemporary, never costume.', body: 'Clean lines, quiet colours and honest fabrics. Pieces that feel rooted in tradition and still belong in the way we live today.' },
]

export default function OurStoryPage() {
  usePageTitle('Our Story')
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '20%'])

  return (
    <>
      <section ref={ref} className={s.hero}>
        <motion.div className={s.heroMedia} style={reduce ? undefined : { y }}>
          <Img image={images.heroPortrait} fill priority sizes="100vw" />
        </motion.div>
        <div className={s.heroShade} aria-hidden />
        <div className={`container ${s.heroContent}`}>
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Our Story' }]} className={s.crumbs} />
          <Reveal>
            <p className="t-label" style={{ opacity: 0.85 }}>Our Story</p>
            <h1 className={s.heroTitle}>BUNON — <em>The Art of Weaving Style.</em></h1>
          </Reveal>
        </div>
      </section>

      <section className={`container ${s.intro}`}>
        <ThreadLines className={s.threads} tone="brass" density={4} />
        <Reveal><p className={s.statement}>{site.story.statement}</p></Reveal>
      </section>

      <section className={`container ${s.chapters}`}>
        {chapters.map((c, i) => (
          <div key={c.title} className={s.chapter}>
            <ImageReveal className={s.chapterMedia} delay={0.05}>
              <Img image={[images.storyA, images.everydayCotton, images.craftDetail][i]} fill sizes="(min-width: 1024px) 45vw, 100vw" />
            </ImageReveal>
            <Reveal className={s.chapterText}>
              <span className={s.num}>{String(i + 1).padStart(2, '0')}</span>
              <span className="t-label t-subtle">{c.kicker}</span>
              <h2 className="t-display-m" lang={i === 0 ? 'bn' : undefined}>{c.title}</h2>
              <p className="t-body-l t-muted">{c.body}</p>
            </Reveal>
          </div>
        ))}
      </section>

      <section className="surface-brand section" data-surface="brand">
        <div className="container">
          <Reveal><p className="t-label" style={{ color: 'var(--color-brass)', marginBottom: 24 }}>{site.craft.kicker}</p></Reveal>
          <RevealGroup className={s.pillars}>
            {site.craft.pillars.map((p) => (
              <RevealItem key={p.title} className={s.pillar}>
                <h3 className="t-display-s">{p.title}</h3>
                <p>{p.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className={`container ${s.cta}`}>
        <Reveal>
          <h2 className="t-display-l">{site.tagline}</h2>
          <div style={{ marginTop: 32, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button to="/shop" arrow>Explore the collection</Button>
            <Button to="/contact" variant="secondary">Contact us</Button>
          </div>
        </Reveal>
      </section>
    </>
  )
}
