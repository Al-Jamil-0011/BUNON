import { useParams } from 'react-router'
import { products } from '../data/products'
import { useLanguage } from '../context/LanguageContext'
import { localizeCategory } from '../i18n/catalog'
import { PageHeader } from '../components/common/PageHeader'
import { CategoryNav } from '../components/collection/CategoryNav'
import { ProductListing } from '../components/collection/ProductListing'
import { NotFoundPage } from './NotFoundPage'
import { usePageTitle } from '../hooks/usePageTitle'

export default function ShopPage() {
  const { lang, m } = useLanguage()
  const { category } = useParams()
  const items = category ? products.filter((p) => p.categorySlug === category) : products
  const rawName = category ? items[0]?.category : undefined
  const name = rawName ? localizeCategory(rawName, lang) : m.shop.shopAllPageTitle
  usePageTitle(category ? name : m.bottomNav.shop)
  if (category && !items.length) return <NotFoundPage />
  return (
    <>
      <PageHeader
        crumbs={category ? [{ label: m.common.shop, href: '/shop' }, { label: name }] : [{ label: m.common.shop }]}
        kicker={m.shop.kickerMen}
        title={category ? <>{name}</> : <>{m.shop.allTitlePrefix}<em>{m.shop.allTitleEm}</em>{m.shop.allTitleSuffix}</>}
        intro={m.shop.intro}
      />
      <CategoryNav />
      <ProductListing products={items} />
    </>
  )
}
