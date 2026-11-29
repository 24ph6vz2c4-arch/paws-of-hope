Paws of Hope v118 – Painterly World Project

Multi-file development build.

New in v118:
- clearer painterly lighting and color grading
- weather toggle (clear / rain / breeze)
- glowing evening windows and lantern mood lights
- richer sky dome and atmospheric world background
- improved terrain presentation and calmer fog

Run game.html via a static web server or GitHub Pages.

Paws of Hope 1.17 – True Character Animation
Open index.html via a local HTTP server or GitHub Pages. Keep all subdirectories.
The standalone HTML embeds GLB files and audio; Three.js is still loaded from CDN.
Original weighted limb rig: assets/models/dog_limb_rig.glb; generator tools/limb_rig.py (numpy).
Dog leg skinning is a three-bone deformation per leg; body/head/human retain joint animation.
Save migration: v117 reads v116, v115 and earlier saves, then uses its own key.
