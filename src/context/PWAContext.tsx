import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { PWAContext, type BeforeInstallPromptEvent, type PWAValue } from './pwaStore'
import {
  detectIOS,
  detectIOSSafari,
  detectStandalone,
  getFourteenDaysFromNow,
  isHapticsEnabled,
  markSessionVisit,
  readPWAState,
  setHapticsPreference,
  writePWAState,
  type PWAStorageState,
} from '../utils/pwa'

export function PWAProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))
  const [isStandalone, setIsStandalone] = useState(detectStandalone)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [pwaState, setPwaState] = useState<PWAStorageState>(() => markSessionVisit())
  const [installSheetOpen, setInstallSheetOpen] = useState(false)
  const [iosSheetOpen, setIosSheetOpen] = useState(false)
  const [manualGuideOpen, setManualGuideOpen] = useState(false)
  const [hapticsEnabled, setHapticsState] = useState(isHapticsEnabled)
  const autoShownThisSession = useRef(false)

  const isIOS = useMemo(() => detectIOS(), [])
  const isIOSSafari = useMemo(() => detectIOSSafari(), [])
  const supportsHaptics = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(err) {
      if (import.meta.env.DEV) console.warn('SW registration skipped/failed:', err)
    },
  })

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.standalone = isStandalone ? 'true' : 'false'
  }, [isStandalone])

  useEffect(() => {
    const mq = window.matchMedia('(display-mode: standalone)')
    const sync = () => setIsStandalone(detectStandalone())
    mq.addEventListener('change', sync)
    const onAppInstalled = () => {
      setDeferredPrompt(null)
      setInstallSheetOpen(false)
      setIosSheetOpen(false)
      setManualGuideOpen(false)
      setIsStandalone(true)
    }
    window.addEventListener('appinstalled', onAppInstalled)
    return () => {
      mq.removeEventListener('change', sync)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  useEffect(() => {
    if (isStandalone) return
    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall)
  }, [isStandalone])

  // Meaningful engagement check for custom Android/Chrome install prompt or one-time iOS Safari hint.
  useEffect(() => {
    if (isStandalone || autoShownThisSession.current) return
    const engaged = pwaState.visits >= 2 || pwaState.viewedProducts.length >= 2

    if (deferredPrompt && engaged && Date.now() > pwaState.dismissedUntil) {
      const t = window.setTimeout(() => {
        autoShownThisSession.current = true
        setInstallSheetOpen(true)
      }, 1200)
      return () => window.clearTimeout(t)
    }

    if (isIOSSafari && !pwaState.iosPromptSeen) {
      const t = window.setTimeout(() => {
        autoShownThisSession.current = true
        setIosSheetOpen(true)
      }, 2200)
      return () => window.clearTimeout(t)
    }
  }, [deferredPrompt, isIOSSafari, isStandalone, pwaState])

  const trackProductView = useCallback((slug: string) => {
    if (!slug) return
    setPwaState((prev) => {
      if (prev.viewedProducts.includes(slug)) return prev
      const next = { ...prev, viewedProducts: [...prev.viewedProducts, slug].slice(0, 20) }
      writePWAState(next)
      return next
    })
  }, [])

  const dismissInstallPrompt = useCallback(() => {
    setInstallSheetOpen(false)
    setPwaState((prev) => {
      const next = { ...prev, dismissedUntil: getFourteenDaysFromNow() }
      writePWAState(next)
      return next
    })
  }, [])

  const dismissIOSSheet = useCallback(() => {
    setIosSheetOpen(false)
    setPwaState((prev) => {
      const next = { ...prev, iosPromptSeen: true }
      writePWAState(next)
      return next
    })
  }, [])

  const acceptInstallPrompt = useCallback(async () => {
    if (!deferredPrompt) return
    setInstallSheetOpen(false)
    await deferredPrompt.prompt()
    const choice = await deferredPrompt.userChoice
    setDeferredPrompt(null)
    if (choice.outcome === 'dismissed') {
      const next = { ...readPWAState(), dismissedUntil: getFourteenDaysFromNow() }
      writePWAState(next)
      setPwaState(next)
    }
  }, [deferredPrompt])

  const openInstallFlow = useCallback(async () => {
    if (isStandalone) return
    if (deferredPrompt) {
      await acceptInstallPrompt()
      return
    }
    if (isIOSSafari || isIOS) {
      setIosSheetOpen(true)
      return
    }
    setManualGuideOpen(true)
  }, [acceptInstallPrompt, deferredPrompt, isIOS, isIOSSafari, isStandalone])

  const setHapticsEnabled = useCallback((enabled: boolean) => {
    setHapticsState(enabled)
    setHapticsPreference(enabled)
  }, [])

  const applyUpdate = useCallback(async () => {
    await updateServiceWorker(true)
  }, [updateServiceWorker])

  const dismissUpdateToast = useCallback(() => {
    setNeedRefresh(false)
  }, [setNeedRefresh])

  const value = useMemo<PWAValue>(() => ({
    isOnline,
    isStandalone,
    isIOS,
    isIOSSafari,
    canPromptInstall: Boolean(deferredPrompt),
    showInstallOption: !isStandalone,
    installSheetOpen,
    iosSheetOpen,
    manualGuideOpen,
    setManualGuideOpen,
    needRefresh,
    dismissUpdateToast,
    applyUpdate,
    openInstallFlow,
    acceptInstallPrompt,
    dismissInstallPrompt,
    dismissIOSSheet,
    trackProductView,
    hapticsEnabled,
    setHapticsEnabled,
    supportsHaptics,
  }), [
    isOnline,
    isStandalone,
    isIOS,
    isIOSSafari,
    deferredPrompt,
    installSheetOpen,
    iosSheetOpen,
    manualGuideOpen,
    needRefresh,
    dismissUpdateToast,
    applyUpdate,
    openInstallFlow,
    acceptInstallPrompt,
    dismissInstallPrompt,
    dismissIOSSheet,
    trackProductView,
    hapticsEnabled,
    setHapticsEnabled,
    supportsHaptics,
  ])

  return <PWAContext.Provider value={value}>{children}</PWAContext.Provider>
}
