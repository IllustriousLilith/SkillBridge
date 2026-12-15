import { useLayoutEffect, type RefObject } from 'react'
import { gsap } from '../lib/gsap'
import { NATIVE_REVEAL_QUERY } from '../lib/panels'

/**
 * Scroll-triggered reveals for native-scroll mode (mobile and short windows).
 * In panel mode the transition hook plays the reveals instead.
 * - [data-reveal]: a single element fades up
 * - [data-reveal-group]: its [data-reveal-item] children fade up in a stagger
 */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const scope = root.current
    if (!scope) return

    const mm = gsap.matchMedia()

    mm.add(NATIVE_REVEAL_QUERY, () => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]', scope).forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      })

      gsap.utils.toArray<HTMLElement>('[data-reveal-group]', scope).forEach((group) => {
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
    })

    return () => mm.revert()
  }, [root])
}