import { ArrowRight, ChevronDown } from 'lucide-react'
import { hero } from '../data/content'

export default function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero__bg" aria-hidden="true" />

      <div className="container hero__content">
        <p className="eyebrow">{hero.eyebrow}</p>

        <h1 className="hero__title">
          {hero.titleLines.map((line, i) => (
            <span
              key={line}
              className={`hero__line ${i === hero.titleLines.length - 1 ? 'is-accent' : ''}`}
            >
              {line}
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