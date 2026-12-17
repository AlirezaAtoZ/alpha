# Project Alpha — Technical design

## Constraints
TypeScript, Phaser, Vite, PWA; Android/iOS browser compatibility, installable, offline gameplay, touch-first, target smooth 60 FPS, small download, local score/settings persistence. No backend unless explicitly required. Capacitor only if native distribution becomes necessary. Prefer simple maintainable implementation.

## Proposed architecture
Phaser Arcade Physics, logical 480 × 640 (3:4) playfield. Fit using min(viewportWidth/480, viewportHeight/640); center active area, fill unused space with matching decorative background. Keep collisions, obstacle spawning and HUD in logical coordinates; handle safe areas and resize/orientation changes. Decorative extension accepts flight input but is not part of the collision area. Pointer input must not trigger boosts when pressing UI controls.

Suggested structure:
```
src/main.ts
src/config.ts
src/scenes/BootScene.ts
src/scenes/MenuScene.ts
src/scenes/GameScene.ts
src/objects/Player.ts
src/objects/Obstacle.ts
src/storage.ts
public/assets/
index.html
vite.config.ts
```
Use a simple run state (ready, playing, paused, game over); no ECS or external state manager. Recycle obstacle pairs and particles; use small texture atlases when final assets arrive.

## Provisional physics configuration
User screenshot REF_06 supersedes earlier assistant defaults for initial testing:

| Parameter | Value |
|---|---:|
| Gravity | 600 px/s² |
| Initial / maximum boost velocity | -180 / -500 px/s |
| Maximum hold | 1 s |
| Initial horizontal world speed | 170 px/s |
| Gap height | 296 px |
| Logical playfield | 480 × 640 px |
| Obstacle spacing | 320 px (earlier proposal) |
| Speed cap | 200 px/s (earlier proposal, revisit) |

Historical pre-hold single-tap rise = 500²/(2×600) ≈ 208.3 px; return to starting height ≈ 1.67 s, ignoring collisions and subsequent taps. Gap ≈ 46.25% of height. Large boost may make small corrections difficult; test before finalizing. Do not reuse the old 120 px/s speed curve unchanged; propose interpolation from 170 to 200 over 2000 m pending playtest. Define px-to-meter conversion explicitly before finalizing scene distances; distance accumulates from world movement × elapsed simulation time, not frame count.

Use immediate minimum velocity on press, ramp to maximum during hold. Fuel is charged as max(10%, elapsed hold × 100%/s), capped by available fuel. Require 10% to start; stop at depletion or one second; refill only after release and 200 ms delay at 100% per 1.5 s. Pause freezes fuel timing; retry starts full. Issue #1 tracks full-burst travel tuning. Visual exhaust duration can interpolate from ~80 ms high to ~350 ms low (proposed); no extra thrust unless approved. Use delta-time-based distance, particle timing and difficulty. Hitbox excludes cape/exhaust. Generate reachable gap centers; prevent overlapping obstacles and unfair recovery. Pause simulation on visibility loss; avoid large catch-up deltas on resume.

## Persistence and PWA
Use versioned localStorage JSON for best distance and settings; tolerate missing/corrupt data and storage failures. Lifetime distance/furthest scene optional. Add manifest, icons and service worker after core gameplay; precache app shell and required assets, handle updates without interrupting active runs, deploy over HTTPS. Test offline after first successful load, browser installation and iOS/Android behavior. No external runtime dependency required for gameplay.

## Implementation sequence
1. Initialize Phaser/Vite/TypeScript and placeholder art.
2. Implement scaling, input, physics, obstacles and collision/health.
3. Add distance, speed curve, scene transitions and heart recovery.
4. Add basic menus, local best and settings; playtest on mobile.
5. Produce/integrate approved art, animation and audio.
6. Add PWA, test offline/install/performance, deploy.

## Open decisions
Heart pickup vs automatic grant; exact scene sequence and length; distance scale; final collision recovery; speed cap/curve; hitbox size; sound and branding. Parameters are not playtested. Prototype implementation is on phase-2/prototype; values remain subject to playtesting.
