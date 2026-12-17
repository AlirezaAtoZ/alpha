# Project Alpha

A lightweight, touch-first 2D mobile flying game, planned as an offline-capable PWA using TypeScript, Phaser and Vite.

## Project documentation

- [Game design](docs/GAME_DESIGN.md)
- [Technical design](docs/TECHNICAL_DESIGN.md)
- [Visual references and approval status](docs/DESIGN_REFERENCES.md)
- [Development agent instructions](AGENTS.md)

## Status

Phase 2 prototype merged and Android-tested by the user. Phase 3 visuals approved and merged in PR #3. Physical mobile testing remains pending. Next: Phase 4 (scoring, sound and menus). See [Phase 3 visuals](docs/PHASE_3_VISUALS.md) for asset provenance and verification. No backend is planned.


## GitHub Pages preview

The deployment workflow builds from `main` using `npm ci` and publishes only `dist/`. Enable GitHub Actions as the publishing source under repository Settings → Pages, then run **Deploy game to GitHub Pages** in Actions. Expected project URL: https://alirezaatoz.github.io/alpha/. Installation/offline support is deferred to Phase 5.
