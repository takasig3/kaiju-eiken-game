let interval=.1
let fireCat=false,highRoad=false,ghostOn=true,recordRun=null,elapsed=0,trace=[],ghostStart=0,saved=true
const garage=$('#garage'),homeBtn=$('#homeBtn'),pace=$('#pace')
try{
 fireCat=localStorage.skyHero==='fire'
 ghostOn=localStorage.skyGhost!=='off'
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
 interval=.1;highRoad=false;elapsed=0;trace=[[0,0,0,0]];fireballs=[];txt(pace,'')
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
function breathe(){
 attack=.242
 fireballs.push({x,y:y+.86,z:z+.76,origin:z})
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
    if(abs(f.x-duel.x)<2.1)damageTitan(1)
   }
  }else{
   const end=f.origin+65
   let o=hazards.find(o=>o.kind==='enemy'&&!o.done&&o.z>=from-.45&&o.z<=min(f.z+.6,end)&&abs(o.x-f.x)<1.72&&abs(f.y-floorAt(o.x,o.z)-.86)<2.1)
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
const deckHeight=p=>5.2*clamp((102-p)/10,0,1)
function climb(){
 let p=z%120
 if(highRoad||p>=83.5)return
 highRoad=true;let duration=(85-p)/launchSpeed
 // Lift into a fresh arc and cover the remaining distance at a matching speed.
 let lift=fireCat?10.6:12.4
 vy=max(lift,sqrt(max(0,48*(5.2-y)))+1)
 duration=(vy+sqrt(max(0,vy*vy+48*(y-5.2))))/24
 launchSpeed=(87-p)/duration
 vy+=.16
 burst(x,y,z,24,ice);tone(620,.34,1820);say('SKY ROUTE  +  空の道へ！',.95)
}
function skyway(){
 let offset=Math.floor(z/120)*120,p=z-offset
 if(field(Math.floor(z/120))||p<31||p>=106)return
 if(!highRoad&&p>77)return
 for(let i=84;i<102;i+=2){
 let a=i-p,b=a+2,l=deckHeight(i),r=deckHeight(i+2)
 if(!highRoad&&p>65&&a<7)continue
 quad([-5,l,a],[5,l,a],[5,r,b],[-5,r,b],i%4?0x59c8fc:0x89e6ff)
 for(let s of [-1,1]){
 beam([s*4.92,l,a],[s*4.92,r,b],.13,yellow)
 beam([s*4.65,l,a],[s*4.65,r,b],.072,white)
 if(i%4===0)crystal(s*4.88,l,a,.84,.18,ice)
 }
 if(i<=94)for(let s of [-1,1])beam([0,l+.06,a+1.5],[s*1.11,l+.06,a+.39],.088,white)
 }
}
