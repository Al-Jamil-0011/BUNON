import { PlusSquare, Share, Smartphone } from 'lucide-react'
import { usePWA } from '../../hooks/usePWA'
import { WovenMark } from '../brand/Wordmark'
import { BottomSheet } from '../common/BottomSheet'
import { Button } from '../common/Button'
import s from './InstallPromptSheet.module.css'

export function InstallPromptSheet() {
  const {
    isStandalone,
    installSheetOpen,
    iosSheetOpen,
    manualGuideOpen,
    setManualGuideOpen,
    acceptInstallPrompt,
    dismissInstallPrompt,
    dismissIOSSheet,
  } = usePWA()

  if (isStandalone) return null

  return (
    <>
      <BottomSheet
        open={installSheetOpen}
        onClose={dismissInstallPrompt}
        title="Install App"
        label="Install BUNON app"
        compact
      >
        <div className={s.content}>
          <div className={s.brandRow}>
            <div className={s.iconTile} aria-hidden>
              <WovenMark />
            </div>
            <div>
              <h2 className={s.title}>BUNON</h2>
              <p className={s.tagline}>Woven with Intention.</p>
            </div>
          </div>
          <p className={s.desc}>
            Add BUNON to your home screen for full-screen browsing, instant launch, and offline access to your saved bag and wishlist.
          </p>
          <div className={s.actions}>
            <Button block onClick={acceptInstallPrompt}>Install App</Button>
            <Button variant="secondary" block onClick={dismissInstallPrompt}>Not now</Button>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet
        open={iosSheetOpen}
        onClose={dismissIOSSheet}
        title="Add to Home Screen"
        label="How to install BUNON on iOS Safari"
        compact
      >
        <div className={s.content}>
          <div className={s.brandRow}>
            <div className={s.iconTile} aria-hidden>
              <WovenMark />
            </div>
            <div>
              <h2 className={s.title}>Install BUNON</h2>
              <p className={s.tagline}>One-time setup in Safari</p>
            </div>
          </div>
          <ol className={s.steps}>
            <li className={s.step}>
              <span className={s.stepIcon} aria-hidden><Share size={18} strokeWidth={1.5} /></span>
              <div>
                <strong>Tap the Share button</strong>
                <span>Look for the Share icon in Safari’s toolbar.</span>
              </div>
            </li>
            <li className={s.step}>
              <span className={s.stepIcon} aria-hidden><PlusSquare size={18} strokeWidth={1.5} /></span>
              <div>
                <strong>Tap “Add to Home Screen”</strong>
                <span>BUNON opens full-screen without browser bars.</span>
              </div>
            </li>
          </ol>
          <Button block onClick={dismissIOSSheet}>Got it</Button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={manualGuideOpen}
        onClose={() => setManualGuideOpen(false)}
        title="Install App"
        label="Install BUNON from browser menu"
        compact
      >
        <div className={s.content}>
          <div className={s.brandRow}>
            <div className={s.iconTile} aria-hidden>
              <Smartphone size={20} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className={s.title}>Install BUNON</h2>
              <p className={s.tagline}>Browser menu shortcut</p>
            </div>
          </div>
          <p className={s.desc}>
            Open your browser’s menu and choose <strong>Install app</strong> or <strong>Add to Home Screen</strong> to use BUNON like a standalone app.
          </p>
          <Button block onClick={() => setManualGuideOpen(false)}>Close</Button>
        </div>
      </BottomSheet>
    </>
  )
}
