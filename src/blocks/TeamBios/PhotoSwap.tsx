'use client'

import React, { useEffect, useRef, useState } from 'react'

// Touch devices get one automatic peek at the childhood photo when it scrolls into view.
// The delay lets the photo's entrance animation finish first.
const PEEK_DELAY_MS = 1600
const PEEK_HOLD_MS = 2200

/**
 * Crossfades a team member's headshot to their childhood photo.
 * Mouse: hover. Touch: tap to toggle, plus a one-time auto peek. Keyboard: Enter / Space.
 */
export function PhotoSwap({
  photo,
  childhood,
  label,
}: {
  photo: React.ReactNode
  childhood: React.ReactNode
  label: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [showChildhood, setShowChildhood] = useState(false)
  const pointerType = useRef<string>('mouse')
  const interacted = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (!window.matchMedia('(hover: none)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timers: ReturnType<typeof setTimeout>[] = []
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        timers.push(
          setTimeout(() => {
            if (interacted.current) return
            setShowChildhood(true)
            timers.push(
              setTimeout(() => {
                if (!interacted.current) setShowChildhood(false)
              }, PEEK_HOLD_MS),
            )
          }, PEEK_DELAY_MS),
        )
      },
      { threshold: 0.6 },
    )
    io.observe(el)

    return () => {
      io.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [])

  const toggle = () => {
    interacted.current = true
    setShowChildhood((v) => !v)
  }

  const fade = 'absolute inset-0 transition-opacity duration-700 ease-in-out'

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-pressed={showChildhood}
      aria-label={label}
      className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#307fe2] focus-visible:ring-offset-4 rounded-full"
      onPointerDown={(e) => {
        pointerType.current = e.pointerType
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setShowChildhood(true)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setShowChildhood(false)
      }}
      onClick={() => {
        if (pointerType.current !== 'mouse') toggle()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggle()
        }
      }}
    >
      <div className={fade} style={{ opacity: showChildhood ? 0 : 1 }}>
        {photo}
      </div>
      <div className={fade} style={{ opacity: showChildhood ? 1 : 0 }} aria-hidden={!showChildhood}>
        {childhood}
      </div>
    </div>
  )
}
