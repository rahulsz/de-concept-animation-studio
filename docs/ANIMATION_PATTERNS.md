# Animation Patterns & Motion Verification Rules

Why static explainers feel dead — and how this studio guarantees continuous, purposeful whiteboard motion:

1. **No Frozen Screens (`max_static <= 3.0s`):**
   - `scripts/motion_check.py` samples rendered MP4 content (`y=95..905`) at `10 fps`. Any shot with > `3.0s` of near-zero pixel change fails the gate.
   - Keep visual causality moving throughout each 8–14s shot: packet streams, camera pans, progress meters, progressive bar growth, line-by-line code spotlight sweeps, or staggered card pops.

2. **Purposeful Motion Over Idle Bobbing:**
   - Avoid endless floating/pulsing loops that distract viewers. Use **conceptual verbs**:
     - *Collision / Backpressure:* `DrawPathArrow` packet hits wall at `bounceAtProgress: 0.9` + `DrawCrossX` + `CameraRig` `shakes`.
     - *Deduplication / Filtering:* `MovingCard` enters funnel -> `strikeAt` red strikethrough -> `collapseAt` shrinks duplicates vertically.
     - *Schema / Flag State Change:* `FlipBadge3D` rotates `180°` in X (`true -> false`, `_staging -> _SUCCESS`).
     - *Pruning / Isolation:* `ColumnarBlockLayout` dims cold `Row Group`s to `0.25` opacity (`SKIP (0B)`), while the target block highlights green.

3. **Camera Choreography (`CameraRig`):**
   - Open zoomed into the primary problem node (`zoom ~1.10–1.16`), pan smoothly (`Easing.inOut(Easing.cubic)`) across the solution path, and pull back (`zoom ~0.98–1.00`) to reveal the full architecture cleanly.
   - Keep primary diagrams between `y = 140` and `y = 830` inside world coordinates `(0..1920)` at final pull-back so top shot pills (`y < 85`) and bottom subtitles (`y > 900`) never collide.

4. **Safe Audio & Deterministic Rendering:**
   - Remotion rules (`@remotion/eslint-config-flat`) forbid `Math.random()` or React state timers during renders — compute every coordinate and opacity purely from `useCurrentFrame()` + `scene.cues`.
   - Always run `npm run lint` (`eslint src && tsc`) before rendering, and visually inspect exported `25% / 55% / 85%` strips from `motion_check.py --keyframes-out`.
