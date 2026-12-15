import { useRef } from 'react'
import { overview } from '../data/content'
import { useReveal } from '../hooks/useReveal'

export default function Overview() {
  const root = useRef<HTMLElement>(null)
  useReveal(root)

  return (
    <section id="overview" className="section overview" ref={root}>
      <div className="container overview__grid">
        <div className="overview__intro" data-reveal-group>
          <p className="eyebrow" data-reveal-item>{overview.eyebrow}</p>
          <h2 data-reveal-item>{overview.title}</h2>
          <p className="overview__text" data-reveal-item>{overview.text}</p>
        </div>

        <ul className="overview__paths" data-reveal-group>
          {overview.paths.map((path, i) => (
            <li key={path.title} className="path-cell" data-reveal-item>
              <div className="path-card">
                <span className="path-card__num">0{i + 1}</span>
                <h3>{path.title}</h3>
                <p>{path.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}