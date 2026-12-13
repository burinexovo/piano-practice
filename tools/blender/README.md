# Right-hand C major

Run from the project root with Blender 5.3.1 and FFmpeg. Choose an empty output directory.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/blender/lesson.py -- /tmp/piano-frames
ffmpeg -i /tmp/piano-frames/%d.png -q:v 2 -start_number 0 assets/lesson/%d.jpg
python3 scripts/build.py
```

The animation uses C4–C5 with 1 2 3 1 2 3 4 5. Inspect the eight images before replacing existing assets. The optional local skill and stdio MCP in this directory are for authoring only. The site has no Blender or MCP runtime dependency.
