import { useLayoutEffect, type RefObject } from 'react'
import { gsap } from '../lib/gsap'

/**
 * Reveals elements inside `root` as they scroll into view.
 * - [data-reveal]: a single element fades up
 * - [data-reveal-group]: its [data-reveal-item] children fade up in a stagger
 * Skipped entirely when the user prefers reduced motion.
 */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()

    mm.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.from(el, {
            y: 40,
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          })
        })

        gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
          const items = group.querySelectorAll('[data-reveal-item]')
          gsap.from(items, {
            y: 50,
            opacity: 0,
            duration: 0.8,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: group, start: 'top 88%', once: true },
          })
        })
      },
      root,
    )

    return () => mm.revert()
  }, [root])
}