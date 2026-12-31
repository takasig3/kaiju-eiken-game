let interval=.1
let fireCat=false,ghostOn=true,recordRun=null,elapsed=0,trace=[],ghostStart=0,saved=true
const garage=$('#garage'),homeBtn=$('#homeBtn'),pace=$('#pace')
try{
 fireCat=localStorage.skyHero==='fire'
 ghostOn=localStorage.skyGhost==='on'
 const v=JSON.parse(localStorage.skyMarathonTrack||'null')
 if(v?.seed&&Array.isArray(v.frames)&&v.frames.length>1)recordRun=v
}catch{}
function selectHero(f){
 fireCat=f
 $("#boltArt").hidden=f;$("#fireArt").hidden=!f
 $('#fire').setAttribute('aria-pressed',String(f));$('#bolt').setAttribute('aria-pressed',String(!f))
 txt($('#atkText'),f?'炎を吐く':'ひっかく');txt($('#atk i'),f?'🔥':'///')
 txt($('#ghost'),ghostOn?'ゴースト ON':'ゴースト OFF')
 txt($('#record'),(saved?'BEST  ':'今回のみ  ')+(recordRun?Math.floor(recordRun.distance):0)+' m　◆ '+best+' pt')
}
$('#fire').onclick=()=>greet(true)
$('#bolt').onclick=()=>greet(false)
$('#ghost').onclick=()=>{ghostOn=!ghostOn;selectHero(fireCat);try{localStorage.skyGhost=ghostOn?'on':'off'}catch{}}
homeBtn.onclick=()=>{reset();change('title');txt(start,'スタート ▶')}
function lobby(m){
 let title=m==='title'
 document.body.classList.toggle('home',title)
 garage.hidden=!title;homeBtn.hidden=m!=='end'&&m!=='pause'
 if(title){garage.append(start);selectHero(fireCat);refreshMode()}else $('main').append(start)
 pace.hidden=m!=='play'
}
function beginTrace(){
 interval=.1;elapsed=0;trace=[[0,0,0,0]];fireballs=[];txt(pace,'')
}
function capture(){
 if(trace.length>=24000){trace=trace.filter((_,i)=>i%2===0);interval*=2}
 trace.push([Math.round(x*100),Math.round(y*100),Math.round(z*100),wall])
}
function saveRun(){
 if(recordRun&&(Math.floor(z)<Math.floor(recordRun.distance)||Math.floor(z)===Math.floor(recordRun.distance)&&elapsed>=recordRun.time))return
 capture();recordRun={distance:z,time:elapsed,frames:trace,fire:fireCat,seed,review,interval}
 try{localStorage.skyMarathonTrack=JSON.stringify(recordRun);saved=true}catch{saved=false}
}
function drawGhost(){
 ghostStart=count
 if(!ghostOn||!recordRun||state!=='play'||recordRun.seed!==seed){txt(pace,'');return}
 let frames=recordRun.frames,t=min(elapsed,recordRun.time)/(recordRun.interval||.1),i=Math.floor(t),a=frames[i],b=frames[i+1]||a
 if(!a)return
 let pos=k=>mix(a[k],b[k],t-i)*.01,d=pos(2)-z
 txt(pace,'GHOST  '+(d<=0?'+':'−')+Math.round(abs(d))+' m')
 if(d>48||d< -5||elapsed>recordRun.time)return
 let old=[x,y,wall,vx,attack,fireCat,trackTime,baseY]
 x=pos(0);y=pos(1);wall=a[3];vx=0;attack=0;fireCat=recordRun.fire;trackTime=pos(2);baseY=floorAt(x,pos(2))
 if(abs(d)>.6||abs(x-old[0])>.48||abs(y-old[1])>.6){
  rai(true)
  for(let j=ghostStart;j<count;j+=6){buf[j+2]+=d;buf[j+3]*=.4;buf[j+4]=.52+.46*buf[j+4];buf[j+5]=1}
 }
 ;[x,y,wall,vx,attack,fireCat,trackTime,baseY]=old
}
// Limit assistance to a forward cone so steering still selects the target.
function aimEnemy(){
 if(duel||state!=='play')return null
 let best=null,cost=Infinity
 for(let o of hazards){
  let d=o.z-z
  if(d> (fireCat?38:8))break
  if(o.kind!=='enemy'||o.done||d<-.45)continue
  let dx=abs(o.x-x)
  if(dx>min(3.55,2.45+d*.065))continue
  let c=d+dx*2
  if(c<cost){cost=c;best=o}
 }
 return best
}
function reticle(){
 let o=aimEnemy()
 if(!o)return
 let d=o.z-z,u=o.x,v=floorAt(u,o.z)+o.y+1.05
 let a=1.18+.07*sin(time*6)
 for(let i of [-1,1])for(let j of [-1,1]){
  let p=[u+i*a,v+j*.91,d-.8]
  beam(p,[p[0]-i*.4,p[1],p[2]],.05,0x21fdff)
  beam(p,[p[0],p[1]-j*.33,p[2]],.05,white)
 }
}
function breathe(){
 attack=.242
 fireballs.push({lock:aimEnemy(),x,y:y+.86,z:z+.76,origin:z})
 tone(195,.14,55,0,'triangle');tone(630,.12,166,.016)
}
function moveFire(dt){
 if(!fireballs.length)return
 for(let f of fireballs){
  const from=f.z
  f.z+=dt*(duel?43:86)
  if(duel){
   f.y=mix(f.y,3.45,min(1,dt*12))
   if(f.z-z>=arenaDepth-1.5){
    f.done=true
    if(hitBody(duel,f.x,2.1))damageTitan(1)
   }
  }else{
   const mark=f.lock
   if(mark&&!mark.done&&mark.z>=from-.5){
    const follow=clamp((f.z-from)/max(.1,mark.z-from),0,1)
    f.x=mix(f.x,mark.x,follow)
    f.y=mix(f.y,floorAt(mark.x,mark.z)+mark.y+.86,follow)
   }
   const end=f.origin+65
   let o=hazards.find(o=>o.kind==='enemy'&&!o.done&&o.z>=from-.45&&o.z<=min(f.z+.6,end)&&abs(o.x-f.x)<1.72&&abs(f.y-floorAt(o.x,o.z)-o.y-.86)<2.1)
   if(o){hit(o);burst(o.x,f.y,o.z,12,0xff6a14);f.done=true}
   if(f.z>=end)f.done=true
  }
 }
 fireballs=fireballs.filter(f=>!f.done)
}
function flame(){
 for(let f of fireballs){
  let d=f.z-z
  for(let i=0;i<7;i++){
   let r=.46-i*.057,D=d-i*.42
   if(D<.51)break
   smooth(f.x+.055*sin(i+time*33),f.y+.065*sin(2*i+time*21),D,r,r,.73,[0xff5222,0xff9815,0xffef60,0xffce32,0xff8313,0xff5712,0xff3908][i],7)
  }
 }
}
