# Agent Run Panel — JcurveIQ Take-Home

A React component that shows a live agent run unfolding in real time, built for the JcurveIQ Frontend Engineer assessment.

## Stack

- **React** (hooks, functional components)
- **Tailwind CSS v3** for all styling
- **Vite** for dev server and build
- No pre-built UI component libraries

## Running Locally

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Switching Fixtures

From the **idle state**, click either:

- **▶ Run success fixture** — full happy path: sequential task, parallel group, retry/cancel sequence, synthesis, final output
- **▶ Run error fixture** — run that fails mid-flight with run_error, some tasks complete, one in flight

Once a run is active, the **▶ Success** and **▶ Error** buttons in the top bar restart with either fixture. **✕ Reset** returns to idle.

## Project Structure

```
/
├── src/
│   ├── components/
│   │   ├── AgentRunPanel.jsx   — top-level orchestrator
│   │   ├── RunHeader.jsx       — query, status, elapsed time, coordinator thoughts
│   │   ├── TaskList.jsx        — renders ordered task stream
│   │   ├── TaskCard.jsx        — single task with all state transitions
│   │   ├── ParallelGroup.jsx   — grid layout for parallel task sets
│   │   ├── FinalOutput.jsx     — prominent result display
│   │   ├── ErrorBanner.jsx     — run_error display
│   │   ├── IdleState.jsx       — empty state with fixture launchers
│   │   ├── StatusBadge.jsx     — reusable status pill
│   │   └── ToolCallRow.jsx     — tool call + result row
│   ├── hooks/
│   │   └── useAgentRun.js      — reducer-based state machine
│   └── index.css
├── mock/
│   ├── fixtures/
│   │   ├── run_success.json
│   │   └── run_error.json
│   └── emitter.js              — setTimeout-driven event replay
├── DECISIONS.md
└── README.md
```

## Known Gaps

- No ARIA live regions — screen readers won't announce new tasks as they arrive
- No run history — state resets on each new fixture start
- Mobile parallel group bracket could be improved to a top-bracket on narrow screens
- Quality score has no tooltip explaining the 0.0–1.0 scale

## Submission Note

The hardest state to make legible: cancelled in a parallel group context. When t_004 goes running → failed → running → cancelled, an analyst watching in real time sees three transitions in a card that ultimately stops. The teal "Sufficient data" label and the cancellation message callout do the work of reassuring them this was intentional.

One schema change: add retry_count to task_update events. Currently the frontend infers retries by tracking failed → running transitions. A first-class retry_count field would make this unambiguous and remove the failureHistory bookkeeping in the reducer.
