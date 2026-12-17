# Phase 3 — painterly visual rework

Approved and merged in PR #3. The original reference boards in this repository remain authoritative and unchanged. Generated derivatives use the project-source WebP copies of REF_01–05 supplied by the user; these are not replacements for the reference boards.

## Assets

All production art is local under `public/assets/`, generated with the built-in image generation tool and downsampled/compressed to WebP. No runtime image service or new dependency.

| File | Source direction | Production treatment |
| --- | --- | --- |
| hero.webp | REF_01, REF_02 | Transparent flying character, including red hood/cape, teal hoodie, brown plush fur, sleepy face and large ridged nose. |
| sunset.webp | REF_04, REF_05 | Wide painterly sunset mountain/city panorama, mirrored horizontally for a continuous repeat. |
| rooftops.webp | REF_04, REF_05 | Transparent foreground rooftops, cropped and mirrored for a continuous repeat. |
| stone.webp | REF_04 | Tall transparent mossy stone column, cropped to its silhouette; tile scale keeps the stone block proportions stable. The upper obstacle is vertically flipped. |
| exhaust.webp | REF_02, REF_03 | Transparent warm golden swirl with a narrow right-facing nozzle. |

Generation prompt set (built-in image generation, reference-guided):
- Hero: isolated flying three-quarter right-facing hero; faithfully preserve round brown face, ridged nose, half-lidded eyes, smile, textured fur, teal hoodie, flowing red cape, brass clasp and golden rim light. No text, backdrop or gas.
- Sunset: wide continuous painterly blue-purple/coral sunset, distant mountains, sun, amber city windows and old rooftops, without hero, obstacles, UI or text.
- Rooftops: isolated dark plum tiled roof/facade row with chimneys and amber windows, transparent upper area, consistent edge height.
- Pillar: isolated narrow tall rectangular gray-beige stone column, warm left light, cool right shadow, moss and little ivy; straight sides and flat ends.
- Exhaust: isolated creamy peach/gold painterly spiral cloud, tapered rightward nozzle, billowing left, subtle droplets; no character/fire/text.

## Rendering

A full-viewport noninteractive two-layer scenery element sits behind the transparent 3:4 Phaser canvas. The panorama and near roofs scroll at 5% and 40% of world movement respectively; the distant sky/mountains/city are a single painted panorama, not three separately generated layers. This is a visual implementation choice pending review. Both layers reset on retry and freeze with the simulation. The browser safe-area and fit sizing, margin touch handling, keyboard, pause and restart remain as before. Only the 480 × 640 area has simulated obstacles and player collisions. Obstacles retain 64px width and 296px gaps; decorative art is independent of collision geometry.

The hero uses one full cape/body sprite, with animated tilt, idle bob and subtle breathing/boost deformation; no independently animated cape or blink frames yet. The fixed pool of 16 fading puffs plus an attached jet creates a short burst high and a longer trail low. The exhaust stays purely visual. Scene changes, health and fuel mechanics are untouched.

## Verification

`npm install` and `npm run build` succeeded (Phaser's existing large JS bundle warning remains). The produced WebP files are about 446 KiB total (456,828 bytes). Headless Chromium checks include iPhone-sized 393×852 CSS viewport at DPR 3 and desktop 1280×800, all asset loads, margin touch input (emulated) and desktop mouse input, moving scenery, pause/resume, game-over best distance persisted, and screenshots of startup, boost and stone obstacles. Physical iOS/Android testing, sustained FPS measurements and independent blink keyframes remain pending. The cape keyframes are implemented in the refinement below.

## Preview captures

Actual production-build Chromium captures, not concept boards:

- [Mobile emulation — boost](previews/phase3-mobile.webp)
- [Desktop — obstacle](previews/phase3-desktop.webp)

## Edge gate and high-DPI scenery refinement

- The original inner edge gate has been replaced by an **external-only** visual bleed: 34 logical px horizontally and 16 vertically outside the fixed 480 × 640 playfield. All active-frame pixels stay opaque. The extra canvas is clipped by the safe-area container, so a width-fitted phone has no side fade. The HUD stays aligned to the logical frame and the Phaser pause target retains its position. Stone columns extend into the vertical bleed and recycle only after leaving the horizontal bleed; collisions and tuning remain unchanged. The entire screen still accepts flight input.
- The hero uses the corrected 368 × 221 texture's native aspect ratio at all times, including idle breathing and boost animation (uniform scale instead of squash/stretch). Collision geometry is unchanged.
- The existing painterly artwork is retained. Offline 3× ESRGAN Slim restoration of the original sunset and roof masters, restrained sharpening, and WebP compression produce 6516 × 2172 and 6516 × 840 textures. These remain raster paintings; SVG embedding would not recover their original detail. The rooftop alpha channel was resized separately.
- Each layer repeats a single master with alternating CSS reflection, avoiding a double-width texture while preserving the original seamless scroll and 5% / 40% parallax. No ML library or dependency is included in the game.
- The two scenery files total 960,098 bytes; this trades extra download and decoded image memory for high-DPI clarity. Physical-device frame-rate and memory measurements remain pending.
- Added a 12-frame cape-only flight atlas (1472 × 663, about 207 KiB) derived from the approved gameplay sprite. The face, hood and body remain in place; the fabric tip oscillates, with a faster cycle during propulsion. The original sprite and icons are retained.
- Exhaust is animated with a breathing jet and shorter emission interval, expanding puffs that curl and drift, and smooth lifetime opacity. The original altitude-dependent duration, fuel and thrust rules remain unchanged.
