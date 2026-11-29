import { useEffect } from 'react'
import { useLocalStorage } from './useLocalStorage'

/** Tracks recently viewed product ids (most recent first, max 8). */
export function useRecentlyViewed(currentId?: string) {
  const [ids, setIds] = useLocalStorage<string[]>('bunon.recent.v1', [])
  useEffect(() => {
    if (!currentId) return
    setIds((prev) => [currentId, ...prev.filter((id) => id !== currentId)].slice(0, 8))
  }, [currentId, setIds])
  return ids.filter((id) => id !== currentId)
}
