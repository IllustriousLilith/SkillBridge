import { useLayoutEffect, type RefObject } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'

/**
 * Hybrid snapping: scrolling stays native. When the user stops, the page
 * glides to the nearest section top. Desktop only, no reduced motion.
 * A section taller than the viewport is never snapped inside, so its
 * content stays reachable.
 */
export function useSectionSnap(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const main = root.current
    if (!main) return

    const mm = gsap.matchMedia()

    mm.add(
      '(prefers-reduced-motion: no-preference) and (min-width: 901px) and (min-height: 700px)',
      () => {
        const sections = Array.from(main.querySelectorAll<HTMLElement>(':scope > section'))

        const snapTo = (progress: number) => {
          const max = ScrollTrigger.maxScroll(window)
          if (max <= 0) return progress

          const y = progress * max
          const vh = window.innerHeight
          const stops: number[] = []

          for (const section of sections) {
            const top = section.getBoundingClientRect().top + window.scrollY
            const overflow = section.offsetHeight - vh

            if (overflow > 8) {
              // Tall section: free scrolling inside it, snap only at its two edges
              if (y > top && y < top + overflow) return progress
              stops.push(top, top + overflow)
            } else {
              stops.push(top)
            }
          }

          const reachable = stops.filter((s) => s <= max)
          if (!reachable.length) return progress

          const closest = reachable.reduce((a, b) =>
            Math.abs(b - y) < Math.abs(a - y) ? b : a,
          )
          return closest / max
        }

        ScrollTrigger.create({
          start: 0,
          end: 'max',
          snap: {
            snapTo,
            delay: 0.08,
            duration: { min: 0.3, max: 0.8 },
            ease: 'power2.inOut',
          },
        })
      },
    )

    return () => mm.revert()
  }, [root])
}
