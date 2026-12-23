import type Lenis from 'lenis'

let lenis: Lenis | null = null
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Smooth wheel scrolling only for mouse users who have not asked for reduced motion. Loaded after first paint. */
export async function initSmooth() {
  if (lenis || reduced() || !matchMedia('(pointer: fine)').matches) return
  const [{ default: LenisCtor }, { gsap }, { ScrollTrigger }] = await Promise.all([import('lenis'), import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  lenis = new LenisCtor({ lerp: 0.12, wheelMultiplier: 1 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis?.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}

export function scrollToTarget(selector: string) {
  const el = document.querySelector<HTMLElement>(selector)
  if (!el) return
  // content-visibility sections may change height as they are scrolled past, so re-aim once at the end
  if (lenis) lenis.scrollTo(el, { offset: -56, duration: 1.1, onComplete: () => { if (Math.abs(el.getBoundingClientRect().top - 56) > 6) lenis?.scrollTo(el, { offset: -56, immediate: true }) } })
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', selector)
}

export const pauseSmooth = () => lenis?.stop()
export const resumeSmooth = () => lenis?.start()
