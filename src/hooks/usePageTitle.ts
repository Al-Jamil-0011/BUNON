import { useEffect } from 'react'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — BUNON` : 'BUNON — Woven with Intention'
  }, [title])
}
