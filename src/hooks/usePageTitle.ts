import { useEffect } from 'react'
import { useLanguage } from '../context/LanguageContext'

export function usePageTitle(title?: string) {
  const { m } = useLanguage()
  useEffect(() => {
    document.title = title ? `${title}${m.meta.titleSuffix}` : m.meta.homeTitle
  }, [m.meta.homeTitle, m.meta.titleSuffix, title])
}
