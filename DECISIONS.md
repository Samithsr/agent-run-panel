# DECISIONS.md — Agent Run Panel

## 1. Agent Thoughts

**Decision:** Agent thoughts are hidden by default and revealed on demand via a collapsible toggle.

Coordinator-level thoughts appear as a toggle in the run header ("Coordinator thoughts (N)"). Task-level thoughts — emitted by agents like t_005 before synthesis — appear as a toggle within the expanded task card. Neither is shown by default.

**Why:** The primary user is a financial analyst who wants to know *what the system found*, not *how it reasoned about finding it*. Thoughts are scaffolding — surfacing them by default adds cognitive noise for the main use case. However, they carry real signal when something looks wrong or surprising, so hiding them entirely would be paternalistic. The toggle pattern respects both audiences: an analyst who trusts the output skips them entirely; a sceptical analyst or engineer clicks to audit the reasoning.

**What would make me reconsider:** If user research showed analysts frequently opening the thoughts panel to validate findings, I'd promote it — perhaps showing a single-line summary of the most recent thought inline, with the full log on demand. I'd also reconsider if we added a "debug mode" toggle at the app level, which could flip the default open.

---

## 2. Parallel Task Layout

**Decision:** Parallel tasks sharing a `parallel_group` are rendered in a CSS Grid block (up to 3 columns on large screens, 1 column on mobile), preceded by a left-bracket vertical line and a "parallel group" label.

The key challenge is communicating simultaneity in a top-to-bottom DOM order. A horizontal layout resolves this — three cards side by side unambiguously reads as "these ran at the same time." On narrow screens the grid collapses to a single column with the bracket line maintaining the group identity. The "N/M complete" counter in the group header communicates aggregate progress without requiring the analyst to inspect each card.

**Why this over a timeline or graph:** A gantt-style timeline would be the canonical answer but adds implementation complexity and requires fixed widths that break on variable-length task labels. The card grid is lighter and already familiar to users of kanban-style tools.

**What would make me reconsider:** If the number of parallel tasks regularly exceeded 3 (e.g., 6–8 peer fetches), the grid would feel cramped. At that scale I'd consider a compact table row for parallel tasks and expand on click, rather than full cards.

---

## 3. Partial Outputs (`is_final: false`)

**Decision:** The most recent non-final partial output is shown inline inside the expanded task card with a pulsing "Streaming..." indicator. When a final output arrives (`is_final: true`), it replaces the partial display and the streaming indicator disappears.

Earlier partial outputs (if multiple `is_final: false` events arrive) are silently superseded — only the latest is shown. Final outputs are always kept.

**Why:** Showing every intermediate output as a growing log would create visual churn and make it hard to read the current state of the task. The most recent partial represents the agent's latest thinking; it's directionally useful ("Apple R&D spend: 2019 $16.2B → 2023 $29.9B") without requiring the analyst to sift through superseded fragments. The streaming indicator sets correct expectations: this is live, not final.

**What would make me reconsider:** If partials were more divergent from each other (e.g., an agent changes direction mid-task), showing only the latest would hide that the agent corrected itself. A "show history" link that expands earlier partials would handle this. I'd add it if analysts reported surprise when final outputs differed significantly from what they'd seen streaming.

---

## 4. The `cancelled` Status (reason: `sufficient_data`)

**Decision:** Cancelled tasks with `reason: "sufficient_data"` are displayed with a teal colour scheme, the label **"Sufficient data"**, and the icon `◎` (a filled circle inside a ring — complete but bounded). The task card is rendered at reduced opacity (80%) to visually de-prioritise it relative to completed tasks.

The cancellation message from the event (`"3 of 4 peers fetched. Coordinator proceeding with available data."`) is shown inside a teal-tinted callout box within the card.

**Why positive/neutral, not negative:** This is a deliberate coordinator decision, not an error. Treating it as red/orange would alarm analysts into thinking the analysis is compromised. Teal sits between the neutral grey of "pending" and the green of "complete" — it reads as "done, intentionally, with a reason." The `◎` icon reinforces this: unlike `✓` (fully complete) or `✕` (failed), it signals bounded completion.

**What would make me reconsider:** If analysts regularly misread cancelled tasks as errors — or if the coordinator sometimes cancels tasks for less reassuring reasons — I'd consider a tooltip or expandable explanation section that contextualises the cancellation in plain English relative to the overall run status.

---

## 5. Task Dependency Display

**Decision:** Dependencies are shown as compact inline pills inside each task card, labelled with the task ID. Each pill is coloured by the referenced task's current status (green for complete, teal for cancelled, red for failed, grey for pending/unknown). No dependency graph is drawn.

For the synthesis task `t_005` with `depends_on: ["t_001", "t_002", "t_003"]`, `t_004` is not listed in the dependency array and does not appear. The completed synthesis implicitly resolves any question about the cancelled `t_004` — if the coordinator was confident enough to synthesise, the analyst should be too.

**Why not draw the graph:** A DAG rendering requires significant layout logic (cycle detection, rank assignment, edge routing) and adds visual complexity that most analysts don't need for runs with 5–10 tasks. The inline pill approach answers the practical question ("what did this task wait for?") without the overhead. Status-coded pills also double as a quick check: if a synthesis task shows `t_003: cancelled` in teal rather than red, the analyst can see at a glance that the dependency resolved acceptably.

**What would make me reconsider:** If runs routinely involved 15+ tasks with complex dependency trees, the pill approach would become unreadable. A collapsible dependency graph — perhaps SVG-rendered on demand per task — would be the right upgrade. I'd also reconsider if analysts explicitly asked "why did this task start when it did?" — the graph answers that question more intuitively than status pills.
