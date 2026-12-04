# Motion and delivery

## Art direction and timing

Use separate compositions for square and wide. The starter uses 1080 × 1080 and 1200 × 600. Its shapes have separately editable centers, excursions, dimensions, and phase offsets. Adjust path crossing points directly when the request is for more movement on text. Moving an accent faster does not bring it over the typography.

For an oil-in-water feel, try a 10–14 second loop with gradual acceleration, low-amplitude rotation and deformation, and phase offsets between shapes. Keep position and its rate of change continuous through the wrap. Avoid synchronized wobble or a flip at the end. Use elapsed time for playback and an explicit normalized phase for export. Sample i/N for frames 0 through N−1 so the identical endpoint does not appear twice.

Check representative frames throughout the loop at the final viewport and at a mobile size. Scrub densely around crossings. Confirm the last-to-first transition resembles adjacent frames and that the type remains legible over time. Make the live preview pauseable. The starter is paused on load.

## Starter and export

Open assets/starter/index.html in a modern browser. The demo exposes a figure with a canvas and a ready flag, plus window.renderPhase(t) for deterministic capture.

- Query parameters include format=square or format=wide, scene=white or scene=room for isolated material proofs, glass=off for comparison, and proof to hide controls. The default scene includes typography.
- The example is editable through demo.js for copy and layout, glass.js for profiles, paths and optics, and room.js for the procedural architectural background. Keep source imagery same-origin or CORS-enabled if replacing the background, since Canvas pixel reads require an origin-clean canvas.
- Export requires Python 3, Playwright with its Chromium browser installed, and FFmpeg on PATH. An existing Chrome or Edge installation can be selected with --channel chrome or --channel msedge.
- Example from the skill folder:

      python scripts/export_loop.py assets/starter/index.html square glass-square.gif
      python scripts/export_loop.py assets/starter/index.html wide glass-wide.gif --format video

The exporter takes a local HTML file, waits for the demo contract, then captures the figure. Use --width to produce smaller previews. It encodes GIF with a shared palette or MP4 with H.264. Set the duration to match live playback when adapting it. Check dimensions, total duration, playback, and file size against the target channel. GIF uses an indexed palette and can show banding or weigh much more than video. For an email placement, check the intended clients and provide a still first frame or a matching static asset when needed.
