import { useEffect, useState } from 'react'

const TEXT_INPUT_TYPES = new Set(['text', 'search', 'email', 'tel', 'url', 'password', 'number', ''])

function isTextControl(el: Element | null): boolean {
  if (!el) return false
  if (el instanceof HTMLTextAreaElement) return true
  if (el instanceof HTMLInputElement) return TEXT_INPUT_TYPES.has(el.type.toLowerCase())
  return el instanceof HTMLElement && el.isContentEditable
}

/** Tracks whether an on-screen mobile keyboard / text control is active so bottom docks step out of the way. */
export function useMobileKeyboardOpen(active: boolean): boolean {
  const [keyboardOpen, setKeyboardOpen] = useState(false)

  useEffect(() => {
    if (!active) return

    const syncKeyboard = () => {
      const vv = window.visualViewport
      const viewportShrunk = vv ? window.innerHeight - vv.height > 140 : false
      const activeText = isTextControl(document.activeElement)
      setKeyboardOpen(viewportShrunk || activeText)
    }

    const onFocusIn = (e: FocusEvent) => {
      const vv = window.visualViewport
      const viewportShrunk = vv ? window.innerHeight - vv.height > 140 : false
      const targetText = isTextControl(e.target as Element | null) || isTextControl(document.activeElement)
      setKeyboardOpen(viewportShrunk || targetText)
    }

    const onFocusOut = () => window.setTimeout(syncKeyboard, 60)

    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    window.visualViewport?.addEventListener('resize', syncKeyboard)
    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      window.visualViewport?.removeEventListener('resize', syncKeyboard)
    }
  }, [active])

  return active && keyboardOpen
}
