import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Banknote, RefreshCw, Truck } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { images } from '../../data/images'
import { Img } from '../../components/common/Img'
import { ImageReveal, Reveal, RevealGroup, RevealItem } from '../../components/animations/Reveal'
import { formatNumber } from '../../utils/format'
import s from './Craftsmanship.module.css'

const serviceIcons = [Banknote, Truck, RefreshCw]

export function Craftsmanship() {
  const { lang, m } = useLanguage()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [80, -80])

  return (
    <section ref={ref} className={s.section} aria-labelledby="craft-title">
      <div className={`container ${s.layout}`}>
        <div className={s.visual}>
          <ImageReveal className={s.main}><Img image={images.craftMain} sizes="(min-width: 1024px) 40vw, 80vw" fill /></ImageReveal>
          <motion.div className={s.detail} style={reduce ? undefined : { y }}>
            <div style={{ position: 'relative', height: '100%' }}><Img image={images.craftDetail} sizes="(min-width: 1024px) 20vw, 40vw" fill /></div>
          </motion.div>
        </div>
        <div className={s.content}>
          <Reveal>
            <span className={`t-label ${s.kicker}`}>{m.home.craftKicker}</span>
            <h2 id="craft-title" className="t-display-m">{m.home.craftTitle}</h2>
          </Reveal>
          <RevealGroup as="ul" className={s.pillars}>
            {m.home.craftPillars.map((p, i) => (
              <RevealItem as="li" key={i} className={s.pillar}>
                <span className={s.num}>{lang === 'bn' ? `০${formatNumber(i + 1, lang)}` : String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className={s.pillarTitle}>{p.title}</h3>
                  <p className={s.pillarBody}>{p.body}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
        <RevealGroup as="ul" className={s.services}>
          {m.home.services.map((sv, i) => {
            const Icon = serviceIcons[i % serviceIcons.length]
            return (
              <RevealItem as="li" key={i} className={s.service}>
                <Icon aria-hidden />
                <div><p className={s.serviceTitle}>{sv.title}</p><p className={s.serviceBody}>{sv.body}</p></div>
              </RevealItem>
            )
          })}
        </RevealGroup>
      </div>
    </section>
  )
}
