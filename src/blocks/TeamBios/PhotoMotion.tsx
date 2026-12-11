'use client'

import React, { useEffect, useRef } from 'react'
import { gsap, registerGSAP, ScrollTrigger } from '@/utilities/gsapSetup'

import type { TeamPhotoVariant } from './variants'

registerGSAP()

type Targets = {
  photo: Element | null
  person: Element | null
  ring: Element | null
  /** +1 when the photo sits on the left (enters from the left edge), -1 on the right. */
  dir: 1 | -1
}

type ParallaxRange = [gsap.TweenVars, gsap.TweenVars]

type Entrance = {
  set: (t: Targets) => void
  play: (tl: gsap.core.Timeline, t: Targets) => void
  /** Scroll-scrubbed drift. Uses `y` / `xPercent` so it never fights the entrance's x / yPercent. */
  parallax: (dir: 1 | -1) => { photo: ParallaxRange; ring: ParallaxRange }
}

// Entrances avoid scale and overshoot eases so nothing pops or bounces.
const entrances: Record<TeamPhotoVariant, Entrance> = {
  slide: {
    parallax: () => ({
      photo: [{ y: 24 }, { y: -24 }],
      ring: [{ y: -60 }, { y: 60 }],
    }),
    set: ({ photo, person, ring, dir }) => {
      if (photo) gsap.set(photo, { x: -90 * dir, opacity: 0 })
      if (person) gsap.set(person, { yPercent: 35 })
      if (ring) gsap.set(ring, { rotation: -20 * dir, opacity: 0 })
    },
    play: (tl, { photo, person, ring }) => {
      if (photo) tl.to(photo, { x: 0, opacity: 1, duration: 1.1, ease: 'power3.out' }, 0)
      if (ring) tl.to(ring, { rotation: 0, opacity: 1, duration: 1.6, ease: 'power2.out' }, 0.15)
      if (person) tl.to(person, { yPercent: 0, duration: 1, ease: 'power3.out' }, 0.5)
    },
  },
  rise: {
    parallax: () => ({
      photo: [{ y: -20 }, { y: 20 }],
      ring: [{ y: 70 }, { y: -70 }],
    }),
    set: ({ photo, person, ring }) => {
      if (photo) gsap.set(photo, { yPercent: 22, opacity: 0 })
      if (person) gsap.set(person, { yPercent: 45 })
      if (ring) gsap.set(ring, { opacity: 0 })
    },
    play: (tl, { photo, person, ring }) => {
      if (photo) tl.to(photo, { yPercent: 0, opacity: 1, duration: 1.2, ease: 'power3.out' }, 0)
      if (person) tl.to(person, { yPercent: 0, duration: 1.3, ease: 'expo.out' }, 0.35)
      if (ring) tl.to(ring, { opacity: 1, duration: 1.8, ease: 'power1.out' }, 0.4)
    },
  },
  focus: {
    parallax: (dir) => ({
      photo: [{ y: 16 }, { y: -16 }],
      ring: [
        { xPercent: -9 * dir, y: -15 },
        { xPercent: 9 * dir, y: 15 },
      ],
    }),
    set: ({ photo, person, ring, dir }) => {
      if (photo) gsap.set(photo, { opacity: 0, filter: 'blur(14px)' })
      if (person) gsap.set(person, { yPercent: 25 })
      if (ring) gsap.set(ring, { x: -50 * dir, opacity: 0 })
    },
    play: (tl, { photo, person, ring }) => {
      if (photo) {
        tl.to(photo, { opacity: 1, filter: 'blur(0px)', duration: 1.3, ease: 'power2.out' }, 0)
      }
      if (ring) tl.to(ring, { x: 0, opacity: 1, duration: 1.5, ease: 'power3.out' }, 0.1)
      if (person) tl.to(person, { yPercent: 0, duration: 1.1, ease: 'power3.out' }, 0.45)
    },
  },
  drift: {
    parallax: (dir) => ({
      photo: [{ y: 24 }, { y: -24 }],
      ring: [
        { xPercent: 7 * dir, y: 55 },
        { xPercent: -7 * dir, y: -55 },
      ],
    }),
    set: ({ photo, person, ring, dir }) => {
      if (photo) gsap.set(photo, { x: 60 * dir, opacity: 0 })
      if (person) gsap.set(person, { yPercent: 40 })
      if (ring) gsap.set(ring, { rotation: 35 * dir, opacity: 0 })
    },
    play: (tl, { photo, person, ring }) => {
      if (ring) tl.to(ring, { rotation: 0, opacity: 1, duration: 1.7, ease: 'power2.out' }, 0)
      if (photo) tl.to(photo, { x: 0, opacity: 1, duration: 1.2, ease: 'power2.out' }, 0.2)
      if (person) tl.to(person, { yPercent: 0, duration: 1.2, ease: 'power4.out' }, 0.6)
    },
  },
}

/**
 * Motion for a team photo. Targets children by data attribute:
 *  - `[data-motion="photo"]`  circle + masked cutout; enters and scroll-parallaxes per `variant`.
 *  - `[data-motion="person"]` the cutout inside the mask; rises up out of the circle
 *    after the photo lands.
 *  - `[data-motion="ring"]`   outline ring; enters per `variant` and drifts in a different
 *    direction per `variant` (down, up, sideways, diagonal).
 *
 * The person moves inside a static mask, so it must never be translated upward past
 * its resting position (that would expose the circle's bottom edge).
 */
export function TeamPhotoMotion({
  children,
  side,
  variant = 'slide',
  className,
}: {
  children: React.ReactNode
  side: 'left' | 'right'
  variant?: TeamPhotoVariant
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let revealed = false
    let io: IntersectionObserver | null = null
    let safety: ReturnType<typeof setTimeout> | undefined

    const ctx = gsap.context(() => {}, root)
    ctx.add(() => {
      const targets: Targets = {
        photo: root.querySelector('[data-motion="photo"]'),
        person: root.querySelector('[data-motion="person"]'),
        ring: root.querySelector('[data-motion="ring"]'),
        dir: side === 'left' ? 1 : -1,
      }
      const { photo, ring } = targets
      const entrance = entrances[variant] ?? entrances.slide

      entrance.set(targets)

      // May run later (scroll, observer, timeout), so it's added to ctx to be reverted on unmount.
      const reveal = () => {
        if (revealed) return
        revealed = true
        ctx.add(() => {
          entrance.play(gsap.timeline(), targets)
        })
      }

      ScrollTrigger.create({ trigger: root, start: 'top 80%', once: true, onEnter: reveal })

      const parallax = entrance.parallax(targets.dir)
      const scrub = { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
      if (photo) {
        gsap.fromTo(photo, parallax.photo[0], { ...parallax.photo[1], ease: 'none', scrollTrigger: scrub })
      }
      if (ring) {
        gsap.fromTo(ring, parallax.ring[0], { ...parallax.ring[1], ease: 'none', scrollTrigger: scrub })
      }

      // Backups so the photo is never left invisible if ScrollTrigger misfires
      // (same pattern as ScrollReveal).
      if (typeof IntersectionObserver !== 'undefined') {
        io = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) reveal()
          },
          { rootMargin: '0px 0px -20% 0px' },
        )
        io.observe(root)
      }
      // Only reveal on timeout if on screen, so off-screen photos keep their entrance.
      safety = setTimeout(() => {
        if (root.getBoundingClientRect().top < window.innerHeight) reveal()
      }, 4000)
    })

    return () => {
      io?.disconnect()
      clearTimeout(safety)
      ctx.revert()
    }
  }, [side, variant])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
