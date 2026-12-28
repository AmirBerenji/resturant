import { useEffect, useRef, useState } from 'react'
import type { ArModel, MenuItem } from '../data/menu'
import { itemImage } from '../data/menu'
import type { ModelViewerElement } from '../model-viewer'

type Phase = 'loading' | 'ready' | 'error'

/**
 * Interactive 3D view + real AR for one menu item.
 * - <model-viewer> is imported only when this component mounts (i.e. after the customer taps
 *   "View in 3D / AR"), so the menu itself never pays for it.
 * - AR is always opt-in: the camera opens only when the customer taps "View in AR".
 * - Android: WebXR or Scene Viewer. iPhone: AR Quick Look (usdz, or built from the GLB).
 *   Native AR screens cannot show our page, so price and "Add to cart" stay on the page itself.
 */
export default function ArViewer({ item, model, onClose }: { item: MenuItem; model: ArModel; onClose: () => void }) {
  const ref = useRef<ModelViewerElement>(null)
  const fit = useRef(0.5) // camera distance that frames the whole model, measured on load
  const [phase, setPhase] = useState<Phase>('loading')
  const [libFailed, setLibFailed] = useState(false)
  const [canAR, setCanAR] = useState<boolean | null>(null)
  const [arMsg, setArMsg] = useState('')
  const poster = `${itemImage(item)}-800.webp`

  useEffect(() => {
    let alive = true
    import('@google/model-viewer').catch(() => { if (alive) setLibFailed(true) })
    return () => { alive = false }
  }, [])

  // Safety net: a missing file or a model that never finishes loading ends in the error state, not a spinner forever.
  useEffect(() => {
    const ctl = new AbortController()
    fetch(model.glb, { method: 'HEAD', signal: ctl.signal }).then((r) => { if (!r.ok) setPhase('error') }).catch(() => { /* offline or aborted: model-viewer reports its own error */ })
    const t = window.setTimeout(() => setPhase((p) => (p === 'loading' ? 'error' : p)), 30000)
    return () => { ctl.abort(); window.clearTimeout(t) }
  }, [model.glb])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onLoad = () => {
      // Frame the whole model (glass + straw) automatically, and keep zoom within a range that never clips it.
      fit.current = el.getCameraOrbit().radius
      el.minCameraOrbit = `auto auto ${(fit.current * 0.92).toFixed(3)}m`
      el.maxCameraOrbit = `auto auto ${(fit.current * 1.5).toFixed(3)}m`
      setPhase('ready'); setCanAR(el.canActivateAR)
    }
    const onError = () => setPhase('error')
    const onAr = (e: Event) => {
      const status = (e as CustomEvent<{ status: string }>).detail?.status
      if (status === 'failed') setArMsg('AR could not start. Move to a well-lit spot, allow camera access when asked, and try again. The 3D view still works.')
      else if (status === 'session-started') setArMsg('')
      else if (status === 'not-presenting') setArMsg('')
    }
    const onTracking = (e: Event) => {
      const status = (e as CustomEvent<{ status: string }>).detail?.status
      if (status === 'not-tracking') setArMsg('Lost tracking. Move your phone slowly and point it at the table.')
    }
    el.addEventListener('load', onLoad)
    el.addEventListener('error', onError)
    el.addEventListener('ar-status', onAr)
    el.addEventListener('ar-tracking', onTracking)
    return () => {
      el.removeEventListener('load', onLoad)
      el.removeEventListener('error', onError)
      el.removeEventListener('ar-status', onAr)
      el.removeEventListener('ar-tracking', onTracking)
    }
  }, [libFailed])

  const startAR = async () => {
    setArMsg('')
    try { await ref.current?.activateAR() } catch { setArMsg('AR could not start on this device. The 3D view still works.') }
  }
  const zoom = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const o = el.getCameraOrbit()
    el.cameraOrbit = `${o.theta}rad ${o.phi}rad ${Math.min(fit.current * 1.5, Math.max(fit.current * 0.92, o.radius * (dir > 0 ? 0.85 : 1.18)))}m`
  }
  const { w, h, d } = model.dimensionsCm

  return (
    <section className="ar" aria-label={`3D view of ${item.name}`}>
      <div className="ar-stage">
        {!libFailed && (
          <model-viewer
            ref={ref}
            src={model.glb}
            ios-src={model.usdz}
            poster={poster}
            alt={`3D model of ${item.name}`}
            ar
            ar-modes="webxr scene-viewer quick-look"
            ar-placement="floor"
            ar-scale="fixed"
            camera-controls
            touch-action="pan-y"
            shadow-intensity="1.3"
            shadow-softness="0.9"
            environment-image="neutral"
            exposure="1.05"
            camera-orbit="30deg 78deg auto"
            interaction-prompt="auto"
            className="ar-viewer"
          />
        )}
        {phase === 'loading' && !libFailed && <div className="ar-skel" role="status"><span className="spinner" aria-hidden="true" />Loading 3D model…</div>}
        {(phase === 'error' || libFailed) && (
          <div className="ar-fail" role="alert">
            <p><strong>The 3D model could not be loaded.</strong></p>
            <p>You can still see the photo and order as normal.</p>
            <button type="button" className="btn btn-ghost btn-small" onClick={onClose}>Back to photo</button>
          </div>
        )}
        {phase === 'ready' && (
          <div className="ar-zoom">
            <button type="button" className="ar-round" aria-label="Zoom in" onClick={() => zoom(1)}>+</button>
            <button type="button" className="ar-round" aria-label="Zoom out" onClick={() => zoom(-1)}>−</button>
          </div>
        )}
      </div>

      <div className="ar-bar">
        <button type="button" className="btn btn-ghost btn-small" onClick={onClose}>Back to photo</button>
        {phase === 'ready' && canAR && <button type="button" className="btn btn-primary btn-small" onClick={startAR}>View in AR</button>}
      </div>

      {phase === 'ready' && (
        <div className="ar-help" aria-live="polite">
          {canAR ? (
            <p>Tap <strong>View in AR</strong>, then move your phone slowly and point it at the table. When the surface is found, the dish appears at real size. Drag to move it, twist with two fingers to rotate.</p>
          ) : (
            <p>AR isn’t available on this device or browser, so you get the interactive 3D view: drag to rotate, pinch or use +/− to zoom. To try AR, open this page on a recent Android phone (Chrome) or an iPhone (Safari).</p>
          )}
          {arMsg && <p className="err" role="alert">{arMsg}</p>}
        </div>
      )}
      <p className="fineprint">{model.note} Real size: about {w} × {d} × {h} cm.</p>
    </section>
  )
}
