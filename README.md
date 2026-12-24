# Paws of Hope / Łapy Nadziei

A free animal shelter simulator helping real animals in need. Zero personal profit.

**Active build: 1.26 (Shelter Sounds), repository cleanup.** No new gameplay version is claimed.

## Run

Open the repository's `index.html` through GitHub Pages or a local HTTP server (not `file://`):

```bash
python3 -m http.server 8000
```

Open http://localhost:8000/. The HTML starts the existing game in an iframe. Three.js 0.160.0 is loaded from jsDelivr; offline 3D rendering is not supported. The Polish/English interface and the previous save remain unchanged.

## Project map

| Path | Responsibility |
| --- | --- |
| `index.html`, `js/loader.js` | Entry point, loads the game |
| `game.html`, `css/` | Game UI and presentation, in original stylesheet order |
| `js/engine.mjs`, `js/art-pass.mjs` | Three.js world, rendering and animations |
| `js/data/` | Existing embedded world geometry, textures and environment data |
| `js/gameplay.js` | Shelter simulation and saved progress |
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
node --test tests/bruno.test.mjs
```

Before deploying, follow [the manual test checklist](docs/TESTING.md). See [archive notes](docs/ARCHIVE.md) and [CHANGELOG](CHANGELOG.md). Existing art/audio attribution is retained in game.html and assets/audio/clinic/credits.txt.
