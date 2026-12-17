import Phaser from 'phaser';
import { tuning as t } from '../config';
import { Scenery } from './scenery';
import { bleedX, bleedY, fittedFrame, renderWidth, renderHeight } from '../layout';
class OverlayText {
 private el=document.createElement('div');
 constructor(parent:HTMLElement,x:number,y:number,size:number,value:string,center=false,bold=false,middle=false){
  Object.assign(this.el.style,{position:'absolute',left:x/480*100+'%',top:y/640*100+'%',fontSize:'calc(var(--unit) * '+size+')',fontWeight:bold?'700':'400',transform:center?(middle?'translate(-50%,-50%)':'translateX(-50%)'):'none',whiteSpace:'pre',textAlign:center?'center':'left',lineHeight:'1.3'});
  parent.append(this.el);this.setText(value);
 }
 setText(value:string){if(this.el.textContent!==value)this.el.textContent=value;return this;}
 setVisible(value:boolean){this.el.style.visibility=value?'visible':'hidden';return this;}
}
type Pair = {x:number; center:number; top:Phaser.GameObjects.TileSprite; bottom:Phaser.GameObjects.TileSprite};
export class GameScene extends Phaser.Scene {
 private player!: Phaser.GameObjects.Arc;
 private character!: Phaser.GameObjects.Image;
 private puffs: {sprite:Phaser.GameObjects.Image; age:number; life:number; width:number; phase:number}[]=[];
 private emitDelay=0;
 private exhaustJet!: Phaser.GameObjects.Image;
 private visualTime=0;
 private capePhase=0;
 private scenery!: Scenery;
 preload(){
  this.load.spritesheet('alpha-character',import.meta.env.BASE_URL+'assets/hero-flight.webp',{frameWidth:368,frameHeight:221});
  this.load.image('alpha-stone',import.meta.env.BASE_URL+'assets/stone.webp');
  this.load.image('alpha-exhaust',import.meta.env.BASE_URL+'assets/exhaust.webp');
 }
 private pairs: Pair[] = [];
 private hud!: OverlayText;
 private heartsText!: OverlayText;
 private bestText!: OverlayText;
 private instruction!: OverlayText;
 private hint!: OverlayText;
 private state: 'ready'|'playing'|'paused'|'over' = 'ready';
 private velocity=0; private distance=0; private hearts:number=t.startingHearts;
 private held: 'pointer'|'keyboard'|null=null;
 private holdTime=0;
 private fuel:number=t.fuelCapacity;
 private fuelSpent=0;
 private refillDelay=0;
 private burstActive=false;
 private fuelBar!: HTMLDivElement;
 private pointerId=-1;
 private immunity=0; private exhaust=0; private best=0;
 create(){
  this.cameras.main.setZoom(this.scale.width/renderWidth).centerOn(t.width/2,t.height/2);
  this.held=null; this.holdTime=0; this.pointerId=-1;
  this.fuel=t.fuelCapacity; this.fuelSpent=0; this.refillDelay=0; this.burstActive=false;
  this.state='ready'; this.velocity=0; this.distance=0; this.hearts=t.startingHearts; this.immunity=0; this.exhaust=0; this.pairs=[];
  try {this.best=Number(localStorage.getItem('alpha.best'))||0;} catch {this.best=0;}
  this.scenery=new Scenery();
  this.emitDelay=0;
  this.exhaustJet=this.add.image(0,0,'alpha-exhaust').setOrigin(.96,.55).setDepth(1).setVisible(false);
  this.puffs=Array.from({length:16},()=>({sprite:this.add.image(0,0,'alpha-exhaust').setOrigin(.96,.55).setVisible(false).setDepth(1),age:0,life:0,width:0,phase:0}));
  for(let i=0;i<3;i++){const top=this.add.tileSprite(0,0,t.obstacleWidth,1,'alpha-stone').setOrigin(0).setTileScale(1/3,.4).setFlipY(true);const bottom=this.add.tileSprite(0,0,t.obstacleWidth,1,'alpha-stone').setOrigin(0).setTileScale(1/3,.4);const p={x:540+i*t.spacing,center:320,top,bottom};this.pairs.push(p);this.place(p);}
  this.player=this.add.circle(t.playerX,320,t.playerRadius,0x704831);
  this.player.setVisible(false);
  this.visualTime=0;
  this.capePhase=0;
  this.character=this.add.image(t.playerX,320,'alpha-character',0).setOrigin(.68,.56).setScale(76 / 368).setDepth(3);
  const overlay=document.createElement('div');
  Object.assign(overlay.style,{position:'fixed',pointerEvents:'none',zIndex:'10',color:'white',fontFamily:'Arial, sans-serif',textShadow:'0 1px 3px #33263e, 0 0 2px #33263e'});
  document.body.append(overlay);
  const parent=document.getElementById('game')!;
  const canvas=this.game.canvas;
  canvas.style.setProperty('--bleed-x',bleedX/renderWidth*100+'%');
  canvas.style.setProperty('--bleed-y',bleedY/renderHeight*100+'%');
  const layout=()=>{
   const r=fittedFrame(parent);
   Object.assign(canvas.style,{width:renderWidth*r.scale+'px',height:renderHeight*r.scale+'px'});
   // Refresh Phaser's input transform after setting the CSS canvas size.
   this.scale.refresh();
   Object.assign(overlay.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
   overlay.style.setProperty('--unit',r.scale+'px');
  };
  const observer=new ResizeObserver(layout);observer.observe(parent);window.addEventListener('resize',layout);layout();
  this.events.once('shutdown',()=>{observer.disconnect();window.removeEventListener('resize',layout);overlay.remove();});
  this.heartsText=new OverlayText(overlay,16,16,22,'');
  // HUD sits above the world mask, while Phaser retains its original pause hit target.
  const hudRect=(x:number,y:number,w:number,h:number,color:string,radius=0)=>{
   const el=document.createElement('div');
   Object.assign(el.style,{position:'absolute',left:x/t.width*100+'%',top:y/t.height*100+'%',width:w/t.width*100+'%',height:h/t.height*100+'%',background:color,borderRadius:'calc(var(--unit) * '+radius+')'});
   overlay.append(el);return el;
  };
  const fuelTrack=hudRect(16,47,88,7,'rgba(71,59,80,.55)',3);
  this.fuelBar=document.createElement('div');
  Object.assign(this.fuelBar.style,{height:'100%',width:'100%',borderRadius:'inherit',background:'#b8d88c'});
  fuelTrack.append(this.fuelBar);
  this.hud=new OverlayText(overlay,240,14,24,'',true,true);
  this.bestText=new OverlayText(overlay,240,44,13,'',true);
  this.hint=new OverlayText(overlay,240,390,24,'Tap to fly',true,true,true);
  this.instruction=new OverlayText(overlay,240,423,14,'Hold for a stronger boost\nMouse or Space also works',true);
  const pause=this.add.rectangle(440,36,48,48,0x473b50,0).setDepth(7).setInteractive({useHandCursor:true});
  hudRect(416,12,48,48,'rgba(71,59,80,.55)');
  hudRect(433,27.5,4,17,'white');
  hudRect(443,27.5,4,17,'white');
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
   this.scenery.destroy();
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
  this.velocity=t.minBoost;this.exhaust=.08+.27*this.player.y/t.height;this.emitDelay=0;this.emitPuff();
 }
 private release(){if(this.held!==null)this.refillDelay=t.fuelRegenDelay;this.burstActive=false;this.held=null;this.holdTime=0;this.pointerId=-1;}
 private place(p:Pair){const a=p.center-t.gap/2,b=p.center+t.gap/2;p.top.setPosition(p.x,-bleedY).setSize(t.obstacleWidth,a+bleedY);p.bottom.setPosition(p.x,b).setSize(t.obstacleWidth,t.height-b+bleedY);}
 private refresh(){this.heartsText.setText('♥'.repeat(this.hearts));this.hud.setText(Math.floor(this.distance)+' m');this.bestText.setText('Best: '+Math.floor(this.best)+' m');this.fuelBar.style.width=this.fuel/t.fuelCapacity*100+'%';this.fuelBar.style.background=this.fuel<t.fuelMinTap?'#e8a05b':'#b8d88c';}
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
 const speed=t.speed+(t.maxSpeed-t.speed)*Math.min(1,this.distance/t.speedRampDistance);this.scenery.advance(speed*dt);const oldScene=Math.floor(this.distance/t.sceneLength);this.distance+=speed*dt/t.pixelsPerMeter;if(Math.floor(this.distance/t.sceneLength)>oldScene)this.hearts=Math.min(t.maxHearts,this.hearts+1);
 for(const p of this.pairs){p.x-=speed*dt;if(p.x+t.obstacleWidth < -bleedX){const last=this.pairs.reduce((a,b)=>a.x>b.x?a:b);p.x=last.x+t.spacing;p.center=Phaser.Math.Clamp(last.center+Phaser.Math.Between(-70,70),190,450);}this.place(p);if(p.x<t.playerX+t.playerRadius&&p.x+t.obstacleWidth>t.playerX-t.playerRadius&&Math.abs(this.player.y-p.center)>t.gap/2-t.playerRadius){this.hit();if(this.state==='playing'&&this.immunity===t.invulnerability){this.player.y=p.center;this.velocity=0;}}}
 this.animateCharacter(dt);this.animateExhaust(dt,speed);this.refresh();
 }
 private animateCharacter(dt:number){
  this.visualTime+=dt;
  const bob=this.state==='ready'?Math.sin(this.visualTime*3)*3:0;
  const tilt=Phaser.Math.Clamp(this.velocity/25,-16,18);
  const alpha=this.immunity>0?.55:1;
  const stretch=this.burstActive?1.04+Math.sin(this.visualTime*16)*.025:1+Math.sin(this.visualTime*3)*.018;
  // Cape-only cyclic frames: stable face/body and uniform sprite scale.
  this.capePhase=(this.capePhase+dt*(this.burstActive?2.6:this.state==='ready'?.85:1.65))%1;
  this.character.setFrame(Math.floor(this.capePhase*12)).setPosition(this.player.x,this.player.y+bob).setAngle(tilt).setAlpha(alpha).setScale(76 / 368 * stretch);
 }
 private emitPuff(){
  const low=Phaser.Math.Clamp(this.player.y/t.height,0,1);
  const p=this.puffs.find(p=>!p.sprite.visible);
  if(!p)return;
  p.age=0;p.life=.14+.36*low;p.width=36+38*low;p.phase=this.visualTime*19;
  p.sprite.setPosition(this.player.x-22,this.player.y+12).setAngle(-9+5*Math.sin(p.phase)).setAlpha(1).setDisplaySize(p.width*.85,p.width*126/320*.85).setVisible(true);
  this.emitDelay=.053+.022*(1-low);
 }
 private animateExhaust(dt:number,speed:number){
  const low=Phaser.Math.Clamp(this.player.y/t.height,0,1);
  const pulse=this.visualTime*24;
  const width=(34+36*low)*(1+Math.sin(pulse)*.16);
  this.exhaustJet.setVisible(this.exhaust>0).setPosition(this.player.x-22,this.player.y+12).setAngle(-9+5*Math.sin(pulse*.75)).setDisplaySize(width,width*126/320*(1+.13*Math.cos(pulse))).setAlpha(Math.min(1,this.exhaust/.07));
  this.emitDelay-=dt;
  if(this.exhaust>0&&this.emitDelay<=0)this.emitPuff();
  for(const p of this.puffs){
   if(!p.sprite.visible)continue;
   p.age+=dt;
   const age=p.age/p.life;
   if(age>=1){p.sprite.setVisible(false);continue;}
   p.sprite.x-=(speed*.58+24)*dt;
   p.sprite.y+=(18+21*Math.sin(p.phase+age*5))*dt;
   const width=p.width*(.85+.65*age);
   const curl=20*Math.sin(p.phase+age*3)*age;
   p.sprite.setAngle(-9+curl).setDisplaySize(width,width*126/320*(1+.12*Math.sin(p.phase+age*4))).setAlpha(Math.pow(1-age,1.15));
  }
 }
}

