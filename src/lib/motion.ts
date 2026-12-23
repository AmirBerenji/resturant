/** True unless the visitor asked for reduced motion. Safe to call during prerender. */
export const motionOK = () => typeof matchMedia === 'undefined' || !matchMedia('(prefers-reduced-motion: reduce)').matches
