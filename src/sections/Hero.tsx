import { useLayoutEffect, useRef } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { hero } from '../data/content'
import { gsap } from '../lib/gsap'

export default function Hero() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const section = root.current
    if (!section) return

    const mm = gsap.matchMedia()

    // Entrance: only for users who have not asked for reduced motion
    mm.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })

        tl.from('.hero__bg', { scale: 1.15, opacity: 0, duration: 1.6, ease: 'power2.out' }, 0)
          .from('.hero__content .eyebrow', { y: 20, opacity: 0, duration: 0.8 }, 0.3)
          .from('.hero__line-inner', { yPercent: 110, duration: 1.1, stagger: 0.12 }, 0.45)
          .from('.hero__lede', { y: 24, opacity: 0, duration: 0.9 }, 1.0)
          .from('.hero__actions .btn', { y: 20, opacity: 0, duration: 0.7, stagger: 0.1 }, 1.15)
          .from('.hero__scroll', { opacity: 0, duration: 0.8 }, 1.5)
      },
      section,
    )

    // Parallax: desktop only, and only without reduced motion
    mm.add(
      '(prefers-reduced-motion: no-preference) and (min-width: 901px)',
      () => {
        const scrub = {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        }
        gsap.to('.hero__bg', { yPercent: 10, ease: 'none', scrollTrigger: scrub })
        gsap.to('.hero__content', { y: -60, opacity: 0.25, ease: 'none', scrollTrigger: scrub })
      },
      section,
    )

    return () => mm.revert()
  }, [])

  return (
    <section id="top" className="hero" ref={root}>
      <div className="hero__bg" aria-hidden="true" />

      <div className="container hero__content">
        <p className="eyebrow">{hero.eyebrow}</p>

        <h1 className="hero__title">
          {hero.titleLines.map((line, i) => (
            <span
              key={line}
              className={`hero__line ${i === hero.titleLines.length - 1 ? 'is-accent' : ''}`}
            >
              <span className="hero__line-inner">{line}</span>
            </span>
          ))}
        </h1>

        <p className="hero__lede">{hero.lede}</p>

        <div className="hero__actions">
          <a href={hero.primaryCta.href} className="btn btn--solid">
            {hero.primaryCta.label}
            <ArrowRight size={18} />
          </a>
          <a href={hero.secondaryCta.href} className="btn">
            {hero.secondaryCta.label}
          </a>
        </div>
      </div>

      <a href="#overview" className="hero__scroll" aria-label="Scroll to overview">
        <ChevronDown size={26} />
      </a>
    </section>
  )
}