
import Navbar from './components/Navbar'
import ScrollProgress from './components/ScrollProgress'
import Hero from './sections/Hero'
import Overview from './sections/Overview'
import Categories from './sections/Categories'
import { useSectionTransitions } from './hooks/useSectionTransitions'
import { useAnchorScroll } from './hooks/useAnchorScroll'
import { lazy, Suspense, useRef } from 'react'

const Scene3D = lazy(() => import('./components/Scene3D'))

function App() {
  const main = useRef<HTMLElement>(null)
  useSectionTransitions(main)
  useAnchorScroll()

  return (
    <>
      <Suspense fallback={null}>
        <Scene3D />
      </Suspense>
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