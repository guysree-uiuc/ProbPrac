import { useState } from 'react'
import { QuestionCard } from './QuestionCard.tsx'
import { loadResults, saveResults, type Result } from './results.ts'
import { Scoreboard } from './Scoreboard.tsx'

function App() {
  const [round, setRound] = useState(1)
  const [results, setResults] = useState(loadResults)

  function recordResult(result: Result) {
    const updated = [...results, result]
    setResults(updated)
    saveResults(updated)
  }

  return (
    <main>
      <h1>Probability Practice</h1>
      {/* A new key makes React throw away the old card and start a fresh one. */}
      <QuestionCard
        key={round}
        onAnswer={recordResult}
        onNext={() => setRound(round + 1)}
      />
      <Scoreboard results={results} />
    </main>
  )
}

export default App
