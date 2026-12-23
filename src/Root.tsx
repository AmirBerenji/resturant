import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useCart } from './lib/cart'
import { initSmooth } from './lib/smooth'
import { registerSW } from './lib/sw'
import { Footer, Nav, StickyCart } from './components/Chrome'
import CartDrawer from './components/CartDrawer'
import Toaster from './components/Toaster'

/** Layout shared by every page. The cart lives above the router, so it survives navigation. */
export default function Root() {
  const { notify } = useCart()
  const { pathname } = useLocation()
  useEffect(() => {
    initSmooth()
    registerSW((reload) => notify('A new version of the site is ready.', { label: 'Reload', run: reload }))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      {pathname !== '/checkout' && <StickyCart />}
      <CartDrawer />
      <Toaster />
      <ScrollRestoration />
    </>
  )
}
