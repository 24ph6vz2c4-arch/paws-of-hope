# Verification before deployment

## Automated

- Run tests/check_project.py against the clean working tree to check local references, modules and the current save key.
- Run Node syntax checks and all unit tests: node --test tests/*.test.mjs.
- Validate backup recovery, storage failures, simultaneous-tab writes and portable JSON saves.
- During the cleanup, reconstruct the original HTML and engine from the extracted styles/data verbatim and compare bytes.
- Compare Git blob IDs for all unchanged gameplay, audio, assets and controls against the original archive commit.

## Manual (desktop browser and iPhone Safari)

Serve at a fresh local URL or isolated preview; do not overwrite a real player's save.
1. Open index.html with internet: main menu, 3D world, camera, walking, touch joystick, weather, day/night.
2. Start a fresh game: rescue, feed, water, clean, vet, day advance, adoption.
3. Load a backup of an existing v1.24/v1.26 save. Confirm shelter state and progress survive reload.
4. Scooby: follows keeper, stops, animates, interacts.
5. Bruno: first and later quiet visits, posture, timing, approach and adopter choice.
6. Clinic: all four examinations, history, budget/time cost; close/reopen without state loss.
7. Existing audio: start/stop, volume sliders, ambient and clinic effects after browser interaction.
8. Check Polish/English, donations/support links and the join page link back to index.html.
9. Open saved-game tools: export a file, import it, restore a previous copy. Confirm invalid files do not replace progress; test saving with storage blocked.
10. Check console and network panel for missing assets/modules or WebGL errors; check memory and frame rate on a phone.

Do not deploy the cleanup to main until these runtime tests are passed. CSS/data extraction preserves payloads, but CDN/WebGL and mobile behaviour need a real-device check.
