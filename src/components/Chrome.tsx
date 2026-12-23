import { useState, type MouseEvent, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { RESTAURANT } from '../config'
import { useCart } from '../lib/cart'
import { formatPrice, plural } from '../lib/format'
import { scrollToTarget } from '../lib/smooth'
import { Bag } from './icons'

/** Link to a section of the home page. On the home page it scrolls; elsewhere it navigates there. */
function SectionLink({ hash, children, className }: { hash: string; children: ReactNode; className?: string }) {
  const { pathname } = useLocation()
  const onClick = (e: MouseEvent) => { if (pathname === '/') { e.preventDefault(); scrollToTarget(hash) } }
  return <Link to={`/${hash}`} onClick={onClick} className={className}>{children}</Link>
}

export function Nav() {
  const { count, openCart } = useCart()
  const { pathname } = useLocation()
  return (
    <header className="nav glass">
      <Link className="brand" to="/" translate="no" onClick={(e) => { if (pathname === '/') { e.preventDefault(); window.scrollTo({ top: 0 }) } }}>{RESTAURANT.name}</Link>
      <nav aria-label="Main" className="nav-links">
        <NavLink to="/menu">Menu</NavLink>
        <SectionLink hash="#story">Story</SectionLink>
        <SectionLink hash="#visit">Visit</SectionLink>
      </nav>
      <div className="nav-actions">
        <Link className="btn btn-primary btn-small" to="/menu">Order now</Link>
        <button type="button" className="cart-btn" onClick={openCart} aria-label={`Open cart, ${plural(count, 'item')}`}>
          <Bag />
          {count > 0 && <span className="badge tabular-nums">{count}</span>}
        </button>
      </div>
    </header>
  )
}

export function StickyCart() {
  const { count, total, openCart, cartOpen } = useCart()
  if (count === 0 || cartOpen) return null
  return (
    <div className="sticky-cart">
      <button type="button" className="btn btn-primary" onClick={openCart}>
        <span className="flex items-center gap-2"><Bag width={18} height={18} />View cart · {plural(count, 'item')}</span>
        <span className="tabular-nums">{formatPrice(total)}</span>
      </button>
    </div>
  )
}

export function Footer() {
  const { clearAllData, notify } = useCart()
  const [confirm, setConfirm] = useState(false)
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <p className="brand" translate="no">{RESTAURANT.name}</p>
          <p className="muted">{RESTAURANT.tagline}</p>
          <p><Link className="link" to="/menu">View the menu</Link></p>
        </div>
        <div className="data-box">
          <h2 className="h4">Your data</h2>
          <p className="muted">Your cart, order details and past orders are saved only in this browser.</p>
          {confirm ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Confirm clearing your data">
              <button type="button" className="btn btn-danger btn-small" onClick={() => { clearAllData(); setConfirm(false); notify('Your saved data was cleared') }}>Yes, clear everything</button>
              <button type="button" className="btn btn-ghost btn-small" onClick={() => setConfirm(false)}>Keep my data</button>
            </div>
          ) : (
            <button type="button" className="btn btn-ghost btn-small" onClick={() => setConfirm(true)}>Clear my data</button>
          )}
        </div>
      </div>
      <div className="wrap footer-base">
        <p>Sample website. Menu data, prices and contact details are placeholders to be verified. Photos are stock images, see PHOTO_CREDITS.md.</p>
        <p>&copy; {new Date().getFullYear()} <span translate="no">{RESTAURANT.name}</span></p>
      </div>
    </footer>
  )
}
