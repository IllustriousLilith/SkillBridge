import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { PANELS_QUERY, NATIVE_QUERY } from '../lib/panels'

export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = bar.current
    if (!el) return

    const mm = gsap.matchMedia()

    // Native scrolling: the bar follows the page scroll
    mm.add(NATIVE_QUERY, () => {
      gsap.to(el, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      })
    })

    // Panel mode: the bar follows the current section
    mm.add(PANELS_QUERY, () => {
      const onChange = (e: Event) => {
        const { index, total } = (e as CustomEvent<{ index: number; total: number }>).detail
        gsap.to(el, {
          scaleX: total > 1 ? index / (total - 1) : 0,
          duration: 0.8,
          ease: 'power3.out',
          overwrite: true,
        })
      }
      window.addEventListener('panelchange', onChange)
      return () => {
        window.removeEventListener('panelchange', onChange)
        gsap.killTweensOf(el)
        gsap.set(el, { clearProps: 'transform' })
      }
    })

    return () => mm.revert()
  }, [])

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div className="scroll-progress__bar" ref={bar} />
    </div>
  )
}