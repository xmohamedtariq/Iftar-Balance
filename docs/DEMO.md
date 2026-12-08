# IftarBalance product walkthrough

## Reproducible scenario

All example data is fictional. The sample workspace contains 140 available meals, requests for 125 meals, and four available volunteers. In the release verification, the first-feasible comparison allocated 85 meals and the recommendation allocated 125 across four trips, leaving zero requested meals unallocated. This is an illustrative planning comparison (+47.1%), not observed real-world food redistribution or a claim about global performance.

## Suggested four-minute presentation

0:00–0:30 — Introduce the coordination problem: surplus, urgent requests, limited volunteer capacity, time and verified handling windows.

0:30–1:15 — Open the platform and demonstrate the meal supply, meal requests and volunteer records. Show the public website and Arabic option.

1:15–2:15 — Generate the recommendation. Explain the comparison, constraints and geographic view. Review the plan and approve it. Clarify that the map shows entered facility locations and estimated connections.

2:15–3:15 — Demonstrate a disruption: cancel an assignment with a reason, mark a volunteer unavailable, and replan. Dispatch an assignment and record an actual or partial handover. Show that no meals are counted as delivered until confirmation.

3:15–4:00 — Show the impact report, audit history, organization access controls and the next step: a verified charity pilot. Distinguish planned and recorded quantities and label sample data clearly.

## Submission checklist

Publicly accessible HTTPS deployment, source repository, short demo recording, honest feature description and limitations. Check the actual event portal for the current submission requirements and deadlines. Keep private data and credentials out of the repository and recording.

### 3.0 intelligence demonstration

For a fresh sample, open Rescue intelligence and Scenario lab. A hypothetical combined stress scenario (+20% demand, one unavailable highest-capacity volunteer, +5 minutes travel per leg, -10% supply) changes the recommendation from 125 of 125 to 90 of 150 meals, identifying 60 uncovered requests. The scenario does not mutate operational records. Demonstrate a confirmed disruption and revised plan, then show the code-confirmed handover evidence. These are deterministic sample results, not actual meals rescued.
