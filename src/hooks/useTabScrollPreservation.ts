import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { getTabKey } from '../utils/routes'

const tabScrollMap = new Map<string, number>()
const historyScrollMap = new Map<string, number>()

/**
 * Preserves scroll position per primary bottom tab and on back/forward navigation,
 * while scrolling to top when entering new inner pages.
 */
export function useTabScrollPreservation() {
  const { pathname, search, key } = useLocation()
  const navType = useNavigationType()
  const tabKey = getTabKey(pathname)
  const tabRouteKey = tabKey ? `${tabKey}${search}` : null
  const activeRef = useRef({ key, tabRouteKey })

  useEffect(() => {
    activeRef.current = { key, tabRouteKey }
  }, [key, tabRouteKey])

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    const onScroll = () => {
      const y = window.scrollY
      const cur = activeRef.current
      historyScrollMap.set(cur.key, y)
      if (cur.tabRouteKey) tabScrollMap.set(cur.tabRouteKey, y)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    let targetY = 0
    if (navType === 'POP') {
      targetY = historyScrollMap.get(key) ?? (tabRouteKey ? tabScrollMap.get(tabRouteKey) ?? 0 : 0)
    } else if (tabRouteKey) {
      targetY = tabScrollMap.get(tabRouteKey) ?? 0
    }

    if (window.scrollY === targetY) return
    const restore = () => {
      if (window.scrollY !== targetY) window.scrollTo({ top: targetY, behavior: 'auto' })
    }
    restore()
    const raf = window.requestAnimationFrame(restore)
    // Lazy-loaded routes may expand height a tick later; retry once when restoring non-zero scroll.
    const late = targetY > 0 ? window.setTimeout(restore, 90) : undefined
    return () => {
      window.cancelAnimationFrame(raf)
      if (late !== undefined) window.clearTimeout(late)
    }
  }, [pathname, search, key, navType, tabRouteKey])
}
