# Project Alpha — Game design

## Approved decisions
- Working title: Project Alpha. Casual, easy, portrait endless 2D flyer for fun.
- Character: latest approved plush-inspired brown creature with sleepy expression, large nose, teal hoodie and red cape (REF_01).
- Touch to fly using a comedic fart effect. Near the lower part of the screen, the effect becomes more continuous rather than a small puff.
- Start with two hearts; maximum three. Add a heart at the beginning of a new scene (collection vs automatic grant unresolved).
- Gradually increase speed as distance increases. Distance is the score.
- Fixed 3:4 active playfield fitted inside the display; surrounding space continues the background.
- Approved scenery direction: painterly atmospheric sunset city, mountains, rooftops, warm light; environmental obstacles instead of generic pipes. See DESIGN_REFERENCES.md.

- Approved: variable-duration flight via touch anywhere on the screen, mouse or Space; one-second maximum burst. Regenerating gas tank: 100% capacity and starting fuel, 10% minimum tap cost, 100% per second, 200 ms delay after release and 1.5 s full refill. Partial fuel usable once minimum tap cost is available; no automatic restart while held. Empty fuel causes no direct damage. Thin fuel bar beneath hearts. Values accepted for prototype, subject to playtesting.

## Proposed prototype rules (not final)
- A press starts upward velocity immediately and increases it during the hold, subject to fuel; gravity pulls downward after propulsion. Altitude changes exhaust visuals only, not physics. Upper area: short puff; middle: longer puff; lower: continuous trail during boost. Merge repeated emissions. Cape and exhaust are non-collidable.
- Fixed obstacle gaps with randomized reachable heights. Start with mossy stone structures. No moving hazards initially.
- Lose one heart per collision, with two seconds of invulnerability; recover safely from ground collision; upper boundary does not damage. Zero hearts ends run. Ensure recovery cannot immediately cause another unavoidable collision.
- Heart at scene start: easy collectible or automatic grant; decide after testing. Cap health at three.
- Continuous journey; candidate scenes sunset city, midnight city, forest, floating islands. Earlier proposed transitions at 500, 1000, 1500 m are not final.
- Parallax: sky static; distant mountains/clouds 5%, skyline 15%, near scenery 40%, obstacles 100%, decorative foreground 120% of world speed. Optional background cats/birds/laundry later.
- Keep gap and flight physics constant while speed increases to a cap. No economy, accounts, online leaderboard or backend.

## Proposed menus and HUD
- Main menu: Project Alpha title, floating character, Play, personal best, settings. Wardrobe and achievements deferred.
- Gameplay: hearts top left, distance top center, pause top right; tap hint before first flight.
- Pause overlay: Resume, Restart, Main menu, audio toggles.
- Game over: provisional “Out of gas!”, run distance, best distance, Try again, Main menu.
- Settings: sound effects, music, vibration, reduced visual effects (subject to platform support). Persist settings locally.
- Seamless transitions using visible world, instant retry, no countdown, pause on backgrounding. These are proposals, not explicit approvals.

## Animation and audio direction
Idle breathing/blink, boost, cape flutter, fall, low-altitude exhaust, collision reaction, comical death. Keep sleepy expression as signature. Short randomized fart sounds and longer low-altitude rumble; gentle ambience/music, collision and record sounds are proposals. Final audio and branding deferred.

## Acceptance for first playable prototype
Responsive playfield, reliable tap control, reachable obstacle gaps, two starting hearts/three maximum, distance scoring, gradual speed increase, scene recovery, basic pause/retry and local best. Use placeholders before final art. Test casual difficulty on phones before committing parameters.


## Approved edge transition

Visual entry and exit fading occurs exclusively outside the 3:4 active playfield, in the decorative margins when available. When the playfield fits either screen dimension, its corresponding edges remain fully opaque. The fade does not affect collision geometry or input.
