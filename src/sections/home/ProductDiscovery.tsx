import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { products } from '../../data/products'
import { useLanguage } from '../../context/LanguageContext'
import type { Fabric } from '../../types'
import { SectionHeader } from '../../components/common/SectionHeader'
import { ProductCard } from '../../components/product/ProductCard'
import { Button } from '../../components/common/Button'
import { ease } from '../../theme/motion'
import { cx, formatNumber } from '../../utils/format'
import s from './ProductDiscovery.module.css'

export function ProductDiscovery() {
  const { lang, m } = useLanguage()
  const [active, setActive] = useState('all')
  const tabs = m.home.discoverTabs as ReadonlyArray<{ id: string; label: string; fabrics?: readonly Fabric[] }>
  const filtered = useMemo(() => {
    const t = tabs.find((x) => x.id === active) ?? tabs[0]
    return (t.fabrics ? products.filter((p) => t.fabrics!.includes(p.fabric)) : products).slice(0, 8)
  }, [active, tabs])

  return (
    <section className="section" aria-labelledby="discover-title">
      <div className="container">
        <SectionHeader
          id="discover-title"
          kicker={m.home.discoverKicker}
          title={<>{m.home.discoverTitlePrefix}<em>{m.home.discoverTitleEm}</em>{m.home.discoverTitleSuffix}</>}
          intro={m.home.discoverIntro}
        />
        <div className={s.tabs} role="tablist" aria-label={m.home.discoverAria}>
          {tabs.map((t) => {
            const n = t.fabrics ? products.filter((p) => t.fabrics!.includes(p.fabric)).length : products.length
            return (
              <button key={t.id} role="tab" type="button" aria-selected={active === t.id} aria-controls="discover-panel" className={cx(s.tab, active === t.id && s.tabActive)} onClick={() => setActive(t.id)}>
                {t.label}<span className={s.count}>{formatNumber(n, lang)}</span>
                {active === t.id ? <motion.span layoutId="discover-indicator" className={s.indicator} transition={{ duration: 0.5, ease: ease.silk }} /> : null}
              </button>
            )
          })}
        </div>
        <motion.div id="discover-panel" role="tabpanel" className={s.grid} layout>
          <AnimatePresence mode="popLayout">
            {filtered.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.05, ease: ease.silk } }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                <ProductCard product={p} sizes="(min-width: 1024px) 24vw, (min-width: 768px) 32vw, 50vw" />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        <div className={s.footer}><Button to="/shop" variant="secondary" arrow>{m.home.discoverCta}</Button></div>
      </div>
    </section>
  )
}
