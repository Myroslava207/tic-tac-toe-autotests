# Test Cases

Concrete cases derived from `TEST_PLAN.md`, one file per feature area. Each
case has an ID, a **priority**, preconditions, numbered steps, and the
expected result.

Defects found while writing and running these cases are tracked separately
in [BUGS.md](BUGS.md), not mixed into the case list below.

**Automated** cases link straight to the `test()` that implements them — the
test title is the case's "expected result" turned into an assertion, so you
can find either from the other. **Exploratory** cases are intentionally not
automated; each says why (see plan §4/§5 for the general policy).

## By feature

| Area | Cases | Automated | Exploratory |
|---|---|---|---|
| [Authentication](test-cases/authentication.md) | A1–A8 | 6 | 2 |
| [Gameplay](test-cases/gameplay.md) | G1–G15 | 11 | 3 |
| [Navigation](test-cases/navigation.md) | N1–N3 | 3 | 0 |
| [Profile](test-cases/profile.md) | PR1–PR4 | 3 | 1 |
| [History](test-cases/history.md) | H1–H4 | 3 | 1 |
| [Settings](test-cases/settings.md) | S1–S5 | 4 | 1 |
| **Total** | **38** | **30** | **8** |

## What "priority" means here

Every case is labeled with one of four priorities. The label always spells
out the word (e.g. *"Priority: Critical (P0)"*) — the short code in
parentheses is only there because it's also what the automated test is
tagged with in code (`@P0`), so you can `grep` for it. You never need to
memorize the codes to read a case.

| Priority | What it means | When it's automated |
|---|---|---|
| 🔴 **Critical** (code: `P0`) | Core user journey or product-defining behavior. If this breaks, the app is unusable, or its results can't be trusted. | Always. Zero tolerance for skipping — this is the smoke suite. |
| 🟠 **High** (code: `P1`) | Important supporting functionality or a data-integrity guarantee (stats, history, error handling on the main flows). App still usable if this breaks, but users hit real friction or bad data. | Always. Runs on every regression pass. |
| 🟡 **Medium** (code: `P2`) | Secondary feature or correctness check. Failure is noticeable but has a workaround or a small blast radius. | Usually — when it's cheap to do so; not release-blocking on its own. |
| ⚪ **Low** (code: `P3`) | Edge case, cosmetic detail, accessibility nice-to-have, or a statistical/flaky-by-nature check. | Rarely — exploratory/manual by default. |

The priority is decided by **user/business impact if the case fails** — not
by how interesting or difficult it was to write.

## Critical path — the must-automate set (Priority: Critical / P0)

This is the subset the take-home's "automate the critical flows" instruction
maps to directly. All six are automated; if any one of these breaks, treat
it as a release blocker.

| ID | Case | Why it's Critical |
|---|---|---|
| A1 | [Register a new display name](test-cases/authentication.md) | The only door into the app — nothing else is reachable without it. |
| A3 | [Log in with an existing name](test-cases/authentication.md) | The other half of the auth gate; returning users depend on it. |
| G1 | [Board starts empty, human moves first](test-cases/gameplay.md) | Baseline sanity check for the core product surface. |
| G2 | [Human move triggers an automatic computer reply](test-cases/gameplay.md) | *This is the product.* A tic-tac-toe app that doesn't let you play tic-tac-toe has no reason to exist. |
| G4 | [A finished game reaches a consistent end state](test-cases/gameplay.md) | If win/draw detection lies, every downstream feature (stats, history) is now reporting fiction. |
| N3 | [Log Out ends the session for good](test-cases/navigation.md) | Security-relevant: a session that silently survives logout is a real data-exposure risk. |

Everything below Critical is either already automated as part of the
standard regression pass (High/most Medium) or deliberately left
exploratory (Low, plus the handful of Medium cases not yet worth the
automation cost) — see each feature file.

## Priority breakdown by area

| Area | 🔴 Critical | 🟠 High | 🟡 Medium | ⚪ Low |
|---|---|---|---|---|
| Authentication | 2 | 2 | 2 | 2 |
| Gameplay | 3 | 6 | 2 | 3 |
| Navigation | 1 | 1 | 1 | 0 |
| Profile | 0 | 1 | 2 | 1 |
| History | 0 | 1 | 1 | 2 |
| Settings | 0 | 0 | 3 | 2 |
| **Total** | **6** | **11** | **11** | **10** |

Every Critical and High case is automated — nothing critical or
high-priority was left to manual/exploratory testing. The exploratory
backlog (8 cases) is entirely Low-priority, plus a small handful of Medium
cases not yet worth the automation cost (none currently — all Medium cases
already have coverage).
