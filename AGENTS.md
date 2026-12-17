# Project Alpha — Coding and design agent instructions

Read docs/GAME_DESIGN.md, docs/TECHNICAL_DESIGN.md and docs/DESIGN_REFERENCES.md before changing gameplay, architecture or art. Inspect the relevant original reference images for visual work. Approved decisions are authoritative; proposed values are starting points, not locked requirements. Ask before changing major mechanics, architecture or approved art direction. Record newly approved decisions in the relevant document and update the reference index.

- Build a lightweight 2D portrait game with TypeScript, Phaser and Vite; PWA offline support and Android/iOS compatibility. No backend unless explicitly requested; Capacitor only if native distribution becomes necessary.
- Prioritize playable mechanics over polish. Start with placeholders; keep dependencies and abstractions minimal. No ECS, unnecessary state libraries, accounts, monetization or online leaderboard.
- Preserve 3:4 playfield, touch-first fart flight, continuous low-altitude exhaust, two starting hearts/three maximum, scene-start heart recovery, distance scoring and gradual speed increase. Keep flight physics predictable; altitude-dependent physical thrust is not approved.
- Keep tuning values centralized. Use logical coordinates and elapsed simulation time. Recycle objects and particles, keep collision geometry independent of decorative artwork, and target smooth 60 FPS.
- Use the latest approved character board, not the earlier plush rendering. Do not treat incidental concept-board features as requirements. Do not regenerate or overwrite approved reference files without permission.
- Keep local persistence resilient and offline gameplay self-contained. Verify mobile input, scaling, pause/resume, retry, collision recovery, reachable gaps and score persistence. Test PWA install/offline when implemented.
- Report what changed, tests actually run, known limitations and any provisional decisions. Never claim untested performance or compatibility.

Phase 3 approved and merged in PR #3; see docs/PHASE_3_VISUALS.md. Next milestone: Phase 4 scoring, sound and menus. Preserve the approved Phase 2 mechanics and Phase 3 artwork. GitHub Pages is the preview deployment target; PWA installation and offline support remain Phase 5.

