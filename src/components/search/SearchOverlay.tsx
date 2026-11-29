import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Search, X } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import { useEscape } from '../../hooks/useEscape'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'
import { newArrivals } from '../../data/products'
import { localizeProduct } from '../../i18n/catalog'
import { searchProducts } from '../../utils/search'
import { IconButton } from '../common/IconButton'
import { Img } from '../common/Img'
import { Price } from '../common/Price'
import { ease } from '../../theme/motion'
import s from './SearchOverlay.module.css'

export function SearchOverlay() {
  const { lang, m } = useLanguage()
  const { searchOpen, setSearchOpen } = useStore()
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const close = () => setSearchOpen(false)
  useEscape(searchOpen, close)
  useLockBodyScroll(searchOpen)
  useEffect(() => { if (searchOpen) window.setTimeout(() => input.current?.focus(), 80); else setQ('') }, [searchOpen])

  const results = useMemo(() => searchProducts(q), [q])
  const shown = q.trim() ? results.slice(0, 4) : newArrivals().slice(0, 4)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!q.trim()) return
    close()
    navigate(`/search?q=${encodeURIComponent(q.trim())}`)
  }

  return createPortal(
    <AnimatePresence>
      {searchOpen ? (
        <>
          <motion.div key="scrim" className={s.scrim} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} aria-hidden />
          <motion.div
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label={m.search.label}
            className={s.panel}
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.65, ease: ease.silk }}
          >
            <div className="container">
              <form className={s.top} role="search" onSubmit={submit}>
                <Search aria-hidden />
                <label htmlFor="site-search" className="sr-only">{m.search.searchProductsLabel}</label>
                <input
                  id="site-search"
                  ref={input}
                  className={s.input}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={m.search.overlayPlaceholder}
                  autoComplete="off"
                  enterKeyHint="search"
                />
                <IconButton label={m.search.closeSearch} onClick={close}><X aria-hidden /></IconButton>
              </form>
              <motion.div className={s.body} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease: ease.silk }}>
                <div>
                  <p className={`t-label ${s.label}`}>{m.search.popularSearches}</p>
                  <div className={s.terms}>
                    {m.search.popularTerms.map((t) => (
                      <button key={t} type="button" className={s.term} onClick={() => setQ(t)}>{t}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className={s.resultsHead}>
                    <p className={`t-label ${s.label}`} aria-live="polite">
                      {q.trim() ? m.search.resultsCount(results.length) : m.search.newArrivals}
                    </p>
                    {q.trim() && results.length > 4 ? <Link to={`/search?q=${encodeURIComponent(q.trim())}`} className="link-underline" onClick={close}>{m.search.viewAll}</Link> : null}
                  </div>
                  {q.trim() && results.length === 0 ? (
                    <p className={s.empty}>{m.search.noMatch(q)}</p>
                  ) : (
                    <div className={s.results}>
                      {shown.map((p) => {
                        const loc = localizeProduct(p, lang)
                        return (
                          <Link key={p.id} to={`/product/${p.slug}`} className={s.result} onClick={close}>
                            <Img image={p.images[0]} ratio="3 / 4" sizes="200px" />
                            <span className={s.resultName}>{loc.name}</span>
                            <Price price={p.price} compareAtPrice={p.compareAtPrice} />
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
