import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { navLinks, navCta } from '../data/content'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav__inner">
        <a href="#top" className="nav__brand" onClick={() => setOpen(false)}>
          <svg className="nav__logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M5 21 Q16 3 27 21" stroke="#d8b56a" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M10 14.7 V21 M16 12 V21 M22 14.7 V21" stroke="#d8b56a" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
            <path d="M3 21 H29" stroke="#f2efe9" strokeWidth="2" strokeLinecap="round" />
            <circle cx="5" cy="21" r="2.6" fill="#d8b56a" />
            <circle cx="27" cy="21" r="2.6" fill="#7aa7ff" />
          </svg>
          <span className="nav__name">SkillBridge</span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="nav__link">
              {link.label}
            </a>
          ))}
        </nav>

        <a href={navCta.href} className="btn nav__cta">
          {navCta.label}
        </a>

        <button
          type="button"
          className="nav__toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div id="mobile-menu" className={`nav__mobile ${open ? 'is-open' : ''}`}>
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="nav__mobile-link"
            onClick={() => setOpen(false)}
          >
            {link.label}
          </a>
        ))}
        <a
          href={navCta.href}
          className="btn btn--solid"
          onClick={() => setOpen(false)}
        >
          {navCta.label}
        </a>
      </div>
    </header>
  )
}