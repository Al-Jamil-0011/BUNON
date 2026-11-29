import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Heart, Plus, User, HelpCircle, Smartphone } from 'lucide-react'
import { primaryNav } from '../../data/navigation'
import { site } from '../../data/site'
import { usePWA } from '../../hooks/usePWA'
import { Drawer } from '../common/Drawer'
import { Wordmark } from '../brand/Wordmark'
import { ease } from '../../theme/motion'
import { cx } from '../../utils/format'
import s from './MobileNav.module.css'

export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const { showInstallOption, openInstallFlow } = usePWA()

  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="left"
      label="Menu"
      title="Menu"
      headStart={<Wordmark size="sm" />}
      footer={
        <div className={s.foot}>
          <span className={s.tagline}>{site.tagline}</span>
          <span>{site.contact.address}</span>
        </div>
      }
    >
      <motion.ul
        className={s.list}
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } } }}
      >
        {primaryNav.map((item) => (
          <motion.li key={item.label} className={s.item} variants={{ hidden: { opacity: 0, x: -16 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: ease.silk } } }}>
            {item.mega ? (
              <>
                <button
                  type="button"
                  className={cx(s.toggle, expanded === item.label && s.toggleOpen)}
                  aria-expanded={expanded === item.label}
                  onClick={() => setExpanded((e) => (e === item.label ? null : item.label))}
                >
                  {item.label}
                  <Plus aria-hidden />
                </button>
                <AnimatePresence initial={false}>
                  {expanded === item.label ? (
                    <motion.div className={s.sub} initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.45, ease: ease.inOut }}>
                      <div className={s.subInner}>
                        {item.mega.groups.map((g) => (
                          <div key={g.title}>
                            <p className={cx('t-label', s.subTitle)}>{g.title}</p>
                            {g.links.map((l) => (
                              <Link key={l.label} to={l.href} className={s.subLink} onClick={onClose}>{l.label}</Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </>
            ) : (
              <Link to={item.href} className={s.link} onClick={onClose}>{item.label}</Link>
            )}
          </motion.li>
        ))}
      </motion.ul>
      <div className={s.utility}>
        <Link to="/account" className={s.utilLink} onClick={onClose}><User aria-hidden /> Account</Link>
        <Link to="/wishlist" className={s.utilLink} onClick={onClose}><Heart aria-hidden /> Wishlist</Link>
        <Link to="/contact" className={s.utilLink} onClick={onClose}><HelpCircle aria-hidden /> Help &amp; Contact</Link>
        {showInstallOption ? (
          <button
            type="button"
            className={s.utilLink}
            onClick={() => {
              onClose()
              void openInstallFlow()
            }}
          >
            <Smartphone aria-hidden /> Install App
          </button>
        ) : null}
      </div>
    </Drawer>
  )
}
