import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { getItem, type ExtraOption, type MenuItem, type SizeOption } from '../data/menu'
import { guards, readStore, writeStore, clearStore } from './storage'
import { emptyDetails, type OrderDetails, type OrderMode, type PastOrder } from './orders'

export interface CartLine { key: string; itemId: string; sizeId: string; extraIds: string[]; qty: number; note: string }
export interface PricedLine extends CartLine { item: MenuItem; size: SizeOption; extras: ExtraOption[]; unit: number; lineTotal: number }

export const lineKey = (itemId: string, sizeId: string, extraIds: string[]) => [itemId, sizeId, ...[...extraIds].sort()].join('|')

export function priceOf(item: MenuItem, sizeId: string, extraIds: string[]) {
  const size = item.sizes.find((s) => s.id === sizeId) ?? item.sizes[0]
  const extras = item.extras.filter((e) => extraIds.includes(e.id))
  return { size, extras, unit: item.price + size.priceDelta + extras.reduce((a, e) => a + e.price, 0) }
}

// ───────── persisted shapes (validated on read)
function validateCart(raw: unknown): CartLine[] | null {
  if (!Array.isArray(raw)) return null
  const out: CartLine[] = []
  for (const l of raw) {
    if (!guards.isObj(l)) continue
    const { itemId, sizeId, extraIds, qty, note } = l as Record<string, unknown>
    const item = typeof itemId === 'string' ? getItem(itemId) : undefined
    if (!item || typeof sizeId !== 'string' || !Array.isArray(extraIds) || typeof qty !== 'number') continue
    const size = item.sizes.find((s) => s.id === sizeId) ? sizeId : item.sizes[0].id
    const extras = extraIds.filter((e): e is string => typeof e === 'string' && item.extras.some((x) => x.id === e))
    out.push({ key: lineKey(item.id, size, extras), itemId: item.id, sizeId: size, extraIds: extras, qty: Math.min(20, Math.max(1, Math.round(qty))), note: typeof note === 'string' ? note.slice(0, 200) : '' })
  }
  return out
}
function validateDetails(raw: unknown): OrderDetails | null {
  if (!guards.isObj(raw)) return null
  const r = raw as Record<string, unknown>
  const s = (v: unknown, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '')
  const mode: OrderMode = r.mode === 'dine-in' || r.mode === 'delivery' || r.mode === 'pickup' ? r.mode : 'pickup'
  return { mode, name: s(r.name, 80), phone: s(r.phone, 30), address: s(r.address), notes: s(r.notes, 300) }
}
function validateOrders(raw: unknown): PastOrder[] | null {
  if (!Array.isArray(raw)) return null
  const out: PastOrder[] = []
  for (const o of raw) {
    if (!guards.isObj(o)) continue
    const r = o as Record<string, unknown>
    if (typeof r.number !== 'string' || typeof r.total !== 'number' || typeof r.date !== 'string' || !Array.isArray(r.lines)) continue
    const mode: OrderMode = r.mode === 'dine-in' || r.mode === 'delivery' ? r.mode : 'pickup'
    const lines = validateCart(r.lines) ?? []
    out.push({ number: r.number.slice(0, 30), date: r.date, mode, total: r.total, channel: r.channel === 'demo' ? 'demo' : 'whatsapp', lines: lines.map(({ itemId, sizeId, extraIds, qty, note }) => ({ itemId, sizeId, extraIds, qty, note })) })
  }
  return out.slice(0, 10)
}

// ───────── reducer
type Action =
  | { type: 'add'; line: Omit<CartLine, 'key'> }
  | { type: 'qty'; key: string; qty: number }
  | { type: 'note'; key: string; note: string }
  | { type: 'remove'; key: string }
  | { type: 'clear' }
  | { type: 'replace'; lines: CartLine[] }

