import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import { site } from '../../data/site'
import { images } from '../../data/images'
import { Img } from '../../components/common/Img'
import { Reveal } from '../../components/animations/Reveal'
import { ThreadLines } from '../../components/animations/ThreadLines'
import { ease } from '../../theme/motion'
import s from './EditorialStory.module.css'

export function EditorialStory() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const yA = useTransform(scrollYProgress, [0, 1], [60, -60])
  const yB = useTransform(scrollYProgress, [0, 1], [-30, 90])
  const words = site.story.statement.split(' ')

  return (
    <section ref={ref} className={s.section} aria-labelledby="story-title">
      <ThreadLines className={s.threads} tone="brass" density={5} />
      <div className={`container ${s.layout}`}>
        <motion.figure className={s.left} style={reduce ? undefined : { y: yA }}>
          <Img image={images.storyA} className={s.imgA} sizes="(min-width: 1024px) 22vw, 50vw" />
          <figcaption className={s.capA}>Texture, up close.</figcaption>
        </motion.figure>

        <div className={s.center}>
          <Reveal><span className={s.kicker} lang="bn">{site.story.kicker}</span></Reveal>
          <h2 id="story-title" className={s.statement}>
            {words.map((w, i) => (
              <motion.span
                key={i}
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
            <p className={`t-body ${s.body}`}>{site.story.body}</p>
            <Link to={site.story.cta.href} className="link-underline">{site.story.cta.label}</Link>
          </Reveal>
        </div>

        <motion.figure className={s.right} style={reduce ? undefined : { y: yB }}>
          <Img image={images.storyB} className={s.imgB} sizes="(min-width: 1024px) 22vw, 50vw" />
          <figcaption className={s.capB}>Made for the way you live now.</figcaption>
        </motion.figure>
      </div>
    </section>
  )
}
