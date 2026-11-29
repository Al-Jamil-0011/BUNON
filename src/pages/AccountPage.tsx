import { Heart, ShoppingBag, MessageCircle, Smartphone, Wifi, WifiOff, Vibrate } from 'lucide-react'
import { Link } from 'react-router'
import { useStore } from '../context/StoreContext'
import { usePWA } from '../hooks/usePWA'
import { PageHeader } from '../components/common/PageHeader'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './AccountPage.module.css'

/** Accounts require a backend — this page explains that and links to what works today. */
export default function AccountPage() {
  const { wishlist, cartCount } = useStore()
  const { isOnline, showInstallOption, openInstallFlow, hapticsEnabled, setHapticsEnabled, supportsHaptics } = usePWA()
  usePageTitle('Account')

  const tiles = [
    { icon: Heart, title: 'Wishlist', body: `${wishlist.length} saved`, to: '/wishlist' },
    { icon: ShoppingBag, title: 'Bag', body: `${cartCount} ${cartCount === 1 ? 'item' : 'items'}`, to: '/cart' },
    { icon: MessageCircle, title: 'Help & contact', body: 'Questions about an order', to: '/contact' },
  ]

  return (
    <>
      <PageHeader crumbs={[{ label: 'Account' }]} title={<>Your <em>account</em></>} intro="Sign-in, order history and saved addresses arrive with the backend phase. In this demo, your bag and wishlist are kept in this browser." />
      <div className={`container ${s.wrap}`}>
        <div className={s.grid}>
          {tiles.map(({ icon: Icon, title, body, to }) => (
            <Link key={title} to={to} className={s.tile}>
              <Icon aria-hidden size={22} strokeWidth={1.3} color="var(--color-forest)" />
              <span className="t-heading">{title}</span>
              <span className="t-small t-muted">{body}</span>
            </Link>
          ))}

          {showInstallOption ? (
            <button type="button" className={s.tileBtn} onClick={() => void openInstallFlow()}>
              <Smartphone aria-hidden size={22} strokeWidth={1.3} color="var(--color-forest)" />
              <span className="t-heading">Install App</span>
              <span className="t-small t-muted">Add BUNON to your home screen for quick launch and offline access.</span>
            </button>
          ) : null}
        </div>

        <section className={s.prefs} aria-label="App settings">
          <p className="t-label t-subtle">App status &amp; preferences</p>
          <div className={s.prefList}>
            <div className={s.prefRow}>
              <div className={s.prefMeta}>
                {isOnline ? <Wifi size={18} strokeWidth={1.4} aria-hidden /> : <WifiOff size={18} strokeWidth={1.4} aria-hidden />}
                <div>
                  <strong>{isOnline ? 'Connected' : 'Offline mode'}</strong>
                  <span>Bag and wishlist stay stored on this device.</span>
                </div>
              </div>
              <span className={s.statusPill}>{isOnline ? 'Online' : 'Offline'}</span>
            </div>

            <div className={s.prefRow}>
              <div className={s.prefMeta}>
                <Vibrate size={18} strokeWidth={1.4} aria-hidden />
                <div>
                  <strong>Haptic feedback</strong>
                  <span>{supportsHaptics ? 'Subtle vibration when adding pieces to your bag.' : 'Supported on mobile browsers with vibration.'}</span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hapticsEnabled}
                aria-label="Toggle haptic feedback"
                className={s.switch}
                data-on={hapticsEnabled}
                onClick={() => setHapticsEnabled(!hapticsEnabled)}
              >
                <span className={s.knob} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
