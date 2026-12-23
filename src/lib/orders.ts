import { RESTAURANT } from '../config'
import { formatPrice } from './format'
import type { PricedLine } from './cart'

export type OrderMode = 'dine-in' | 'pickup' | 'delivery'
export const MODE_LABEL: Record<OrderMode, string> = { 'dine-in': 'Dine-in', pickup: 'Pickup', delivery: 'Delivery' }

export interface OrderDetails { mode: OrderMode; name: string; phone: string; address: string; notes: string }
export interface PastOrder {
  number: string
  date: string
  mode: OrderMode
  total: number
  channel: 'whatsapp' | 'demo'
  lines: { itemId: string; sizeId: string; extraIds: string[]; qty: number; note: string }[]
}

export const emptyDetails: OrderDetails = { mode: 'pickup', name: '', phone: '', address: '', notes: '' }

export function newOrderNumber() {
  const d = new Date()
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `FB-${ymd}-${rand}`
}

export function lineLabel(l: PricedLine) {
  const parts = [l.size.label, ...l.extras.map((e) => `+ ${e.label}`)]
  return parts.join(', ')
}

export function buildWhatsAppText(number: string, d: OrderDetails, lines: PricedLine[], total: number) {
  const out: string[] = [
    `Hello ${RESTAURANT.name}! New order ${number}`,
    '',
    `Type: ${MODE_LABEL[d.mode]}`,
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
  ]
  if (d.mode === 'delivery') out.push(`Address: ${d.address}`)
  if (d.notes.trim()) out.push(`Order notes: ${d.notes.trim()}`)
  out.push('', 'Items:')
  for (const l of lines) {
    out.push(`${l.qty} x ${l.item.name} (${lineLabel(l)}) - ${formatPrice(l.lineTotal)}`)
    if (l.note.trim()) out.push(`   Note: ${l.note.trim()}`)
  }
  out.push('', `Total: ${formatPrice(total)}`)
  return out.join('\n')
}

export const whatsAppUrl = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
