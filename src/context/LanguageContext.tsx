import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { messages, type Lang, type Messages } from '../i18n/messages'

type LanguageValue = {
  lang: Lang
  isBn: boolean
  setLang: (lang: Lang) => void
  toggleLang: () => void
  m: Messages
}

const LanguageContext = createContext<LanguageValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [rawLang, setRawLang] = useLocalStorage<Lang>('bunon.lang.v1', 'en')
  const lang: Lang = rawLang === 'bn' ? 'bn' : 'en'
  const m = messages[lang] as Messages

  useEffect(() => {
    document.documentElement.lang = lang
    const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (desc) desc.content = m.meta.description
  }, [lang, m.meta.description])

  const setLang = useCallback((next: Lang) => {
    setRawLang(next)
  }, [setRawLang])

  const toggleLang = useCallback(() => {
    setRawLang((prev) => (prev === 'bn' ? 'en' : 'bn'))
  }, [setRawLang])

  const value = useMemo<LanguageValue>(
    () => ({ lang, isBn: lang === 'bn', setLang, toggleLang, m }),
    [lang, setLang, toggleLang, m],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside <LanguageProvider>')
  return ctx
}
