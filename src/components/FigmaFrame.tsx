import type { ReactNode } from 'react'

/** Mimics a selected Figma frame: square corners, a thin figma-purple border,
 * and small square resize-handle marks at each corner. */
export function FigmaFrame({
  children,
  className,
  style,
}: {
  children: ReactNode
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div
      className={`relative border border-figma bg-paper ${className ?? ''}`}
      style={style}
    >
      {[
        'top-0 left-0 -translate-x-1/2 -translate-y-1/2',
        'top-0 right-0 translate-x-1/2 -translate-y-1/2',
        'bottom-0 left-0 -translate-x-1/2 translate-y-1/2',
        'bottom-0 right-0 translate-x-1/2 translate-y-1/2',
      ].map((pos) => (
        <span
          key={pos}
          aria-hidden
          className={`pointer-events-none absolute z-10 h-2 w-2 border border-figma bg-paper ${pos}`}
        />
      ))}
      {children}
    </div>
  )
}
