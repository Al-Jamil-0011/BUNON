import { useEffect } from 'react'
import { useStore } from '../context/StoreContext'

/** Registers an active modal, drawer, or bottom sheet so mobile chrome (bottom nav) can hide cleanly. */
export function useOverlayPresence(open: boolean) {
  const { pushOverlay, popOverlay } = useStore()
  useEffect(() => {
    if (!open) return
    pushOverlay()
    return () => popOverlay()
  }, [open, pushOverlay, popOverlay])
}
