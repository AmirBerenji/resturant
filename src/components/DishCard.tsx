import { Link, useViewTransitionState } from 'react-router'
import { IMAGE_SIZE, IMAGE_WIDTHS, itemImage, type MenuItem } from '../data/menu'
import { useCart } from '../lib/cart'
import { formatPrice } from '../lib/format'
import { motionOK } from '../lib/motion'
import { Leaf, Plus, SpiceMeter } from './icons'
import Photo from './Photo'

export const dishPath = (id: string) => `/menu/${id}`

/** Adds the default size with no extras; the dish page is for customising. */
export function useQuickAdd() {
  const { add, notify, openCart } = useCart()
  return (item: MenuItem) => {
    add(item.id, item.sizes[0].id, [], 1)
    notify(`Added ${item.name}`, { label: 'View cart', run: openCart })
  }
}

export default function DishCard({ item, eager = false }: { item: MenuItem; eager?: boolean }) {
  const to = dishPath(item.id)
  const morphing = useViewTransitionState(to) // true while this card's photo is flying to / from its dish page
  const quickAdd = useQuickAdd()
  return (
    <article className="dish">
      <Link to={to} viewTransition={motionOK()} className="dish-open">
        <Photo
          src={itemImage(item)} widths={IMAGE_WIDTHS} width={IMAGE_SIZE.width} height={IMAGE_SIZE.height}
          sizes="(min-width: 1200px) 280px, (min-width: 640px) 33vw, 92vw" alt={`${item.name}`} priority={eager}
          style={morphing ? { viewTransitionName: 'dish-photo' } : undefined}
        />
        <span className="dish-info">
          <span className="dish-name">{item.name}</span>
          <span className="dish-desc">{item.description}</span>
          <span className="dish-chips">
            {item.vegetarian && <span className="chip chip-veg"><Leaf width={13} height={13} />Vegetarian</span>}
            <SpiceMeter level={item.spice} />
          </span>
        </span>
      </Link>
      <div className="dish-foot">
        <span className="dish-price tabular-nums">{item.sizes.length > 1 ? 'From ' : ''}{formatPrice(item.price)}</span>
        <button type="button" className="btn btn-small" onClick={() => quickAdd(item)} aria-label={`Add ${item.name} to cart`}><Plus width={16} height={16} />Add</button>
      </div>
    </article>
  )
}
