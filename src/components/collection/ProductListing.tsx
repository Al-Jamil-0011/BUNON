import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpDown, Check as CheckIcon, SlidersHorizontal, X } from 'lucide-react'
import type { Product } from '../../types'
import { useLanguage } from '../../context/LanguageContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { bnColorFamilyLabels, bnPriceRangeLabels, bnSortLabels, localizeFabric } from '../../i18n/catalog'
import { ProductCard } from '../product/ProductCard'
import { Drawer } from '../common/Drawer'
import { BottomSheet } from '../common/BottomSheet'
import { Button } from '../common/Button'
import { AccordionItem } from '../common/Accordion'
import { Check } from '../forms/Field'
import { filterGroups } from '../../data/live'
import { activeFilterCount, allFabrics, allSizes, applyFilters, colorFamilies, matches, priceRanges, readFilters, sortOptions, writeFilters, type FilterState } from '../../utils/filters'
import { ease } from '../../theme/motion'
import { cx, formatNumber } from '../../utils/format'
import s from './ProductListing.module.css'

type Props = { products: Product[]; emptyAction?: React.ReactNode }

export function ProductListing({ products, emptyAction }: Props) {
  const { lang, m } = useLanguage()
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const [drawer, setDrawer] = useState(false)
  const [sortSheet, setSortSheet] = useState(false)
  const isMobile = useMediaQuery('(max-width: 767px)')
  const results = useMemo(() => applyFilters(products, filters), [products, filters])
  const n = activeFilterCount(filters)
  const sortLabel = (id: string, fallback: string) => (lang === 'bn' ? (bnSortLabels[id] ?? fallback) : fallback)
  const colorLabel = (id: string, fallback: string) => (lang === 'bn' ? (bnColorFamilyLabels[id] ?? fallback) : fallback)
  const priceLabel = (id: string, fallback: string) => (lang === 'bn' ? (bnPriceRangeLabels[id] ?? fallback) : fallback)

  const currentSortObj = sortOptions.find((o) => o.id === filters.sort)
  const currentSortLabel = currentSortObj ? sortLabel(currentSortObj.id, currentSortObj.label) : sortLabel('featured', 'Featured')

  const update = (patch: Partial<FilterState>) => setParams(writeFilters({ ...filters, ...patch }, params), { replace: true, preventScrollReset: true })
  const toggle = (key: 'fabric' | 'color' | 'size' | 'price', value: string) => {
    const cur = filters[key]
    update({ [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] })
  }
  const clear = () => update({ fabric: [], color: [], size: [], price: [], inStock: false, onOffer: false })
  const countFor = (_key: keyof FilterState, patch: Partial<FilterState>) => products.filter((p) => matches(p, { ...filters, ...patch })).length

  const chips = [
    ...filters.fabric.map((v) => ({ key: 'fabric' as const, v, label: localizeFabric(v as Product['fabric'], lang) })),
    ...filters.color.map((v) => {
      const cf = colorFamilies.find((c) => c.id === v)
      return { key: 'color' as const, v, label: cf ? colorLabel(cf.id, cf.label) : v }
    }),
    ...filters.size.map((v) => ({ key: 'size' as const, v, label: `${m.common.sizePrefix} ${v}` })),
    ...filters.price.map((v) => {
      const pr = priceRanges.find((r) => r.id === v)
      return { key: 'price' as const, v, label: pr ? priceLabel(pr.id, pr.label) : v }
    }),
  ]

  const panel = (
    <div>
      {filterGroups.fabric ? (
      <AccordionItem title={m.listing.fabric} defaultOpen compact>
        <div className={s.options}>
          {allFabrics.map((f) => <Check key={f} label={localizeFabric(f, lang)} checked={filters.fabric.includes(f)} onChange={() => toggle('fabric', f)} count={countFor('fabric', { fabric: [f] })} />)}
        </div>
      </AccordionItem>
      ) : null}
      {filterGroups.size ? (
      <AccordionItem title={m.listing.size} defaultOpen compact>
        <div className={s.sizes} role="group" aria-label={m.listing.size}>
          {allSizes.map((z) => (
            <button key={z} type="button" aria-pressed={filters.size.includes(z)} className={cx(s.sizeBtn, filters.size.includes(z) && s.sizeOn)} onClick={() => toggle('size', z)}>{z}</button>
          ))}
        </div>
      </AccordionItem>
      ) : null}
      {filterGroups.color ? (
      <AccordionItem title={m.listing.colour} defaultOpen compact>
        <div className={s.options}>
          {colorFamilies.map((c) => (
            <Check key={c.id} label={<><span className={s.swatchDot} style={{ background: c.hex }} />{colorLabel(c.id, c.label)}</>} checked={filters.color.includes(c.id)} onChange={() => toggle('color', c.id)} count={countFor('color', { color: [c.id] })} />
          ))}
        </div>
      </AccordionItem>
      ) : null}
      {filterGroups.price ? (
      <AccordionItem title={m.listing.price} defaultOpen compact>
        <div className={s.options}>
          {priceRanges.map((r) => <Check key={r.id} label={priceLabel(r.id, r.label)} checked={filters.price.includes(r.id)} onChange={() => toggle('price', r.id)} count={countFor('price', { price: [r.id] })} />)}
        </div>
      </AccordionItem>
      ) : null}
      <AccordionItem title={m.listing.availability} defaultOpen compact>
        <div className={s.options}>
          {filterGroups.inStock ? <Check label={m.listing.inStockOnly} checked={filters.inStock} onChange={() => update({ inStock: !filters.inStock })} /> : null}
          {filterGroups.onOffer ? <Check label={m.offers.onOfferFilter} checked={filters.onOffer} onChange={() => update({ onOffer: !filters.onOffer })} /> : null}
        </div>
      </AccordionItem>
    </div>
  )

  const filterFooter = (
    <div className={s.drawerFoot}>
      <Button variant="secondary" onClick={clear} disabled={!n}>{m.listing.clear}</Button>
      <Button onClick={() => setDrawer(false)}>{m.listing.showProducts(results.length)}</Button>
    </div>
  )

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <div className={s.toolbar}>
        <div className={s.toolLeft}>
          <button type="button" className={s.filterBtn} onClick={() => setDrawer(true)} aria-haspopup="dialog">
            <SlidersHorizontal aria-hidden /> {m.listing.filter}{n ? ` (${formatNumber(n, lang)})` : ''}
          </button>
          <button
            type="button"
            aria-pressed={filters.onOffer}
            className={cx(s.offerPill, filters.onOffer && s.offerPillOn)}
            onClick={() => update({ onOffer: !filters.onOffer })}
          >
            {m.offers.onOfferFilter}
          </button>
          <span className={s.count} aria-live="polite">{m.listing.productCount(results.length)}</span>
        </div>
        <div className={s.sort}>
          <label htmlFor="sort">{m.listing.sort}</label>
          <select id="sort" className={s.sortSelect} value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
            {sortOptions.map((o) => <option key={o.id} value={o.id}>{sortLabel(o.id, o.label)}</option>)}
          </select>
        </div>
        <button type="button" className={s.sortMobileBtn} onClick={() => setSortSheet(true)} aria-haspopup="dialog">
          <ArrowUpDown aria-hidden />
          <span>{currentSortLabel}</span>
        </button>
      </div>

      <div className={s.layout}>
        <aside className={s.sidebar} aria-label={m.listing.filters}>
          <div className={s.sideHead}>
            <span className="t-label">{m.listing.filter}</span>
            {n ? <button type="button" className={s.clear} onClick={clear}>{m.listing.clearAll}</button> : null}
          </div>
          {panel}
        </aside>

        <div>
          {chips.length || filters.inStock || filters.onOffer ? (
            <div className={s.chips}>
              {chips.map((c) => (
                <button key={c.key + c.v} type="button" className={s.chip} onClick={() => toggle(c.key, c.v)} aria-label={m.listing.removeFilter(c.label)}>{c.label} <X aria-hidden /></button>
              ))}
              {filters.inStock ? <button type="button" className={s.chip} onClick={() => update({ inStock: false })}>{m.listing.inStock} <X aria-hidden /></button> : null}
              {filters.onOffer ? <button type="button" className={s.chip} onClick={() => update({ onOffer: false })}>{m.offers.onOfferFilter} <X aria-hidden /></button> : null}
              <button type="button" className={s.clear} onClick={clear}>{m.listing.clearAll}</button>
            </div>
          ) : null}

          {results.length ? (
            <motion.div className={s.grid} layout>
              <AnimatePresence mode="popLayout">
                {results.map((p, i) => (
                  <motion.div key={p.id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.7, delay: Math.min(i, 8) * 0.05, ease: ease.silk } }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                    <ProductCard product={p} priority={i < 3} sizes="(min-width: 1024px) 26vw, 50vw" />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className={s.empty}>
              <h2 className="t-display-s">{m.listing.emptyTitle}</h2>
              <p>{m.listing.emptyBody}</p>
              {n ? <Button variant="secondary" onClick={clear}>{m.listing.clearFilters}</Button> : emptyAction}
            </div>
          )}
        </div>
      </div>

      {isMobile ? (
        <>
          <BottomSheet
            open={drawer}
            onClose={() => setDrawer(false)}
            label={m.listing.filters}
            title={`${m.listing.filter}${n ? ` (${formatNumber(n, lang)})` : ''}`}
            footer={filterFooter}
          >
            <div className={s.drawerBody}>{panel}</div>
          </BottomSheet>

          <BottomSheet
            open={sortSheet}
            onClose={() => setSortSheet(false)}
            label={m.listing.sortProducts}
            title={m.listing.sortBy}
            compact
          >
            <div className={s.sortSheetList} role="radiogroup" aria-label={m.listing.sortProducts}>
              {sortOptions.map((o) => {
                const active = filters.sort === o.id
                return (
                  <button
                    key={o.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={cx(s.sortSheetOption, active && s.sortSheetActive)}
                    onClick={() => {
                      update({ sort: o.id })
                      setSortSheet(false)
                    }}
                  >
                    <span>{sortLabel(o.id, o.label)}</span>
                    {active ? <CheckIcon size={16} aria-hidden /> : null}
                  </button>
                )
              })}
            </div>
          </BottomSheet>
        </>
      ) : (
        <Drawer
          open={drawer}
          onClose={() => setDrawer(false)}
          side="left"
          label={m.listing.filters}
          title={`${m.listing.filter}${n ? ` (${formatNumber(n, lang)})` : ''}`}
          footer={filterFooter}
        >
          <div className={s.drawerBody}>{panel}</div>
        </Drawer>
      )}
    </div>
  )
}
