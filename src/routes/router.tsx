import { lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { createBrowserRouter, createHashRouter } from 'react-router'
import { RootLayout } from '../layouts/RootLayout'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { PageLoader } from '../components/common/PageLoader'
import { RouteErrorFallback } from '../components/pwa/RouteErrorFallback'

// Everything except the homepage is code-split and loaded on demand.
const ShopPage = lazy(() => import('../pages/ShopPage'))
const CollectionPage = lazy(() => import('../pages/CollectionPage'))
const CollectionsPage = lazy(() => import('../pages/CollectionsPage'))
const ProductPage = lazy(() => import('../pages/ProductPage'))
const SearchPage = lazy(() => import('../pages/SearchPage'))
const WishlistPage = lazy(() => import('../pages/WishlistPage'))
const CartPage = lazy(() => import('../pages/CartPage'))
const CheckoutPage = lazy(() => import('../pages/CheckoutPage'))
const AccountPage = lazy(() => import('../pages/AccountPage'))
const OurStoryPage = lazy(() => import('../pages/OurStoryPage'))
const ContactPage = lazy(() => import('../pages/ContactPage'))
const FaqPage = lazy(() => import('../pages/FaqPage'))
const PolicyPage = lazy(() => import('../pages/PolicyPage'))
const OffersPage = lazy(() => import('../pages/OffersPage'))
const DesignSystemPage = lazy(() => import('../pages/DesignSystemPage'))

const page = (C: ComponentType, props?: object): ReactNode => (
  <Suspense fallback={<PageLoader />}><C {...props} /></Suspense>
)

// The single-file review build uses hash routing so it works from file://
const createRouter = import.meta.env.VITE_HASH_ROUTER === '1' ? createHashRouter : createBrowserRouter

export const router = createRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop', element: page(ShopPage) },
      { path: 'shop/:category', element: page(ShopPage) },
      { path: 'collections', element: page(CollectionsPage) },
      { path: 'collections/:slug', element: page(CollectionPage) },
      { path: 'offers', element: page(OffersPage) },
      { path: 'product/:slug', element: page(ProductPage) },
      { path: 'search', element: page(SearchPage) },
      { path: 'wishlist', element: page(WishlistPage) },
      { path: 'cart', element: page(CartPage) },
      { path: 'checkout', element: page(CheckoutPage) },
      { path: 'account', element: page(AccountPage) },
      { path: 'our-story', element: page(OurStoryPage) },
      { path: 'contact', element: page(ContactPage) },
      { path: 'faq', element: page(FaqPage) },
      { path: 'shipping', element: <Suspense fallback={<PageLoader />}><PolicyPage policy="shipping" /></Suspense> },
      { path: 'returns', element: <Suspense fallback={<PageLoader />}><PolicyPage policy="returns" /></Suspense> },
      { path: 'privacy', element: <Suspense fallback={<PageLoader />}><PolicyPage policy="privacy" /></Suspense> },
      { path: 'terms', element: <Suspense fallback={<PageLoader />}><PolicyPage policy="terms" /></Suspense> },
      { path: 'design-system', element: page(DesignSystemPage) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
