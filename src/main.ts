import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import { tuning as t } from './config';
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:t.width,height:t.height,backgroundColor:'#c78e78',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},physics:{default:'arcade',arcade:{gravity:{x:0,y:t.gravity}}},scene:[GameScene]});