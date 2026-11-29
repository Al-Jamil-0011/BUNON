import { createContext } from 'react'

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

export type PWAValue = {
  isOnline: boolean
  isStandalone: boolean
  isIOS: boolean
  isIOSSafari: boolean
  canPromptInstall: boolean
  showInstallOption: boolean
  installSheetOpen: boolean
  iosSheetOpen: boolean
  manualGuideOpen: boolean
  setManualGuideOpen: (open: boolean) => void
  needRefresh: boolean
  dismissUpdateToast: () => void
  applyUpdate: () => Promise<void>
  openInstallFlow: () => Promise<void>
  acceptInstallPrompt: () => Promise<void>
  dismissInstallPrompt: () => void
  dismissIOSSheet: () => void
  trackProductView: (slug: string) => void
  hapticsEnabled: boolean
  setHapticsEnabled: (enabled: boolean) => void
  supportsHaptics: boolean
}

export const PWAContext = createContext<PWAValue | null>(null)
