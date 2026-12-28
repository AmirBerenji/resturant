import type { DetailedHTMLProps, HTMLAttributes } from 'react'

/** Minimal typing for the <model-viewer> custom element (https://modelviewer.dev/docs/). */
export interface ModelViewerElement extends HTMLElement {
  canActivateAR: boolean
  activateAR(): Promise<void>
  zoom?(steps: number): void
  getCameraOrbit(): { theta: number; phi: number; radius: number }
  cameraOrbit: string
  minCameraOrbit: string
  maxCameraOrbit: string
  readonly loaded: boolean
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': DetailedHTMLProps<HTMLAttributes<ModelViewerElement>, ModelViewerElement> & {
        src?: string
        'ios-src'?: string
        poster?: string
        alt?: string
        ar?: boolean | ''
        'ar-modes'?: string
        'ar-placement'?: string
        'ar-scale'?: string
        'camera-controls'?: boolean | ''
        'touch-action'?: string
        'shadow-intensity'?: string
        'shadow-softness'?: string
        'environment-image'?: string
        exposure?: string
        loading?: 'auto' | 'lazy' | 'eager'
        reveal?: 'auto' | 'manual'
        'interaction-prompt'?: string
        'camera-orbit'?: string
        'min-camera-orbit'?: string
        'max-camera-orbit'?: string
      }
    }
  }
}
