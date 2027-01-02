import { useState } from 'react'
import { QuestionCard } from './QuestionCard.tsx'
import { loadResults, saveResults, type Result } from './results.ts'
import { Scoreboard } from './Scoreboard.tsx'
import { TIME_LIMIT } from './timer.ts'

function App() {
  const [round, setRound] = useState(1)
  const [results, setResults] = useState(loadResults)
  // Starts off on every visit, so the clock never runs before you're ready.
  const [timed, setTimed] = useState(false)
  const [answered, setAnswered] = useState(false)

  function recordResult(result: Result) {
    const updated = [...results, result]
    setResults(updated)
    saveResults(updated)
    setAnswered(true)
  }

  function nextQuestion() {
    setRound(round + 1)
    setAnswered(false)
  }

  function changeTimed(on: boolean) {
    setTimed(on)
    // Start a fresh question, so you always get the full time. If you're
    // reading an explanation, leave it there until you press Next.
    if (!answered) nextQuestion()
  }

  return (
    <main>
      <h1>Probability Practice</h1>
      <label className="toggle">
        <input
          type="checkbox"
          checked={timed}
          onChange={(event) => changeTimed(event.target.checked)}
        />
        Timed mode: {TIME_LIMIT} seconds per question
      </label>
      {/* A new key makes React throw away the old card and start a fresh one. */}
      <QuestionCard
        key={round}
        timed={timed}
        onAnswer={recordResult}
        onNext={nextQuestion}
      />
      <Scoreboard results={results} />
    </main>
  )
}

export default App
