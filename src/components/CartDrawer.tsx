import { useLayoutEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import { getItem, IMAGE_SIZE, IMAGE_WIDTHS, itemImage } from '../data/menu'
import { useCart, type PricedLine } from '../lib/cart'
import { formatDate, formatPrice } from '../lib/format'
import { MODE_LABEL, lineLabel } from '../lib/orders'
import { pauseSmooth, resumeSmooth } from '../lib/smooth'
import { Bag, Close, Minus, Plus, Trash } from './icons'
import Photo from './Photo'
import Toaster from './Toaster'

/** Quick cart on every page. Checkout is its own page at /checkout. */
export default function CartDrawer() {
  const c = useCart()
  const ref = useRef<HTMLDialogElement>(null)
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    const d = ref.current
    if (!d) return
    if (c.cartOpen && !d.open) { d.showModal(); pauseSmooth() }
    if (!c.cartOpen && d.open) { d.close(); resumeSmooth() }
  }, [c.cartOpen])

  // moving to another page closes the drawer (the cart itself is kept)
  useLayoutEffect(() => { c.closeCart() }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  const remove = (l: PricedLine) => {
    c.remove(l.key)
    c.notify(`Removed ${l.item.name}`, { label: 'Undo', run: () => { c.add(l.itemId, l.sizeId, l.extraIds, l.qty); c.setNote(l.key, l.note) } })
  }
  const close = () => c.closeCart()

  return (
    <dialog ref={ref} className="drawer" aria-labelledby="drawer-title" onClose={() => { c.closeCart(); resumeSmooth() }} onClick={(e) => { if (e.target === ref.current) close() }}>
      <div className="drawer-panel">
        <header className="drawer-head">
          <span className="w-10" aria-hidden="true" />
          <h2 id="drawer-title" className="drawer-title">Your cart</h2>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close cart"><Close /></button>
        </header>

        <div className="drawer-body" data-lenis-prevent>
          {c.lines.length === 0 ? (
            <div className="empty">
              <Bag width={36} height={36} />
              <p className="empty-title">Your cart is empty.</p>
              <p>Add a dish from the menu and it will show up here.</p>
              <Link to="/menu" className="btn btn-primary">Browse the menu</Link>
            </div>
          ) : (
            <ul className="lines">
              {c.lines.map((l) => (
                <li key={l.key} className="line">
                  <Photo src={itemImage(l.item)} widths={IMAGE_WIDTHS} width={IMAGE_SIZE.width} height={IMAGE_SIZE.height} sizes="76px" alt="" />
                  <div className="line-main">
                    <div className="line-top">
                      <p className="line-name">{l.item.name}</p>
                      <p className="line-total tabular-nums">{formatPrice(l.lineTotal)}</p>
                    </div>
                    <p className="line-opts">{lineLabel(l)} · {formatPrice(l.unit)} each</p>
                    <label className="sr-only" htmlFor={`note-${l.key}`}>Note for {l.item.name}</label>
                    <input id={`note-${l.key}`} name="note" className="line-note" value={l.note} onChange={(e) => c.setNote(l.key, e.target.value)} placeholder="Add a note, e.g. no onions…" maxLength={200} autoComplete="off" />
                    <div className="line-actions">
                      <div className="stepper stepper-sm" role="group" aria-label={`Quantity of ${l.item.name}`}>
                        <button type="button" onClick={() => c.setQty(l.key, l.qty - 1)} disabled={l.qty <= 1} aria-label={`Decrease ${l.item.name}`}><Minus width={16} height={16} /></button>
                        <output aria-live="polite">{l.qty}</output>
                        <button type="button" onClick={() => c.setQty(l.key, l.qty + 1)} disabled={l.qty >= 20} aria-label={`Increase ${l.item.name}`}><Plus width={16} height={16} /></button>
                      </div>
                      <button type="button" className="link link-danger" onClick={() => remove(l)}><Trash width={15} height={15} />Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {c.orders.length > 0 && (
            <details className="past">
              <summary>Recent orders ({c.orders.length})</summary>
              <ul>
                {c.orders.map((o) => (
                  <li key={o.number}>
                    <div>
                      <p className="past-num">{o.number}{o.channel === 'demo' && <span className="chip">Demo</span>}</p>
                      <p className="past-meta">{formatDate(o.date)} · {MODE_LABEL[o.mode]} · {formatPrice(o.total)}</p>
                      <p className="past-meta">{o.lines.map((l) => `${l.qty} × ${getItem(l.itemId)?.name ?? 'Dish'}`).join(', ')}</p>
                    </div>
                    <button type="button" className="btn btn-small" onClick={() => { c.reorder(o); c.notify('Past order added to your cart') }}>Order again</button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>

        {c.lines.length > 0 && (
          <footer className="drawer-foot">
            <div className="total"><span>Total</span><strong className="tabular-nums" aria-live="polite">{formatPrice(c.total)}</strong></div>
            <Link to="/checkout" className="btn btn-primary w-full">Go to checkout</Link>
          </footer>
        )}
        <Toaster inDialog />
      </div>
    </dialog>
  )
}