function reducer(state: CartLine[], a: Action): CartLine[] {
  switch (a.type) {
    case 'add': {
      const key = lineKey(a.line.itemId, a.line.sizeId, a.line.extraIds)
      const found = state.find((l) => l.key === key)
      if (found) return state.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + a.line.qty) } : l))
      return [...state, { ...a.line, key }]
    }
    case 'qty': return state.map((l) => (l.key === a.key ? { ...l, qty: Math.min(20, Math.max(1, a.qty)) } : l))
    case 'note': return state.map((l) => (l.key === a.key ? { ...l, note: a.note.slice(0, 200) } : l))
    case 'remove': return state.filter((l) => l.key !== a.key)
    case 'clear': return []
    case 'replace': return a.lines
  }
}

// ───────── context
export interface Toast { id: number; text: string; action?: { label: string; run: () => void } }

interface Ctx {
  lines: PricedLine[]
  count: number
  total: number
  add: (itemId: string, sizeId: string, extraIds: string[], qty: number) => void
  setQty: (key: string, qty: number) => void
  setNote: (key: string, note: string) => void
  remove: (key: string) => void
  details: OrderDetails
  setDetails: (d: OrderDetails) => void
  orders: PastOrder[]
  recordOrder: (o: PastOrder) => void
  clearCart: () => void
  reorder: (o: PastOrder) => void
  clearAllData: () => void
  cartOpen: boolean
  openCart: () => void
  closeCart: () => void
  toast: Toast | null
  notify: (text: string, action?: Toast['action']) => void
  dismissToast: () => void
}
const CartCtx = createContext<Ctx | null>(null)
export const useCart = () => {
  const c = useContext(CartCtx)
  if (!c) throw new Error('useCart outside provider')
  return c
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [raw, dispatch] = useReducer(reducer, undefined, () => readStore('cart', validateCart, [] as CartLine[]))
  const [details, setDetailsState] = useState<OrderDetails>(() => readStore('details', validateDetails, emptyDetails))
  const [orders, setOrders] = useState<PastOrder[]>(() => readStore('orders', validateOrders, [] as PastOrder[]))
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)

  useEffect(() => { writeStore('cart', raw) }, [raw])

  const lines = useMemo<PricedLine[]>(() => raw.flatMap((l) => {
    const item = getItem(l.itemId)
    if (!item) return []
    const { size, extras, unit } = priceOf(item, l.sizeId, l.extraIds)
    return [{ ...l, item, size, extras, unit, lineTotal: unit * l.qty }]
  }), [raw])
  const count = lines.reduce((a, l) => a + l.qty, 0)
  const total = lines.reduce((a, l) => a + l.lineTotal, 0)

  const notify = useCallback((text: string, action?: Toast['action']) => setToast({ id: Date.now(), text, action }), [])
  useEffect(() => {
    if (!toast || toast.action?.label === 'Reload') return
    const t = setTimeout(() => setToast(null), 3800)
    return () => clearTimeout(t)
  }, [toast])

  const value: Ctx = {
    lines, count, total,
    add: (itemId, sizeId, extraIds, qty) => dispatch({ type: 'add', line: { itemId, sizeId, extraIds, qty, note: '' } }),
    setQty: (key, qty) => dispatch({ type: 'qty', key, qty }),
    setNote: (key, note) => dispatch({ type: 'note', key, note }),
    remove: (key) => dispatch({ type: 'remove', key }),
    details,
    setDetails: (d) => { setDetailsState(d); writeStore('details', d) },
    orders,
    recordOrder: (o) => setOrders((prev) => { const next = [o, ...prev].slice(0, 10); writeStore('orders', next); return next }),
    clearCart: () => dispatch({ type: 'clear' }),
    reorder: (o) => dispatch({ type: 'replace', lines: validateCart(o.lines.map((l) => ({ ...l }))) ?? [] }),
    clearAllData: () => {
      clearStore(); dispatch({ type: 'clear' }); setDetailsState(emptyDetails); setOrders([])
    },
    cartOpen, openCart: () => setCartOpen(true), closeCart: () => setCartOpen(false),
    toast, notify, dismissToast: () => setToast(null),
  }
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>
}
