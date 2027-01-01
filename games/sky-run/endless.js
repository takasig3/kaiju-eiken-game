// One independent pseudo-random stream per section keeps course generation
// reproducible regardless of frame timing, particle counts and input.
let seed=1,mode='random',nextSection=0,power=0,fury=0,streak=0,guard=false,maxChain=0,stars=0,correct=0
let actualSpeed=0,oldDistance=0,oldPoints=0
try{oldDistance=Math.floor(JSON.parse(localStorage.skyTrack||"null")?.distance||0);oldPoints=Number(localStorage.sky3best)||0}catch{}
let previous=0,passed=false,bossCount=0,review=[],dailyKey='',nextBeat=0,flash=0
const bank=questionBank.flat()
let profile={ranks:[],miss:[],loot:0,trail:0,bolt:0,fire:0,day:'',daily:0}
try{Object.assign(profile,JSON.parse(localStorage.skyJourney||'{}'))}catch{}
function persist(){try{localStorage.skyJourney=JSON.stringify(profile)}catch{saved=false}}
function hash(i,key){
 let a=seed^Math.imul(i,0x9e3779b1)^Math.imul(key,0x85ebca6b)
 a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b)
 return ((a^(a>>>16))>>>0)/4294967296
}
function shuffle(arr,i,k){
 for(let n=arr.length-1;n>0;n--){let j=Math.floor(hash(i,k+n)*(n+1));[arr[n],arr[j]]=[arr[j],arr[n]]}
 return arr
}
const sideOf=i=>hash(i,19)<.5?-1:1
const field=i=>i>0&&hash(i,5)<.29
const stairs=i=>i===0||hash(i,7)>.24
const currentScene=()=>duel?duel.scene:bossCount%stages.length
const biomes=[0,10,2,8,3,7,9,6]
const courseRegion=()=>biomes[currentScene()]
const baseSpeed=Z=>10+5*Z/(1800+Z)
function raceSpeed(u,s,lateral,charge,dashing,turbo){
 const pace=baseSpeed(s)*lineFactor(u,s,lateral)*(1+charge)
 return min(turbo?21:16.5,pace*(turbo?1.46:dashing?1.12:1))*(inMud(u,s)?.57:1)
}
const quizHit=hp=>Math.round(hp*2/15)
const isBoss=i=>(i+1)%6===0
function startCourse(){
 dailyKey=new Date(Date.now()+9*3600000).toISOString().slice(0,10)
 actualSpeed=baseSpeed(0);strikeHeld=false;kick=0; if(mode==='best'&&!recordRun?.seed)mode='random'
 seed=mode==='best'?recordRun.seed:mode==='daily'?Number(dailyKey.replaceAll('-','')):1+Math.floor(Math.random()*2147483646)
 review=mode==='best'?recordRun.review||[]:mode==='daily'?[]:profile.miss.slice()
 previous=recordRun?.distance||0;passed=guard=false
 nextSection=power=fury=streak=maxChain=stars=correct=bossCount=nextBeat=flash=0
 charm=false;itemUntil=checkpoint=checkpointUntil=0;preview=null
 lastRegion=-1;extend()
}
function extend(){
 if(nextSection*120>z+125)return
 hazards=hazards.filter(o=>o.z+(o.len||0)>=z-8)
 while(nextSection*120<=z+125)generate(nextSection++)
 hazards.sort((a,b)=>a.z-b.z)
}
function generate(i){
 let d=i*120,s=sideOf(i),r=k=>hash(i,k),pick=(a,k)=>a[Math.floor(a.length*r(k))]
 function add(kind,X,P,Y=0,opts={}){let o={kind,x:X,z:d+P,y:Y,...opts}
  if(kind==='coin'||kind==='gem')o.pickup=i+','+P+','+X+','+Y
  hazards.push(o)}
 function enemy(X,P,k){add('enemy',X,P,0,{home:X,species:i===0&&k===15?0:Math.floor(r(k)*8),big:i>2&&r(k+100)<.22})}
 let pos=i===0?0:pick([-3,0,3],11),at=20+Math.floor(r(10)*7)
 enemy(pos,at,15)
 if(i>0&&r(16)<.68)enemy(pos===0?3*s:0,at-3,17)
 if(stairs(i))add('wall',s*5.36,28,0,{len:26})
 function rock(X,P,k){add('rock',X,P,0,{skin:(i+k)%4,offset:r(720+k)})}
 rock(i===0?0:-s*2.5, i===0?26:35+Math.floor(r(20)*5),0)
 rock(s*2.55,48+Math.floor(r(21)*4),1)
 if(i>0)rock(-s*2.7,88+Math.floor(r(22)*4),2)
 let drop=i===0||r(206)<.24?'charm':null
 for(let n=0;n<7;n++){
  if(drop&&abs(n-4)===1)continue
  add(drop&&n===4?drop:'coin',pos*n/7,6+n*1.9,n===4&&drop?1.1:.85)
 }
 for(let n=0;n<10;n++){
  let p=29+n*1.94,X=-s*(2+.85*sin(n*.59))
  add('coin',X,p,.86+floorAt(X,d+p))
  add('coin',s*(.62+n*.4),p,.85)
 }
 if(stairs(i))for(let n=0;n<5;n++)add('coin',s*4.35,42+n*2.3,3.13)
 if(field(i)){
  let lane=pick([-3,0,3],33)
  for(let X of [-3,0,3])if(X!==lane)enemy(X,65+r(42+X)*4,52+X)
  for(let n=0;n<11;n++)add('coin',lane,56+n*2,.88)
  add('gem',lane,79,1)
 }else{
  let center=dirtCenter(i),lane=center===0?3*s:0
  for(let n=0;n<10;n++)add('coin',lane,58+n*2.6,.85)
  add('gem',center,73,1)
 }
 if(isBoss(i))add('arena',0,108)
}
function bossQuestion(i){
 const deck=shuffle(bank.map((_,j)=>j),0,600)
 const ids=[...new Set([...review.filter(j=>bank[j]),...deck])]
 const qid=ids[i%ids.length],q=bank[qid]
 return {q,qid,opts:shuffle(q[1].slice(),i,90)}
}
function awaken(){
 if(state!=='play'||power<100||fury>0||duel)return
 fury=3;power=0;flash=.4;burst(x,y+.8,z,36,fireCat?0xff6322:ice)
 ;[330,494,660,988].forEach((f,i)=>tone(f,.28,f*1.3,i*.085))
 say(fireCat?'ブースト！　紅蓮の翼':'ブースト！　雷の疾走',1.35)
}
function collect(n){
 combo++;maxChain=max(maxChain,combo)
 power=min(100,power+n)
}
function reward(o,ok){
 let id=o.qid
 profile.miss=profile.miss.filter(k=>k!==id)
 if(!ok){streak=0;profile.miss.unshift(id);profile.miss.length=min(profile.miss.length,12);persist();return}
 let retry=review.includes(id)
 correct++;streak++;collect(14)
 if(retry)score+=150
 let msg=retry?'復習成功！ +150':'正解！ ◆ +4'
 if(streak%3===0){guard=true;msg+='　バリア'}
 if(streak%5===0){collect(25);msg+='　⚡ +25%'}
 if(streak%10===0){power=100;msg+='　ブースト満タン'}
 say(msg,1.5);persist()
}
function storeResult(total){
 let key=fireCat?'fire':'bolt',m=Math.floor(z)
 profile[key]=max(profile[key],m)
 profile.loot+=coins
 if(mode==='daily'){profile.daily=max(profile.day===dailyKey?profile.daily:0,m);profile.day=dailyKey}
 profile.ranks.push({m,total,hero:fireCat?'フレアキトン':'ライボルトン',date:dailyKey})
 profile.ranks.sort((a,b)=>b.m-a.m||b.total-a.total);profile.ranks.length=min(5,profile.ranks.length);persist()
}
function tickRun(dt){
 extend();flash=max(0,flash-dt);if(!duel)fury=max(0,fury-dt)
 if(fury>0&&elapsed>=nextBeat){nextBeat=elapsed+.28;let f=[220,330,440,494][Math.floor(elapsed/.28)%4];tone(f,.09,f*1.03,0,'triangle')}
 if(!passed&&previous&&z>=Math.floor(previous)+1){passed=true;flash=.45;burst(x,y+1,z+2,35,yellow);say('自己ベスト更新！',1.6);tone(990,.4,1440)}
}
function drawEffects(){
 if(state!=='play')return
 if(fury>0){
  for(let s of [-1,1])for(let n=0;n<9;n++){
   let a=n*.23,t=time*12+n
   beam([x+s*.24,y+.6,-.2],[x+s*(.71+a*.78),y+.75+.55*sin(t*.52)+a*.34,-a],.079,fireCat?(n%2?0xff5818:yellow):(n%2?ice:white))
  }
 }
 if(profile.trail||fury>0)for(let n=0;n<12;n++){
 let u=time*11+n*2
 ball(x+.44*sin(u),y+.44+.27*cos(u),-n*.23,.074,.074,.13,trailColors[profile.trail]||ice,4)
 }
}
const settings=$('#settings'),trailColors=[0,0x16faff,0xff62b0,0xffbf13,0xb680ff]
const modes={practice:'ボス練習',random:'ランダム',daily:'デイリー',best:'記録に挑戦'}
function refreshMode(){
 for(let [i,btn] of Array.from($("#roster").children).entries())btn.setAttribute("aria-pressed",String(mode==="practice"&&i===opponent))
 let m=Math.floor(recordRun?.distance||0)
 txt($('#medals'),[100,500,1000,3000,5000,10000].map(n=>(m>=n?'★ ':'☆ ')+(n>=1000?n/1000+'k':n)).join('　'))
 txt($('#old'),oldDistance?'以前のベスト '+oldDistance+' m　'+oldPoints+' pt':'')

 txt($('#course'),(mode==='practice'?'練習・'+titans[stages[opponent][0]][0]:modes[mode])+'　›')
 $('#same').disabled=!recordRun?.seed
 for(let el of settings.querySelectorAll('[data-mode]'))el.setAttribute('aria-pressed',String(mode===el.dataset.mode))
 $('#daily').lastElementChild.textContent='今日のベスト '+(profile.day===dailyKey?profile.daily:0)+' m'
 txt($('#stats'),'雷 '+profile.bolt+' m　 炎 '+profile.fire+' m　 ◆ '+profile.loot)
 txt($('#records'),profile.ranks.map((r,i)=>(i+1)+'　'+r.hero+'　'+r.m+' m　'+r.total+' pt').join('\n')||'走行記録はまだありません')
 for(let [i,el] of [...settings.querySelectorAll('[data-trail]')].entries()){
  let cost=[0,50,200,500,1000][i];el.disabled=profile.loot<cost
  el.setAttribute('aria-pressed',String(profile.trail===i));el.textContent=el.disabled?'◆ '+cost:['なし','水色','桃','金','紫'][i]
 }
}
$('#course').onclick=()=>{refreshMode();settings.showModal()}
for(let el of settings.querySelectorAll('[data-mode]'))el.onclick=()=>{mode=el.dataset.mode;refreshMode();settings.close()}
for(let el of settings.querySelectorAll('[data-trail]'))el.onclick=()=>{profile.trail=+el.dataset.trail;persist();refreshMode()}
function journeyHUD(){
 runOverlay()
 let on=state==='play',hot=fury>0
 const nitro=$('#nitro')
 nitro.hidden=!on||!!duel
 nitro.disabled=power<100||hot
 nitro.classList.toggle('full',!nitro.disabled)
 txt($('#nitroLabel'),hot?fury.toFixed(1)+'秒':power>=100?'発動！':power+'%')
 $('#meter').hidden=!on
 $('#bar').style.width=(hot?fury*100/3:abs(power))+'%'
 $('#bar').style.background=hot?'#32ffff':power<0?'#ff526c':'#ffe438'
 $('#aura').hidden=!on||(!hot&&!flash)
 $('#aura').style.opacity=flash>0?'.92':'.55'
 txt($('#meter'),gate?Math.round(actualSpeed*3.6)+' km/h':(hot?'加速 '+Math.ceil(fury)+'秒':'⚡ '+power+'%')+'　'+Math.round(actualSpeed*3.6)+' km/h'+(combo>1?'　'+combo+' COMBO':'')+(streak?'　正解 ×'+streak:''))
}
function atmosphere(){
 const id=regionAt(z),snow=id===8,shower=id===6,leaves=id===0,night=id===9||id===3,embers=id===7
 if(!snow&&!shower&&!leaves&&!night&&!embers)return
 for(let i=0;i<72;i++){
  let X=sin(58.2*i)*11+sin(time+i),D=((i*3.71+1000-z%32)%32+32)%32-2
  let Y=10-((time*(shower?9:snow?1.34:1.05)+i*3.51)%10)
  if(abs(X)<2.7&&Y<4)continue
  if(embers)beam([X,10-Y,D],[X+.04,10-Y-.22,D],.026,i%2?0xff6722:yellow)
  else if(shower)beam([X,Y,D],[X+.12,Y+.55,D],.013,0x9cd7ff)
  else if(leaves)tri([X,Y,D],[X+.15,Y+.16*sin(i+time*4),D],[X+.17,Y-.05,D+.12],i%2?0xffcc57:0xe8ff69)
  else ball(X,Y,D,.042,.045,.044,night?yellow:white,4)
 }
}

