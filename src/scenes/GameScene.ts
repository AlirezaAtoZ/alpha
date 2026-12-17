import Phaser from 'phaser';
import { tuning as t } from '../config';
import { makeScenery } from './scenery';
type Pair = {x:number; center:number; top:Phaser.GameObjects.TileSprite; bottom:Phaser.GameObjects.TileSprite};
export class GameScene extends Phaser.Scene {
 private player!: Phaser.GameObjects.Arc;
 private character!: Phaser.GameObjects.Image;
 private cape!: Phaser.GameObjects.Image;
 private visualTime=0;
 private scenery: Phaser.GameObjects.TileSprite[]=[];
 preload(){
  this.load.svg('alpha-character','assets/character.svg',{width:192,height:192});
  this.load.svg('alpha-cape','assets/cape.svg',{width:200,height:128});
 }
 private pairs: Pair[] = [];
 private hud!: Phaser.GameObjects.Text;
 private heartsText!: Phaser.GameObjects.Text;
 private bestText!: Phaser.GameObjects.Text;
 private instruction!: Phaser.GameObjects.Text;
 private hint!: Phaser.GameObjects.Text;
 private trail!: Phaser.GameObjects.Graphics;
 private state: 'ready'|'playing'|'paused'|'over' = 'ready';
 private velocity=0; private distance=0; private hearts:number=t.startingHearts;
 private held: 'pointer'|'keyboard'|null=null;
 private holdTime=0;
 private fuel:number=t.fuelCapacity;
 private fuelSpent=0;
 private refillDelay=0;
 private burstActive=false;
 private fuelBar!: Phaser.GameObjects.Graphics;
 private pointerId=-1;
 private immunity=0; private exhaust=0; private best=0;
 create(){
  this.cameras.main.setZoom(this.scale.width/t.width).centerOn(t.width/2,t.height/2);
  this.held=null; this.holdTime=0; this.pointerId=-1;
  this.fuel=t.fuelCapacity; this.fuelSpent=0; this.refillDelay=0; this.burstActive=false;
  this.state='ready'; this.velocity=0; this.distance=0; this.hearts=t.startingHearts; this.immunity=0; this.exhaust=0; this.pairs=[];
  try {this.best=Number(localStorage.getItem('alpha.best'))||0;} catch {this.best=0;}
  if(!this.textures.exists('alpha-mountains'))makeScenery(this);
  this.scenery=['alpha-mountains','alpha-city','alpha-roofs'].map((key,i)=>this.add.tileSprite(0,0,t.width,t.height,key).setOrigin(0).setDepth(-4+i));
  this.trail=this.add.graphics();
  for(let i=0;i<3;i++){const top=this.add.tileSprite(0,0,t.obstacleWidth,1,'alpha-stone').setOrigin(0);const bottom=this.add.tileSprite(0,0,t.obstacleWidth,1,'alpha-stone').setOrigin(0);const p={x:540+i*t.spacing,center:320,top,bottom};this.pairs.push(p);this.place(p);}
  this.player=this.add.circle(t.playerX,320,t.playerRadius,0x704831);
  this.player.setVisible(false);
  this.visualTime=0;
  this.cape=this.add.image(t.playerX-12,320,'alpha-cape').setOrigin(.94,.45).setDisplaySize(42,27).setDepth(2);
  this.character=this.add.image(t.playerX,320,'alpha-character').setOrigin(.56,.48).setDisplaySize(49,49).setDepth(3);
  const resolution=this.scale.width/t.width;
  const style={fontFamily:'Arial, sans-serif',color:'#ffffff',resolution};
  this.heartsText=this.add.text(16,16,'',{...style,fontSize:'22px'}).setDepth(5);
  this.fuelBar=this.add.graphics().setDepth(5);
  this.hud=this.add.text(240,14,'',{...style,fontSize:'24px',fontStyle:'bold'}).setOrigin(.5,0).setDepth(5);
  this.bestText=this.add.text(240,44,'',{...style,fontSize:'13px'}).setOrigin(.5,0).setDepth(5);
  this.hint=this.add.text(240,390,'Tap to fly',{...style,fontSize:'24px',fontStyle:'bold',align:'center',wordWrap:{width:360}}).setOrigin(.5).setDepth(6);
  this.instruction=this.add.text(240,423,'Hold for a stronger boost\nMouse or Space also works',{...style,fontSize:'14px',align:'center',lineSpacing:5}).setOrigin(.5,0).setDepth(6);
  const pause=this.add.rectangle(440,36,48,48,0x473b50,.55).setDepth(7).setInteractive({useHandCursor:true});
  this.add.rectangle(435,36,4,17,0xffffff).setDepth(8);
  this.add.rectangle(445,36,4,17,0xffffff).setDepth(8);
  pause.on('pointerdown',(_p:unknown,_x:unknown,_y:unknown,event:Phaser.Types.Input.EventData)=>{event.stopPropagation();if(this.state==='playing'){this.release();this.state='paused';this.hint.setText('Paused — tap to resume').setVisible(true);}else if(this.state==='paused'){this.state='playing';this.hint.setVisible(false);this.instruction.setVisible(false);}});
  const down=(p:Phaser.Input.Pointer)=>{if(p.button!==0||this.held!==null)return;this.pointerId=p.id;this.press('pointer');};
  // The decorative margins accept the same input as the active playfield.
  // Canvas presses remain handled by Phaser so pause controls never trigger flight.
  const marginDown=(e:PointerEvent)=>{
   if(e.target===this.game.canvas||e.button!==0||!e.isPrimary||this.held!==null)return;
   e.preventDefault();
   this.pointerId=-2;
   this.press('pointer');
  };
  const marginUp=(e:PointerEvent)=>{
   if(e.isPrimary&&this.held==='pointer'&&this.pointerId===-2)this.release();
  };
  const up=(p:Phaser.Input.Pointer)=>{if(this.held==='pointer'&&p.id===this.pointerId)this.release();};
  const keydown=(e:KeyboardEvent)=>{if(e.code!=='Space')return;e.preventDefault();if(!e.repeat)this.press('keyboard');};
  const keyup=(e:KeyboardEvent)=>{if(e.code==='Space'&&this.held==='keyboard')this.release();};
  const cancel=()=>{this.release();};
  const hidden=()=>{if(document.hidden){cancel();if(this.state==='playing'){this.state='paused';this.hint.setText('Paused — tap or Space to resume').setVisible(true);}}};
  this.input.on('pointerdown',down);
  this.input.on('pointerup',up);
  this.input.on('pointerupoutside',up);
  document.addEventListener('pointerdown',marginDown);
  window.addEventListener('pointerup',marginUp);
  window.addEventListener('keydown',keydown);
  window.addEventListener('keyup',keyup);
  window.addEventListener('blur',cancel);
  window.addEventListener('pointercancel',cancel);
  document.addEventListener('visibilitychange',hidden);
  this.events.once('shutdown',()=>{
   this.input.off('pointerdown',down);this.input.off('pointerup',up);this.input.off('pointerupoutside',up);
   document.removeEventListener('pointerdown',marginDown);
   window.removeEventListener('pointerup',marginUp);
   window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);
   window.removeEventListener('blur',cancel);window.removeEventListener('pointercancel',cancel);
   document.removeEventListener('visibilitychange',hidden);
  });
  this.refresh();
 }
 private press(source:'pointer'|'keyboard'){
  if(this.held!==null)return;
  if(this.state==='over'){this.scene.restart();return;}
  if(this.state==='paused'){this.state='playing';this.hint.setVisible(false);this.instruction.setVisible(false);return;}
  this.state='playing';this.hint.setVisible(false);this.instruction.setVisible(false);
  this.held=source;this.holdTime=0;this.fuelSpent=0;
  // Require the minimum tap cost; a held empty tank cannot restart itself.
  if(this.fuel<t.fuelMinTap)return;
  this.fuel-=t.fuelMinTap;this.fuelSpent=t.fuelMinTap;this.burstActive=true;
  this.velocity=t.minBoost;this.exhaust=.08+.27*this.player.y/t.height;
 }
 private release(){if(this.held!==null)this.refillDelay=t.fuelRegenDelay;this.burstActive=false;this.held=null;this.holdTime=0;this.pointerId=-1;}
 private place(p:Pair){const a=p.center-t.gap/2,b=p.center+t.gap/2;p.top.setPosition(p.x,0).setSize(t.obstacleWidth,a);p.bottom.setPosition(p.x,b).setSize(t.obstacleWidth,t.height-b);}
 private refresh(){this.heartsText.setText('♥'.repeat(this.hearts));this.hud.setText(Math.floor(this.distance)+' m');this.bestText.setText('Best: '+Math.floor(this.best)+' m');this.fuelBar.clear();this.fuelBar.fillStyle(0x473b50,.55).fillRoundedRect(16,47,88,7,3);if(this.fuel>0)this.fuelBar.fillStyle(this.fuel<t.fuelMinTap?0xe8a05b:0xb8d88c,1).fillRoundedRect(16,47,88*this.fuel/t.fuelCapacity,7,Math.min(3,44*this.fuel/t.fuelCapacity));}
 private hit(){if(this.immunity>0)return;this.release();this.hearts--;this.immunity=t.invulnerability;if(this.hearts===0){this.state='over';this.best=Math.max(this.best,this.distance);try{localStorage.setItem('alpha.best',String(this.best));}catch{}this.hint.setText('Out of gas!\nTap to retry').setVisible(true);}}
 update(_time:number,delta:number){if(this.state==='ready'){this.animateCharacter(Math.min(delta,50)/1000);return;}if(this.state!=='playing')return;const dt=Math.min(delta,50)/1000;this.immunity=Math.max(0,this.immunity-dt);this.exhaust=Math.max(0,this.exhaust-dt);let powered=0;
 if(this.burstActive&&this.held!==null){
  const affordable=(this.fuelSpent+this.fuel)/t.fuelPerSecond;
  const next=Math.min(t.maxHold,this.holdTime+dt,affordable);
  powered=Math.max(0,next-this.holdTime);
  this.holdTime=next;
  const cost=Math.max(0,next*t.fuelPerSecond-this.fuelSpent);
  this.fuel=Math.max(0,this.fuel-cost);this.fuelSpent+=cost;
  if(powered>0){
   this.velocity=Phaser.Math.Linear(t.minBoost,t.boost,next/t.maxHold);
   this.player.y+=this.velocity*powered;
   this.exhaust=.08+.27*this.player.y/t.height;
  }
  if(next>=t.maxHold-1e-9||next>=affordable-1e-9)this.burstActive=false;
 }
 const falling=dt-powered;
 this.velocity+=t.gravity*falling;this.player.y+=this.velocity*falling;
 if(this.held===null){
  const recovery=Math.max(0,dt-this.refillDelay);
  this.refillDelay=Math.max(0,this.refillDelay-dt);
  this.fuel=Math.min(t.fuelCapacity,this.fuel+recovery*t.fuelCapacity/t.fuelRefillTime);
 }
 if(this.player.y<t.playerRadius){this.player.y=t.playerRadius;this.velocity=0;}
 if(this.player.y>t.height-t.playerRadius){this.hit();this.player.y=t.height/2;this.velocity=0;}
 const speed=t.speed+(t.maxSpeed-t.speed)*Math.min(1,this.distance/t.speedRampDistance);this.scenery.forEach((layer,i)=>{layer.tilePositionX+=speed*dt*[.05,.15,.4][i];});const oldScene=Math.floor(this.distance/t.sceneLength);this.distance+=speed*dt/t.pixelsPerMeter;if(Math.floor(this.distance/t.sceneLength)>oldScene)this.hearts=Math.min(t.maxHearts,this.hearts+1);
 for(const p of this.pairs){p.x-=speed*dt;if(p.x+t.obstacleWidth<0){const last=this.pairs.reduce((a,b)=>a.x>b.x?a:b);p.x=last.x+t.spacing;p.center=Phaser.Math.Clamp(last.center+Phaser.Math.Between(-70,70),190,450);}this.place(p);if(p.x<t.playerX+t.playerRadius&&p.x+t.obstacleWidth>t.playerX-t.playerRadius&&Math.abs(this.player.y-p.center)>t.gap/2-t.playerRadius){this.hit();if(this.state==='playing'&&this.immunity===t.invulnerability){this.player.y=p.center;this.velocity=0;}}}
 this.animateCharacter(dt);this.trail.clear();if(this.exhaust>0){const low=this.player.y/t.height;const count=3+Math.floor(low*4);for(let i=0;i<count;i++){const x=t.playerX-25-i*8,y=this.player.y+9+i*3;const radius=4+i*1.3;this.trail.fillStyle(0xe7a65e,.55);this.trail.fillCircle(x,y,radius);this.trail.fillStyle(0xffe2a3,.8);this.trail.fillCircle(x-1,y-2,radius*.75);}}this.refresh();
 }
 private animateCharacter(dt:number){
  this.visualTime+=dt;
  const bob=this.state==='ready'?Math.sin(this.visualTime*3)*3:0;
  const tilt=Phaser.Math.Clamp(this.velocity/25,-16,18);
  const alpha=this.immunity>0?.55:1;
  this.character.setPosition(this.player.x,this.player.y+bob).setAngle(tilt).setAlpha(alpha);
  this.cape.setPosition(this.player.x-12,this.player.y+bob-3).setAngle(tilt+Math.sin(this.visualTime*(this.burstActive?15:8))*10).setAlpha(alpha);
 }
}