import { PlusSquare, Share, Smartphone } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { usePWA } from '../../hooks/usePWA'
import { BrandIcon } from '../brand/BrandIcon'
import { BottomSheet } from '../common/BottomSheet'
import { Button } from '../common/Button'
import s from './InstallPromptSheet.module.css'

export function InstallPromptSheet() {
  const { m } = useLanguage()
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
        title={m.pwa.installTitle}
        label={m.pwa.installLabel}
        compact
      >
        <div className={s.content}>
          <div className={s.brandRow}>
            <div className={s.iconTile} aria-hidden>
              <BrandIcon variant="white" height={34} decorative />
            </div>
            <div>
              <h2 className={s.title}>BUNON</h2>
              <p className={s.tagline}>{m.site.tagline}</p>
            </div>
          </div>
          <p className={s.desc}>
            {m.pwa.installDesc}
          </p>
          <div className={s.actions}>
            <Button block onClick={acceptInstallPrompt}>{m.pwa.installTitle}</Button>
            <Button variant="secondary" block onClick={dismissInstallPrompt}>{m.pwa.notNow}</Button>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet
        open={iosSheetOpen}
        onClose={dismissIOSSheet}
        title={m.pwa.iosTitle}
        label={m.pwa.iosLabel}
        compact
      >
        <div className={s.content}>
          <div className={s.brandRow}>
            <div className={s.iconTile} aria-hidden>
              <BrandIcon variant="white" height={34} decorative />
            </div>
            <div>
              <h2 className={s.title}>{m.pwa.iosHeading}</h2>
              <p className={s.tagline}>{m.pwa.iosSubtitle}</p>
            </div>
          </div>
          <ol className={s.steps}>
            <li className={s.step}>
              <span className={s.stepIcon} aria-hidden><Share size={18} strokeWidth={1.5} /></span>
              <div>
                <strong>{m.pwa.iosStep1Title}</strong>
                <span>{m.pwa.iosStep1Desc}</span>
              </div>
            </li>
            <li className={s.step}>
              <span className={s.stepIcon} aria-hidden><PlusSquare size={18} strokeWidth={1.5} /></span>
              <div>
                <strong>{m.pwa.iosStep2Title}</strong>
                <span>{m.pwa.iosStep2Desc}</span>
              </div>
            </li>
          </ol>
          <Button block onClick={dismissIOSSheet}>{m.pwa.gotIt}</Button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={manualGuideOpen}
        onClose={() => setManualGuideOpen(false)}
        title={m.pwa.installTitle}
        label={m.pwa.manualLabel}
        compact
      >
        <div className={s.content}>
          <div className={s.brandRow}>
            <div className={s.iconTile} aria-hidden>
              <Smartphone size={20} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className={s.title}>{m.pwa.iosHeading}</h2>
              <p className={s.tagline}>{m.pwa.manualSubtitle}</p>
            </div>
          </div>
          <p className={s.desc}>
            {m.pwa.manualDescBefore}<strong>{m.pwa.manualDescOpt1}</strong>{m.pwa.manualDescMid}<strong>{m.pwa.manualDescOpt2}</strong>{m.pwa.manualDescAfter}
          </p>
          <Button block onClick={() => setManualGuideOpen(false)}>{m.common.close}</Button>
        </div>
      </BottomSheet>
    </>
  )
}
