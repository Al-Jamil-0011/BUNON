import { Heart, ShoppingBag, MessageCircle, Smartphone, Wifi, WifiOff, Vibrate, Languages } from 'lucide-react'
import { Link } from 'react-router'
import { useLanguage } from '../context/LanguageContext'
import { useStore } from '../context/StoreContext'
import { usePWA } from '../hooks/usePWA'
import { PageHeader } from '../components/common/PageHeader'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './AccountPage.module.css'

/** Accounts require a backend — this page explains that and links to what works today. */
export default function AccountPage() {
  const { isBn, toggleLang, m } = useLanguage()
  const { wishlist, cartCount } = useStore()
  const { isOnline, showInstallOption, openInstallFlow, hapticsEnabled, setHapticsEnabled, supportsHaptics } = usePWA()
  usePageTitle(m.account.crumb)

  const tiles = [
    { icon: Heart, title: m.header.wishlist, body: m.account.saved(wishlist.length), to: '/wishlist' },
    { icon: ShoppingBag, title: m.account.bagTitle, body: m.cart.itemsCount(cartCount), to: '/cart' },
    { icon: MessageCircle, title: m.header.helpAndContact, body: m.account.questionsAboutOrder, to: '/contact' },
  ]

  return (
    <>
      <PageHeader crumbs={[{ label: m.account.crumb }]} title={<>{m.account.titlePrefix}<em>{m.account.titleEm}</em></>} intro={m.account.intro} />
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
              <span className="t-heading">{m.account.installTitle}</span>
              <span className="t-small t-muted">{m.account.installDesc}</span>
            </button>
          ) : null}
        </div>

        <section className={s.prefs} aria-label={m.account.settingsLabel}>
          <p className="t-label t-subtle">{m.account.settingsLabel}</p>
          <div className={s.prefList}>
            <div className={s.prefRow}>
              <div className={s.prefMeta}>
                <Languages size={18} strokeWidth={1.4} aria-hidden />
                <div>
                  <strong>{m.lang.settingTitle}</strong>
                  <span>{m.lang.settingDesc}</span>
                </div>
              </div>
              <button
                type="button"
                className={s.langBtn}
                onClick={toggleLang}
                aria-label={isBn ? m.lang.toggleToEn : m.lang.toggleToBn}
              >
                {m.lang.currentName} → {m.lang.labelNext}
              </button>
            </div>

            <div className={s.prefRow}>
              <div className={s.prefMeta}>
                {isOnline ? <Wifi size={18} strokeWidth={1.4} aria-hidden /> : <WifiOff size={18} strokeWidth={1.4} aria-hidden />}
                <div>
                  <strong>{isOnline ? m.account.connected : m.account.offlineMode}</strong>
                  <span>{m.account.deviceStorageDesc}</span>
                </div>
              </div>
              <span className={s.statusPill}>{isOnline ? m.account.online : m.account.offline}</span>
            </div>

            <div className={s.prefRow}>
              <div className={s.prefMeta}>
                <Vibrate size={18} strokeWidth={1.4} aria-hidden />
                <div>
                  <strong>{m.account.hapticsTitle}</strong>
                  <span>{supportsHaptics ? m.account.hapticsSupported : m.account.hapticsUnsupported}</span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hapticsEnabled}
                aria-label={m.account.hapticsAria}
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
