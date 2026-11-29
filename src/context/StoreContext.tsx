import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { CartLine, Size } from '../types'
import { getProductById } from '../data/products'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { triggerHaptic } from '../utils/pwa'

/** Demo-only commerce rules — replace with backend values later. */
export const DELIVERY = { insideDhaka: 80, outsideDhaka: 150, express: 200, freeThreshold: 6000 }

/** Demo delivery calculation. */
export function deliveryCharge(subtotal: number, district: string, method: 'standard' | 'express'): number {
  if (subtotal === 0) return 0
  if (method === 'express') return DELIVERY.express
  if (subtotal >= DELIVERY.freeThreshold) return 0
  return district === 'Dhaka' ? DELIVERY.insideDhaka : DELIVERY.outsideDhaka
}

/** Discount = sum of genuine markdowns in the cart (compareAt − price). */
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
  const clearCart = useCallback(() => setCart([]), [setCart])

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]))
  }, [setWishlist])

  const value = useMemo<StoreValue>(() => {
    const validCart = cart.filter((l) => getProductById(l.productId))
    return {
      cart: validCart,
      cartCount: validCart.reduce((n, l) => n + l.quantity, 0),
      subtotal: validCart.reduce((sum, l) => sum + (getProductById(l.productId)?.price ?? 0) * l.quantity, 0),
      addToCart, updateQuantity, removeFromCart, clearCart,
      wishlist,
      isWishlisted: (id) => wishlist.includes(id),
      toggleWishlist,
      cartOpen, setCartOpen, searchOpen, setSearchOpen,
      hasOpenOverlay: cartOpen || searchOpen || overlayCount > 0,
      pushOverlay,
      popOverlay,
      toast, notify,
    }
  }, [cart, wishlist, cartOpen, searchOpen, overlayCount, pushOverlay, popOverlay, toast, addToCart, updateQuantity, removeFromCart, clearCart, toggleWishlist, notify])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
