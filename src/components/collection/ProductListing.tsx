import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpDown, Check as CheckIcon, SlidersHorizontal, X } from 'lucide-react'
import type { Product } from '../../types'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { ProductCard } from '../product/ProductCard'
import { Drawer } from '../common/Drawer'
import { BottomSheet } from '../common/BottomSheet'
import { Button } from '../common/Button'
import { AccordionItem } from '../common/Accordion'
import { Check } from '../forms/Field'
import { activeFilterCount, allFabrics, allSizes, applyFilters, colorFamilies, matches, priceRanges, readFilters, sortOptions, writeFilters, type FilterState } from '../../utils/filters'
import { ease } from '../../theme/motion'
import { cx } from '../../utils/format'
import s from './ProductListing.module.css'

type Props = { products: Product[]; emptyAction?: React.ReactNode }

export function ProductListing({ products, emptyAction }: Props) {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const [drawer, setDrawer] = useState(false)
  const [sortSheet, setSortSheet] = useState(false)
  const isMobile = useMediaQuery('(max-width: 767px)')
  const results = useMemo(() => applyFilters(products, filters), [products, filters])
  const n = activeFilterCount(filters)
  const currentSortLabel = sortOptions.find((o) => o.id === filters.sort)?.label ?? 'Featured'

  const update = (patch: Partial<FilterState>) => setParams(writeFilters({ ...filters, ...patch }, params), { replace: true, preventScrollReset: true })
  const toggle = (key: 'fabric' | 'color' | 'size' | 'price', value: string) => {
    const cur = filters[key]
    update({ [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] })
  }
  const clear = () => update({ fabric: [], color: [], size: [], price: [], inStock: false })
  const countFor = (_key: keyof FilterState, patch: Partial<FilterState>) => products.filter((p) => matches(p, { ...filters, ...patch })).length

  const chips = [
    ...filters.fabric.map((v) => ({ key: 'fabric' as const, v, label: v })),
    ...filters.color.map((v) => ({ key: 'color' as const, v, label: colorFamilies.find((c) => c.id === v)?.label ?? v })),
    ...filters.size.map((v) => ({ key: 'size' as const, v, label: `Size ${v}` })),
    ...filters.price.map((v) => ({ key: 'price' as const, v, label: priceRanges.find((r) => r.id === v)?.label ?? v })),
  ]

  const panel = (
    <div>
      <AccordionItem title="Fabric" defaultOpen compact>
        <div className={s.options}>
          {allFabrics.map((f) => <Check key={f} label={f} checked={filters.fabric.includes(f)} onChange={() => toggle('fabric', f)} count={countFor('fabric', { fabric: [f] })} />)}
        </div>
      </AccordionItem>
      <AccordionItem title="Size" defaultOpen compact>
        <div className={s.sizes} role="group" aria-label="Size">
          {allSizes.map((z) => (
            <button key={z} type="button" aria-pressed={filters.size.includes(z)} className={cx(s.sizeBtn, filters.size.includes(z) && s.sizeOn)} onClick={() => toggle('size', z)}>{z}</button>
          ))}
        </div>
      </AccordionItem>
      <AccordionItem title="Colour" defaultOpen compact>
        <div className={s.options}>
          {colorFamilies.map((c) => (
            <Check key={c.id} label={<><span className={s.swatchDot} style={{ background: c.hex }} />{c.label}</>} checked={filters.color.includes(c.id)} onChange={() => toggle('color', c.id)} count={countFor('color', { color: [c.id] })} />
          ))}
        </div>
      </AccordionItem>
      <AccordionItem title="Price" defaultOpen compact>
        <div className={s.options}>
          {priceRanges.map((r) => <Check key={r.id} label={r.label} checked={filters.price.includes(r.id)} onChange={() => toggle('price', r.id)} count={countFor('price', { price: [r.id] })} />)}
        </div>
      </AccordionItem>
      <AccordionItem title="Availability" defaultOpen compact>
        <Check label="In stock only" checked={filters.inStock} onChange={() => update({ inStock: !filters.inStock })} />
      </AccordionItem>
    </div>
  )

  const filterFooter = (
    <div className={s.drawerFoot}>
      <Button variant="secondary" onClick={clear} disabled={!n}>Clear</Button>
      <Button onClick={() => setDrawer(false)}>Show {results.length} {results.length === 1 ? 'product' : 'products'}</Button>
    </div>
  )

  return (
    <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
      <div className={s.toolbar}>
        <div className={s.toolLeft}>
          <button type="button" className={s.filterBtn} onClick={() => setDrawer(true)} aria-haspopup="dialog">
            <SlidersHorizontal aria-hidden /> Filter{n ? ` (${n})` : ''}
          </button>
          <span className={s.count} aria-live="polite">{results.length} {results.length === 1 ? 'product' : 'products'}</span>
        </div>
        <div className={s.sort}>
          <label htmlFor="sort">Sort</label>
          <select id="sort" className={s.sortSelect} value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
            {sortOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </div>
        <button type="button" className={s.sortMobileBtn} onClick={() => setSortSheet(true)} aria-haspopup="dialog">
          <ArrowUpDown aria-hidden />
          <span>{currentSortLabel}</span>
        </button>
      </div>

      <div className={s.layout}>
        <aside className={s.sidebar} aria-label="Filters">
          <div className={s.sideHead}>
            <span className="t-label">Filter</span>
            {n ? <button type="button" className={s.clear} onClick={clear}>Clear all</button> : null}
          </div>
          {panel}
        </aside>

        <div>
          {chips.length ? (
            <div className={s.chips}>
              {chips.map((c) => (
                <button key={c.key + c.v} type="button" className={s.chip} onClick={() => toggle(c.key, c.v)} aria-label={`Remove filter ${c.label}`}>{c.label} <X aria-hidden /></button>
              ))}
              {filters.inStock ? <button type="button" className={s.chip} onClick={() => update({ inStock: false })}>In stock <X aria-hidden /></button> : null}
              <button type="button" className={s.clear} onClick={clear}>Clear all</button>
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
              <h2 className="t-display-s">No pieces match these filters</h2>
              <p>Try removing a filter or two — or explore the full collection.</p>
              {n ? <Button variant="secondary" onClick={clear}>Clear filters</Button> : emptyAction}
            </div>
          )}
        </div>
      </div>

      {isMobile ? (
        <>
          <BottomSheet
            open={drawer}
            onClose={() => setDrawer(false)}
            label="Filters"
            title={`Filter${n ? ` (${n})` : ''}`}
            footer={filterFooter}
          >
            <div className={s.drawerBody}>{panel}</div>
          </BottomSheet>

          <BottomSheet
            open={sortSheet}
            onClose={() => setSortSheet(false)}
            label="Sort products"
            title="Sort by"
            compact
          >
            <div className={s.sortSheetList} role="radiogroup" aria-label="Sort products">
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
                    <span>{o.label}</span>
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
          label="Filters"
          title={`Filter${n ? ` (${n})` : ''}`}
          footer={filterFooter}
        >
          <div className={s.drawerBody}>{panel}</div>
        </Drawer>
      )}
    </div>
  )
}
