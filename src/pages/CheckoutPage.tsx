import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { DEMO_MODE, RESTAURANT } from '../config'
import { itemImage, IMAGE_SIZE, IMAGE_WIDTHS } from '../data/menu'
import { useCart, type PricedLine } from '../lib/cart'
import { formatPrice, plural } from '../lib/format'
import { usePageMeta } from '../lib/meta'
import { MODE_LABEL, buildWhatsAppText, lineLabel, newOrderNumber, whatsAppUrl, type OrderDetails, type OrderMode, type PastOrder } from '../lib/orders'
import { Bag, Check } from '../components/icons'
import Photo from '../components/Photo'

interface Result { number: string; channel: 'whatsapp' | 'demo'; url: string; lines: PricedLine[]; total: number; mode: OrderMode }
type Errors = Partial<Record<'name' | 'phone' | 'address', string>>

function validate(d: OrderDetails): Errors {
  const e: Errors = {}
  if (d.name.trim().length < 2) e.name = 'Enter your name (at least 2 characters).'
  const digits = d.phone.replace(/\D/g, '')
  if (!/^[+\d\s().-]+$/.test(d.phone.trim()) || digits.length < 7 || digits.length > 15) e.phone = 'Enter a phone number with 7 to 15 digits, for example +1 555 010 0000.'
  if (d.mode === 'delivery' && d.address.trim().length < 6) e.address = 'Enter your delivery address: street, number and city.'
  return e
}

