import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import { fittedFrame, renderWidth, renderHeight } from './layout';
// Use the fitted CSS playfield size, not just devicePixelRatio, to avoid upscaling on desktop.
const parent = document.getElementById('game')!;
const fit = fittedFrame(parent).scale;
const density = Math.min(3, Math.max(1, Math.ceil(fit * (window.devicePixelRatio || 1))));
new Phaser.Game({
 type: Phaser.AUTO, parent: 'game',
 width: renderWidth * density, height: renderHeight * density,
 transparent: true,
 // CSS fits the logical frame; the extra canvas pixels may be clipped by the viewport.
 scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER },
 scene: [GameScene]
});

