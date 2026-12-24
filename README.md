# Paws of Hope / Łapy Nadziei

A free animal shelter simulator helping real animals in need. Zero personal profit.

**Development build: 1.40 (Shelter Explorer).** Based on 1.39 Tomorrow Preview.

## Run

Open the repository's `index.html` through GitHub Pages or a local HTTP server (not `file://`):

```bash
python3 -m http.server 8000
```

Open http://localhost:8000/. The HTML starts the existing game in an iframe. Three.js 0.160.0 is loaded from jsDelivr; offline 3D rendering is not supported. The existing save key and legacy migration remain compatible. Save recovery tools are in the main menu.

## Project map

| Path | Responsibility |
| --- | --- |
| `index.html`, `js/loader.js` | Entry point, loads the game |
| `game.html`, `css/` | Game UI and presentation, in original stylesheet order |
| `js/engine.mjs`, `js/art-pass.mjs` | Three.js world, rendering and animations |
| `js/dog-behavior.mjs` | Resident intentions, local movement bounds, avoidance and activity labels |
| `js/dog-motion.mjs` | Distance-driven gait, reactions, toy trajectory and fetch transitions |
| `js/data/` | Existing embedded world geometry, textures and environment data |
| `js/gameplay.js`, `js/save.js` | Shelter simulation, local save validation and recovery |
| `js/bruno-visit.mjs` | Bruno's quiet visit poses |
| `js/clinic.js`, `js/clinic.css`, `js/clinic-audio.js` | Veterinary clinic |
| `js/audio.js`, `js/audio-assets.js` | Existing sound system and assets |
| `js/input.js`, `js/language.js` | Input and translations |
| `assets/`, `paws-icon.png` | Original models, textures, sounds and icon |
| `tools/` | Original asset generators (Python, run from their existing path) |
| `about.html` | Join/support the project |
| `docs/`, `tests/` | Archive map, verification and development notes |

## Development

Do not rename the live HTML entry point or copy the game into numbered directories. Use Git branches and tags. Do not run old builds under the same origin with the same save key: browser localStorage is origin-wide.

Preserve the active save key `paws-3d-test-v124` and its previous-version fallback. Test an existing save as well as a fresh game after every change.

```bash
python3 tests/check_project.py
node --test tests/*.test.mjs
```

Before deploying, follow [the manual test checklist](docs/TESTING.md). See [archive notes](docs/ARCHIVE.md) and [CHANGELOG](CHANGELOG.md). Existing art/audio attribution is retained in game.html and assets/audio/clinic/credits.txt.

## Save protection (1.27)

The current save remains at `paws-3d-test-v124`. Each changed, valid save first preserves the previous valid state as `.backup`. Recovery tries that backup before legacy keys; an unreadable current save is retained at `.damaged` before replacement, or left untouched if storage refuses the operation. Only one previous automatic backup and one damaged snapshot are retained. The menu supports manual JSON export/import and restoration of the previous backup, with confirmation before replacing progress. A storage error or conflicting tab displays a warning; export before reloading. The save is still local, not cloud-synchronized. Never rely on browser storage alone.

## Living Dogs (1.28)

Resident dogs choose visual routines based on hunger, thirst, health, comfort, personality and trust. Playful dogs move more, curious dogs explore/sniff, shy dogs seek space near the keeper, trusted dogs approach, and compatible dogs in the same kennel sometimes socialize. Low-health and special-care residents rest or move gently. Their activity is visible in the selected dog's card and near-player prompt. Bruno's quiet visit and explicit player care take precedence. No autonomous action changes money, time, stats or saves. The controller uses local obstacle and neighbor avoidance inside the assigned enclosure, not general-purpose pathfinding. All intentions are transient and regenerated on reload/import.

## Play & Bond (1.29)

The orange-ball action lets Scooby play fetch in an open area when he is close to the keeper. The ball follows a throw arc, Scooby chases, carries it at his animated muzzle and returns. Stop cancels play; opening the menu/clinic, replacing a save or a failed route also safely cancels it. Fetch is free, optional and transient; it does not change shelter stats. Resident and companion gaits are driven by actual travel with a four-beat walk / diagonal trot blend. Petting, excitement, caution and rest influence the existing rig. Bruno's quiet pose still takes precedence. The new toy is procedural original geometry, not an external 3D asset; fetch uses local steering rather than full navigation/pathfinding.

## Shelter Expansion (1.30)

120 virtual zł and 2 time points unlock a fourth kennel and two garden stations, increasing total capacity from six to eight. Existing saves load without an upgrade. Export before downgrading: older builds cannot load more than six dogs.

## Comfort & Enrichment (1.31)

Optional investments: comfort bedding (65 virtual zł, 1 time point) reduces daily special-dog comfort loss to 7, and enrichment yard (80 virtual zł, 2 time points) adds 5 trust points to walks. Both have visible scenery and persist in saves. No changes without purchase.

## Shelter Operations (1.32)

See a live forecast for the next morning, including virtual support, adoption bonus, facility and resident costs, emergency aid and available time. The previous seven morning settlements survive reload. A care coordinator costs 100 virtual zł and 2 time points to hire, then 6 zł per day for 2 more time points each morning. This report is not a full transaction ledger; it covers the morning settlement only.

## Care Overview (1.33)

Resident filtering by urgent needs or care-garden residency with per-dog need counts and accessible selected-state feedback. The filter is a temporary view only: it never changes the save or pets’ needs.

## Daily Care Goals (1.34)

Two optional daily virtual support goals reward hydration and hygiene across all current residents; each can be claimed once per in-game day. Empty shelters cannot claim rewards. Eco graphics use a lower render scale to reduce software-rendered and mobile load.

## Food Supplies (1.35)

Purchase five virtual food portions for 30 zł and one time point, up to 30 portions. Feeding consumes one portion instead of the usual 8 zł when in stock. Task estimates account for available portions; no new recurring cost.

## Adoption Readiness (1.36)

The dog card now explains every existing adoption readiness requirement, including the individual comfort and health thresholds for special-care dogs. Existing adoption rules and Bruno’s family-matching story are unchanged.

## Happy Tails Album (1.37)

A local, bounded album records real in-game adoptions from this version onwards, including the resident’s breed, adoption day and length of stay. Older lifetime adoption totals are preserved rather than inventing missing records. The album is fictional game progress, not real-world reports.

## Find a Resident (1.38)

Find any resident from its dog card. A named marker and camera-relative direction/distance guide the keeper through the 3D world without teleporting or changing progress. The guide is cancellable and clears when the target disappears or the save changes.

## Tomorrow Preview (1.39)

The next-day preview lists residents whose health would decline if the day ended now. The actual day advancement uses exactly the same deterministic care-decay calculation, including chronic-care and bedding effects. The preview is advisory and does not change progress.

## Shelter Explorer (1.40)

Release-candidate consolidation: a compact, keyboard-accessible section jump menu, concise in-game care guidance, shared save compatibility documentation, plus cumulative browser regression on desktop Chromium, mobile Chromium and mobile WebKit. Existing public main is not changed.

### Save and testing notes

- Before switching to an older branch, export your save. New fields and upgrades may not be accepted by older validation code; do not overwrite a newer save with an older build.
- The new build accepts existing validated saves; new goals, stock and album fields are optional for old saves.
- All money is virtual. The album is fictional game history, not real-world adoption tracking.
- CI exercises supported Eco graphics mode after checking Auto boot, with existing audio muted. Physical iPhone performance/audio must still be checked before production release.
