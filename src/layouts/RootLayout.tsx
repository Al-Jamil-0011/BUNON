import { Outlet, useLocation } from 'react-router'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { AnnouncementBar } from '../components/layout/AnnouncementBar'
import { Header } from '../components/layout/Header'
import { Footer } from '../components/layout/Footer'
import { CartDrawer } from '../components/cart/CartDrawer'
import { SearchOverlay } from '../components/search/SearchOverlay'
import { MobileBottomNav } from '../components/navigation/MobileBottomNav'
import { Toast } from '../components/common/Toast'
import { InstallPromptSheet } from '../components/pwa/InstallPromptSheet'
import { UpdateToast } from '../components/pwa/UpdateToast'
import { OfflineNotice } from '../components/pwa/OfflineNotice'
import { useTabScrollPreservation } from '../hooks/useTabScrollPreservation'
import { ease } from '../theme/motion'

export function RootLayout() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  useTabScrollPreservation()

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">Skip to content</a>
      <AnnouncementBar />
      <Header />
      <OfflineNotice />
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={pathname}
            initial={reduce ? false : { opacity: 0.35 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0.01 : 0.2, ease: ease.silk }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <MobileBottomNav />
      <CartDrawer />
      <SearchOverlay />
      <InstallPromptSheet />
      <UpdateToast />
      <Toast />
    </MotionConfig>
  )
}
