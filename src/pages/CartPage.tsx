import { AnimatePresence } from 'motion/react'
import { useLanguage } from '../context/LanguageContext'
import { useStore, DELIVERY } from '../context/StoreContext'
import { PageHeader } from '../components/common/PageHeader'
import { CartLineItem } from '../components/cart/CartLineItem'
import { OrderSummary } from '../components/cart/OrderSummary'
import { Button } from '../components/common/Button'
import { BrandIcon } from '../components/brand/BrandIcon'
import { FreeDeliveryMeter } from '../components/common/PromoPrimitives'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './CartPage.module.css'

export default function CartPage() {
  const { m } = useLanguage()
  const { cart, cartCount, subtotal } = useStore()
  usePageTitle(m.header.bag)
  const remaining = DELIVERY.freeThreshold - subtotal

  if (!cart.length) {
    return (
      <div className={`container ${s.empty}`}>
        <BrandIcon variant="forest" height={60} animate decorative />
        <h1 className="t-display-m">{m.cart.bagEmptyTitle}</h1>
        <p>{m.cart.bagEmptyPageText}</p>
        <Button to="/shop" arrow>{m.cart.continueShopping}</Button>
      </div>
    )
  }

  return (
    <>
      <PageHeader crumbs={[{ label: m.cart.bagPageCrumb }]} title={<>{m.cart.bagPageTitlePrefix}<em>{m.cart.bagPageTitleEm}</em></>} intro={m.cart.itemsCount(cartCount)} />
      <div className={`container ${s.layout}`}>
        <div>
          <div className={s.progress}><FreeDeliveryMeter subtotal={subtotal} /></div>
          <ul className={s.lines}><AnimatePresence initial={false}>{cart.map((l) => <CartLineItem key={l.key} line={l} />)}</AnimatePresence></ul>
        </div>
        <div className={s.side}>
          <OrderSummary lines={cart} subtotal={subtotal} delivery={remaining <= 0 ? 0 : DELIVERY.insideDhaka} deliveryLabel={remaining <= 0 ? m.cart.delivery : m.cart.estDeliveryDhaka}>
            <div className={s.btns}>
              <Button to="/checkout" block arrow>{m.cart.proceedToCheckout}</Button>
              <Button to="/shop" variant="secondary" block>{m.cart.continueShopping}</Button>
            </div>
          </OrderSummary>
        </div>
      </div>
    </>
  )
}
