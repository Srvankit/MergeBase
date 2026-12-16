# Content and progress · edition 1

The catalogue contains eight paths, twenty-four modules and forty-eight original lessons. Five beginner paths cover open-source foundations, Git and review, accessible interfaces, testing and CI, and technical communication. Three intermediate paths cover debugging, reliable clients and data handling. Stable path IDs are open, git, ui, test, docs, debug, api and data. Each has three ordered modules of two lessons. For example open-1-2 identifies the second lesson in the first module. Published identifiers must remain stable when ordering changes.

Each lesson includes a concept, a static example, a decision and a practical prompt. The reader supports copying, a contents strip and adjacent lesson navigation. An example can be plain text or pseudocode. No snippet runs. Estimates of 20 minutes per module and 60 per path are illustrative. There is no time-on-task metric.

## Provisional completion policy

Enrollment requires explicit action. Reading and scrolling do not count. Starting a lesson is optional. Marking it complete records a self-report once per edition. An enrolled learner can take a check before completing the lessons. The module still needs both completion events and any passed module attempt. Recommended ordering creates no hard dependencies. An optional practice check cannot substitute for required work.

Each path has nine required steps, six lessons and three distinct passed checks. Module progress counts two lessons and one check. Overall progress floors 100 times completed steps divided by required steps. Only a valid, enrolled path with all required modules complete can display 100%. Empty and invalid modules never qualify. A later failed retake preserves previous success. Repeated enrollment, starts and completion commands are idempotent. A change of edition requires an explicit policy on carrying older evidence forward. No such carry-forward is inferred.

See [assessments](ASSESSMENT_ENGINE_ARCHITECTURE.md) and [evidence](LEARNING_EVIDENCE_AND_READINESS.md).
## Final content review

Reviewed all 48 concept, example and exercise combinations across the eight paths. The review checked issue scope, workflow and review continuity, keyboard interaction, tests and CI, technical communication, diagnosis, retry semantics and stable data ordering. No lesson requires repository access or submission of credentials. Static examples include illustrative snippets and pseudocode. They were reviewed without executing educational commands.

Clarified branch creation at the current commit, the exclusion of untracked content from ordinary diffs, safe retry conditions and the fixed dataset assumption for pagination. Reference checks covered [Git switch](https://git-scm.com/docs/git-switch), [Git diff](https://git-scm.com/docs/git-diff), [dialog focus](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [HTTP idempotence](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) and [PostgreSQL row comparison](https://www.postgresql.org/docs/current/functions-comparisons.html).

The audit verified zero, one, eight and nine steps as 0%, 11%, 88% and 100%. A check passed before either lesson is one step. Duplicate passes add no steps. Invalid module or path structure cannot earn completion.
