import { useState } from 'react'
import { QuestionCard } from './QuestionCard.tsx'

function App() {
  const [round, setRound] = useState(1)

  return (
    <main>
      <h1>Probability Practice</h1>
      {/* A new key makes React throw away the old card and start a fresh one. */}
      <QuestionCard key={round} onNext={() => setRound(round + 1)} />
    </main>
  )
}

export default App
