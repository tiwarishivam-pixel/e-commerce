"use client"

import { useState } from "react"

export function ProductViewer({ image, title }: { image: string | null; title: string }) {
  const [angle, setAngle] = useState(0)
  if (!image) return null
  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt={title}
        className="mx-auto max-h-[480px] object-contain transition-transform"
        style={{ transform: `rotateY(${angle}deg)` }}
      />
      <label className="mt-3 block text-xs text-[var(--nv-muted)]">
        360 viewer
        <input
          type="range"
          min={0}
          max={360}
          value={angle}
          onChange={(e) => setAngle(Number(e.target.value))}
          className="w-full"
        />
      </label>
      <p className="mt-2 text-xs text-[var(--nv-muted)]">
        AR preview: drag the slider to rotate the product.
      </p>
    </div>
  )
}
