import { useParams } from 'react-router'
import { products } from '../data/products'
import { PageHeader } from '../components/common/PageHeader'
import { CategoryNav } from '../components/collection/CategoryNav'
import { ProductListing } from '../components/collection/ProductListing'
import { NotFoundPage } from './NotFoundPage'
import { usePageTitle } from '../hooks/usePageTitle'

export default function ShopPage() {
  const { category } = useParams()
  const items = category ? products.filter((p) => p.categorySlug === category) : products
  const name = category ? items[0]?.category : 'Shop All'
  usePageTitle(name ?? 'Shop')
  if (category && !items.length) return <NotFoundPage />
  return (
    <>
      <PageHeader
        crumbs={category ? [{ label: 'Shop', href: '/shop' }, { label: name! }] : [{ label: 'Shop' }]}
        kicker="Men"
        title={category ? <>{name}</> : <>The <em>collection</em></>}
        intro="Premium Panjabi in considered fabrics — cotton, linen blends, khadi, jacquard and silk blends. More categories are on the way."
      />
      <CategoryNav />
      <ProductListing products={items} />
    </>
  )
}
