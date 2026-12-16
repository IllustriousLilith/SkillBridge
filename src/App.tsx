import { lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import ScrollProgress from './components/ScrollProgress'
import Hero from './sections/Hero'
import Overview from './sections/Overview'
import Categories from './sections/Categories'
import { useAnchorScroll } from './hooks/useAnchorScroll'

// Three.js is loaded in its own chunk so it never blocks the first paint
const BridgeScene = lazy(() => import('./components/BridgeScene'))

function App() {
  useAnchorScroll()

  return (
    <>
      <Suspense fallback={null}>
        <BridgeScene />
      </Suspense>
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <Overview />
        <Categories />
      </main>
    </>
  )
}

export default App