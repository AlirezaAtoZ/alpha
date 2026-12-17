# Phase 3 — painterly visual rework

Draft for visual approval. The original reference boards in this repository remain authoritative and unchanged. Generated derivatives use the project-source WebP copies of REF_01–05 supplied by the user; these are not replacements for the reference boards.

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

`npm install` and `npm run build` succeeded (Phaser's existing large JS bundle warning remains). The produced WebP files are about 446 KiB total (456,828 bytes). Headless Chromium checks include iPhone-sized 393×852 CSS viewport at DPR 3 and desktop 1280×800, all asset loads, margin touch input (emulated) and desktop mouse input, moving scenery, pause/resume, game-over best distance persisted, and screenshots of startup, boost and stone obstacles. Physical iOS/Android testing, sustained FPS measurements, independent cape/blink keyframes, and user visual approval remain pending. Do not merge the draft before approval.

## Preview captures

Actual production-build Chromium captures, not concept boards:

- [Mobile emulation — boost](previews/phase3-mobile.webp)
- [Desktop — obstacle](previews/phase3-desktop.webp)
