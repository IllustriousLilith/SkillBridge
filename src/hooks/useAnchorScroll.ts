import { useEffect } from 'react'
import { gsap } from '../lib/gsap'

/**
 * Handles every in-page #link (navbar, hero buttons, footer).
 * Panel mode: asks the transition hook to switch to that section.
 * Native mode: glides to it with GSAP.
 * Links to sections that don't exist yet are left alone.
 */
export function useAnchorScroll() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link) return

      const id = link.getAttribute('href') ?? ''
      if (id.length < 2) return

      const target = document.querySelector<HTMLElement>(id)
      if (!target) return

      e.preventDefault()

      if (document.documentElement.classList.contains('is-panels')) {
        const section = target.closest<HTMLElement>('main > section')
        if (section) {
          window.dispatchEvent(new CustomEvent('panel:goto', { detail: { section } }))
        }
      } else {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        gsap.to(window, {
          scrollTo: { y: target, autoKill: true },
          duration: reduce ? 0 : 1.1,
          ease: 'power3.inOut',
          overwrite: true,
        })
      }

      history.pushState(null, '', id)
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
}