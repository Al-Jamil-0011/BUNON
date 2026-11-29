import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Search, X } from 'lucide-react'
import { newArrivals } from '../data/products'
import { searchProducts, popularSearches } from '../utils/search'
import { PageHeader } from '../components/common/PageHeader'
import { ProductListing } from '../components/collection/ProductListing'
import { ProductCard } from '../components/product/ProductCard'
import { Button } from '../components/common/Button'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './SearchPage.module.css'

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [value, setValue] = useState(q)
  const [prevQ, setPrevQ] = useState(q)
  const navigate = useNavigate()

  if (prevQ !== q) {
    setPrevQ(q)
    setValue(q)
  }

  const results = q ? searchProducts(q) : []
  const suggested = newArrivals().slice(0, 4)
  usePageTitle(q ? `Search: ${q}` : 'Search')

  const syncQuery = (next: string) => {
    setValue(next)
    const trimmed = next.trim()
    const nextParams = new URLSearchParams(params)
    if (trimmed) nextParams.set('q', next)
    else nextParams.delete('q')
    setParams(nextParams, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <PageHeader crumbs={[{ label: 'Search' }]} title={q ? <>Results for <em>“{q}”</em></> : 'Search'} />
      <div className="container">
        <form
          className={s.form}
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            if (value.trim()) navigate(`/search?q=${encodeURIComponent(value.trim())}`)
          }}
        >
          <Search aria-hidden />
          <label htmlFor="search-page" className="sr-only">Search products</label>
          <input
            id="search-page"
            className={s.input}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={value}
            onChange={(e) => syncQuery(e.target.value)}
            placeholder="Search Panjabi, fabrics, colours…"
          />
          {value ? (
            <button type="button" className={s.clearBtn} onClick={() => syncQuery('')} aria-label="Clear search">
              <X size={18} aria-hidden />
            </button>
          ) : null}
          <Button type="submit" size="sm">Search</Button>
        </form>
        <div className={s.terms}>
          <span className="t-label t-subtle">Popular:</span>
          {popularSearches.map((t) => (
            <button key={t} type="button" className={s.term} onClick={() => { setValue(t); navigate(`/search?q=${encodeURIComponent(t)}`) }}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {q.trim() && results.length === 0 ? (
        <div className={`container ${s.empty}`}>
          <h2 className="t-display-s">Nothing found for “{q}”</h2>
          <p>Check the spelling, or try a broader term such as a fabric (linen, cotton) or a colour (ivory, black).</p>
          <Button to="/shop" variant="secondary" arrow>Browse the collection</Button>
        </div>
      ) : q.trim() ? (
        <ProductListing products={results} />
      ) : (
        <div className={`container ${s.discover}`}>
          <p className="t-label t-subtle" style={{ marginBottom: 'var(--space-5)' }}>New arrivals</p>
          <div className={s.discoverGrid}>
            {suggested.map((p) => (
              <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 25vw, 50vw" />
            ))}
          </div>
        </div>
      )}
    </>
  )
}
