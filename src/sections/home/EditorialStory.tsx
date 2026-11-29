import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import { useLanguage } from '../../context/LanguageContext'
import { images } from '../../data/images'
import { Img } from '../../components/common/Img'
import { Reveal } from '../../components/animations/Reveal'
import { ThreadLines } from '../../components/animations/ThreadLines'
import { ease } from '../../theme/motion'
import s from './EditorialStory.module.css'

export function EditorialStory() {
  const { lang, m } = useLanguage()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const yA = useTransform(scrollYProgress, [0, 1], [60, -60])
  const yB = useTransform(scrollYProgress, [0, 1], [-30, 90])
  const words = m.home.storyStatement.split(' ')

  return (
    <section ref={ref} className={s.section} aria-labelledby="story-title">
      <ThreadLines className={s.threads} tone="brass" density={5} />
      <div className={`container ${s.layout}`}>
        <motion.figure className={s.left} style={reduce ? undefined : { y: yA }}>
          <Img image={images.storyA} className={s.imgA} sizes="(min-width: 1024px) 22vw, 50vw" />
          <figcaption className={s.capA}>{m.home.storyCapA}</figcaption>
        </motion.figure>

        <div className={s.center}>
          <Reveal><span className={s.kicker} lang="bn">{m.home.storyKicker}</span></Reveal>
          <h2 id="story-title" className={s.statement}>
            {words.map((w, i) => (
              <motion.span
                key={`${lang}-${i}`}
                className={s.word}
                initial={{ opacity: 0.12 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: '0px 0px -20% 0px' }}
                transition={{ duration: 0.8, delay: i * 0.035, ease: ease.silk }}
              >
                {w}{i < words.length - 1 ? ' ' : ''}
              </motion.span>
            ))}
          </h2>
          <Reveal delay={0.3}>
            <p className={`t-body ${s.body}`}>{m.home.storyBody}</p>
            <Link to="/our-story" className="link-underline">{m.home.storyCta}</Link>
          </Reveal>
        </div>

        <motion.figure className={s.right} style={reduce ? undefined : { y: yB }}>
          <Img image={images.storyB} className={s.imgB} sizes="(min-width: 1024px) 22vw, 50vw" />
          <figcaption className={s.capB}>{m.home.storyCapB}</figcaption>
        </motion.figure>
      </div>
    </section>
  )
}
