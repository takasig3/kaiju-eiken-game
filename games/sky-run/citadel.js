// The player crosses the portcullis 12 m before the arena trigger.
function citadel(d){
 const stone=0x394478,trim=0xffcd58,shade=0x131833
 const roof=[0x107590,0x2560c5,0xae353d,0x298bbc,0x764aa6,0xb72819,0x4131a0,0x65215e][currentScene()]
 const front=d-12
 const glow=parseInt(stages[currentScene()][3].slice(1),16)
 for(const side of [-1,1]){
  const u=side*7.55
  tower(u,-1,front+1,13,2.1,roof,stone)
  box(side*11,4,front+2,8,10,2,stone)
  for(let i=0;i<5;i++)box(side*(8+i*1.5),9.4,front+2,.85,1.25,2,stone)
  for(let k=0;k<5;k++){
   const v=front+1.5+3*k
   box(side*6,4,v,1.4,10,3.08,shade)
   box(side*5.35,4,v,.56,10,.76,stone)
   box(side*5.04,4,v,.12,6,.19,trim)
   box(side*5.03,.45,v,.26,.22,3.06,glow)
   crystal(side*4.94,2.7,v,1.4,.3,glow)
   box(0,9,v,12,1,3.1,shade)
   box(0,8.45,v,11,.21,.62,trim)
  }
  box(side*5.72,4,front-.46,1.03,9.2,1.12,stone)
  for(let h of [.3,5.65,7.85])box(side*5.72,h,front-.46,1.28,.31,1.38,trim)
  crystal(side*5.72,2.84,front-1.14,1.94,.48,glow)
  for(let k=0;k<4;k++){
   const v=front-4-k*5
   box(side*5.28,1,v,.66,2.2,.66,stone)
   box(side*5.28,2.1,v,.85,.22,.85,trim)
   crystal(side*5.28,2.21,v,1.54,.44,glow)
  }
 }
 box(0,9,front,12.6,2.35,1.5,stone)
 for(let h of [7.84,10.13])box(0,h,front,13,.26,1.84,trim)
 spike(0,10.22,front,7,0,2,0,13.57,front,roof)
 for(let s of [-1,1])beam([s*7,10.2,front-2],[0,13.6,front],.18,trim)
 for(let i=0;i<14;i++){
  let a=i*PI/14,b=a+PI/14
  beam([5.38*cos(a),5.64+2.7*sin(a),front-.95],[5.38*cos(b),5.64+2.7*sin(b),front-.95],.25,trim)
 }
 crystal(0,8.1,front-1.28,2.85,1.17,trim)
 crystal(0,8.55,front-1.77,2.05,.78,glow)
 // Receding portal. The two sides and the ceiling fade into the same void.
 for(let i=0;i<9;i++){
  const radius=7.25-i*.8,depth=d+1+i*.6
  const tint=[0x161335,0x120f2c,0x100d25,0x0c0a1e,0x090716,0x060511,0x04030c,0x020207,0x010105][i]
  for(let j=0;j<16;j++){
   const pointAt=(k,r,z0)=>[r*cos(PI*k/8),3.9+r*sin(PI*k/8),z0]
   quad(pointAt(j,radius,depth),pointAt(j+1,radius,depth),pointAt(j+1,radius-.81,depth+.6),pointAt(j,radius-.81,depth+.6),tint,1)
  }
 }
}
function crossing(o,d){
 if(d<12)$('#entry').style.backgroundColor='rgba(1,1,5,'+clamp(1-d/12,0,1)+')'
 if(d<36)$('#entry').style.opacity=String(clamp((36-d)/26,0,1))
 if(d<49&&!o.announced){
  $('#entry').classList.remove('enter')
  o.announced=true
  say('城門の先に '+titans[stages[currentScene()][0]][0]+'！',1.65)
  tone(196,.45,294);tone(294,.49,392,.18)
 }
 if(d<12&&!o.inside){
  o.inside=true;tone(122,.54,42,0,'triangle')
  for(let s of [-1,1])burst(s*4.6,2,z+3,28,yellow)
 }
 if(d<=0){
  o.done=true
  $('#entry').style.backgroundColor='';$('#entry').style.opacity='0'
  $('#entry').classList.remove('enter')
  void $('#entry').offsetWidth
  $('#entry').classList.add('enter')
  enterArena()
  return true
 }
 return false
}

// A burst alternates heights without requiring two incompatible dodges at once.
const mirrorSlots=[-3.65,0,3.65]
function setupVolley(b){
 const deck=attackSets[b.scene]
 if(!b.queue?.length){
  const move=deck[b.count++%deck.length]
  b.queue=({
   mirror:['phantom','crossfire',...(b.scene>=3?['phantom']:[])],
   ladder:['sky','wave',...(b.scene>=2?['sky']:[])],
   cascade:['low','high','low',...(b.scene>=4?['high','low']:[])],
   storm:['high','barrage','sky','surge'],
   rush:['aim','aim','fan']
  })[move]||[move]
  b.burstIndex=0
  if(move==='mirror'){
   b.mirrors=(b.mirrors||0)+1
   b.real=(Math.floor(hash(b.scene,781)*3)+b.mirrors)%3
  }
 }
 b.kind=b.queue.shift()
 b.chain=b.burstIndex++>0
 b.mirror=['phantom','crossfire'].includes(b.kind)
 b.high=['sky','high','crossfire'].includes(b.kind)
 b.wave=b.kind==='sky'||b.kind==='wave'||b.kind==='surge'
 b.low=b.kind==='low'
}
function hitBody(b,u,width){
 if(!b.mirror)return abs(u-b.x)<width
 const slot=u< -1.825?0:u>1.825?2:1
 if(slot!==b.real){
  b.miss=slot;b.missUntil=b.t+.23
  return false
 }
 return abs(u-b.x)<1.58
}
function mirrors(c,fx,b,X,Y,size){
 if(!b.mirror||b.stage==='clear')return
 const t=b.t
 for(const [i,u] of mirrorSlots.entries()){
  const U=project(u,3.65,arenaDepth)[0]
  if(i===b.real){
   const v=Y-size*.56+sin(t*5)*3,r=size*.108
   mist(fx,X,v,r*2.4,'#ffbf14',.85)
   pathFX(fx,[[X,v-r],[X+r*.76,v],[X,v+r],[X-r*.76,v]],'#ffbf15',1,true)
   pathFX(fx,[[X,v-r],[X+r*.76,v],[X,v+r],[X-r*.76,v],[X,v-r]],'#fffce6',2)
   continue
  }
  c.save()
  const miss=b.miss===i&&b.t<b.missUntil
  const v=Y+size*.05*sin(t*4+i)
  glyph(c,U,v,size*.49,'#bf87ff',-t*.52,7)
  c.globalAlpha=miss?.26:.83
  if(titan.naturalWidth){
   const ratio=titan.naturalWidth/titan.naturalHeight,w=size*min(1,ratio),h=size*min(1,1/ratio)
   c.drawImage(titan,U-w/2,v-h/2,w,h)
  }
  c.restore()
  if(miss){
   fx.save();fx.font='900 16px system-ui';fx.textAlign='center'
   fx.lineWidth=3;fx.strokeStyle='#321151';fx.strokeText('幻',U,v)
   fx.fillStyle='#fff';fx.fillText('幻',U,v);fx.restore()
  }
 }
}
