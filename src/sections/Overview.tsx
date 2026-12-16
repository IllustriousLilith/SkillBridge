import { overview } from '../data/content'

export default function Overview() {
  return (
    <section id="overview" className="section overview">
      <div className="container overview__grid">
        <div className="overview__intro">
          <p className="eyebrow">{overview.eyebrow}</p>
          <h2>{overview.title}</h2>
          <p className="overview__text">{overview.text}</p>
        </div>

        <ul className="overview__paths">
          {overview.paths.map((path, i) => (
            <li key={path.title} className="path-cell">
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