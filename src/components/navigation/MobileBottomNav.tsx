import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import { Heart, Home, Search, Store, User } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useMobileKeyboardOpen } from '../../hooks/useMobileKeyboardOpen'
import { ease } from '../../theme/motion'
import { cx, formatNumber } from '../../utils/format'
import s from './MobileBottomNav.module.css'

export function MobileBottomNav() {
  const { wishlist } = useStore()
  const { lang, m } = useLanguage()
  const { pathname } = useLocation()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const reduce = useReducedMotion()
  const effectiveKeyboardOpen = useMobileKeyboardOpen(isMobile)
  const isHiddenRoute = pathname.startsWith('/checkout') || pathname.startsWith('/product/')
  const shown = isMobile && !isHiddenRoute && !effectiveKeyboardOpen

  useEffect(() => {
    const root = document.documentElement
    if (!shown) {
      root.dataset.bottomNav = 'none'
    } else {
      delete root.dataset.bottomNav
    }
    return () => {
      delete root.dataset.bottomNav
    }
  }, [shown])

  if (!shown || typeof document === 'undefined') return null

  const tabs = [
    { id: 'home', label: m.bottomNav.home, to: '/', icon: Home, active: pathname === '/' },
    {
      id: 'shop',
      label: m.bottomNav.shop,
      to: '/shop',
      icon: Store,
      active: pathname.startsWith('/shop') || pathname.startsWith('/collections') || pathname.startsWith('/product/'),
    },
    { id: 'search', label: m.bottomNav.search, to: '/search', icon: Search, active: pathname === '/search' },
    { id: 'wishlist', label: m.bottomNav.wishlist, to: '/wishlist', icon: Heart, active: pathname === '/wishlist', badge: wishlist.length },
    { id: 'account', label: m.bottomNav.account, to: '/account', icon: User, active: pathname === '/account' },
  ]

  return createPortal(
    <nav aria-label={m.header.mobileNavLabel} data-ui-chrome="true" className={s.bar}>
      <ul className={s.list}>
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <li key={tab.id} className={s.item}>
              <Link
                to={tab.to}
                className={cx(s.tab, tab.active && s.active)}
                aria-current={tab.active ? 'page' : undefined}
                onClick={(e) => {
                  if (pathname === tab.to) {
                    e.preventDefault()
                    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
                  }
                }}
              >
                {tab.active ? (
                  <motion.span
                    layoutId={reduce ? undefined : 'mobile-tab-indicator'}
                    className={s.indicator}
                    transition={{ duration: 0.28, ease: ease.silk }}
                    aria-hidden
                  />
                ) : null}
                <span className={s.iconWrap}>
                  <Icon aria-hidden strokeWidth={tab.active ? 1.8 : 1.45} />
                  {tab.badge ? (
                    <span className={s.badge} aria-label={m.header.savedCount(tab.badge)}>
                      {tab.badge > 99 ? (lang === 'bn' ? '৯৯+' : '99+') : formatNumber(tab.badge, lang)}
                    </span>
                  ) : null}
                </span>
                <span className={s.label}>{tab.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>,
    document.body,
  )
}