export default function CheckoutPage() {
  const c = useCart()
  const form = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [result, setResult] = useState<Result | null>(null)
  usePageMeta('Checkout | Forno & Brace', 'Check out your Forno & Brace order for dine-in, pickup or delivery.', { noindex: true })

  const update = (patch: Partial<OrderDetails>) => c.setDetails({ ...c.details, ...patch })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(c.details)
    setErrors(errs)
    const first = (['name', 'phone', 'address'] as const).find((k) => errs[k])
    if (first) { form.current?.querySelector<HTMLElement>(`#f-${first}`)?.focus(); return }

    const number = newOrderNumber()
    const lines = c.lines, total = c.total
    const channel = DEMO_MODE ? 'demo' : 'whatsapp'
    const url = DEMO_MODE ? '' : whatsAppUrl(RESTAURANT.whatsappNumber, buildWhatsAppText(number, c.details, lines, total))
    if (!DEMO_MODE) window.open(url, '_blank', 'noopener')
    const past: PastOrder = {
      number, date: new Date().toISOString(), mode: c.details.mode, total, channel,
      lines: lines.map(({ itemId, sizeId, extraIds, qty, note }) => ({ itemId, sizeId, extraIds, qty, note })),
    }
    c.recordOrder(past)
    c.clearCart()
    setResult({ number, channel, url, lines, total, mode: c.details.mode })
    window.scrollTo({ top: 0 })
  }

  // ───────── confirmation
  if (result) {
    return (
      <div className="section page-top">
        <div className="wrap wrap-narrow">
          <div className="done">
            <span className={`done-icon ${result.channel === 'demo' ? 'done-demo' : ''}`}><Check width={28} height={28} /></span>
            <h1 className="h2">{result.channel === 'demo' ? 'Demo order confirmed' : 'Your order is ready to send'}</h1>
            {result.channel === 'demo' ? (
              <p className="banner">DEMO ONLY · no order was sent</p>
            ) : (
              <p className="done-lead">We opened WhatsApp with your order filled in. <strong>Press Send there to place it.</strong> Until you do, the restaurant has not received anything.</p>
            )}
            <p className="done-num">Order number <strong className="tabular-nums" translate="no">{result.number}</strong></p>
            <p className="muted">{MODE_LABEL[result.mode]} · {formatPrice(result.total)} · {plural(result.lines.reduce((a, l) => a + l.qty, 0), 'item')}</p>
            <ul className="done-lines">
              {result.lines.map((l) => <li key={l.key}>{l.qty} × {l.item.name} <span className="muted">({lineLabel(l)})</span></li>)}
            </ul>
            <div className="flex flex-wrap gap-3">
              {result.channel === 'whatsapp' && <a className="btn btn-ghost" href={result.url} target="_blank" rel="noopener">WhatsApp didn’t open? Open it again</a>}
              <Link className="btn btn-primary" to="/menu">Back to the menu</Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ───────── empty
  if (c.lines.length === 0) {
    return (
      <div className="section page-top">
        <div className="wrap">
          <div className="empty">
            <Bag width={36} height={36} />
            <h1 className="h2">Your cart is empty.</h1>
            <p>Add a dish from the menu and come back to check out.</p>
            <Link to="/menu" className="btn btn-primary">Browse the menu</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="section page-top">
      <div className="wrap">
        <h1 className="h2">Checkout</h1>
        <div className="checkout">
          <form ref={form} id="checkout" noValidate onSubmit={submit} className="form">
            <fieldset className="modes">
              <legend>How do you want your order?</legend>
              {(['dine-in', 'pickup', 'delivery'] as OrderMode[]).map((m) => (
                <label key={m} className="mode">
                  <input type="radio" name="mode" value={m} checked={c.details.mode === m} onChange={() => update({ mode: m })} />
                  <span>{MODE_LABEL[m]}</span>
                </label>
              ))}
            </fieldset>

            <div className="field">
              <label htmlFor="f-name">Your name</label>
              <input id="f-name" name="name" autoComplete="name" value={c.details.name} onChange={(e) => update({ name: e.target.value })} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined} placeholder="Maria Rossi…" maxLength={80} />
              {errors.name && <p id="e-name" className="err">{errors.name}</p>}
            </div>
            <div className="field">
              <label htmlFor="f-phone">Phone number</label>
              <input id="f-phone" name="tel" type="tel" inputMode="tel" autoComplete="tel" value={c.details.phone} onChange={(e) => update({ phone: e.target.value })} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'e-phone' : undefined} placeholder="+1 555 010 0000…" maxLength={30} spellCheck={false} />
              {errors.phone && <p id="e-phone" className="err">{errors.phone}</p>}
            </div>
            {c.details.mode === 'delivery' && (
              <div className="field">
                <label htmlFor="f-address">Delivery address</label>
                <textarea id="f-address" name="address" rows={2} autoComplete="street-address" value={c.details.address} onChange={(e) => update({ address: e.target.value })} aria-invalid={!!errors.address} aria-describedby={errors.address ? 'e-address' : undefined} placeholder="Street, number, apartment, city…" maxLength={200} />
                {errors.address && <p id="e-address" className="err">{errors.address}</p>}
              </div>
            )}
            <div className="field">
              <label htmlFor="f-notes">Order notes <span className="muted">(optional)</span></label>
              <textarea id="f-notes" name="notes" rows={2} autoComplete="off" value={c.details.notes} onChange={(e) => update({ notes: e.target.value })} placeholder="Allergies, door code, arrival time…" maxLength={300} />
            </div>

            <p className={`notice ${DEMO_MODE ? 'notice-demo' : ''}`}>
              {DEMO_MODE
                ? 'Demo mode: no WhatsApp number is set, so placing this order will not send anything to the restaurant.'
                : 'Placing the order opens WhatsApp with your order already written. It is only sent when you press Send there. Delivery fees and timing, if any, are confirmed by the restaurant in the chat.'}
            </p>
            <button type="submit" className="btn btn-primary">{DEMO_MODE ? 'Place demo order' : 'Place order on WhatsApp'}</button>
          </form>

          <aside className="summary" aria-labelledby="sum-title">
            <h2 id="sum-title" className="h3">Your order</h2>
            <ul className="lines">
              {c.lines.map((l) => (
                <li key={l.key} className="line">
                  <Photo src={itemImage(l.item)} widths={IMAGE_WIDTHS} width={IMAGE_SIZE.width} height={IMAGE_SIZE.height} sizes="76px" alt="" />
                  <div className="line-main">
                    <div className="line-top"><p className="line-name">{l.qty} × {l.item.name}</p><p className="line-total tabular-nums">{formatPrice(l.lineTotal)}</p></div>
                    <p className="line-opts">{lineLabel(l)}</p>
                    {l.note && <p className="line-opts">Note: {l.note}</p>}
                  </div>
                </li>
              ))}
            </ul>
            <div className="total"><span>Total</span><strong className="tabular-nums">{formatPrice(c.total)}</strong></div>
            <button type="button" className="btn btn-ghost" onClick={c.openCart}>Change items</button>
          </aside>
        </div>
      </div>
    </div>
  )
}
