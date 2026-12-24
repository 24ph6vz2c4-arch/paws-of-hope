# Verification before deployment

## Automated

- Run tests/check_project.py against the clean working tree to check local references, modules and the current save key.
- Run Node syntax checks and all unit tests: node --test tests/*.test.mjs.
- Validate backup recovery, storage failures, simultaneous-tab writes and portable JSON saves.
- Validate gait phases, emotional reaction interpolation, toy path selection, fetch completion and cancellation.
- Validate resident priorities, personality routines, local bounds, avoidance and real 3D scene activity without autonomous save mutations.
- During the cleanup, reconstruct the original HTML and engine from the extracted styles/data verbatim and compare bytes.
- Compare Git blob IDs for all unchanged gameplay, audio, assets and controls against the original archive commit.

## Manual (desktop browser and iPhone Safari)

Serve at a fresh local URL or isolated preview; do not overwrite a real player's save.
1. Open index.html with internet: main menu, 3D world, camera, walking, touch joystick, weather, day/night.
2. Start a fresh game: rescue, feed, water, clean, vet, day advance, adoption.
3. Observe different dog personalities, approach a shy dog and a trusted dog, then offer food or water. Check the live activity label and bowl animation.
4. Load a backup of an existing v1.24/v1.26 save. Confirm shelter state and progress survive reload.
5. Scooby: follows keeper, stops, animates, receives a pet, and plays fetch in an open area. Cancel mid-throw, repeat, open the menu during play, and confirm the toy disappears without altering the save.
6. Bruno: first and later quiet visits, posture, timing, approach and adopter choice.
7. Clinic: all four examinations, history, budget/time cost; close/reopen without state loss.
8. Existing audio: start/stop, volume sliders, ambient and clinic effects after browser interaction.
9. Check Polish/English, donations/support links and the join page link back to index.html.
10. Open saved-game tools: export a file, import it, restore a previous copy. Confirm invalid files do not replace progress; test saving with storage blocked.
11. Check console and network panel for missing assets/modules or WebGL errors; check memory and frame rate on a phone.

Do not deploy the cleanup to main until these runtime tests are passed. CSS/data extraction preserves payloads, but CDN/WebGL and mobile behaviour need a real-device check.
