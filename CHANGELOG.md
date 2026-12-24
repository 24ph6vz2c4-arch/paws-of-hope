# Changelog

## 1.40 — Shelter Explorer (development)

- Quick section navigation and accessible focus in the management panel.
- Short in-game guidance for prioritizing needs, finding dogs, handling supplies and planning the next day.
- Cumulative save reload and actual stocked feeding through physical 3D movement.
- Document forward-only save changes and separate production deployment from development.

## 1.39 — Tomorrow Preview (development)

- Next-morning health forecast with per-dog projected stats.
- Shared deterministic forecast/advance rules; preserve existing day and finance mechanics.
- Advisory warning only; no forced confirmations or extra charges.

## 1.38 — Find a Resident (development)

- Locate every resident, not only Bruno.
- Live camera-relative arrow and distance to the resident; no teleportation.
- Dismissal, save replacement, adoption and menu transitions clear stale markers.

## 1.37 — Happy Tails Album (development)

- Keep up to 30 most recent in-game adoption records, including Bruno if adopted.
- Show the elapsed days since a dog went to their virtual home; retain the lifetime adoption count.
- Validate record IDs, dates, duplicates and resident consistency on import.

## 1.36 — Adoption Readiness (development)

- Adoption checklist with actual values, thresholds and unmet requirements.
- One shared readiness predicate for the checklist and adoption action; no eligibility changes.
- Permanent care remains an equally valid choice.

## 1.35 — Food Supplies (development)

- Bulk food supplies, 5 portions for 30 virtual zł and one time point, capped at 30.
- All feeding controls, task cost estimates and save validation use shared stock rules.
- Free care remains available when the budget is temporarily negative.

## 1.34 — Daily Care Goals (development)

- Daily hydration and hygiene goals, each rewarding 10 virtual zł once per in-game day.
- Keep existing day advancement and economy unchanged unless a completed goal is claimed.
- Lower Eco rendering scale and allow more time for cumulative desktop CI.

## 1.33 — Care Overview (development)

- Filter the resident roster by urgent care or care garden; show per-dog need counts.
- Urgent view sorts by priority, preserving the existing admission order in the full list.
- Accessible selection feedback; changing the filter never changes saved progress.

## 1.32 — Shelter Operations (development)

- Live next-morning budget and time forecast, with up to seven previous settlements.
- Optional care coordinator adds two time points every morning at a recurring virtual cost of six zł.
- Preserve the original unupgraded economy and explicit day advancement.

## 1.31 — Comfort & Enrichment (development)

- Purchase better bedding or a dedicated enrichment yard with visible scenery and lasting effects.
- Special-resident comfort loss decreases from 12 to 7 per day with bedding; walks add 5 trust with the yard.
- Existing behavior and costs are unchanged until an upgrade is purchased.

## 1.30 — Shelter Expansion (development)

- Purchase a fourth kennel and two garden care stations with 120 virtual zł and 2 time points.
- Capacity, admission guards, saved upgrades, physical homes and dog behavior share the same rules.
- Older builds cannot read expanded saves with more than six dogs; export before downgrading.

## 1.29 — Play & Bond (development)

- Optional Scooby fetch interaction with a visible ball, throw arc, chase, muzzle carry, return and cancellation.
- Distance-driven four-beat walk / diagonal trot blend and smoother joy, caution, rest and petting expressions.
- Scooby receives a dedicated pet gesture; compact mobile action grid avoids the joystick.
- Keep shelter economy, save format, clinical care and Bruno quiet visits intact.
- Unit and actual browser-scene tests for motion and fetch.

## 1.28 — Living Dogs (development)

- Needs-driven visual intentions, five personality routines, trust-based greetings and retreat, local social behavior.
- Local avoidance and enclosure boundaries; display current activity in the dog card and near-player prompt.
- Bowl care animates only at the bowl and has time to reach it. Clear transient behavior on save replacement and rebuild changed breed models.
- Keep existing saves, costs, care, clinic and Bruno story unchanged.
- Add unit and browser regression coverage for resident behavior.

## 1.27 — Safe Haven (development)

- Validated save loading, previous-state backup, damaged-save recovery and legacy migration.
- Manual JSON export/import and restore action; warn about storage failure and simultaneous tab changes.
- Pause 3D rendering when the document is hidden.
- Expanded automated save tests and browser regression coverage.

## 1.26 — repository cleanup (proposed)

- Preserve the original gameplay, Scooby/Bruno, clinic, audio scripts, save keys and assets.
- Keep a single active game entry point; retain all historical builds at the archived Git commit.
- Extract the four inline stylesheets in their original cascade order to css/.
- Extract the large immutable graphical data literals from engine.mjs to js/data/ without changing the source values.
- Repair the two outdated game links on the join page (about.html).
- Keep generator scripts under tools/ and remove their byte-identical root duplicates.
- Add a project guide, archive index, static checks and Bruno pose tests.

This is a structural cleanup, not a feature release. Full 3D and iPhone Safari testing is still required before deploying.

## 1.26 — Shelter Sounds

Field recordings, shelter bark updates, clinic sounds; shares the v1.24 save key.

## 1.24 — Veterinary Clinic

Four fictional examinations, clinical history and separate save key with v1.23 migration.

## 1.23 — Bruno

Improved quiet visit and approach animations.

## 1.22 — Scooby

New model, stepping and companion behaviour.

## 1.21 / 1.20 / 1.19 / 1.18

Restored classic courtyard / alternate premium courtyard / Premium Art Pass / Painterly World.
