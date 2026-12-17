import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import { tuning as t } from './config';
const density = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
new Phaser.Game({
 type: Phaser.AUTO, parent: 'game',
 width: Math.round(t.width * density), height: Math.round(t.height * density),
 backgroundColor: '#c78e78',
 scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
 scene: [GameScene]
});
