import Phaser from 'phaser';

export function makeScenery(scene: Phaser.Scene) {
 const g=scene.make.graphics({x:0,y:0},false);
 const layer=(key:string,draw:()=>void)=>{g.clear();draw();g.generateTexture(key,480,640);};
 layer('alpha-mountains',()=>{
  g.fillStyle(0x987b91,.75);g.fillPoints([{x:0,y:380},{x:70,y:275},{x:155,y:350},{x:245,y:245},{x:360,y:355},{x:430,y:310},{x:480,y:380},{x:480,y:640},{x:0,y:640}],true);
  g.fillStyle(0xc19a9c,.7);g.fillPoints([{x:0,y:440},{x:95,y:350},{x:180,y:410},{x:320,y:325},{x:480,y:440},{x:480,y:640},{x:0,y:640}],true);
 });
 layer('alpha-city',()=>{
  for(let i=0;i<12;i++){const x=i*40,h=65+(i*37%105),y=640-h;
   g.fillStyle(i%2?0x765666:0x926b70);g.fillRect(x,y,39,h);
   g.fillStyle(0x604655);g.fillTriangle(x,y,x+19,y-23,x+39,y);
   g.fillStyle(0xf2ba79,.8);for(let j=0;j<3;j++)for(let k=0;k<2;k++)g.fillRect(x+7+k*16,y+12+j*18,5,8);
  }
 });
 layer('alpha-roofs',()=>{
  for(let i=0;i<6;i++){const x=i*80,y=590+(i*19%25);
   g.fillStyle(0x563e50);g.fillRect(x,y,79,640-y);
   g.fillStyle(0x754c50);g.fillTriangle(x,y,x+40,y-30,x+80,y);
  }
 });
 g.clear();g.fillStyle(0x625b54);g.fillRect(0,0,64,64);
 for(let y=0;y<64;y+=16){for(let x=-16;x<64;x+=32){const xx=x+(y%32?16:0);g.fillStyle((x+y)%3?0x82796a:0x998875);g.fillRoundedRect(Math.max(0,xx)+1,y+1,Math.min(30,64-Math.max(0,xx)-1),14,3);}}
 g.fillStyle(0x64764c);g.fillRect(0,0,64,5);g.fillStyle(0x87965b);for(let x=0;x<64;x+=8)g.fillCircle(x,4,4);
 g.generateTexture('alpha-stone',64,64);g.destroy();
}
