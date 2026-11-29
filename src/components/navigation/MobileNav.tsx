import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Heart, Languages, Plus, User, HelpCircle, Smartphone } from 'lucide-react'
import { primaryNav } from '../../data/navigation'
import { useLanguage } from '../../context/LanguageContext'
import { usePWA } from '../../hooks/usePWA'
import { getPrimaryNav } from '../../i18n/catalog'
import { Drawer } from '../common/Drawer'
import { BrandLogo } from '../brand/BrandLogo'
import { ease } from '../../theme/motion'
import { cx } from '../../utils/format'
import s from './MobileNav.module.css'

export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const { showInstallOption, openInstallFlow } = usePWA()
  const { lang, toggleLang, m } = useLanguage()
  const navItems = getPrimaryNav(lang, primaryNav)

  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="left"
      label={m.header.menuTitle}
      title={m.header.menuTitle}
      headStart={<BrandLogo variant="default" height={42} decorative />}
      footer={
        <div className={s.foot}>
          <span className={s.tagline}>{m.site.tagline}</span>
          <span>{m.site.address}</span>
        </div>
      }
    >
      <motion.ul
        className={s.list}
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } } }}
      >
        {navItems.map((item) => (
          <motion.li key={item.href} className={s.item} variants={{ hidden: { opacity: 0, x: -16 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: ease.silk } } }}>
            {item.mega ? (
              <>
                <button
                  type="button"
                  className={cx(s.toggle, expanded === item.href && s.toggleOpen)}
                  aria-expanded={expanded === item.href}
                  onClick={() => setExpanded((e) => (e === item.href ? null : item.href))}
                >
                  {item.label}
                  <Plus aria-hidden />
                </button>
                <AnimatePresence initial={false}>
                  {expanded === item.href ? (
                    <motion.div className={s.sub} initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.45, ease: ease.inOut }}>
                      <div className={s.subInner}>
                        {item.mega.groups.map((g) => (
                          <div key={g.title}>
                            <p className={cx('t-label', s.subTitle)}>{g.title}</p>
                            {g.links.map((l) => (
                              <Link key={l.href + l.label} to={l.href} className={s.subLink} onClick={onClose}>{l.label}</Link>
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
        <button type="button" className={s.utilLink} onClick={toggleLang}>
          <Languages aria-hidden /> {m.lang.currentName} → {m.lang.labelNext}
        </button>
        <Link to="/account" className={s.utilLink} onClick={onClose}><User aria-hidden /> {m.header.account}</Link>
        <Link to="/wishlist" className={s.utilLink} onClick={onClose}><Heart aria-hidden /> {m.header.wishlist}</Link>
        <Link to="/contact" className={s.utilLink} onClick={onClose}><HelpCircle aria-hidden /> {m.header.helpAndContact}</Link>
        {showInstallOption ? (
          <button
            type="button"
            className={s.utilLink}
            onClick={() => {
              onClose()
              void openInstallFlow()
            }}
          >
            <Smartphone aria-hidden /> {m.header.installApp}
          </button>
        ) : null}
      </div>
    </Drawer>
  )
}
