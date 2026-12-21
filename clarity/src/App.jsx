import { useState } from 'react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Home from './screens/Home.jsx'
import Timer from './screens/Timer.jsx'
import Notes from './screens/Notes.jsx'
import Breathe from './screens/Breathe.jsx'

// App is the "boss" component. It remembers which screen is showing
// and swaps screens when a nav button is clicked.
export default function App() {
  // screen can be 'home', 'timer', 'notes' or 'breathe'
  const [screen, setScreen] = useState('home')

  return (
    <div className="min-h-screen flex flex-col">
      <Header screen={screen} onNavigate={setScreen} />

      <main className="flex-1 w-full max-w-3xl mx-auto p-4 md:p-8">
        {screen === 'home' && <Home onNavigate={setScreen} />}
        {screen === 'timer' && <Timer />}
        {screen === 'notes' && <Notes />}
        {screen === 'breathe' && <Breathe />}
      </main>

      <Footer />
    </div>
  )
}
