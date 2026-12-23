import { useSearchParams } from 'react-router'
import { CATEGORIES, MENU, type CategoryId } from '../data/menu'
import { plural } from '../lib/format'
import { usePageMeta } from '../lib/meta'
import DishCard from '../components/DishCard'
import { Leaf, Search } from '../components/icons'

export default function MenuPage() {
  usePageMeta('Menu | Forno & Brace', `The full Forno & Brace menu: ${MENU.length} burgers, pizzas, pastas, starters and desserts. Filter by category, search, or show vegetarian and spicy dishes.`)
  const [sp, setSp] = useSearchParams()

  // Every filter lives in the URL, so Back, Forward, refresh and shared links all restore the same view.
  const catParam = sp.get('cat')
  const cat: CategoryId | 'all' = CATEGORIES.some((c) => c.id === catParam) ? (catParam as CategoryId) : 'all'
  const q = sp.get('q') ?? ''
  const veg = sp.get('veg') === '1'
  const spicy = sp.get('spicy') === '1'

  const update = (patch: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(sp)
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k))
    setSp(next, { replace, preventScrollReset: true })
  }
  const reset = () => setSp(new URLSearchParams(), { preventScrollReset: true })

  const term = q.trim().toLowerCase()
  const filtered = MENU.filter((m) =>
    (cat === 'all' || m.category === cat) && (!veg || m.vegetarian) && (!spicy || m.spice > 0) &&
    (!term || [m.name, m.description, ...m.ingredients].join(' ').toLowerCase().includes(term)))
  const filtering = cat !== 'all' || term || veg || spicy
  let firstShown = true

  return (
    <div className="section page-top">
      <div className="wrap">
        <div className="section-head">
          <h1 className="h2">The full menu</h1>
          <p className="lede">{MENU.length} dishes. Open a dish to pick a size and extras, or add it straight to your cart.</p>
          <p className="fineprint">Sample menu: prices, calories and allergens are placeholders to be verified by the restaurant.</p>
        </div>

        <div className="filters">
          <div className="chips" role="group" aria-label="Menu category">
            <button type="button" className="pill" aria-pressed={cat === 'all'} onClick={() => update({ cat: null })}>All</button>
            {CATEGORIES.map((c) => (
              <button key={c.id} type="button" className="pill" aria-pressed={cat === c.id} onClick={() => update({ cat: c.id })}>{c.label}</button>
            ))}
          </div>
          <div className="filter-row">
            <div className="search">
              <label htmlFor="menu-search" className="sr-only">Search the menu</label>
              <Search width={18} height={18} />
              <input id="menu-search" name="q" type="search" value={q} onChange={(e) => update({ q: e.target.value || null }, true)} placeholder="Search dishes or ingredients…" autoComplete="off" spellCheck={false} />
            </div>
            <button type="button" className="pill" aria-pressed={veg} onClick={() => update({ veg: veg ? null : '1' })}><Leaf width={15} height={15} />Vegetarian</button>
            <button type="button" className="pill" aria-pressed={spicy} onClick={() => update({ spicy: spicy ? null : '1' })}>Spicy</button>
          </div>
          <p className="result-count" role="status">{plural(filtered.length, 'dish', 'dishes')} shown{filtering && <> · <button type="button" className="link" onClick={reset}>Clear filters</button></>}</p>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">
            <p className="empty-title">Nothing matches those filters.</p>
            <p>Try a different word, or remove a filter.</p>
            <button type="button" className="btn btn-ghost" onClick={reset}>Show the full menu</button>
          </div>
        ) : (
          CATEGORIES.filter((c) => filtered.some((m) => m.category === c.id)).map((c) => (
            <section key={c.id} className="menu-group" aria-labelledby={`g-${c.id}`}>
              <div className="group-head">
                <h2 id={`g-${c.id}`} className="h3">{c.label}</h2>
                <p>{c.blurb}</p>
              </div>
              <div className="dish-grid">
                {filtered.filter((m) => m.category === c.id).map((m) => {
                  const eager = firstShown; firstShown = false
                  return <DishCard key={m.id} item={m} eager={eager} />
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  )
}
