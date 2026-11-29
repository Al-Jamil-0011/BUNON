import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { collections } from '../data/collections'
import { productsInCollection } from '../data/products'
import { useLanguage } from '../context/LanguageContext'
import { localizeCollection } from '../i18n/catalog'
import { PageHeader } from '../components/common/PageHeader'
import { Img } from '../components/common/Img'
import { ImageReveal, Reveal } from '../components/animations/Reveal'
import { usePageTitle } from '../hooks/usePageTitle'
import { formatNumber } from '../utils/format'
import s from './CollectionsPage.module.css'

export default function CollectionsPage() {
  const { lang, m } = useLanguage()
  usePageTitle(lang === 'bn' ? 'সংগ্রহসমূহ' : 'Collections')
  return (
    <>
      <PageHeader
        crumbs={[{ label: lang === 'bn' ? 'সংগ্রহসমূহ' : 'Collections' }]}
        kicker={m.shop.collectionsKicker}
        title={<>{m.shop.collectionsPageTitlePrefix}<em>{m.shop.collectionsPageTitleEm}</em></>}
        intro={m.shop.collectionsPageIntro}
      />
      <div className={`container ${s.list}`}>
        {collections.map((c, i) => {
          const loc = localizeCollection(c, lang)
          const idx = lang === 'bn' ? `০${formatNumber(i + 1, lang)}` : String(i + 1).padStart(2, '0')
          const count = productsInCollection(c.slug).length
          return (
            <Link key={c.slug} to={`/collections/${c.slug}`} className={s.row}>
              <ImageReveal className={s.media}><div className={s.zoom}><Img image={c.image} fill sizes="(min-width: 1024px) 50vw, 100vw" /></div></ImageReveal>
              <Reveal className={s.text}>
                <span className={s.index}>{idx}</span>
                <span className={`t-label ${s.kicker}`}>{loc.kicker}</span>
                <h2 className="t-display-m">{loc.name}</h2>
                <p className={s.desc}>{loc.description}</p>
                <span className="link-underline">{m.shop.explorePieces(count)} <ArrowRight size={14} aria-hidden /></span>
              </Reveal>
            </Link>
          )
        })}
      </div>
    </>
  )
}
