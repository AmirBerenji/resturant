import { RESTAURANT } from '../config'
import { Link } from 'react-router'
import Photo from './Photo'

export const STORY_PHOTO = { src: '/images/story/story-oven', widths: [800, 1400, 2000], width: 2000, height: 1333 }

export function Story() {
  return (
    <section id="story" className="section" aria-labelledby="story-title">
      <div className="wrap story">
        <figure className="story-photo">
          <Photo {...STORY_PHOTO} sizes="(min-width: 860px) 50vw, 92vw" alt="Flames inside a wood-fired oven" />
        </figure>
        <div>
          <h2 id="story-title" className="h2">One oven, one flat-top, one pantry.</h2>
          <div className="story-text">
            <p><span translate="no">Forno&nbsp;&amp;&nbsp;Brace</span> cooks two things over fire: pizza in a wood oven and burgers on a hot flat-top. Both use the same short pantry of San Marzano tomatoes, burrata, basil and &rsquo;nduja, so the menu stays small and every plate tastes like the same kitchen.</p>
            <p>You can eat here, collect your order, or have it delivered. Order on this site and it goes to us as a WhatsApp message, ready to send.</p>
            <p className="fineprint">Placeholder story: replace this text with the restaurant&rsquo;s own history before launch.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Visit() {
  return (
    <section id="visit" className="section" aria-labelledby="visit-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="visit-title" className="h2">Hours &amp; contact</h2>
          <p className="fineprint">All details below are placeholders. Replace them in src/config.ts before launch.</p>
        </div>
        <div className="visit-grid">
          <div>
            <h3 className="h4">Opening hours</h3>
            <dl className="hours">
              {RESTAURANT.hours.map((h) => (<div key={h.days}><dt>{h.days}</dt><dd className="tabular-nums">{h.time}</dd></div>))}
            </dl>
          </div>
          <div>
            <h3 className="h4">Find us</h3>
            <address className="addr">
              <p>{RESTAURANT.address}</p>
              <p>Phone: {RESTAURANT.phone}</p>
              <p>Email: {RESTAURANT.email}</p>
            </address>
          </div>
          <div>
            <h3 className="h4">Order by WhatsApp</h3>
            <p className="addr">Orders from this site are sent to <span className="tabular-nums" translate="no">+{RESTAURANT.whatsappNumber}</span>. Build your cart, check out, and press Send in WhatsApp.</p>
            <Link className="btn btn-primary" to="/menu">Start an order</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