// A pocket charm is separate from the streak barrier.
let charm=false,noticeItem='',itemUntil=0,checkpoint=0,checkpointUntil=0,preview=null
function itemToast(label,col){
 noticeItem=label;itemUntil=elapsed+1.6
 burst(x,y+1,z,24,col)
 tone(659,.13,880);tone(988,.23,1318,.11)
}
function pickup(o){
 o.done=true
  if(charm){score+=150;itemToast('身代わり所持中 ＋150 pt',ice)}
  else{charm=true;itemToast('身代わりを手に入れた！',ice)}
}
function prize(o,d){
 if(d>46||d< -2)return
 let c=0x33f6ef
 group(o.x,o.y+.12*sin(time*4+o.z),d,.26*sin(time*3),.08*cos(time*4))
  smooth(0,0,0,.57,.605,.225,0xffbe29,16)
  smooth(0,0,-.077,.511,.539,.211,0x253575,16)
  smooth(0,-.035,-.235,.357,.274,.12,c,12)
  for(let s of [-1,1]){
   spike(s*.211,.143,-.25,.133,0,.081,s*.303,.338,-.23,c)
   smooth(s*.146,-.017,-.348,.04,.087,.022,ink,8)
  }
 for(let i=0;i<4;i++){
  let a=time*2+i*PI/2
  box(.69*cos(a),.68*sin(a),0,.084,.084,.084,i%2?white:c)
 }
 trans=null
 smooth(o.x,.028,d,.56,.023,.37,c,9)
}
function milestone(){
 const m=Math.floor(z/100)*100
 if(m<=checkpoint)return
 checkpoint=m;checkpointUntil=elapsed+(m%500===0?2.2:1.55)
 for(let s of [-1,1])burst(s*4,2,z+6,m%500===0?24:10,m%500===0?yellow:ice)
 ;(m%500===0?[523,659,784,1047]:[784,1047]).forEach((n,i)=>tone(n,.23,n*1.01,i*.086))
}
function runOverlay(){
 let on=state==='play',m=$('#milestone'),p=$('#ahead'),t=$('#prize'),b=$('#pocket')
 b.hidden=!on||!(guard||charm)
 txt(b,[guard?'バリア':'',charm?'身代わり':''].filter(Boolean).join(' ＋ '))
 m.hidden=!on||elapsed>=checkpointUntil
 if(!m.hidden){
  txt(m,checkpoint.toLocaleString('en-US')+' m')
  m.classList.toggle('major',checkpoint%500===0)
 }
 t.hidden=!on||elapsed>=itemUntil;txt(t,noticeItem)
 p.hidden=!on||!preview||!!gate
 if(!p.hidden){
  txt($('#lead'),(preview.boss?'ボス問題':'次の問題')+'　あと '+Math.ceil(preview.z-z)+' m')
  txt($('#question'),preview.q[0])
 }
 $('#region').hidden=!on||!m.hidden
 $('#pace').style.visibility=!m.hidden||!p.hidden||gate?'hidden':'visible'
}
// Every marked hoop leads into a stationary arena. Practice uses the same
// combat state, but never commits a score, a ghost or course progress.
let duel=null,fireballs=[],practice=false
const arenaDepth=10
function bossHealth(i){return 64+i*7}
function enterArena(){
 const round=practice?opponent+1:bossCount+1,maxHP=bossHealth(round-1)
 const scene=practice?opponent:(round-1)%stages.length
 duel={hits:0,taken:0,points:0,round,scene,species:stages[scene][0],hp:maxHP,maxHP,
  x:0,t:0,stage:'ready',timer:1.6,count:0,aim:0,flash:0,solved:false,shots:[]}
 fury=coinSpeed=0;fireballs=[];actualSpeed=trackTime=wall=air=baseY=y=vy=attack=boost=0
 target=null;notice=0;itemUntil=0;particles=[]
 duel.phase=0;duel.quizPoints=0;lockBoss(duel)
 tone(156,.53,71);tone(232,.62,110,.15)
}
function damageTitan(amount){
 let b=duel
 if(!b||gate||!b.solved||b.hp<=0||b.stage==='ready')return
 b.hits++;b.hp=max(Math.round(b.maxHP*(2-b.phase)/3),b.hp-amount);b.flash=.14
 burst(b.x,3.2,z+arenaDepth-1,10,fireCat?0xffa126:ice);tone(173,.1,69)
 if(b.phase<2&&b.hp<=Math.round(b.maxHP*(2-b.phase)/3)){b.phase++;lockBoss(b);return}
 if(!b.hp){
  lapFinish=elapsed;b.stage='clear';b.timer=1.35;b.shots=[];fireballs=[]
  bossCount++;b.points=bossPoints(b.hits,b.taken)+b.quizPoints;score+=b.points;victoryAt=time
  for(let i=0;i<4;i++)burst(b.x,3+i,z+arenaDepth,22,[ice,white,yellow,0xff4378][i])
  ;[392,494,587,784].forEach((f,i)=>tone(f,.32,f*1.06,i*.105))
 }
}
function tickParticles(dt){
 for(let p of particles){p.t-=dt;p.x+=p.a*dt;p.b-=16*dt;p.y+=p.b*dt;p.z+=p.c*dt}
 particles=particles.filter(p=>p.t>0)
}
function intermission(b){
 const next=bossCount%stages.length
 state='break';soundtrack();keys={};strikeHeld=false;axis=0;padId=null;target=null
 $('#panorama').style.backgroundImage=backdrop(next)
 $('#nextFace').src='bosses/'+stages[next][0]+'.webp'
 txt($('#nextStage'),'NEXT   /   STAGE 0'+(next+1))
 txt($('#nextPlace'),stages[next][2])
 txt($('#clearBadge'),'STAGE 0'+(b.scene+1)+'   CLEAR   ·   +'+b.points+' pt')
 txt($('#clearName'),titans[b.species][0]+' 撃破！')
 txt($('#clearStats'),'命中 '+b.hits+' 回　被弾 '+b.taken+' 回　◆ '+coins+'（累計）')
 resultPanel(b)
 $('main').hidden=true
 $('#breakScreen').hidden=false
 $('#goNext').focus?.({preventScroll:true})
}
function continueRun(){
 if(state!=='break')return
 $('#breakScreen').hidden=true;$('main').hidden=false
 duel=null;particles=[];fireballs=[];attack=x=y=vx=vy=air=baseY=landing=follow=zoom=0
 if(bossCount===8){homeBtn.onclick();return}
 planRace();shield=1.6;boost=0;target=null
 change('play');skyRealm();say(stages[currentScene()][2],1.35);tone(690,.19,990)
}
$('#goNext').onclick=continueRun
// Each guardian opens with its own move, then tests both heights.
const attackSets=[
 ['aim','mirror','ladder','sides','cascade','middle'],
 ['ladder','mirror','rush','cascade','sides','track'],
 ['rain','mirror','cascade','half','ladder','rush'],
 ['fan','mirror','ladder','split','cascade','rain','mirror'],
 ['cascade','mirror','storm','track','mirror','half','ladder'],
 ['mirror','storm','cascade','mirror','rush','ladder','rain'],
 ['storm','mirror','cascade','surge','mirror','rush','ladder'],
 ['mirror','storm','rush','mirror','cascade','track','ladder','mirror','barrage']
]
function bossHit(b,u,h){
 if((b.high&&h<=.42)||(b.low&&h>=.84))return false
 if(b.wave)return b.high||h<.84
 return b.targets.some(v=>abs(u-v)<b.radius)
}
function telegraph(b){
 setupVolley(b)
 b.aim=clamp(x,-3.48,3.48)
 b.targets=[b.aim];b.radius=1.31
 let direction=x>0?1:-1
 switch(b.kind){
  case 'phantom':case 'crossfire':b.targets=[-3.55,0,3.55];b.radius=.98;break
  case 'low':case 'high':b.targets=[-4,-2,0,2,4];b.radius=.84;break
  case 'sides':b.targets=[-3.2,3.2];b.radius=1.88;break
  case 'middle':b.targets=[0];b.radius=2.5;break
  case 'half':b.targets=[direction*2.14];b.radius=2.92;break
  case 'fan':b.targets=[-3.55,0,3.55];b.radius=.94;break
  case 'rain':b.targets=[b.aim,b.aim>0?b.aim-4.12:b.aim+4.12];b.radius=1.16;break
  case 'split':b.targets=[-1.95,1.95];b.radius=1.14;break
  case 'barrage':b.targets=[-4,-1.33,1.33,4];b.radius=.6;break
  case 'sky':case 'wave':case 'surge':b.targets=[0];b.radius=5.05;break
 }
 b.stage='warning';b.timer=b.windup=b.kind==='track'?1.32:b.wave?.96:1.06
 b.flight=b.kind==='surge'?.67:b.kind==='rain'?1.04:.88
 const pressure=b.scene/7+(b.hp<=b.maxHP*.36?.19:0)
 b.windup=b.chain?.19:b.mirror?1.02:.73*b.windup-.19*pressure
 b.timer=b.windup
 b.flight*=1-.25*pressure
 if(b.chain)b.flight=max(.56,b.flight*.8)
 if(!b.wave&&!b.high&&!b.low)b.radius+=pressure*(['fan','barrage'].includes(b.kind)?.12:.28)
 tone(b.high?845:b.wave?414:241,.22,b.wave?808:128)
}
function attackHint(b){
 return {phantom:'分身砲　金の印が本物！',crossfire:'分身の空中弾　地上へ！',low:'低空弾　↑ ジャンプ！',high:'空中弾　飛ばずに地上へ！',sky:'紫の空中波　飛ばずに地上へ！',split:'双連砲　中央か両端へ！',barrage:'四連弾　弾の間を抜けよう！',aim:titans[b.species][1]+'　↔ 左右に回避！',wave:'衝撃波　↑ ジャンプ！',surge:'高速波　↑ 早めにジャンプ！',
  sides:'はさみ撃ち　中央へ！',middle:'中央砲　左右の端へ！',half:b.targets[0]>0?'右を攻撃　← 左へ！':'左を攻撃　右へ →',
  fan:'三連弾　弾のすき間へ！',rain:'隕石落下　左右に移動！',track:b.stage==='warning'&&b.timer>.42?'追尾中　狙いを引きつけて！':'狙い固定　↔ 今すぐ移動！'}[b.kind]
}
function arenaStep(dt){
 let b=duel
 b.t+=dt;b.timer-=dt;b.flash-=dt;attack-=dt;shield-=dt;landing-=dt;notice-=dt;boost=0
 tickParticles(dt)
 if(b.stage==='clear'){
  if(b.timer<=0){
   if(practice){duel=null;finish();return}
   intermission(b)
  }
  return
 }
 let steer=keys.ArrowLeft||keys.a?-1:keys.ArrowRight||keys.d?1:axis
 if(steer)target=null
 let want=target===null?steer*10:clamp((target-x)*13,-12,12)
 vx=mix(vx,want,min(1,dt*18));x=clamp(x+vx*dt,-4.42,4.42)
 trackTime+=abs(vx)*dt
 vy-=24*dt;y+=vy*dt
 if(y<=0){y=vy=air=0}
 if(b.stage==='ready'&&b.timer>0)return
 if(b.stage==='ready'||(b.stage==='rest'&&b.timer<=0)){
  telegraph(b)
 }
 if(b.stage==='warning'&&b.kind==='track'&&b.timer>.42)b.targets[0]=b.aim=clamp(x,-3.48,3.48)
 b.x=b.mirror?mirrorSlots[b.real]:2.8*sin((b.t-1.6)*(.84+b.scene*.046))
 if(b.stage==='warning'&&b.timer<=0){
  b.stage='incoming';b.timer=b.flight;b.origin=b.x;castSound(b)
 }else if(b.stage==='incoming'&&b.timer<=0){
  b.impact=b.t;b.stage='rest';tone(95,.33,32,0,'triangle');b.timer=b.queue.length?.13:max(.23,.48-b.round*.032)
  if(bossHit(b,x,y)){
   hurt(b.high?'地上で回避！':b.wave?'衝撃波はジャンプ！':'左右に避けよう！')
   if(state!=='play')return
  }else{score+=15;tone(780,.125,1180)}
 }
 if((strikeHeld||keys.z||keys.Z)&&attack<=.08)strike()
 moveFire(dt)
 if(gate||!b.hp)return
 for(let s of b.shots){
  s.d+=dt*34
  if(s.d>=arenaDepth-1&&!s.used){
   s.used=true
   if(hitBody(b,s.x,2.32))damageTitan(2)
  }
 }
 b.shots=b.shots.filter(s=>!s.used)
}
function arenaHUD(){
 let b=duel,el=$('#duel')
 el.hidden=!b||state!=='play'
 if(el.hidden)return
 for(let id of ['#region','#meter','#note','#charge','#milestone','#progress','#pace'])$(id).hidden=true
 txt($('#foe'),titans[b.species][0]+'　'+b.hp+' / '+b.maxHP+'　命中 '+b.hits+'・被弾 '+b.taken)
 $('#lifeBar').style.width=100*b.hp/b.maxHP+'%'
 let hint=gate?'攻撃ロック中　正解で解除！':b.stage==='clear'?'撃破！　＋'+b.points+' pt':b.stage==='ready'?'攻撃解放！　−'+quizHit(b.maxHP)+' HP'+(b.firstTry?'　＋300 pt':''):b.stage==='rest'&&b.mirror?'金の印が本物！':b.stage==='rest'?'敵の正面で攻撃を長押し！':attackHint(b)
 txt($('#warn'),hint)
 $('#warn').style.color=b.stage==='warning'||b.stage==='incoming'?(b.high?'#edaaff':b.wave||b.low?'#6bfaff':'#ffab91'):'#ffeb7b'
}
function arenaDraw(){
 const b=duel
 for(let s of b.shots)for(let j=-1;j<=1;j++){
  let u=s.x+j*.38,v=s.y+(3.5-s.y)*s.d/arenaDepth
  beam([u-.38,v+.57,s.d],[u+.34,v-.57,s.d-.45],.12,j?yellow:white)
 }
 for(let p of particles)box(p.x,p.y,p.z-z,.14,.16,.29,p.C)
}

