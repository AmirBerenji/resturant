import type { CSSProperties } from 'react'

interface Props {
  /** Path stem without size or extension, e.g. /images/dishes/margherita */
  src: string
  widths: number[]
  width: number
  height: number
  sizes: string
  alt: string
  className?: string
  style?: CSSProperties
  /** Above the fold: eager + high priority. Everything else is lazy. */
  priority?: boolean
}

/** AVIF first, WebP fallback, several widths, explicit dimensions so nothing shifts. */
export default function Photo({ src, widths, width, height, sizes, alt, className, style, priority }: Props) {
  const set = (ext: string) => widths.map((w) => `${src}-${w}.${ext} ${w}w`).join(', ')
  const mid = widths[Math.min(1, widths.length - 1)]
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        className={className}
        style={style}
        src={`${src}-${mid}.webp`}
        width={width}
        height={height}
        alt={alt}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  )
}
