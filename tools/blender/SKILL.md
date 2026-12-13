---
name: blender-piano
description: Build and inspect local Blender piano keyboard teaching animations for scale fingerings, thumb under, and note transitions. Use for Blender piano lessons and their rendered assets.
---

Use the blender-piano MCP tool blender_version to check the installation.
Use render_c_major to create a new scene and numbered PNGs in Movies/Piano Studio.
The server runs headless, without attaching to the active Blender window.
For other exercises, copy lesson.py to the project and adapt it to the score. Run
blender -b --factory-startup --python-exit-code 1 -P lesson.py -- OUTPUT
with a fresh output directory. The bundled example uses eight white keys at
18 frames per key, 24 fps. Confirm the 3 to 1 transition on E4 to F4 and the
five black key positions. Inspect rendered frames before publishing.
Never infer fingerings from pitch alone. Keep left and right fingering arrays
separate, and align MIDI, visible note names, and frame indices.
