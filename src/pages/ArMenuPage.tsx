import { MENU } from '../data/menu'
import { usePageMeta } from '../lib/meta'
import DishCard from '../components/DishCard'

/** Landing page for the table QR code: only the dishes that have a 3D / AR model. */
export default function ArMenuPage() {
  usePageMeta('3D & AR menu | Forno & Brace', 'See selected dishes in 3D and place them on your table with augmented reality, then order from the regular menu.')
  const items = MENU.filter((m) => m.ar)
  return (
    <div className="section page-top">
      <div className="wrap">
        <h1 className="h2">See it on your table</h1>
        <p className="lede">Open a dish, tap <strong>View in 3D / AR</strong>, then point your phone at the table. Works in your browser, no app needed.</p>
        <p className="fineprint">Demo: one sample model so far. AR needs a recent Android phone (Chrome) or an iPhone (Safari); other devices get the interactive 3D view.</p>
        <div className="dish-grid" style={{ marginTop: 24 }}>
          {items.map((m) => <DishCard key={m.id} item={m} />)}
        </div>
        {items.length === 0 && <p className="muted">No dishes have a 3D model yet.</p>}
      </div>
    </div>
  )
}
