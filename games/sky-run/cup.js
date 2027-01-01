// All three runners compete for one set of course pickups.
const drivers=['あなた','ミント','ルビー'],tickHz=100
let rivals=[],splits=[],lapStart=0,lapCoins=0,lapFinish=0,lapTicks=0,coinSpeed=0
const owners=new Map(),levels=['弱い','普通','強い']
let level=1
try{let n=Number(localStorage.skyCpu);if(levels[n])level=n}catch{}
const levelButton=$('#difficulty')
function levelText(){levelButton.textContent='CPU　'+levels[level]+'　›'}
levelText()
levelButton.onclick=()=>{level=(level+1)%3;levelText();try{localStorage.skyCpu=level}catch{}}
function take(o,id){
 if(owners.has(o.pickup))return false
 owners.set(o.pickup,id);o.done=true
 if(!id){coins+=o.kind==='gem'?15:1;coinSpeed=min(.18,coinSpeed+(o.kind==='gem'?.25:.065))}
 return true
}
// Local radius of the road: the inner edge covers less distance per metre.
function lineFactor(u,s,lateral){
 let k=(heading(s+.5)-heading(s-.5))
 return (1-min(.125,.001*lateral*lateral))/clamp(1-u*k,.81,1.21)
}
function advanceRivals(t){
 const until=Math.floor(t*tickHz)
 while(lapTicks<until&&rivals.some(r=>!r.finished)){
  lapTicks++
  for(let j=0;j<2;j++){
   const r=rivals[(j+lapTicks)%2]
   if(r.finished)continue
   const step=r.sim.next()
   if(step.done){r.finished=true;Object.assign(r,step.value)}
   else r.pose=step.value
  }
 }
 for(let o of hazards)if(!o.done&&o.pickup!=null&&owners.has(o.pickup))o.done=true
}
function planRace(){
 rankLast=rankCandidate=0;rankUntil=0;owners.clear();lapTicks=coinSpeed=0
 const index=bossCount
 let end=Math.floor(z/120)
 if(z%120>=107)end++
 while(!isBoss(end))end++
 const live=hazards
 hazards=[]
 try{
  for(let i=Math.floor(z/120);i<=end;i++)generate(i)
  const track=hazards.filter(o=>o.z>z+.5).sort((a,b)=>a.z-b.z)
  rivals=[1,2].map(id=>{
   const sim=simulateRival(id,track,end*120+108,index)
   return {id,sim,pose:sim.next().value,arrival:Infinity,time:Infinity}
  })
 }finally{hazards=live}
 lapStart=elapsed;lapCoins=coins;lapFinish=0
}
function* simulateRival(id,map,goal,stage){
 const dt=1/tickHz,side=id===1?-1:1,startZ=z
 let u=side*2.38,s=startZ,v=0,cash=0,cursor=0,dash=0,correctLast=false
 const rnd=k=>hash(stage*89+id,k+401)
 const speed=(id===1?1.018:.994)*[.9,1,1.068][level]+.026*(rnd(23)-.5)
 let ticks=0,accel=0,meter=0,turbo=0
 while(s<goal&&ticks<tickHz*220){
  yield [u,v,s,cash,turbo]
  ticks++
  let i=Math.floor(s/120),p=s%120,gap=!field(i),dest=side*2.56
  if(p>20&&p<55){
   let lane=hash(i,stage+491)<.5?side:-side
   dest=lane===sideOf(i)?lane*(.65+clamp((p-28)*.21,0,3.52)):lane*2.35
  }else if(p>53&&p<84){
   let gem=map.find(o=>o.kind==='gem'&&o.z>s&&o.z<s+28)
   dest=gap?(rnd(i+301)<[.45,.74,.96][level]?(dirtCenter(i)===0?side*3:0):dirtCenter(i)):gem?.x??side*2.4
  }else if(id===2&&p>1&&p<18&&(i>0||level===2))dest=0
  if(p<51){
   const inside=clamp((heading(s+9)-heading(s+5))*19,-3.7,3.7)
   if(i===0&&p<18&&level<2)dest=side*2.4;else if(p<20||level===2&&p>44)dest=mix(dest,inside,[0,.38,.83][level])
  }
  const hazard=map.find(o=>o.kind==='rock'&&o.z>s&&o.z<s+12)
  if(hazard&&abs(dest-hazard.x)<1.65&&rnd(hazard.z+200)<[.25,.63,.92][level]&&rise(hazard,ticks*dt+(hazard.z-s)/baseSpeed(s))>.2)
   dest=hazard.x===0?side*2.5:0
  const lateral=clamp((dest-u)/dt,-10,10)
  u+=lateral*dt
  if(meter>=100&&turbo<=0&&p<50){meter=0;turbo=3}
  turbo=max(0,turbo-dt);accel=max(0,accel-dt*.087)
  const delta=raceSpeed(u,s,lateral,accel,dash>0,turbo>0)
  s=min(goal,s+delta*dt*speed)
  dash-=dt;v=floorAt(u,s)
  // Use the same pickup window as the player's, including side entries.
  for(let j=max(0,cursor-4);j<map.length&&map[j].z<s+.9;j++){
   const o=map[j],gem=o.kind==='gem'
   if(o.pickup==null||o.upper||abs(s-o.z)>=(gem?.9:.84)||abs(u-o.x)>=(gem?1.25:1.15))continue
   if(abs(v+(gem?.9:.85)-o.y)<1.45&&take(o,id)){
    cash+=gem?15:1;meter+=gem?18:2;accel=min(.18,accel+(gem?.25:.065))
   }
  }
  while(cursor<map.length&&map[cursor].z<=s){
   let o=map[cursor++],near=abs(u-o.x)
   if(o.kind==='rock'&&near<1.52&&rise(o,ticks*dt)>.3&&turbo<=0)meter=max(-100,meter-30)
   if(o.kind==='enemy'&&near<1.55){if(turbo>0||rnd(cursor+127)<[.34,.64,.9][level])meter+=40;else meter=max(-100,meter-30)}
   meter=min(100,meter)
  }
 }
 const arrival=ticks*dt
 // Individual shot cycles, aim errors and time lost dodging the guardian.
 let quizPoints=0
 for(let phase=0;phase<3;phase++){
  correctLast=rnd(goal+phase)<([.48,.7,.9][level]+(id===2?.08:0))
  if(correctLast){cash+=4;quizPoints+=300}
 }
 let hp=bossHealth(stage)-3*quizHit(bossHealth(stage)),fight=3*1.15,shot=0,hits=0,taken=0
 while(hp>0&&shot<360){
  fight+=id===1?.35:.31
  if(rnd(800+shot)<.82-stage*.017){hp-=id===1?2:(shot%2?2:1);hits++}
  if(shot%5===4&&rnd(3300+shot)<[.6,.36,.16][level]+stage*.025)taken++
  if(++shot%8===0)fight+=(.26+stage*.05)*rnd(2400+shot)
 }
 return {points:bossPoints(hits,taken)+quizPoints,arrival,time:arrival+fight*[1.22,1,.81][level],cash,pose:[u,v,s,cash,0]}
}
function drawRivals(){
 if(state==='end'||practice)return
 for(let r of rivals){
  let [u,v,s,tally,turbo]=r.pose,d=s-z
  if(d< -4.2||d>48||elapsed-lapStart>=r.arrival)continue
  if(abs(d)<1.2&&abs(u-x)<.81)u=clamp(x+(r.id===1?-1:1)*.85,-4.58,4.58)
  const mint=r.id===1,color=mint?0x00dbbd:0xff3868,trim=mint?0x006787:0x92216f
  if(turbo>0)for(let a of [-1,1])beam([u+a*.16,v+.4,d],[u+a*.29,v+.3,d-2.1],.055,color)
  let f=sin(s*1.08),jump=v>floorAt(u,s)+.1
  group(u,v+.35+.042*abs(f),d,0,.055*f,.45)
  let ball3=(X,Y,Z,a,b,c,t)=>smooth(X,Y,Z,a,b,c,t,d>12?6:9)
  ball3(0,0,0,.57,.49,.88,trim)
  ball3(0,.57,.45,.83,.78,.7,color)
  for(let side of [-1,1]){
   if(mint)spike(.47*side,1,.34,.39,.05,.33,1.02*side,1.99,.11,trim)
   else {ball3(.42*side,1.59,.4,.24,.82,.25,color);ball3(.42*side,2.16,.4,.19,.29,.24,trim)}
   ball3(.66*side,.33,.55,.26,.29,.42,white)
   for(let a of [-1,1])ball3(.41*side,-.47+(jump?.19:.18*a*side*f),.54*a+side*f*.19,.225,.32,.34,white)
  }
  ball3(0,.08,.25,.65,.21,.58,0xffd852)
  if(mint){beam([0,0,-.54],[.35*f,.53,-1.49],.22,color);ball3(.35*f,.53,-1.49,.26,.26,.33,white)}
  else ball3(0,.09,-.89,.39,.38,.35,white)
  trans=null
  smooth(u,floorAt(u,s)+.02,d,.39,.014,.5,trim,7)
 }
}
const fmtTime=t=>{const c=Math.round(t*100);return Math.floor(c/6000)+':'+((c%6000)/100).toFixed(2).padStart(5,'0')}
// Centiseconds: each coin saves 0.05s, every 100 boss points saves 0.1s.
const clock=r=>Math.round(r.time*100)-r.cash*5-Math.round(r.points/10)
function standings(rows){
 let sorted=rows.slice().sort((a,b)=>clock(a)-clock(b)||b.cash-a.cash)
 return '<table><thead><tr><th>順位</th><th>タイム</th><th>◆</th><th>ボスpt</th><th>総合</th></tr></thead><tbody>'+sorted.map((r,i)=>
 '<tr class="pilot'+r.id+'"><th>'+(i+1)+' '+drivers[r.id]+'</th><td>'+fmtTime(r.time)+'</td><td>'+r.cash+'</td><td>'+r.points+'</td><td>'+fmtTime(clock(r)/100)+'</td></tr>').join('')+'</tbody></table>'
}
function resultPanel(b){
 advanceRivals(126)
 let final=bossCount===8
 let rows=[{id:0,time:lapFinish-lapStart,cash:coins-lapCoins,points:b.points},...rivals.map(({id,time,cash,points})=>({id,time,cash,points}))]
 splits.push(rows)
 let html=standings(rows)
 if(final){
  const totals=drivers.map((name,id)=>({id,points:splits.reduce((n,a)=>n+a[id].points,0),time:splits.reduce((n,a)=>n+a[id].time,0),cash:splits.reduce((n,a)=>n+a[id].cash,0)}))
  html+='<h3>全8コース 総合成績</h3>'+standings(totals)
  txt($('#nextStage'),'ALL STAGES CLEAR')
  txt($('#nextPlace'),'全ボス撃破！')
  $('#nextFace').src=fireCat?'fire.webp':'bolt.webp'
  $('#panorama').style.backgroundImage=backdrop(7)
  saveRun();let total=Math.floor(score+z+coins*5);storeResult(total);best=max(best,total)
  try{localStorage.skyMarathonScore=best}catch{saved=false}
 }
 $('#ranking').innerHTML=html+'<small>CPU '+levels[level]+'　◆ 1枚 −0.05秒 ／ ボス100pt −0.1秒</small>'
 txt($('#goNext'),final?'タイトルへ':'続ける　▶')
}
let rankLast=0,rankCandidate=0,rankSince=0,rankUntil=0
function rankEffect(place,t,rank){
 const fx=$('#passFX')
 if(!rankLast||t<.85)rankLast=place
 if(place!==rankCandidate){rankCandidate=place;rankSince=t}
 // Ignore brief nose-to-nose flicker in the celebration, never delay the live number.
 if(place!==rankLast&&t-rankSince>.12){
  const up=place<rankLast
  rankLast=place;rankUntil=t+1.23
  txt(fx,up?(place===1?'▲  トップに浮上！':'▲  追い抜いた！'):'▼  '+place+'位に後退')
  fx.classList.toggle('down',!up)
  fx.hidden=false
  for(const el of [fx,rank]){
   el.classList.remove('swap')
   void el.offsetWidth
   el.classList.add('swap')
  }
  if(up){
   tone(470,.16,990);tone(930,.23,1450,.09)
   for(let side of [-1,1])burst(x+side*.68,y+.45,z,10,place===1?yellow:ice)
  }else tone(430,.18,240)
 }
 fx.hidden=t>=rankUntil||place!==rankLast
}
function raceHUD(){
 const el=$('#raceBar')
 el.hidden=state!=='play'||practice||!!gate||!rivals.length
 if(el.hidden)return
 let t=(lapFinish||elapsed)-lapStart
 let line=rivals.map(r=>{
  let [u,v,s,c]=r.pose
  let label=t>=r.time?'完走':t>=r.arrival?'ボス戦':abs(s-z)<.5?'並走':(s>=z?'+':'−')+Math.round(abs(s-z))+'m'
  return drivers[r.id]+' '+label+' ◆'+(t>=r.arrival?r.cash:c)
 })
 const place=1+rivals.filter(r=>r.pose[2]>z+.01).length
 const rank=$('#position')
 rank.hidden=!!duel
 if(duel)$('#passFX').hidden=true;else rankEffect(place,t,rank)
 txt(rank,place+'位')
 rank.classList.toggle('leader',place===1)
 txt($('#splits'),fmtTime(t)+'　'+line.join('　'))
}
