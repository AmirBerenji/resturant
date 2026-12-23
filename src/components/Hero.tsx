import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { scrollToTarget } from '../lib/smooth'
import { RESTAURANT } from '../config'

const BASE = import.meta.env.BASE_URL
const L = `${BASE}images/hero/hero`
const P = `${BASE}images/hero/hero-portrait`

export default function Hero() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    let cancelled = false
    let revert = () => {}
    // GSAP loads after first paint so the headline, photo and buttons appear without waiting for it.
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return
        gsap.registerPlugin(ScrollTrigger)
        const q = gsap.utils.selector(el)
        const mm = gsap.matchMedia()
        mm.add(
          {
            scrub: '(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
            lite: '(prefers-reduced-motion: no-preference) and (not ((min-width: 768px) and (pointer: fine)))',
          },
          (ctx) => {
            const { scrub } = ctx.conditions as { scrub: boolean; lite: boolean }
            const photo = q('.hero-photo img'), dark = q('.hero-dark'), glow = q('.hero-glow'), fg = q('.hero-fg')
            const copy = q('.hero-copy'), caption = q('.hero-caption'), steam = q('.steam i')

            if (scrub) {
              // Desktop: one film scrubbed by scroll (reverses going back up).
              // Three depths: the photo pushes in slowly, steam drifts at mid speed, embers pass in front fastest.
              const tl = gsap.timeline({
                defaults: { ease: 'none' },
                scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
              })
              tl.fromTo(dark, { opacity: 0.88 }, { opacity: 0, duration: 3 }, 0) // light reveal
                .fromTo(glow, { opacity: 0.1, scale: 0.7 }, { opacity: 1, scale: 1.1, duration: 3.4 }, 0)
                .fromTo(photo, { scale: 1.02, yPercent: 0 }, { scale: 1.32, yPercent: -3, duration: 11, ease: 'power1.inOut' }, 0) // camera push-in
                .fromTo(fg, { yPercent: 6, opacity: 0.2 }, { yPercent: -38, opacity: 1, duration: 11 }, 0)
                .to(copy, { autoAlpha: 0, yPercent: -12, duration: 1.4 }, 1.2)
              steam.forEach((w, i) => {
                const t = 2.2 + i * 0.5
                tl.fromTo(w, { yPercent: 40, scale: 0.5, opacity: 0 }, { yPercent: -230, scale: 1.9, duration: 4.5 }, t)
                  .to(w, { opacity: 0.75, duration: 1 }, t)
                  .to(w, { opacity: 0, duration: 3.2 }, t + 1.1)
              })
              tl.fromTo(caption, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 1 }, 5.8)
                .to(caption, { autoAlpha: 0, duration: 1 }, 10.4)
            } else {
              // Phones and tablets: a short film that plays once on load. No scrub, no pinning.
              const tl = gsap.timeline({ delay: 0.1, defaults: { ease: 'power2.out' } })
              tl.fromTo(dark, { opacity: 0.88 }, { opacity: 0, duration: 1.4 }, 0)
                .fromTo(glow, { opacity: 0.1, scale: 0.7 }, { opacity: 1, scale: 1, duration: 1.4 }, 0)
                .fromTo(photo, { scale: 1.16 }, { scale: 1.02, duration: 5, ease: 'power1.out' }, 0)
                .fromTo(fg, { yPercent: 10, opacity: 0.2 }, { yPercent: -18, opacity: 1, duration: 5, ease: 'none' }, 0)
                .call(() => q('.steam')[0]?.classList.add('on'), [], 0.9)
            }
          },
          el,
        )
        revert = () => mm.revert()
      })
      .catch(() => el.classList.add('hero-static'))
    return () => { cancelled = true; revert() }
  }, [])

  const toSignature = (e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); scrollToTarget('#signature') }

  return (
    <section ref={root} id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero-stage">
        <div className="hero-photo" aria-hidden="true">
          <picture>
            <source media="(max-width: 767px)" type="image/avif" srcSet={`${P}-480.avif 480w, ${P}-720.avif 720w`} sizes="100vw" />
            <source media="(max-width: 767px)" type="image/webp" srcSet={`${P}-480.webp 480w, ${P}-720.webp 720w`} sizes="100vw" />
            <source type="image/avif" srcSet={`${L}-1280.avif 1280w, ${L}-1920.avif 1920w, ${L}-2560.avif 2560w`} sizes="100vw" />
            <source type="image/webp" srcSet={`${L}-1280.webp 1280w, ${L}-1920.webp 1920w, ${L}-2560.webp 2560w`} sizes="100vw" />
            <img src={`${L}-1920.webp`} width={1920} height={1280} alt="" loading="eager" decoding="sync" fetchPriority="high" />
          </picture>
        </div>
        <div className="hero-glow" aria-hidden="true" />
        <div className="steam" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <div className="hero-fg" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
        <div className="hero-dark" aria-hidden="true" />

        <div className="hero-copy-wrap">
          <div className="hero-copy">
            <h1 id="hero-title" translate="no">{RESTAURANT.name}</h1>
            <p className="hero-promise">{RESTAURANT.tagline}</p>
            <p className="hero-sub">Order for dine-in, pickup or delivery, and send it straight to us on WhatsApp.</p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/menu">Order now</Link>
              <a className="btn btn-ghost" href="#signature" onClick={toSignature}>See signature dishes</a>
            </div>
          </div>
        </div>

        <div className="hero-caption">
          <p className="hero-caption-name">Smashed, stacked, seared.</p>
          <p className="hero-caption-text">Burgers cooked to order on the flat-top, pizza from the wood oven.</p>
          <Link className="btn btn-primary" to="/menu?cat=burgers">See the burgers</Link>
        </div>
      </div>
    </section>
  )
}
