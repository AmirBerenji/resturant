import { Link } from 'react-router'
import { getItem, IMAGE_SIZE, IMAGE_WIDTHS, itemImage } from '../data/menu'
import { formatPrice } from '../lib/format'
import { usePageMeta } from '../lib/meta'
import { motionOK } from '../lib/motion'
import DishCard, { dishPath, useQuickAdd } from '../components/DishCard'
import Hero from '../components/Hero'
import Photo from '../components/Photo'
import { Story, Visit } from '../components/Sections'

const FEATURE = 'pancetta-cream-burger'
const MORE = ['margherita', 'tagliatelle-ragu', 'diavolo-burger', 'tiramisu']

function Signature() {
  const quickAdd = useQuickAdd()
  const f = getItem(FEATURE)!
  return (
    <section id="signature" className="section section-tight" aria-labelledby="sig-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="sig-title" className="h2">Start with these</h2>
          <p className="lede">The burger is why you came. The pizza, pasta and dessert are why you stay.</p>
        </div>

        <article className="sig">
          <Link to={dishPath(f.id)} viewTransition={motionOK()} className="sig-photo" aria-label={`${f.name}: see the dish`}>
            <Photo src={itemImage(f)} widths={IMAGE_WIDTHS} width={IMAGE_SIZE.width} height={IMAGE_SIZE.height} sizes="(min-width: 860px) 50vw, 92vw" alt={f.name} />
          </Link>
          <div className="sig-text">
            <h3 className="h3 sig-name">{f.name}</h3>
            <p className="sig-note">{f.description}</p>
            <p className="sig-ing">{f.ingredients.join(', ')}</p>
            <div className="sig-actions">
              <span className="dish-price tabular-nums">{formatPrice(f.price)}</span>
              <button type="button" className="btn btn-primary" onClick={() => quickAdd(f)}>Add to cart</button>
              <Link to={dishPath(f.id)} viewTransition={motionOK()} className="btn btn-ghost">Choose options</Link>
            </div>
          </div>
        </article>

        <div className="dish-grid sig-grid">
          {MORE.map((id) => <DishCard key={id} item={getItem(id)!} />)}
        </div>

        <div className="sig-more">
          <Link to="/menu" className="btn btn-primary">View full menu</Link>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  usePageMeta('Forno & Brace | Wood-fired Italian and smashed burgers', 'Wood-fired pizza, fresh pasta and hand-smashed burgers with Italian ingredients. Order for dine-in, pickup or delivery and send it on WhatsApp.')
  return (
    <>
      <Hero />
      <Signature />
      <Story />
      <Visit />
    </>
  )
}
