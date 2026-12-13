import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { CartLine, Promotion, Size } from '../types'
import { getProductById } from '../data/products'
import { storeSettings } from '../data/promotions'
import { computeBundleDiscount, evaluateCouponCode, type CouponEvaluation } from '../hooks/usePromotions'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { triggerHaptic } from '../utils/pwa'

/** Delivery & threshold settings synced from storeSettings (dashboard-ready). */
export const DELIVERY = {
  insideDhaka: storeSettings.deliveryInsideDhaka,
  outsideDhaka: storeSettings.deliveryOutsideDhaka,
  express: storeSettings.deliveryExpress,
  freeThreshold: storeSettings.freeDeliveryThreshold,
  expressOn: true,
}

/** Delivery calculation using dashboard store settings. */
export function deliveryCharge(subtotal: number, district: string, method: 'standard' | 'express'): number {
  if (subtotal === 0) return 0
  if (method === 'express') return DELIVERY.express
  if (subtotal >= DELIVERY.freeThreshold) return 0
  return district === 'Dhaka' ? DELIVERY.insideDhaka : DELIVERY.outsideDhaka
}

/** Product-level markdown savings (compareAtPrice − price). */
export function cartSavings(lines: CartLine[]): number {
  return lines.reduce((sum, l) => {
    const p = getProductById(l.productId)
    return sum + (p?.compareAtPrice && p.compareAtPrice > p.price ? (p.compareAtPrice - p.price) * l.quantity : 0)
  }, 0)
}

type Toast = { id: number; message: string }

type StoreValue = {
  cart: CartLine[]
  cartCount: number
  subtotal: number
  bundleDiscount: number
  couponCode: string
  couponEvaluation: CouponEvaluation | null
  couponDiscount: number
  totalDiscount: number
  discountedSubtotal: number
  applyCoupon: (code: string) => CouponEvaluation
  removeCoupon: () => void
  addToCart: (productId: string, color: string, size: Size, quantity?: number) => void
  updateQuantity: (key: string, quantity: number) => void
  removeFromCart: (key: string) => void
  clearCart: () => void
  wishlist: string[]
  isWishlisted: (productId: string) => boolean
  toggleWishlist: (productId: string) => void
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
  hasOpenOverlay: boolean
  pushOverlay: () => void
  popOverlay: () => void
  toast: Toast | null
  notify: (message: string) => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useLocalStorage<CartLine[]>('bunon.cart.v1', [])
  const [wishlist, setWishlist] = useLocalStorage<string[]>('bunon.wishlist.v1', [])
  const [couponCode, setCouponCode] = useLocalStorage<string>('bunon.coupon.v1', '')
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [overlayCount, setOverlayCount] = useState(0)
  const [toast, setToast] = useState<Toast | null>(null)

  const pushOverlay = useCallback(() => setOverlayCount((c) => c + 1), [])
  const popOverlay = useCallback(() => setOverlayCount((c) => Math.max(0, c - 1)), [])

  const notify = useCallback((message: string) => {
    const id = Date.now()
    setToast({ id, message })
    window.setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 2800)
  }, [])

  const addToCart = useCallback<StoreValue['addToCart']>((productId, color, size, quantity = 1) => {
    const key = `${productId}:${color}:${size}`
    triggerHaptic(12)
    setCart((prev) => {
      const existing = prev.find((l) => l.key === key)
      if (existing) return prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(10, l.quantity + quantity) } : l))
      return [...prev, { key, productId, color, size, quantity }]
    })
  }, [setCart])

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setCart((prev) => prev.map((l) => (l.key === key ? { ...l, quantity: Math.max(1, Math.min(10, quantity)) } : l)))
  }, [setCart])

  const removeFromCart = useCallback((key: string) => setCart((prev) => prev.filter((l) => l.key !== key)), [setCart])
  const clearCart = useCallback(() => {
    setCart([])
    setCouponCode('')
  }, [setCart, setCouponCode])

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]))
  }, [setWishlist])

  const validCart = useMemo(() => cart.filter((l) => getProductById(l.productId)), [cart])
  const cartCount = useMemo(() => validCart.reduce((n, l) => n + l.quantity, 0), [validCart])
  const subtotal = useMemo(
    () => validCart.reduce((sum, l) => sum + (getProductById(l.productId)?.price ?? 0) * l.quantity, 0),
    [validCart],
  )

  // Part of the bag a scoped promo code applies to (category / collection / chosen products).
  const eligibleFor = useCallback((p: Promotion) => validCart.reduce((sum, l) => {
    const pr = getProductById(l.productId)
    if (!pr) return sum
    const ok = p.scope === 'category' ? (p.scopeCategories ?? []).includes(pr.categorySlug)
      : p.scope === 'collection' ? pr.collectionSlugs.some((c) => (p.scopeCollections ?? []).includes(c))
      : p.scope === 'products' ? (p.scopeProducts ?? []).includes(pr.id)
      : true
    return ok ? sum + pr.price * l.quantity : sum
  }, 0), [validCart])

  const applyCoupon = useCallback((rawCode: string): CouponEvaluation => {
    const res = evaluateCouponCode(rawCode, subtotal, Date.now(), eligibleFor)
    if (res.ok) setCouponCode(res.code)
    return res
  }, [subtotal, setCouponCode, eligibleFor])

  const removeCoupon = useCallback(() => setCouponCode(''), [setCouponCode])

  const value = useMemo<StoreValue>(() => {
    const bundleDiscount = computeBundleDiscount(cartCount, subtotal)
    const couponEvaluation = couponCode.trim() ? evaluateCouponCode(couponCode, subtotal, Date.now(), eligibleFor) : null
    const couponDiscount = couponEvaluation?.ok
      ? Math.min(Math.max(0, subtotal - bundleDiscount), couponEvaluation.discountAmount)
      : 0
    const markdownSavings = cartSavings(validCart)
    const totalDiscount = markdownSavings + bundleDiscount + couponDiscount
    const discountedSubtotal = Math.max(0, subtotal - bundleDiscount - couponDiscount)

    return {
      cart: validCart,
      cartCount,
      subtotal,
      bundleDiscount,
      couponCode,
      couponEvaluation,
      couponDiscount,
      totalDiscount,
      discountedSubtotal,
      applyCoupon,
      removeCoupon,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      isWishlisted: (id) => wishlist.includes(id),
      toggleWishlist,
      cartOpen,
      setCartOpen,
      searchOpen,
      setSearchOpen,
      hasOpenOverlay: cartOpen || searchOpen || overlayCount > 0,
      pushOverlay,
      popOverlay,
      toast,
      notify,
    }
  }, [
    validCart,
    cartCount,
    subtotal,
    couponCode,
    applyCoupon,
    removeCoupon,
    wishlist,
    cartOpen,
    searchOpen,
    overlayCount,
    pushOverlay,
    popOverlay,
    toast,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    notify,
    eligibleFor,
  ])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
