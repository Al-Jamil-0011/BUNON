import { AnimatePresence } from 'motion/react'
import { useStore, DELIVERY } from '../context/StoreContext'
import { PageHeader } from '../components/common/PageHeader'
import { CartLineItem } from '../components/cart/CartLineItem'
import { OrderSummary } from '../components/cart/OrderSummary'
import { Button } from '../components/common/Button'
import { WovenMark } from '../components/brand/Wordmark'
import { usePageTitle } from '../hooks/usePageTitle'
import { formatBDT } from '../utils/format'
import s from './CartPage.module.css'

export default function CartPage() {
  const { cart, cartCount, subtotal } = useStore()
  usePageTitle('Your bag')
  const remaining = DELIVERY.freeThreshold - subtotal

  if (!cart.length) {
    return (
      <div className={`container ${s.empty}`}>
        <WovenMark animate />
        <h1 className="t-display-m">Your bag is empty</h1>
        <p>Pieces you add will appear here. Begin with our Panjabi — woven with intention.</p>
        <Button to="/shop" arrow>Continue shopping</Button>
      </div>
    )
  }

  return (
    <>
      <PageHeader crumbs={[{ label: 'Bag' }]} title={<>Your <em>bag</em></>} intro={`${cartCount} ${cartCount === 1 ? 'item' : 'items'}`} />
      <div className={`container ${s.layout}`}>
        <div>
          <p className={s.progress}>{remaining > 0 ? `Add ${formatBDT(remaining)} more for complimentary standard delivery (demo rule).` : 'Your order qualifies for complimentary standard delivery (demo rule).'}</p>
          <ul className={s.lines}><AnimatePresence initial={false}>{cart.map((l) => <CartLineItem key={l.key} line={l} />)}</AnimatePresence></ul>
        </div>
        <div className={s.side}>
          <OrderSummary lines={cart} subtotal={subtotal} delivery={remaining <= 0 ? 0 : DELIVERY.insideDhaka} deliveryLabel={remaining <= 0 ? 'Delivery' : 'Est. delivery (Dhaka)'}>
            <div className={s.btns}>
              <Button to="/checkout" block arrow>Proceed to checkout</Button>
              <Button to="/shop" variant="secondary" block>Continue shopping</Button>
            </div>
          </OrderSummary>
        </div>
      </div>
    </>
  )
}
