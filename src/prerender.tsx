/**
 * Build-time only. Renders the home page's nav + hero to plain HTML so the headline, promise and
 * "Order now" button are in index.html and paint before any JavaScript runs, and lists every
 * route with its own title/description so scripts/prerender.mjs can write a real HTML file per URL.
 * Keep the markup in sync with Root.tsx.
 */
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { CartProvider } from './lib/cart'
import { Nav } from './components/Chrome'
import Hero from './components/Hero'
import { MENU } from './data/menu'

export function render() {
  return renderToString(
    <CartProvider>
      <StaticRouter location="/">
        <a className="skip" href="#main">Skip to main content</a>
        <Nav />
        <main id="main" tabIndex={-1}>
          <Hero />
        </main>
      </StaticRouter>
    </CartProvider>,
  )
}

export interface PageMeta { path: string; title: string; description: string; noindex?: boolean }

export function pages(): PageMeta[] {
  return [
    {
      path: '/menu',
      title: 'Menu | Forno & Brace',
      description: `The full Forno & Brace menu: ${MENU.length} burgers, pizzas, pastas, starters and desserts. Filter by category, search, or show vegetarian and spicy dishes.`,
    },
    { path: '/ar-menu', title: '3D & AR menu | Forno & Brace', description: 'See selected dishes in 3D and place them on your table with augmented reality, then order from the regular menu.' },
    { path: '/checkout', title: 'Checkout | Forno & Brace', description: 'Check out your Forno & Brace order for dine-in, pickup or delivery.', noindex: true },
    ...MENU.map((m) => ({ path: `/menu/${m.id}`, title: `${m.name} | Forno & Brace`, description: m.description })),
  ]
}

export const notFound: PageMeta = {
  path: '/404',
  title: 'Page not found | Forno & Brace',
  description: 'This page does not exist. Go back to the menu or the home page.',
  noindex: true,
}
