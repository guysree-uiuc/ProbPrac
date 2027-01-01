import { TOPIC_NAMES, type Topic } from './question.ts'
import { formatAccuracy, scoreOf, type Result } from './results.ts'

const topics = Object.keys(TOPIC_NAMES) as Topic[]

export function Scoreboard({ results }: { results: Result[] }) {
  const overall = scoreOf(results)

  return (
    <section className="scoreboard">
      <h2>Your score</h2>
      <p>
        {overall.total === 0
          ? 'Answer a question to start your score.'
          : `${overall.correct} of ${overall.total} correct (${formatAccuracy(overall)})`}
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Topic</th>
            <th scope="col">Correct</th>
            <th scope="col">Accuracy</th>
          </tr>
        </thead>
        <tbody>
          {topics.map((topic) => {
            const score = scoreOf(results.filter((result) => result.topic === topic))
            return (
              <tr key={topic}>
                <th scope="row">{TOPIC_NAMES[topic]}</th>
                <td>
                  {score.correct} of {score.total}
                </td>
                <td>{formatAccuracy(score)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
