import { useLayoutEffect, type RefObject } from 'react'
import { gsap, Observer } from '../lib/gsap'
import { PANELS_QUERY } from '../lib/panels'

const DURATION = 1
const EASE = 'power3.inOut' // starts moving right away, still eases at both ends
const PARALLAX = 20 // outgoing section visibly leaves instead of sitting there
const QUIET_MS = 140 // wheel silence required before the next gesture counts

const containerOf = (s: HTMLElement) => s.querySelector<HTMLElement>('.container')

export function useSectionTransitions(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const main = root.current
    if (!main) return

    const mm = gsap.matchMedia()

    mm.add(PANELS_QUERY, () => {
      const html = document.documentElement
      const sections = Array.from(main.querySelectorAll<HTMLElement>(':scope > section'))
      if (sections.length < 2) return

      let current = 0
      let animating = false
      let waitQuiet = false
      let quietTimer: number | undefined
      let activeTl: gsap.core.Timeline | null = null

      const armQuiet = () => {
        window.clearTimeout(quietTimer)
        quietTimer = window.setTimeout(() => (waitQuiet = false), QUIET_MS)
      }

      html.classList.add('is-panels')
      gsap.set(sections, { autoAlpha: 0 })
      gsap.set(sections[0], { autoAlpha: 1, zIndex: 1 })

      const announce = () => {
        html.dataset.panel = String(current)
        window.dispatchEvent(
          new CustomEvent('panelchange', { detail: { index: current, total: sections.length } }),
        )
      }
      announce()

      const goTo = (index: number) => {
        if (animating || index < 0 || index >= sections.length || index === current) return
        animating = true
        waitQuiet = true
        armQuiet()

        const dir = index > current ? 1 : -1
        const from = sections[current]
        const to = sections[index]
        const fromInner = containerOf(from)
        const toInner = containerOf(to)
        current = index
        announce()

        gsap.set(to, {
          autoAlpha: 1,
          zIndex: 2,
          clipPath: dir === 1 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
        })
        gsap.set(from, { zIndex: 1 })

        // The timeline is only the wipe, so the lock ends exactly when it does
        activeTl = gsap.timeline({
          defaults: { duration: DURATION, ease: EASE },
          onComplete: () => {
            gsap.set(from, { autoAlpha: 0, zIndex: 0 })
            if (fromInner) gsap.set(fromInner, { yPercent: 0 })
            gsap.set(to, { zIndex: 1, clearProps: 'clipPath' })
            animating = false
            armQuiet() // keep ignoring the tail of the same flick
          },
        })
        activeTl.to(to, { clipPath: 'inset(0% 0% 0% 0%)' }, 0)
        if (toInner) activeTl.fromTo(toInner, { yPercent: dir * PARALLAX }, { yPercent: 0 }, 0)
        if (fromInner) activeTl.to(fromInner, { yPercent: -dir * PARALLAX }, 0)
activeTl.to(from, { opacity: 0.35, ease: 'power2.in' }, 0)

        // Reveals run on their own and never hold the lock
        const items = to.querySelectorAll('[data-reveal], [data-reveal-item]')
        if (items.length) {
          gsap.fromTo(
            items,
            { y: 40, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.05,
              delay: DURATION * 0.45,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          )
        }
      }

      const observer = Observer.create({
        target: window,
        type: 'wheel,touch',
        wheelSpeed: -1,
        tolerance: 30,
        preventDefault: true,
        onWheel: () => {
          if (waitQuiet) armQuiet() // momentum events keep extending the wait
        },
        onDown: () => !waitQuiet && goTo(current - 1),
        onUp: () => !waitQuiet && goTo(current + 1),
      })

      const onKey = (e: KeyboardEvent) => {
        if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) return
        const map: Record<string, () => number> = {
          ArrowDown: () => current + 1,
          PageDown: () => current + 1,
          ArrowUp: () => current - 1,
          PageUp: () => current - 1,
          Home: () => 0,
          End: () => sections.length - 1,
        }
        const next = map[e.key]
        if (!next) return
        e.preventDefault()
        goTo(next())
      }

      const onGoto = (e: Event) => {
        const index = sections.indexOf((e as CustomEvent<{ section: HTMLElement }>).detail.section)
        if (index !== -1) goTo(index)
      }

      window.addEventListener('keydown', onKey)
      window.addEventListener('panel:goto', onGoto)

      return () => {
        observer.kill()
        window.clearTimeout(quietTimer)
        activeTl?.kill()
        window.removeEventListener('keydown', onKey)
        window.removeEventListener('panel:goto', onGoto)

        const containers = sections
          .map(containerOf)
          .filter((c): c is HTMLElement => c !== null)
        const items = Array.from(main.querySelectorAll('[data-reveal], [data-reveal-item]'))
        gsap.killTweensOf([...sections, ...containers, ...items])
        gsap.set(sections, { clearProps: 'all' })
        gsap.set(containers, { clearProps: 'transform' })
        gsap.set(items, { clearProps: 'transform,opacity' })

        html.classList.remove('is-panels')
        delete html.dataset.panel
      }
    })

    return () => mm.revert()
  }, [root])
}