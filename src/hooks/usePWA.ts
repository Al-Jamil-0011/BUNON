import { useContext } from 'react'
import { PWAContext } from '../context/pwaStore'

export function usePWA() {
  const ctx = useContext(PWAContext)
  if (!ctx) throw new Error('usePWA must be used inside <PWAProvider>')
  return ctx
}
