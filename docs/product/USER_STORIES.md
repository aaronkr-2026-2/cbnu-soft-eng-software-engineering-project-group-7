# Stories and acceptance checks
IDs US-01 through US-05 follow the root README. Source review identifies existing flows. See the current verification record in [Testing](../guides/TESTING.md).

| Story | Scenario | User story | Acceptance check | Feature / backlog |
|---|---|---|---|---|
| US-01 | C1 | As a teacher I want to draft a class so I can check it first. | A saved draft retains date, time and capacity and stays out of the student schedule. | F1, F2 |
| US-02 | C1 | As a teacher I want to publish a checked draft so learners can book it. | Publishing makes the same class visible to learners. | F1 |
| US-03 | C2 | As a learner I want to see class level, time and seats so I can choose. | Published classes show the relevant details and unavailable seats are distinguishable. | F3, F4 |
| US-04 | C2 | As a learner I want a clear booking result so I know whether to attend. | A valid booking appears once. A duplicate or full-class request produces a clear result. | F5, F6 |
| US-05 | C1 | As a teacher I want a roster so I can prepare for the students attending. | A successful registration appears under the correct class. | F7 |
| US-06 | C2 | As a learner I want the final seat allocated once so I can trust confirmation. | Two simultaneous requests for one seat yield exactly one confirmed booking and one full-class response. | F4, F6 · [W5-A](https://github.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-7/issues/2) |
| US-07 | C3 | As a setup assistant I want draft-only access so I can prepare a class for approval. | Assistant can save a draft. Server restricts publication and roster access to the teacher. | F8 · [W5-B](https://github.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-7/issues/3) |

### US-04 refinement candidate from simulated feedback

As a learner, I want to reopen my booking confirmation so I can check which class I booked and when to attend. Proposed acceptance check: after closing the confirmation and returning later, the learner can retrieve the booked class name, date and start time. Status: local browser confirmation receipts are implemented; interview validation and synchronized account history remain pending.
