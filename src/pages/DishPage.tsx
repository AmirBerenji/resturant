import { lazy, Suspense, useState } from 'react'
import { Link, useParams, useViewTransitionState } from 'react-router'
import { ALLERGEN_LABEL, CATEGORIES, getItem, IMAGE_SIZE, IMAGE_WIDTHS, itemImage, type MenuItem } from '../data/menu'
import { priceOf, useCart } from '../lib/cart'
import { formatPrice } from '../lib/format'
import { usePageMeta } from '../lib/meta'
import { motionOK } from '../lib/motion'
import { Back, Clock, Leaf, Minus, Plus, SpiceMeter } from '../components/icons'
import Photo from '../components/Photo'
import NotFound from './NotFound'

// Loaded only when a customer opens the 3D view.
const ArViewer = lazy(() => import('../components/ArViewer'))

export default function DishPage() {
  const { slug } = useParams()
  const item = slug ? getItem(slug) : undefined
  return item ? <Dish key={item.id} item={item} /> : <NotFound what="dish" />
}

function Dish({ item }: { item: MenuItem }) {
  usePageMeta(`${item.name} | Forno & Brace`, item.description)
  const { add, notify, openCart } = useCart()
  const [sizeId, setSizeId] = useState(item.sizes[0].id)
  const [extraIds, setExtraIds] = useState<string[]>([])
  const [qty, setQty] = useState(1)
  const [view3d, setView3d] = useState(false)
  const morphing = useViewTransitionState(`/menu/${item.id}`)
  const { unit } = priceOf(item, sizeId, extraIds)
  const category = CATEGORIES.find((c) => c.id === item.category)!

  const submit = () => {
    add(item.id, sizeId, extraIds, qty)
    notify(`Added ${qty} × ${item.name}`, { label: 'View cart', run: openCart })
  }

  return (
    <div className="section page-top">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link to="/menu" viewTransition={motionOK()} className="link"><Back width={16} height={16} />Menu</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/menu?cat=${item.category}`} className="link">{category.label}</Link>
        </nav>

        <div className="dish-page">
          <div className="dish-page-media">
            {view3d && item.ar ? (
              <Suspense fallback={<div className="ar-skel" role="status"><span className="spinner" aria-hidden="true" />Loading 3D viewer…</div>}>
                <ArViewer item={item} model={item.ar} onClose={() => setView3d(false)} />
              </Suspense>
            ) : (
              <>
          <div className="dish-page-photo">
                <Photo
                  src={itemImage(item)} widths={IMAGE_WIDTHS} width={IMAGE_SIZE.width} height={IMAGE_SIZE.height}
                  sizes="(min-width: 900px) 50vw, 100vw" alt={item.name} priority
                  style={morphing ? { viewTransitionName: 'dish-photo' } : undefined}
                />
              </div>
                {item.ar && (
                  <button type="button" className="btn btn-ghost ar-open" onClick={() => setView3d(true)}>
                    <span aria-hidden="true">◈</span> View in 3D / AR
                  </button>
                )}
              </>
            )}
          </div>

          <div className="dish-page-body">
            <div className="flex flex-wrap items-center gap-2">
              {item.tag && !item.vegetarian && <span className="chip">{item.tag}</span>}
              {item.vegetarian && <span className="chip chip-veg"><Leaf width={13} height={13} />Vegetarian</span>}
              <SpiceMeter level={item.spice} />
              <span className="chip"><Clock width={13} height={13} />About {item.prepMinutes} min</span>
            </div>
            <h1 className="item-name">{item.name}</h1>
            <p className="item-desc">{item.description}</p>

            <fieldset className="opt">
              <legend>Size</legend>
              {item.sizes.map((s) => (
                <label key={s.id} className="opt-row">
                  <input type="radio" name="size" value={s.id} checked={sizeId === s.id} onChange={() => setSizeId(s.id)} />
                  <span className="opt-label">{s.label}</span>
                  <span className="opt-price">{s.priceDelta ? `+${formatPrice(s.priceDelta)}` : 'Included'}</span>
                </label>
              ))}
            </fieldset>

            {item.extras.length > 0 && (
              <fieldset className="opt">
                <legend>Extras</legend>
                {item.extras.map((x) => (
                  <label key={x.id} className="opt-row">
                    <input type="checkbox" checked={extraIds.includes(x.id)} onChange={(e) => setExtraIds((cur) => (e.target.checked ? [...cur, x.id] : cur.filter((i) => i !== x.id)))} />
                    <span className="opt-label">{x.label}</span>
                    <span className="opt-price">+{formatPrice(x.price)}</span>
                  </label>
                ))}
              </fieldset>
            )}

            <div className="buy-bar">
              <div className="stepper" role="group" aria-label="Quantity">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" disabled={qty <= 1}><Minus /></button>
                <output aria-live="polite">{qty}</output>
                <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity" disabled={qty >= 20}><Plus /></button>
              </div>
              <button type="button" className="btn btn-primary grow" onClick={submit}>
                <span>Add to cart</span><span className="tabular-nums" aria-live="polite">{formatPrice(unit * qty)}</span>
              </button>
            </div>

            <dl className="facts">
              <div><dt>Ingredients</dt><dd>{item.ingredients.join(', ')}</dd></div>
              <div><dt>Allergens</dt><dd>{item.allergens.length ? item.allergens.map((a) => ALLERGEN_LABEL[a]).join(', ') : 'None listed'}</dd></div>
              <div><dt>Calories</dt><dd>About {item.calories} kcal (approximate, standard size)</dd></div>
            </dl>
            <p className="fineprint">Sample data: allergens and calories are placeholders until the kitchen confirms them. Ask us about allergies before you order.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
