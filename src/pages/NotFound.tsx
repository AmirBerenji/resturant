import { Link } from 'react-router'
import { usePageMeta } from '../lib/meta'

export default function NotFound({ what = 'page' }: { what?: string }) {
  usePageMeta('Page not found | Forno & Brace', 'This page does not exist. Go back to the menu or the home page.', { noindex: true })
  return (
    <div className="section page-top">
      <div className="wrap">
        <div className="empty">
          <p className="notfound-code" aria-hidden="true">404</p>
          <h1 className="h2">We couldn’t find that {what}.</h1>
          <p>The link may be old or mistyped. Try the menu instead.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/menu" className="btn btn-primary">View the menu</Link>
            <Link to="/" className="btn btn-ghost">Go to the home page</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
