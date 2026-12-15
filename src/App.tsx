import Navbar from './components/Navbar'
import ScrollProgress from './components/ScrollProgress'
import Hero from './sections/Hero'
import Overview from './sections/Overview'
import Categories from './sections/Categories'

function App() {
  return (
    <>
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