const titans=[
 ['ヴェノヒドラ','三頭毒牙','#fb34f2','#adff48',1.0],
 ['苔岩の巨兵','岩石砲','#ffad39','#d6ff58',1.22],
 ['いたずら飛行隊','追撃ミサイル','#19faff','#ffae36',1],
 ['月影の魔導士','流星群','#bc7aff','#ffdf79',1.12],
 ['キューブ竜','氷結弾','#358cff','#8dffff',1.24],
 ['空飛ぶ軍団長','爆裂ボム','#8df040','#ff7137',1],
 ['魔晶の覇王','紅蓮の魔槍','#ff1670','#ff96fa',1.09],
 ['星夜の竜王','蒼雷の審判','#526cff','#c0afff',1.08]
]
// Boss asset ID, Word Arrow landscape, location, drifting particles.
const stages=[
 [1,1,'風の草原','#fff697'],[2,4,'青空の港','#e1ffff'],
 [5,3,'夕映えの遺跡','#ffd580'],[4,8,'氷の王国','#edffff'],
 [3,5,'星晶の洞窟','#b0faff'],[6,6,'灼熱の火口','#ff9f39'],
 [7,7,'雷雲の浮城','#d1bcff'],[0,10,'月夜の毒林','#c8ff65']
]
const backdrop=i=>'url("arenas/bg'+stages[i][1]+'.webp")'
let opponent=0
const stageArt=$('#stageArt'),titan=$('#titan'),halo=$('#halo'),spells=$('#spells')
for(let [i,[species]] of stages.entries()){
 let name=titans[species][0]
 let btn=document.createElement('button')
 btn.style.backgroundImage='linear-gradient(transparent 48%,#080b29ee),'+backdrop(i)
 btn.innerHTML='<img alt="" src="bosses/'+species+'.webp">'+(i+1)+' '+name
 btn.onclick=()=>{opponent=i;mode='practice';refreshMode();settings.close()}
 $('#roster').append(btn)
}
function castSound(b){
 let f=[415,105,580,920,780,138,262,493][b.species]
 tone(f,.48,f*.24,0,'triangle');tone(101,.61,43,.07,'sine')
 if(b.wave)tone(510,.56,85,.08,'triangle')
 else for(let i=0;i<3;i++)tone(f*(1+i*.5),.17,f*.7,i*.09,'sine')
}
function surfaceFX(canvas){
 let r=min(devicePixelRatio,1.55,Math.sqrt(1650000/(W*H)))
 let w=Math.round(W*r),h=Math.round(H*r)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 let c=canvas.getContext('2d')
 c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,W,H)
 c.lineCap='round';c.lineJoin='round'
 return c
}
function mist(c,u,v,r,color,opacity=1){
 if(r<=0)return
 let g=c.createRadialGradient(u,v,0,u,v,r)
 g.addColorStop(0,'#ffffff');g.addColorStop(.19,color+'e0');g.addColorStop(.54,color+'60');g.addColorStop(1,color+'00')
 c.save();c.globalAlpha*=opacity;c.fillStyle=g;c.fillRect(u-r,v-r,r*2,r*2);c.restore()
}
function pathFX(c,pts,color,width,fill=false){
 c.beginPath();for(let p of pts)c.lineTo(p[0],p[1])
 if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
}
function ringFX(c,u,v,r,col,weight=1,h=1){
 c.beginPath();c.ellipse(u,v,r,r*h,0,0,2*PI);c.strokeStyle=col;c.lineWidth=weight;c.stroke()
}
function glyph(c,u,v,r,col,t,n=8){
 c.save();c.translate(u,v);c.rotate(t)
 ringFX(c,0,0,r,col,2);ringFX(c,0,0,r*.94,'#fff9')
 ringFX(c,0,0,r*.76,col,1.4)
 for(let j=0;j<n;j++){
  c.rotate(2*PI/n)
  pathFX(c,[[r*.74,0],[r*.86,-r*.046],[r,0],[r*.86,r*.046],[r*.74,0]],'#fff9',1.4)
  pathFX(c,[[r*.75,0],[r*.75*cos(4*PI/n),r*.75*sin(4*PI/n)]],col,1.4)
  for(let i=1;i<5;i++){
   let a=i*2*PI/(n*5),q=i%2?.86:.81
   pathFX(c,[[r*q*cos(a),r*q*sin(a)],[r*.9*cos(a),r*.9*sin(a)]],col,1.3)
  }
 }
 c.restore()
}
function arcFX(c,a,b,col,t,w){
 let path=[]
 for(let i=0;i<=13;i++){
  let k=i/13,v=sin(k*PI)*w*3.8
  path.push([mix(a[0],b[0],k)+v*sin(i*43+t*51),mix(a[1],b[1],k)+v*cos(i*47+t*69)])
 }
 pathFX(c,path,col,w*2);pathFX(c,path,'#fff',w*.55)
}
function sparksFX(c,u,v,r,t,col,n=32){
 for(let j=0;j<n;j++){
  let p=(t+j*.618)%1,a=j*2.4+.1*t,q=r*(.12+p*.94),l=r*(.06+.12*abs(sin(j)))
  let X=u+q*cos(a),Y=v+q*sin(a)
  pathFX(c,[[X,Y],[X+l*cos(a),Y+l*sin(a)]],j%3?col:'#fff',max(.35,(1-p)*r*.045))
 }
}
function titanFrame(b){
 const [name,spell,col,edge,factor]=titans[b.species]
 if(stageArt.hidden||titan.alt!==name){
  stageArt.hidden=false;titan.src='bosses/'+b.species+'.webp';titan.alt=name
  cv.classList.toggle('battling',true);stageArt.style.backgroundImage=backdrop(b.scene)
 }
 let c=surfaceFX(halo),fx=surfaceFX(spells),t=b.t
 let [X,Y]=project(b.x,W<H?4.54:3.65,arenaDepth),size=min(H*.37,W*.54)*factor
 let warn=b.stage==='warning',flight=b.stage==='incoming',dead=b.stage==='clear'
 let k=warn?clamp(1-b.timer/b.windup,0,1):0
 let fade=dead?clamp(b.timer/1.35,0,1):1
 let lunge=flight?max(0,b.timer/b.flight-.65)*.22:0
 if(b.mirror)size=min(size,scale*3.55/arenaDepth/1.94)
 size*=1+lunge+(warn?.03*k:0)
 if(W<H)Y=min(Y,H*.46)
 Y+=.019*size*sin(t*3)-size*.06*k
 titan.style.left=X+'px';titan.style.top=Y+'px';titan.style.height=size+'px';titan.style.width=size+'px'
 titan.style.opacity=fade
 titan.style.filter='drop-shadow(0 4px 4px #050526aa) brightness('+(1+max(0,b.flash)*3+(1-fade)*4)+')'
 mirrors(c,fx,b,X,Y,size)
 let base=project(b.x,0,arenaDepth)
 c.save()
 c.globalAlpha=fade
 let terrain=stages[b.scene][3]
 for(let i=0;i<40;i++){
  let u=(W*((i*.618+.04*sin(t*.53+i)+1)%1)),v=H*((i*.317+1+(b.species===4?1:-1)*(t*.042%1))%1)
  c.globalAlpha=fade*(.45+.41*sin(i+t*2))
  c.fillStyle=terrain
  c.beginPath();c.ellipse(u,v,i%3+1.4,1.3,t+i,0,2*PI);c.fill()
 }
 c.globalAlpha=fade
 c.save();c.translate(base[0],max(base[1],Y+size*.4));c.scale(1,.18)
 let shadow=c.createRadialGradient(0,0,0,0,0,size*.45)
 shadow.addColorStop(0,'#0f0825b0');shadow.addColorStop(1,'#13083600')
 c.fillStyle=shadow;c.fillRect(-size,-size,size*2,size*2);c.restore()
 mist(c,X,Y,size*.65,col,warn?.7:.28)
 if(warn||flight)glyph(c,X,Y,size*.51,col,t*.218,12)
 c.restore()
 if(dead){
  mist(fx,X,Y,size*.96,col,fade);sparksFX(fx,X,Y,size,1-fade,edge,78)
  ringFX(fx,X,Y,size*(1-fade),col,1+fade*5);return
 }
 if(b.flash>0){
  let a=1-b.flash/.14
  mist(fx,X,Y+size*.11,size*.19,fireCat?'#ff681a':'#28eaff',1-a)
  sparksFX(fx,X,Y+size*.11,size*.23,a,'#fff5a4',16)
 }
 let impact=t-(b.impact??-9)
 if(impact<.43&&b.stage==='rest'){
  let p=impact/.43
  fx.save();fx.globalAlpha=1-p
  for(let j of b.wave?[-3,0,3]:b.targets){
   let [u,v]=project(j,b.high?2.05:.1,0),r=min(W,H)*.19
   mist(fx,u,v,r,b.high?'#cc54ff':b.wave?'#24ddff':col,.75)
   ringFX(fx,u,v,r*(p+.3),'#fff',4,.34)
   sparksFX(fx,u,v,r,p,edge)
  }
  fx.restore()
 }
 if(!warn&&!flight)return
 let cue=b.high?'#db68ff':b.wave||b.low?'#24eaff':'#ff355a',P=flight?1-b.timer/b.flight:0
 let core=[X,Y+size*.11]
 if(warn){
  let r=size*(.087+.147*k)
  glyph(fx,...core,r*1.4,cue,-t*2)
  mist(fx,...core,r*1.29,col,.92)
  for(let j=0;j<6;j++){
   let a=j*PI/3+t*2
   arcFX(fx,[X+r*1.52*cos(a),core[1]+r*1.52*sin(a)],core,edge,t+j,1.6)
  }
 }else if(b.wave)waveFX(fx,b,P,col,t)
 else for(let aim of b.targets)boltFX(fx,b,P,b.high?'#cd50ff':b.low?'#11caff':col,edge,t,aim)
}
function waveFX(c,b,p,col,t){
 let d=arenaDepth*(1-p),cyan=b.high?'#de55ff':'#2af6ff',height=b.high?2.05:.64
 for(let j=3;j>=0;j--){
  let z0=d+j*.52,a=project(-5,height,z0),e=project(5,height,z0)
  c.save();c.globalAlpha=1-j*.24
  let q=scale/a[2],g=c.createLinearGradient(0,a[1]-q*.36,0,a[1]+q*.68)
  g.addColorStop(0,cyan+'00');g.addColorStop(.33,cyan+'b0');g.addColorStop(1,col+'00')
  c.fillStyle=g;c.fillRect(a[0],a[1]-q*.36,e[0]-a[0],q*1.04)
  for(let i=0;i<6;i++){
   let u=mix(a[0],e[0],i/6),v=a[1],r=(e[0]-a[0])/6
   arcFX(c,[u,v],[u+r,v],j?col:cyan,t+i+j,q*.051)
   if(!j){
    mist(c,u+r*.5,v,q*.52,cyan,.87)
    for(let k=0;k<6;k++){
     let f=(k*.384+i*.31+t*2)%1,X=u+r*k/6
     pathFX(c,[[X,v-f*q*.67],[X+q*.07,v-f*q]],k%2?cyan:'#fff',q*.03)
    }
   }
  }
  c.restore()
 }
}
function boltFX(c,b,p,col,edge,t,aim){
 let id=b.species,branches=id===0&&b.targets.length===1?3:1
 for(let j=0;j<branches;j++){
  function point(k){
   let h=sin(k*PI),a=j*2.094+k*5
   if(b.kind==="rain")return project(aim,1.1+9*(1-k*k),4*(1-k))
   if(b.high||b.low||b.mirror){
    const start=b.mirror?(b.kind==='crossfire'?-aim:aim):b.origin
    return project(mix(start,aim,k),mix(W<H?4.54:3.65,b.high?2.16:b.low?.52:1.1,k),arenaDepth*(1-k))
   }
   return project(mix(b.origin,aim,k)+(branches>1?cos(a)*(.62+h):0),
    mix(W<H?4.15:3.05,1.1,k)+(id===1||id===5?2.2*h:branches>1?sin(a)*(.45+h*.6):0),arenaDepth*(1-k))
  }
  let [u,v,d]=point(p),r=scale/d*(branches>1?.48:min(1.22,b.radius*.72))
  c.save()
  for(let s=12;s>0;s--){
   let k=max(0,p-s*.033),a=point(k),e=point(max(0,p-(s-1)*.033)),w=1-s/13
   c.globalAlpha=w*.83
   pathFX(c,[a,e],col,r*w*.88);pathFX(c,[a,e],'#fff',r*w*.23)
   mist(c,a[0]+sin(t*8+s)*r*.43,a[1]+cos(s*3+t*7)*r*.52,r*w*.48,edge)
  }
  c.globalAlpha=1;mist(c,u,v,2.12*r,col,.94)
  if(id===7||id===6)for(let i of [-1,1])arcFX(c,point(0),[u+r*i*.52,v],edge,t+i,r*.077)
  sparksFX(c,u,v,r*1.41,t*1.7,edge,18)
  c.translate(u,v);c.scale(r,r)
  const poly=(pts,color)=>pathFX(c,pts,color,1,true)
  function gem(x,y,l,w,color){
   poly([[x,y-l],[x+w,y],[x,y+l],[x-w,y]],color)
   poly([[x,y-l],[x,y+l],[x-w,y]],'#ffffff89')
   poly([[x,y],[x+w,y],[x,y+l]],'#29054973')
  }
  function orb(x,y,s,a,b){
   let g=c.createRadialGradient(x-s*.32,y-s*.39,0,x,y,s)
   g.addColorStop(0,'#fff');g.addColorStop(.25,a);g.addColorStop(.8,b);g.addColorStop(1,a)
   c.fillStyle=g;c.beginPath();c.arc(x,y,s,0,PI*2);c.fill()
  }
  if(id===0){
   orb(0,0,.79,'#ffadff','#990084')
   c.rotate(t*5+j);ringFX(c,0,0,1,edge,.085,.46)
   orb(.85,.29,.19,edge,'#469100');orb(-.71,-.31,.13,edge,'#469100')
  }else if(id===1){
   c.rotate(t*4)
   for(let i=0;i<8;i++){
    c.rotate(PI/4);poly([[0,0],[.83,0],[.62,.62]],['#522f27','#855131','#dc9a58','#99583c'][i%4])
    pathFX(c,[[.81,0],[.53,.08],[.29,.01]],'#ffde60',.05)
    gem(1.14,0,.22,.13,i%2?edge:'#ad6242')
   }
   mist(c,0,0,.54,col)
  }else if(id===2){
   let a=point(max(0,p-.12));c.rotate(Math.atan2(v-a[1],u-a[0])-PI/2)
   mist(c,0,-1.15,.98,edge)
   for(let i of [-1,1])poly([[0,0],[.79*i,-.95],[.3*i,-.84]],'#ff6631')
   poly([[-.41,-.82],[.41,-.82],[.41,.43],[0,1.08],[-.41,.43]],'#e9ffff')
   poly([[0,-.82],[.41,-.82],[.41,.43],[0,1.08]],'#387496')
   poly([[-.41,.4],[.41,.4],[0,1.08]],'#ff401c');orb(0,-.17,.23,col,'#005372')
  }else if(id===3){
   c.rotate(t*4);c.save();c.scale(.02,.02);glyph(c,0,0,62,edge,-t*6,5);c.restore()
   for(let i=0;i<5;i++){c.rotate(PI*.4);gem(0,.45,.6,.32,edge);gem(0,1.34,.18,.08,'#fff')}
   mist(c,0,0,.71,col)
  }else if(id===4){
   c.rotate(t*2)
   for(let i=0;i<3;i++){
    c.rotate(PI*2/3);poly([[0,0],[0,-.95],[.823,-.475],[.823,.475]],['#1a59d9','#53cdff','#d3ffff'][i])
    pathFX(c,[[0,-.95],[0,0],[.823,.475]],'#fff',.036)
    gem(-.36,-1,.32,.13,edge)
   }
  }else if(id===5){
   c.rotate(t*3);orb(0,0,.83,'#52547b','#100c28')
   pathFX(c,[[0,-.78],[.09,-1.05],[.36,-1.21]],'#ffbf53',.13)
   mist(c,.36,-1.21,.5,edge);sparksFX(c,.36,-1.21,.56,t*3,edge,12)
   for(let i of [-1,1])gem(.26*i,.03,.28,.105,'#ff5124')
  }else if(id===6){
   c.rotate(.36*sin(t*6));gem(0,0,1.65,.46,col);gem(0,0,1,.14,'#fff')
   for(let i of [-1,1])gem(.72*i,-.22,.83,.21,edge)
   ringFX(c,0,0,1.16,'#fff',.05,.25)
  }else{
   c.rotate(t*5);c.save();c.scale(.02,.02);glyph(c,0,0,55,col,-t*7,6);c.restore()
   for(let i=0;i<6;i++){c.rotate(PI/3);arcFX(c,[0,0],[1.36,0],edge,t+i,.059)}
   orb(0,0,.5,'#ffffff','#5653ff')
  }
  c.restore()
 }
}
