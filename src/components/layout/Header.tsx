import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { ChevronDown, ChevronLeft, Heart, Languages, Menu, Search, ShoppingBag, User } from 'lucide-react'
import { primaryNav } from '../../data/navigation'
import { images } from '../../data/images'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import { useEscape } from '../../hooks/useEscape'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { getPrimaryNav } from '../../i18n/catalog'
import { BrandLogo } from '../brand/BrandLogo'
import { BrandMark } from '../brand/BrandMark'
import { IconButton, IconLink } from '../common/IconButton'
import { Img } from '../common/Img'
import { MobileNav } from '../navigation/MobileNav'
import { ease } from '../../theme/motion'
import { cx } from '../../utils/format'
import { getBackFallbackRoute, getMobilePageTitle, isTabRoot } from '../../utils/routes'
import s from './Header.module.css'

export function Header() {
  const { cartCount, wishlist, setCartOpen, setSearchOpen } = useStore()
  const { lang, isBn, toggleLang, m } = useLanguage()
  const navItems = getPrimaryNav(lang, primaryNav)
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

  const openWithIntent = (key: string) => { window.clearTimeout(closeTimer.current); setOpenMenu(key) }
  const closeWithIntent = () => { closeTimer.current = window.setTimeout(() => setOpenMenu(null), 140) }
  const active = navItems.find((n) => n.href === openMenu)
  // On the homepage and Our Story hero the header floats over the photograph in ivory.
  const overlay = (pathname === '/' || pathname === '/our-story') && !solid && !openMenu

  const showMobileBack = !isTabRoot(pathname)
  const mobileTitle = getMobilePageTitle(pathname, lang)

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
            <IconButton label={m.header.openMenu} onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen}><Menu aria-hidden /></IconButton>
            <IconButton label={m.header.search} onClick={() => setSearchOpen(true)}><Search aria-hidden /></IconButton>
          </div>

          <div className={s.mobileAppLeft}>
            {showMobileBack ? (
              <IconButton label={m.header.goBack} onClick={handleMobileBack}>
                <ChevronLeft aria-hidden />
              </IconButton>
            ) : null}
            <IconButton label={m.header.openMenu} onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen}>
              <Menu aria-hidden />
            </IconButton>
          </div>

          <nav className={s.nav} aria-label={m.header.primaryNavLabel}>
            <ul className={s.navList}>
              {navItems.map((item) => (
                <li key={item.href} className={s.navItem} onMouseEnter={() => (item.mega ? openWithIntent(item.href) : closeWithIntent())}>
                  {item.mega ? (
                    <button
                      type="button"
                      className={cx(s.navLink, openMenu === item.href && s.navLinkActive)}
                      aria-expanded={openMenu === item.href}
                      aria-controls="mega-menu"
                      onClick={() => setOpenMenu((cur) => (cur === item.href ? null : item.href))}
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
            <BrandLogo variant={overlay ? 'white' : 'default'} height={60} className={s.desktopLogoAsset} priority decorative />
          </Link>

          <div className={s.mobileCenter}>
            {mobileTitle === null ? (
              <Link to="/" className={cx(s.logo, s.mobileLogoLink)} aria-label="BUNON — home">
                <BrandMark variant={overlay ? 'white' : 'default'} size="sm" priority decorative />
              </Link>
            ) : (
              <span className={s.mobileTitle}>{mobileTitle}</span>
            )}
          </div>

          <div className={s.actions}>
            <button
              type="button"
              className={s.langBtn}
              onClick={toggleLang}
              aria-label={isBn ? m.lang.toggleToEn : m.lang.toggleToBn}
              title={isBn ? m.lang.toggleToEn : m.lang.toggleToBn}
              data-lang-toggle="true"
            >
              <span className={s.langPill}>
                <Languages aria-hidden />
                <span className={s.langFull}>{m.lang.labelNext}</span>
                <span className={s.langShort} aria-hidden>{m.lang.shortNext}</span>
              </span>
            </button>
            <IconButton label={m.header.search} className={s.hideMobile} onClick={() => setSearchOpen(true)}><Search aria-hidden /></IconButton>
            <IconLink to="/account" label={m.header.account} className={s.hideMobile}><User aria-hidden /></IconLink>
            <IconLink to="/wishlist" label={m.header.wishlist} count={wishlist.length} className={s.hideMobile}><Heart aria-hidden /></IconLink>
            <IconButton label={m.header.bag} count={cartCount} className={s.bagBtn} onClick={() => setCartOpen(true)}><ShoppingBag aria-hidden /></IconButton>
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
              onMouseEnter={() => openWithIntent(active.href)}
            >
              <motion.div
                key={`${active.href}-${lang}`}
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
                        <li key={l.href + l.label}><Link to={l.href} className={s.megaLink} onClick={close}>{l.label}</Link></li>
                      ))}
                    </ul>
                  </div>
                ))}
                {active.mega.feature ? (
                  <Link to={active.mega.feature.href} className={s.megaFeature} onClick={close}>
                    <Img image={images[active.mega.feature.imageKey as keyof typeof images]} className={s.megaFeatureImg} sizes="20vw" />
                    <div className={s.megaFeatureText}>
                      <p className="t-label" style={{ color: 'var(--text-tertiary)', margin: 0 }}>{m.header.featured}</p>
                      <h3 className={s.megaFeatureTitle}>{active.mega.feature.title}</h3>
                      <p>{active.mega.feature.caption}</p>
                      <span className="link-underline">{m.header.shopNow}</span>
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
