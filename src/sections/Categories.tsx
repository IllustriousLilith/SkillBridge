import { useRef } from 'react'
import {
  GraduationCap,
  Palette,
  Clapperboard,
  FileText,
  Wrench,
  Camera,
  Code,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { categories } from '../data/content'
import { useReveal } from '../hooks/useReveal'

const icons: Record<string, LucideIcon> = {
  tutoring: GraduationCap,
  'graphic-design': Palette,
  'video-editing': Clapperboard,
  'document-design': FileText,
  'computer-troubleshooting': Wrench,
  photography: Camera,
  programming: Code,
  other: Sparkles,
}

export default function Categories() {
  const root = useRef<HTMLElement>(null)
  useReveal(root)

  return (
    <section id="categories" className="section categories" ref={root}>
      <div className="container">
        <p className="eyebrow" data-reveal>{categories.eyebrow}</p>
        <h2 className="categories__title" data-reveal>{categories.title}</h2>

        <ul className="categories__grid" data-reveal-group>
          {categories.items.map((item, i) => {
            const Icon = icons[item.id] ?? Sparkles
            return (
              <li key={item.id} className="cat-cell" data-reveal-item>
                <div className="cat-card" tabIndex={0}>
                  <span className="cat-card__num">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <Icon size={30} strokeWidth={1.5} className="cat-card__icon" />
                  <h3 className="cat-card__label">{item.label}</h3>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}