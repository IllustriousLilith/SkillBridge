import { useRef } from 'react'
import Navbar from './components/Navbar'
import ScrollProgress from './components/ScrollProgress'
import Hero from './sections/Hero'
import Overview from './sections/Overview'
import Categories from './sections/Categories'
import { useSectionSnap } from './hooks/useSectionSnap'
import { useAnchorScroll } from './hooks/useAnchorScroll'

function App() {
  const main = useRef<HTMLElement>(null)
  useSectionSnap(main)
  useAnchorScroll()

  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main ref={main}>
        <Hero />
        <Overview />
        <Categories />
      </main>
    </>
  )
}

export default App