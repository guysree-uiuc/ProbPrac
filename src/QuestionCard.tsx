import { useEffect, useState, type FormEvent } from 'react'
import { formatValue, parseEstimate } from './estimate.ts'
import { formatFraction, toNumber, type Fraction } from './fraction.ts'
import { generateQuestion } from './generators/index.ts'
import { pickOptions, type Option } from './options.ts'
import type { Unit } from './question.ts'
import type { Result } from './results.ts'
import { formatClock, secondsLeft, TIME_LIMIT } from './timer.ts'

const examples: Record<Unit, string> = {
  probability: '1/6, 0.17 or 17%',
  dollars: '7/2, 3.50 or $3.50',
  number: '12, 7.5 or 15/2',
}

function newRound() {
  const question = generateQuestion()
  return { question, options: pickOptions(question) }
}

// "1/4 (25%)", or just "6" when both halves would say the same thing.
function optionLabel(value: Fraction, unit: Unit) {
  const exact = formatFraction(value)
  const readable = formatValue(toNumber(value), unit)
  return exact === readable ? exact : `${exact} (${readable})`
}

function optionClass(option: Option, chosen: Option | null, finished: boolean) {
  if (!finished) return 'option'
  if (option.mistake === null) return 'option correct'
  return option === chosen ? 'option wrong' : 'option'
}

type Props = {
  timed: boolean
  onAnswer: (result: Result) => void
  onNext: () => void
}

export function QuestionCard({ timed, onAnswer, onNext }: Props) {
  // Passing the function itself means it runs once, not on every render.
  const [{ question, options }] = useState(newRound)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [estimate, setEstimate] = useState<number | null>(null)
  const [chosen, setChosen] = useState<Option | null>(null)
  const [timedOut, setTimedOut] = useState(false)
  const [startedAt] = useState(() => Date.now())
  const [now, setNow] = useState(startedAt)

  const { topic } = question
  const finished = chosen !== null || timedOut
  const left = secondsLeft(startedAt, now)

  // The clock lives outside React, so an effect starts it. React runs the
  // returned function to stop it once the question is finished or removed.
  useEffect(() => {
    if (!timed || finished) return
    const id = setInterval(() => {
      const time = Date.now()
      setNow(time)
      if (secondsLeft(startedAt, time) === 0) {
        clearInterval(id)
        setTimedOut(true)
        onAnswer({ topic, correct: false })
      }
    }, 250)
    return () => clearInterval(id)
  }, [timed, finished, startedAt, topic, onAnswer])

  function submitEstimate(event: FormEvent) {
    event.preventDefault() // stop the browser reloading the page
    const value = parseEstimate(text, question.unit)
    if (value === null) {
      setError(`Type a number like ${examples[question.unit]}.`)
    } else if (question.unit === 'probability' && value > 1) {
      setError('A probability can’t be more than 1. For 17 percent, type 17%.')
    } else {
      setError('')
      setEstimate(value)
    }
  }

  function chooseOption(option: Option) {
    setChosen(option)
    setNow(Date.now())
    onAnswer({ topic, correct: option.mistake === null })
  }

  return (
    <article>
      {timed && !finished && (
        <p className={left <= 10 ? 'clock low' : 'clock'} role="timer">
          {formatClock(left)} left
        </p>
      )}
      <h2>{question.prompt}</h2>

      {estimate === null && !finished ? (
        <form onSubmit={submitEstimate}>
          <label htmlFor="estimate">Your estimate, before you see the options</label>
          <div className="row">
            <input
              id="estimate"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={examples[question.unit]}
              autoComplete="off"
              autoFocus
            />
            <button type="submit">Show options</button>
          </div>
          {error && <p role="alert">{error}</p>}
        </form>
      ) : (
        <>
          {estimate !== null && <p>Your estimate: {formatValue(estimate, question.unit)}</p>}
          <div className="options">
            {options.map((option) => (
              <button
                key={formatFraction(option.value)}
                type="button"
                className={optionClass(option, chosen, finished)}
                disabled={finished}
                onClick={() => chooseOption(option)}
              >
                {optionLabel(option.value, question.unit)}
                {finished && option.mistake === null && ' ✓ correct answer'}
                {option === chosen && option.mistake !== null && ' ✗ your answer'}
              </button>
            ))}
          </div>
        </>
      )}

      {finished && (
        <section>
          <h3>{timedOut ? 'Time’s up' : chosen?.mistake ? 'Not quite' : 'Correct!'}</h3>
          {timed && chosen && <p>You took {TIME_LIMIT - left} seconds.</p>}
          {chosen?.mistake && <p>{chosen.mistake}</p>}
          <p>{question.explanation}</p>
          <p>
            {estimate !== null && `Your estimate was ${formatValue(estimate, question.unit)}. `}
            The exact answer is{' '}
            {formatValue(toNumber(question.answer), question.unit)}.
          </p>
          {/* No autofocus after a timeout: if you were about to press Enter on your
              estimate, it would skip straight past the explanation. */}
          <button type="button" onClick={onNext} autoFocus={!timedOut}>
            Next question
          </button>
        </section>
      )}
    </article>
  )
}
