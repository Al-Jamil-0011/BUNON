import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { ChevronDown, ChevronLeft, Heart, Menu, Search, ShoppingBag, User } from 'lucide-react'
import { primaryNav } from '../../data/navigation'
import { images } from '../../data/images'
import { useStore } from '../../context/StoreContext'
import { useEscape } from '../../hooks/useEscape'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { Wordmark } from '../brand/Wordmark'
import { IconButton, IconLink } from '../common/IconButton'
import { Img } from '../common/Img'
import { MobileNav } from '../navigation/MobileNav'
import { ease } from '../../theme/motion'
import { cx } from '../../utils/format'
import { getBackFallbackRoute, getMobilePageTitle, isTabRoot } from '../../utils/routes'
import s from './Header.module.css'

export function Header() {
  const { cartCount, wishlist, setCartOpen, setSearchOpen } = useStore()
  const [solid, setSolid] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeTimer = useRef<number | undefined>(undefined)
  const navSteps = useRef(0)
  const { pathname, search } = useLocation()
  const [prevRoute, setPrevRoute] = useState(pathname + search)
  const navigate = useNavigate()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const { scrollY } = useScroll()

  if (prevRoute !== pathname + search) {
    setPrevRoute(pathname + search)
    setOpenMenu(null)
    setMobileOpen(false)
  }

  useEffect(() => {
    navSteps.current += 1
  }, [pathname, search])

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setSolid(y > 12)
    setHidden(y > 480 && y > prev && !openMenu)
  })

  useEffect(() => {
    const root = document.documentElement
    if (isMobile && hidden) {
      root.dataset.topbar = 'hidden'
    } else {
      delete root.dataset.topbar
    }
    return () => {
      delete root.dataset.topbar
    }
  }, [isMobile, hidden])

  const close = useCallback(() => setOpenMenu(null), [])
  useEscape(!!openMenu, close)

  const openWithIntent = (label: string) => { window.clearTimeout(closeTimer.current); setOpenMenu(label) }
  const closeWithIntent = () => { closeTimer.current = window.setTimeout(() => setOpenMenu(null), 140) }
  const active = primaryNav.find((n) => n.label === openMenu)
  // On the homepage and Our Story hero the header floats over the photograph in ivory.
  const overlay = (pathname === '/' || pathname === '/our-story') && !solid && !openMenu

  const showMobileBack = !isTabRoot(pathname)
  const mobileTitle = getMobilePageTitle(pathname)

  const handleMobileBack = () => {
    const stateIdx = typeof window.history.state?.idx === 'number' ? window.history.state.idx : 0
    if (stateIdx > 0 || navSteps.current > 1) {
      navigate(-1)
    } else {
      navigate(getBackFallbackRoute(pathname), { replace: true })
    }
  }

  return (
    <div className={cx(s.wrap, hidden && s.hidden)}>
      <header className={cx(s.header, solid && s.solid, openMenu && s.menuOpen, overlay && s.overlay)} onMouseLeave={closeWithIntent}>
        <div className={cx('container', s.row)}>
          <div className={s.tabletLeft}>
            <IconButton label="Open menu" onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen}><Menu aria-hidden /></IconButton>
            <IconButton label="Search" onClick={() => setSearchOpen(true)}><Search aria-hidden /></IconButton>
          </div>

          <div className={s.mobileAppLeft}>
            {showMobileBack ? (
              <IconButton label="Go back" onClick={handleMobileBack}>
                <ChevronLeft aria-hidden />
              </IconButton>
            ) : (
              <span className={s.leftSpacer} aria-hidden />
            )}
          </div>

          <nav className={s.nav} aria-label="Primary">
            <ul className={s.navList}>
              {primaryNav.map((item) => (
                <li key={item.label} className={s.navItem} onMouseEnter={() => (item.mega ? openWithIntent(item.label) : closeWithIntent())}>
                  {item.mega ? (
                    <button
                      type="button"
                      className={cx(s.navLink, openMenu === item.label && s.navLinkActive)}
                      aria-expanded={openMenu === item.label}
                      aria-controls="mega-menu"
                      onClick={() => setOpenMenu((m) => (m === item.label ? null : item.label))}
                    >
                      {item.label}
                      <ChevronDown aria-hidden strokeWidth={1.5} />
                    </button>
                  ) : (
                    <NavLink to={item.href} className={({ isActive }) => cx(s.navLink, isActive && s.navLinkActive)} onFocus={close}>
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <Link to="/" className={cx(s.logo, s.logoDesktop)} aria-label="BUNON — home">
            <Wordmark animate size="md" />
          </Link>

          <div className={s.mobileCenter}>
            {mobileTitle === null ? (
              <Link to="/" className={s.logo} aria-label="BUNON — home">
                <Wordmark animate size="sm" />
              </Link>
            ) : (
              <span className={s.mobileTitle}>{mobileTitle}</span>
            )}
          </div>

          <div className={s.actions}>
            <IconButton label="Search" className={s.hideMobile} onClick={() => setSearchOpen(true)}><Search aria-hidden /></IconButton>
            <IconLink to="/account" label="Account" className={s.hideMobile}><User aria-hidden /></IconLink>
            <IconLink to="/wishlist" label="Wishlist" count={wishlist.length} className={s.hideMobile}><Heart aria-hidden /></IconLink>
            <IconButton label="Shopping bag" count={cartCount} className={s.bagBtn} onClick={() => setCartOpen(true)}><ShoppingBag aria-hidden /></IconButton>
          </div>
        </div>

        <AnimatePresence>
          {active?.mega ? (
            <motion.div
              id="mega-menu"
              key="mega"
              className={s.mega}
              initial={{ clipPath: 'inset(0 0 100% 0)' }}
              animate={{ clipPath: 'inset(0 0 0% 0)' }}
              exit={{ clipPath: 'inset(0 0 100% 0)' }}
              transition={{ duration: 0.55, ease: ease.inOut }}
              onMouseEnter={() => openWithIntent(active.label)}
            >
              <motion.div
                key={active.label}
                className={cx('container', s.megaInner)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12, ease: ease.silk }}
              >
                {active.mega.groups.map((g) => (
                  <div key={g.title}>
                    <p className={cx('t-label', s.megaGroupTitle)}>{g.title}</p>
                    <ul className={s.megaLinks}>
                      {g.links.map((l) => (
                        <li key={l.label}><Link to={l.href} className={s.megaLink} onClick={close}>{l.label}</Link></li>
                      ))}
                    </ul>
                  </div>
                ))}
                {active.mega.feature ? (
                  <Link to={active.mega.feature.href} className={s.megaFeature} onClick={close}>
                    <Img image={images[active.mega.feature.imageKey as keyof typeof images]} className={s.megaFeatureImg} sizes="20vw" />
                    <div className={s.megaFeatureText}>
                      <p className="t-label" style={{ color: 'var(--text-tertiary)', margin: 0 }}>Featured</p>
                      <h3 className={s.megaFeatureTitle}>{active.mega.feature.title}</h3>
                      <p>{active.mega.feature.caption}</p>
                      <span className="link-underline">Shop now</span>
                    </div>
                  </Link>
                ) : null}
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
      <AnimatePresence>
        {openMenu ? (
          <motion.div className={s.backdrop} style={{ top: 'var(--header-height)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} onMouseEnter={closeWithIntent} aria-hidden />
        ) : null}
      </AnimatePresence>
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </div>
  )
}
