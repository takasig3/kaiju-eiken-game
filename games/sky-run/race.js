let fireCat=false,highRoad=false,shot=null,ghostOn=true,recordRun=null,elapsed=0,trace=[],ghostStart=0,saved=true
const garage=$('#garage'),homeBtn=$('#homeBtn'),pace=$('#pace')
try{
 fireCat=localStorage.skyHero==='fire'
 ghostOn=localStorage.skyGhost!=='off'
 const v=JSON.parse(localStorage.skyTrack||'null')
 if(v&&Array.isArray(v.frames)&&v.frames.length>1)recordRun=v
}catch{}
function selectHero(f){
 fireCat=f
 $('#fire').setAttribute('aria-pressed',String(f));$('#bolt').setAttribute('aria-pressed',String(!f))
 txt($('#atkText'),f?'炎を吐く':'ひっかく');txt($('#atk i'),f?'🔥':'///')
 txt($('#ghost'),ghostOn?'ゴースト ON':'ゴースト OFF')
 txt($('#record'),(saved?'BEST  ':'今回のみ  ')+(recordRun?Math.floor(recordRun.distance):0)+' m　◆ '+best+' pt')
}
$('#fire').onclick=()=>selectHero(true)
$('#bolt').onclick=()=>selectHero(false)
$('#ghost').onclick=()=>{ghostOn=!ghostOn;selectHero(fireCat);try{localStorage.skyGhost=ghostOn?'on':'off'}catch{}}
homeBtn.onclick=()=>{reset();change('title');txt(start,'スタート ▶')}
function lobby(m){
 let title=m==='title'
 document.body.classList.toggle('home',title)
 garage.hidden=!title;homeBtn.hidden=m!=='end'&&m!=='pause'
 if(title){garage.append(start);selectHero(fireCat)}else $('main').append(start)
 pace.hidden=m!=='play'
}
function beginTrace(){
 highRoad=false;elapsed=0;trace=[[0,0,0,0]];shot=null;txt(pace,'')
}
function capture(){
 trace.push([Math.round(x*100),Math.round(y*100),Math.round(z*100),wall])
}
function saveRun(){
 if(recordRun&&(Math.floor(z)<Math.floor(recordRun.distance)||Math.floor(z)===Math.floor(recordRun.distance)&&elapsed>=recordRun.time))return
 capture();recordRun={distance:z,time:elapsed,frames:trace,fire:fireCat}
 try{localStorage.skyTrack=JSON.stringify(recordRun);saved=true}catch{saved=false}
}
function drawGhost(){
 ghostStart=count
 if(!ghostOn||!recordRun||state!=='play'){txt(pace,'');return}
 let frames=recordRun.frames,t=min(elapsed,recordRun.time)*10,i=Math.floor(t),a=frames[i],b=frames[i+1]||a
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
 attack=.48;shot={x,y:y+.72,z:z+.7,end:z+18}
 tone(142,.35,49,0,'sawtooth');tone(450,.28,80,.04)
}
function moveFire(dt){
 if(!shot)return
 shot.z+=dt*54
 let o=hazards.find(o=>o.kind==='enemy'&&!o.done&&o.z>=shot.z-1&&o.z<=min(shot.z+.68,shot.end)&&abs(o.x-shot.x)<1.84&&abs(shot.y-floorAt(o.x,o.z)-.86)<1.95)
 if(o){hit(o);burst(o.x,shot.y,o.z,18,0xff6a14);shot=null}
 else if(shot.z>=shot.end)shot=null
}
function flame(){
 if(!shot)return
 let d=shot.z-z
 for(let i=0;i<9;i++){
 let r=.42-i*.034,t=i/8
 smooth(mix(shot.x,x,t)+.07*sin(i+time*40),mix(shot.y,y+.72,t)+.09*sin(2*i+time*21),mix(d,.68,t),r,r,Math.max(.35,d*.106),[0xff4822,0xff9c06,0xffef63][i%3],7)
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
 if(p<31||p>=106)return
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
