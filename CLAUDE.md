# Probability practice site

A personal site for practising probability. The user knows some React and has
solid programming basics, but is new to building, testing and deploying a web
app on their own. Claude writes the code and teaches along the way.

## How to work

- Work in small steps. Before each step, say in 2-3 sentences what we're
  building and why.
- After each step, walk through the key code, name the one concept worth
  remembering, and ask one quick question to check understanding.
- Then stop and wait for the user before the next step.
- Commit after each working step with a clear message.
- Keep it simple: no backend, login or extra libraries unless needed.

## Stack

React, TypeScript, Vite, Vitest. Progress is saved in localStorage.

## Commands

- `npm run dev`: start the local dev server
- `npm test`: run the tests, re-running on changes (`npm test -- --run` for once)
- `npm run build`: type-check and build for production
- `npm run lint`: check for common code problems

## Adding or changing a generator

- List every realistic mistake in `wrongOptions`, ideally three that come out
  too low and three too high. `pickOptions` chooses three for each question.
- Keep the numbers small enough to solve by hand in about 90 seconds. The aim
  is to mirror rapid-fire quant interview tests. `index.test.ts` rejects any
  answer with more than 1000 on the bottom.
- Test it with `expectNoPositionPattern`, so the answer can't be guessed from
  its size.

## Deployment

- Repository: https://github.com/guysree-uiuc/ProbPrac (public)
- Live site: https://guysree-uiuc.github.io/ProbPrac/
- Every push to `main` runs `.github/workflows/deploy.yml`: lint, test, build,
  then deploy. A failure at any point stops the deploy.

## Version 1 plan, in order

- [x] 1. Project setup, with a tour of what each file does.
- [x] 2. A Question type and one generator (dice sums): random parameters,
      exact answer, and wrong options that each match a specific common mistake.
- [x] 3. Tests: check the exact answer against a Monte Carlo simulation, and
      check that all options are distinct.
- [x] 4. Quiz screen: the user types an estimate first, then sees the options,
      then gets an explanation of their specific mistake.
- [x] 5. Four more generators: "at least one", Bayes, card draws, expected
      value. The user writes one of these themselves, and Claude reviews it.
- [x] 6. Score and accuracy by topic.
- [x] 7. Push to GitHub and deploy, with tests running automatically.

Tick a step off in the same commit that completes it.

## Version 2 plan (proposed, the user may reorder or change it)

Goal: harder and more varied questions, like rapid-fire quant tests.

- [x] 8. Binomial: P(X = x) and P(X < x).
- [x] 9. Waiting times: first success on roll n, expected rolls until a six,
      expected flips until two heads in a row, collecting every type.
- [x] 10. Conditional probability: "given at least one is a six", picking
      between a fair and a biased coin, drawing from two urns.
- [x] 11. Expected value puzzles: a die with the option to re-roll, the larger
      of two dice, expected number of matches.
- [x] 12. Counting: committees, arrangements, shared birthdays, nobody gets
      their own hat.
- [x] 13. Random walks and continuous: gambler's ruin, two people meeting,
      breaking a stick.
- [x] 14. Timed mode: 90 seconds per question, and easier numbers in any older
      question that is too slow by hand.
