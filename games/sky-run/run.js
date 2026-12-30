const ink=0x20203c,coal=0x30304e,yellow=0xffce0a,light=0xfff464,ice=0x08edff,white=0xfff9eb,blue=0x126fbe,teal=0x06b9bc;
let state='title',x=0,y=0,z=0,time=0,vx=0,vy=0,wall=0,wallTime=0,air=0,attack=0,shield=0,boost=0,coins=0,health=3,score=0,best=0,gate=null,hazards=[],particles=[],target=null,axis=0,keys={},notice=0,sound=true,audio,combo=0,distance=1200,landing=0,prevent=0,trackTime=0;
let menu=$('#menu'),quiz=$('#quiz'),note=$('#note'),start=$('#start'),foot=$('footer'),pad=$('#pad'),stick=$('#stick'),pause=$('#pause'),how=$('#how'),answers=$('#answers'),help=$('#help')
try{best=+localStorage.sky3best||0}catch{}
function txt(el,s){if(el.textContent!==s)el.textContent=s}
function say(s,d=1.3){note.textContent=s;notice=d}
function tone(f,d=.14,b=f*1.25,delay=0,type='sine'){if(!audio||!sound)return;let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.075,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d)}
function burst(X,Y,Z,n,C){for(let i=0;i<n;i++)particles.push({x:X,y:Y,z:Z,a:Math.random()*12-6,b:Math.random()*10,c:Math.random()*9-4,t:.28+Math.random()*.4,C:i%3?C:white})}
function rai(ghost=false){
let ink=fireCat?0xb42a24:0x20203c,coal=fireCat?0xe24a19:0x30304e,yellow=fireCat?0xff8420:0xffce0a,ice=fireCat?0xffeb42:0x08edff
let title=state==='title',run=title?0:sin(trackTime*1.09),jump=y>baseY+.04&&!wall,bob=title?.035*sin(time*3):jump?0:.07*abs(run),dir=title?PI-.48+.16*sin(time):vx*.023+(!fireCat&&attack>0?swipeSide*.52*sin(attack*11):0);
let size=title?1.05:.6;group(x,y+bob+.67*size,0,dir,-wall*1.07-vx*.016,size);
smooth(0,0,0,.39,.42,.76,ink,16);smooth(0,.06,-.31,.4,.38,.48,coal,14)
for(let s of [-1,1]){
for(let f of [-1,1]){
let r=(jump?f*.64:s*f*run),u=s*.255,p=f*.41,dy=jump?.2:max(0,s*f*cos(trackTime*1.09))*.23*(title?0:1),knee=[u*1.2,-.27+dy*.5,p+r*.24+f*.12],paw=[u*1.16,-.55+dy,p+r*.43];
if(!fireCat&&f===1&&s===swipeSide&&attack>0){
let t=1-attack/.48,k=sin(t*PI),end=[s*(.32+1.05*k*cos(PI*t)),.01+k*(1.52-1.88*t),.65+1.35*k];
beam([u,0,p],end,.224,yellow);smooth(...end,.27,.24,.31,white,11)
for(let i=-1;i<=1;i++)beam([end[0]+.13*i,end[1],end[2]+.19],[end[0]+.17*i,end[1]-.24,end[2]+.51],.063,ice)
continue}
smooth(u,-.03,p,.205,.22,.25,yellow);smooth(...knee,.154,.163,.181,ink,8);beam([u,0,p],knee,.169,ink);beam(knee,paw,.138,yellow);smooth(...paw,.156,.117,.2,white);smooth(u*1.19,-.4+dy*.8,p+r*.32,.146,.096,.14,ink)}
beam([s*.31,.22,-.46],[s*.405,.01,-.21],.074,yellow);beam([s*.405,.01,-.21],[s*.4,.15,-.1],.066,light)
}
let swing=sin(time*7)*.1,tail=[[0,.1,-.59],[.13,.24,-.98],[.31+swing,.55,-1.16],[.08+swing,.54,-1.26],[.39+swing,.86,-1.34]];
if(fireCat){
 for(let i=0;i<8;i++){let r=.15+.034*sin(i);smooth(.22*sin(i*.52+time*3),.06+i*.112,-.58-i*.107,r,r*1.2,r,i<5?0xff5418:0xffd033,8)}
 spike(.05,.8,-1.33,.17,0,.19,swing,1.38,-1.46,0xff6d12)
}else{
for(let i=1;i<tail.length;i++)beam(tail[i-1],tail[i],i<3?.11:.085,i===1?ink:yellow)
beam(tail[3],tail[4],.046,light)}
smooth(0,.28,.41,.55,.48,.46,white,16)
for(let s of [-1,1]){
for(let i=0;i<3;i++)spike(s*.32,.14+.16*i,.36,.18,.1,.25,s*(.54+.11*i),.02+i*.28,.07,white)
}
smooth(0,.73,.55,.59,.55,.55,ink,24);
for(let s of [-1,1]){
if(fireCat){
 spike(s*.34,.95,.5,.28,0,.26,s*.6,1.67,.36,0xff6c1a)
 spike(s*.34,1,.65,.19,0,.15,s*.56,1.54,.52,0xffec89)
 smooth(s*.38,.5,.96,.17,.13,.105,white,10)
}else{
spike(s*.33,.88,.47,.27,0,.29,s*.85,1.42,.01,ink);spike(s*.36,.92,.43,.2,0,.18,s*.77,1.35,.03,yellow);
beam([s*.4,1,.61],[s*.699,1.27,.22],.077,ice)
spike(s*.32,.9,.43,.19,0,.17,s*.68,1.07,-.27,coal)
spike(s*.27,1.05,.54,.2,0,.25,s*.52,1.36,-.1,yellow)}
beam([s*.21,.66,1.049],[s*.438,.79,.917],.109,white);smooth(s*.295,.68,1.09,.104,.122,.048,fireCat?0x61ebbb:0x00c9fb);smooth(s*.293,.68,1.133,.059,.088,.027,ink)
smooth(s*.27,.715,1.16,.027,.032,.02,white,7);beam([s*.13,.745,1.095],[s*.49,.93,.87],.069,yellow)
}
if(!fireCat){spike(0,1.12,.5,.235,0,.34,0,1.63,-.19,ink);spike(0,1.14,.61,.11,0,.3,0,1.53,-.09,yellow);
}else smooth(0,1.13,.7,.13,.22,.16,light,10);beam([0,1.24,.64],[0,.76,1.102],.103,yellow);smooth(0,.46,.94,.407,.218,.239,yellow,18);smooth(0,.52,1.18,.092,.054,.054,ink);
smooth(0,.07,.861,.151,.198,.072,yellow);smooth(0,.07,.937,.092,.128,.05,ice)
trans=null;if(ghost)return;
if(fireCat)flame();else slash()
if(boost>0||wall||air===2)for(let i=-1;i<2;i++){let u=x+i*.27;beam([u,y+.46,-.4],[u+i*.22,y+.32,-2.3+sin(i+time*22)*.53],.05,i?yellow:ice)}
if(!gapAt(x,z)&&y<baseY+7)smooth(x,baseY+.042,0,title?.59:.35,.026,title?.85:.5,0x876c74,8)
}
function imp(o,d){
if(d>26){ball(o.x,1+floorAt(o.x,o.z),d,.9,1,.8,0x9c35bf);for(let s of [-1,1])box(o.x+s*.27,1.15+floorAt(o.x,o.z),d-.75,.29,.31,.13,yellow);return}
let boss=o.big?1.25:1,anim=time*4+o.z,hand=.17*sin(anim*1.5),face=clamp((x-o.x)*.12,-.5,.5)
group(o.x,floorAt(o.x,o.z)+.93+sin(anim)*.14,d,PI-face,.08*sin(anim),boss)
const purple=0xa73ee8,deep=0x491565,lip=0xda58ef
smooth(0,0,0,.85,.94,.68,purple,13)
smooth(0,-.35,.51,.62,.45,.25,lip,11)
smooth(0,-.37,.568,.535,.35,.224,0x3a123f,11)
smooth(0,-.55,.69,.304,.113,.083,0xff4674,9)
for(let s of [-1,1]){
let u=.68*s;
beam([s*.49,.51,0],[s*.91,.74,0],.255,deep);beam([s*.9,.74,0],[s*1.06,1.04,0],.185,0x7d2d9e)
spike(s*1.045,1.02,0,.15,0,.16,s*.94,1.37,.06,0xff8a94)
smooth(s*.29,.255,.56,.315,.34,.174,deep,10)
smooth(s*.29,.256,.625,.257,.263,.15,0xffda22,11)
smooth(s*.235,.24,.77,.067,.181,.035,0x291034,8)
smooth(s*.21,.312,.81,.041,.051,.029,white,6)
beam([s*.068,.4,.79],[s*.61,.656,.49],.093,0x6d239a)
spike(s*.335,-.17,.764,.092,0,.085,s*.32,-.406,.8,white)
spike(s*.19,-.609,.763,.08,0,.072,s*.17,-.46,.81,white)
let f=s*hand;beam([s*.64,.03,0],[s*1.03,f,.14],.117,deep);smooth(s*1.035,f,.2,.258,.257,.27,purple,8)
for(let l=-1;l<=1;l++)smooth(s*1.04+l*.12,f+.03,.408,.079,.12,.102,lip,6)
smooth(s*.355,-.719,.1+f,.197,.18,.29,deep,8)
}
spike(0,.79,.3,.145,0,.145,0,1.16,.42,0x38e3ff)
trans=null
}
function slash(){
if(attack<=0)return
let t=1-attack/.48,sg=swipeSide
for(let i=0;i<3;i++)for(let j=0;j<9;j++){
let path=k=>{let p=clamp(t*1.54-k*.055,0,1),a=1.32-2.52*p;return [x+sg*(sin(a)*1.98+(i-1)*.23),y+1.95-p*1.46+i*.19,1.23+cos(a)*1.63]}
beam(path(j),path(j+1),.082*(1-j*.09)*sin(PI*t),j<3?white:i===1?ice:light)
}
}
let swipeSide=1,baseY=0,sceneY=0,stairCam=0;
function floorAt(X,Z){
let segment=Math.floor(Z/120),p=Z-segment*120,side=segment%2?1:-1;
if(X*side<=0||p<28||p>=56)return 0;
return min(12,Math.floor(p-28)+1,Math.ceil(56-p))*.265
}
function land(k,d){
let Z=k*4,p=((Z%120)+120)%120,area=Math.floor((Z+4)/40)%3;
if(p>=64&&p<80&&Z>=0)return chasm(Z,d);if(p===56||p===60)runway(d);
let grass=area===0,dirt=area===1,top=grass?(k%2?0x8fd441:0x95da45):dirt?(k%2?0xe69953:0xe99f59):(k%2?0xe1dbba:0xeae3cc)
let zone=regionAt(Z)%5
if(zone)top=[[0,0,0],[0x5cb96b,0xb97d49,0xc4bca5],[0xe7a450,0xd77640,0xfbc584],[0x7380d9,0x645598,0x849fee],[0x7cd6b4,0xffbc83,0xffebc7]][zone][area]+(k%2?0:0x000306)
for(let s of [-1,1]){
let h=floorAt(s,Z),stair=(p>=28&&p<40||p>=44&&p<56)&&h>0;
if(stair){for(let i=0;i<4;i++){
let a=floorAt(s,Z+i+.5),u=d+i+.5;box(s*2.5,a/2-.37,u,5,a+.74,1,0x854937);box(s*2.5,a-.077,u,5,.154,1,0xffcc79);box(s*2.5,a-.09,u-.505,5,.067,.032,white)
}}
else{box(s*2.5,h/2-.48,d+2,5,h+.92,4.01,grass?0x725135:0x995f46);box(s*2.5,h-.127,d+2,5,.252,4.005,top)
for(let i=0;i<4;i++){let u=.3+4.45*abs(sin(k*8.27+i*17+s)),v=d+.37+i*.91;
if(grass){tri([s*u,h+.01,v],[s*(u+.09),h+.15,v+.04],[s*(u+.08),h+.01,v],0x5fb946);tri([s*(u+.05),h+.01,v],[s*(u-.08),h+.12,v],[s*(u+.13),h+.01,v],0xc7ef49)}
else if(dirt)box(s*u,h+.009,v,.19+i*.08,.014,.15,0xca824b)
else box(s*2.5,h+.003,v,4.98,.007,.03,0xb1a994)
}}
box(s*5.17,h/2-.27,d+2,.37,h+.54,4,grass?0x389238:dirt?0xaa673b:0x496b8a);
if(h>0){box(s*.076,h+.026,d+2,.14,.058,4,light)}
if(grass||dirt){box(s*7.7,-.6,d+2,5.1,1.1,4.01,regions[regionAt(Z)][6])
if(zone===3||zone===2){if(k%2===0)crystal(6.4*s,0,d+1,1.48,.44,zone===3?ice:0xff9856)}else for(let n=0;n<3;n++){let u=s*(5.55+abs(sin(n*11+k*8))*1.26),v=d+n*1.3;spike(u,-.08,v,.39,0,.44,u+.25,.54+.45*cos(k+n),v,0x29a355);if(n===0&&d<32)ball(u,.58,v,.18,.21,.14,k%2?white:yellow,4)}
}else{box(s*5.1,h+.07,d+2,.13,.13,4,ice);box(s*5.17,h+.49,d,.29,.93,.37,0x23416e);box(s*5.17,h+1,d,.37,.2,.43,yellow)}
}}
function barricade(X,D,w){
let a=floorAt(X,z+D);
box(X,a+.54,D,w,1.13,.7,0xcf393c);box(X,a+1.1,D,w,.1,.72,0xff9238)
for(let i=-.32;i<.4;i+=.32)for(let s of [-1,1])beam([X+w*i+s*.32,a+.31,D-.38],[X+w*i,a+.77,D-.38],.09,white)
}
function hoops(o,d){
 if(d>39||d< -2.4)return
 for(let i=-1;i<=1;i++){
  let X=i*3.33,sel=gate===o&&choice()===i,R=1.51,n=d>19?22:40
  let p=(j,r,D)=>[X+r*cos(j*2*PI/n),1.51+r*sin(j*2*PI/n),d+D]
  for(let j=0;j<n;j++){
   let col=sel?0xffbc0a:0x15daf7
   quad(p(j,R+.107,0),p(j+1,R+.107,0),p(j+1,R,-.125),p(j,R,-.125),sel?0xff8b00:0x006aba)
   quad(p(j,R,-.125),p(j+1,R,-.125),p(j+1,R-.092,-.04),p(j,R-.092,-.04),j%5===0?white:sel?0xfffe77:0x95ffff)
   quad(p(j,R-.092,-.04),p(j+1,R-.092,-.04),p(j+1,R-.121,.12),p(j,R-.121,.12),col)
  }
  if(sel)for(let k=0;k<6;k++){let a=time*2+k*PI/3;box(X+1.54*cos(a),1.51+1.54*sin(a),d-.17,.088,.088,.08,white)}
 }
}
let launchSpeed=0,fallTime=0,grace=0
function fullGap(Z){return Math.floor(Z/120)%2===1}
function gapAt(X,Z){return Z%120>=64&&Z%120<80&&(fullGap(Z)||abs(X)<2.72)}
function takeoff(){return !launchSpeed&&!fallTime&&((z%120>=53.8&&z%120<64)||grace>0)}
function leap(){
 let flight=fireCat?1.33:1.55
 launchSpeed=(85-z%120)/flight;vy=12*flight-y/flight+.19;air=2;wall=0;boost=1.32;grace=0
 tone(260,.55,1600);burst(x,y+.34,z,20,yellow);say('もう一度タップで上の道へ！',1.25)
}
function chasm(Z,d){
 let cliff=fullGap(Z),w=cliff?5.36:2.72
 for(let s of [-1,1]){
  if(!cliff){
   box(s*3.99,-.5,d+2,2.54,.93,4,0x744a36)
   box(s*3.99,-.092,d+2,2.54,.18,4,0xde9760)
   box(s*2.78,0,d+2,.12,.15,4,0xffac27)
   box(s*5.14,0,d+2,.17,.15,4,0xe07930)
  }
  let u=s*(w+.42)
  box(u,-3.54,d+2,1,6.8,4,0x67405c)
  spike(u,-6.85,d+2,.5,0,2,u,-10+sin(Z+s),d+1,0x41365a)
 }
 if(Z%120===76){
  box(0,-4,d+4.61,w*2,7.96,1.2,0x593755)
  for(let i=-3;i<=3;i++)spike(i*w/3,-.18,d+4.09,w*.17,0,.28,i*w/3,-6+cos(i*6),d+3.8,0x886050)
  box(0,-.04,d+4.03,10.4,.23,.27,ice)
  for(let s of [-1,1]){box(4.89*s,1.57,d+4,.16,3.14,.16,white);tri([4.89*s,3.13,d+4],[6.26*s,2.7,d+4],[4.89*s,2.28,d+4],0x1affde)}
 }
 if(Z%120===64){box(0,-3,d-.24,w*2,5.98,.45,0x67405c);box(0,.035,d-.13,w*2,.095,.22,0xff6428)}
}
function runway(d){
 box(0,.021,d+2,9.96,.042,3.99,0xffb329)
 for(let i of [-3.3,0,3.3])for(let j of [1,2.8])for(let s of [-1,1]){
 beam([i+1.24*s,.077,d+j-.53],[i,.077,d+j+.31],.079,0xfffbd0)}
}

function bridge(){
let start=Math.floor(z/4)*4,at=state==='title';
for(let i=-3;i<24;i++){
let k=start/4+i,d=k*4-z;
land(k,d);scenery(k,d)}
if(!at)skyway()
for(let o of hazards){
let d=o.z-z;if(d>82)break;if(at&&o.kind==='enemy')continue;if(o.done||d< -3&&o.kind!=='wall')continue
if(o.upper&&!highRoad&&z%120>75)continue
if(o.kind==='wall'){
if(d< -o.len-6)continue;
let u=o.x;for(let n=0;n<o.len;n+=4){let len=min(4,o.len-n);if(d+n+len> -3)box(u,2.37,d+n+len/2,.65,5,len+.01,0x144981)}
for(let h of [.42,2.38,4.75])box(u*.94,h,d+o.len/2,.14,.14,o.len,ice)
for(let n=0;n<o.len;n+=5){box(u*.938,2.42,d+n,.18,4.9,.24,0x2a90db);for(let f of [-1,1])beam([u*.917,2.6+f*.65,d+n],[u*.917,2.6,d+n+1.5],.121,light)}
}else if(o.kind==='coin'){if(d>31){box(o.x,o.y,d,.43,.53,.18,yellow);continue}group(o.x,o.y+.08*sin(time*4+d),d,time*3+d);ball(0,0,0,.36,.43,.135,yellow,6);ball(0,0,0,.19,.29,.15,light,5);trans=null}
else if(o.kind==='enemy')monster(o,d);
else if(o.kind==='block')barricade(o.x,d,o.w)
else if(o.kind==='quiz')hoops(o,d)
}
if(at){monster({x:-3.08,z:0,species:7},2.6);monster({x:3.08,z:2,big:true,species:0},2.32)}
for(let p of particles)box(p.x,p.y,p.z-z,.115,.13,.32,p.C)
}
function reset(){beginTrace();launchSpeed=fallTime=grace=0;baseY=sceneY=stairCam=0;
z=x=y=vx=vy=wall=wallTime=air=shield=boost=attack=coins=score=notice=axis=trackTime=prevent=landing=combo=0;health=3;keys={};gate=target=null;hazards=[];particles=[];
let qs=questionBank.flat().sort(()=>Math.random()-.5)
function add(kind,x,z,y=0,extra={}){
let i=regionAt(z),p=z-i*120
if(kind==='enemy'){
let type=p===24?[0,4,3,5,7,1,6,2,7,5][i]:p===74?[1,6,2,7,5,0,4,3,1,7][i]:(i+(p===38?4:p===81?2:1))%8
if(p===22)type=[2,2,6,4,5,7,1,3,2,0][i];extra.species=type;extra.home=x
}
hazards.push({kind,x,z,y,...extra})}
for(let i=0;i<10;i++){
let d=i*120,s=i%2?-1:1;
if(i>=2)add('block',s*2.63,d+12,0,{w:3});
if(i>=4)add('enemy',-s*2.7,d+38);


add('wall',s*5.36,d+28,0,{len:26});
for(let n=0;n<7;n++)add('coin',.52*s*sin(n*.68),d+8+n*2,.85)
add('enemy',0,d+24);
if(i>0)add('enemy',-s*2.8,d+22)
for(let n=0;n<8;n++)add('coin',s*(.46+n*.52),d+27+n*1.8,.84)
add('block',2.5*s,d+48,0,{w:4.95});add('block',-2.5*s,d+43,0,{w:4.95});for(let n=0;n<10;n++)add('coin',-2*s,d+29+n*1.92,.9+floorAt(-s,d+29+n*1.92))
for(let n=0;n<5;n++)add('coin',s*4.46,d+43+n*2.5,3.13)
for(let n=0;n<9;n++){let t=(n+1)/10;add('coin',0,d+59+26*t,.8+25.93*t*(1-t))}
if(!fullGap(d))for(let edge of [-3.94,3.94])for(let n=0;n<5;n++)add('coin',edge,d+65+n*3,.8)

for(let n=0;n<7;n++)add('coin',0,d+85+n*2,deckHeight(85+n*2)+.85,{upper:true})
let q=qs[i];add('quiz',0,d+108,0,{q,opts:q[1].slice().sort(()=>Math.random()-.5)})
}
hazards.sort((a,b)=>a.z-b.z);hud()
}
function choice(){return clamp(Math.round(x/3.33),-1,1)}
function jump(){
if(state!=='play'||fallTime)return;
if(launchSpeed){climb();return}
if(takeoff()){leap();return}
if(wall){target=null;vx=-wall*15;wall=0;prevent=.64;air=2;vy=12;boost=.85;say('壁キック！',.75);burst(x,y,z,18,ice)}
else if(air<2){vy=fireCat?(air?9:8.8):(air?12:11);air++;if(air===2){boost=.56;burst(x,y,z,12,yellow)}}else return;
tone(290,.22,990)
}
function hit(o){o.done=true;score+=100;combo++;burst(o.x,1+floorAt(o.x,o.z),o.z,27,beasts[o.species][1]);tone(245,.19,48,0,'triangle');tone(755,.14,1330,.09);say(beasts[o.species][0]+'  +100',.86);boost=.36}
function swing(){swipeSide*=-1;attack=.48;tone(1090,.112,85,0,'triangle');tone(580,.13,96,.055,'sawtooth')}
function strike(){if(state!=='play'||attack>.14||gate||fallTime)return;if(fireCat){breathe();return}swing();
let o=hazards.find(o=>o.kind==='enemy'&&!o.done&&o.z>=z-.6&&o.z<z+5.5&&abs(o.x-x)<2.15&&abs(y-floorAt(o.x,o.z))<2.2);if(o)hit(o)}
function solve(o,d){
 if(!gate&&d<22)showQuiz(o)
 if(d>0)return
 let chosen=choice(),inside=Math.hypot(x-3.33*chosen,y+.69-1.51)<1.55
 o.done=true;gate=null;target=null
 if(inside&&o.opts[chosen+1]===o.q[2]){
  coins+=10;score+=200;say('正解！　◆ +10');boost=.8;tone(650);tone(980,.26,1260,.12)
  for(let i=0;i<12;i++)burst(chosen*3.33+1.47*cos(i*PI/6),1.51+1.47*sin(i*PI/6),o.z,2,yellow)
 }else hurt((inside?'':'輪の中を通ろう　')+'正解は '+o.q[2])
}
function hurt(s){if(shield>0)return;health--;shield=1.36;combo=boost=0;tone(200,.38,50,0,'sawtooth');say(s);burst(x,y+.8,z,15,0xff6034);if(!health)finish(false)}
function showQuiz(o){
gate=o;txt($('#prompt'),o.q[0]);answers.replaceChildren();o.opts.forEach((s,i)=>{let b=document.createElement('button');b.textContent=s;b.onpointerdown=()=>{target=(i-1)*3.33;axis=0;wall=0};answers.append(b)})
}
function hud(){
txt($('#hp'),'♥'.repeat(health)+'♡'.repeat(3-health));txt($('#dist'),Math.floor(z)+' m');txt($('#gold'),'◆ '+coins);$('#hp').style.background=shield>0?'#94264c':'#092348de';$('#bar').style.width=z/12+'%';
if(gate)txt($('#prompt'),gate.q[0]+'\n正解の輪をくぐろう')
let up=launchSpeed&&!highRoad&&z%120<83.5,ready=takeoff()||up;$('#jump').classList.toggle('launch',ready);txt($('#jumpText'),up?'上の道へ':ready?'大ジャンプ':'ジャンプ')
quiz.hidden=!gate||state!=='play';if(gate)[...answers.children].forEach((b,i)=>b.classList.toggle('sel',i===choice()+1))
note.hidden=notice<=0||!!gate||state!=='play';let charge=$('#charge');charge.hidden=state!=='play'||!!gate;txt(charge,up?'もう一度ジャンプで上段へ':ready?'今だ！ ジャンプを1回タップ':wall?'もう一度ジャンプで壁キック':boost>0?'⚡ BOOST':air===1?'もう一度で大ジャンプ':'')
}
function step(dt){
elapsed+=dt;if(elapsed>=trace.length/10)capture();moveFire(dt)
if(fallTime>0){
 fallTime+=dt;vy-=34*dt;y+=vy*dt;z+=dt*4;
 if(fallTime>.52){
  z=Math.floor(z/120)*120+82;fallTime=launchSpeed=grace=x=y=baseY=vx=vy=air=wall=boost=shield=axis=0;target=null
  hurt('落下！ 金色の床でジャンプしよう')
 }
 return
}
let prior=z%120

if(z<26&&z+dt*20>=26&&notice<=0)say('左は階段　右は壁走り！',1.15)
let speed=launchSpeed||(gate?5.7:prior>=52&&prior<64?9:(14+z/180)*(boost>0?1.43:1));z+=dt*speed;trackTime+=dt*speed;notice-=dt;attack-=dt;shield-=dt;boost-=dt;landing-=dt;prevent-=dt
if(prior<51&&z%120>=51)say(fullGap(z)?'崖の先へ！ 金色の床でジャンプ':'床に穴！ 金色の床でジャンプ',1.26)
if(prior<64&&z%120>=64&&!air)grace=.13
grace=max(0,grace-dt)
let steer=keys.ArrowLeft||keys.a?-1:keys.ArrowRight||keys.d?1:axis;
if(steer)target=null;
let side=hazards.find(o=>o.kind==='wall'&&z>=o.z-1&&z<o.z+o.len-1),s=side?Math.sign(side.x):0;
if(!wall&&s&&s*x>3.58&&y>.24&&y<3.9&&prevent<0&&steer*s>=0){wall=s;wallTime=3.6;burst(x,y,z,12,ice);tone(450,.3,1350)}
if(wall&&(wall!==s||steer*wall<-.45||(wallTime-=dt)<=0)){wall=0;prevent=.5;vy=1;air=1}

if(wall){baseY=0;x=mix(x,wall*4.29,dt*14);y=mix(y,2.48,dt*10);vy=vx=0;air=1;score+=dt*14}
else{
if(prevent>.32&&air===2)steer=0;let want=target!==null?clamp((target-x)*12,-13,13):steer*10.5;vx=mix(vx,want,min(1,dt*(prevent>0?2.2:y>baseY?9:20)));x=clamp(x+vx*dt,-4.44,4.44);if(target!==null&&abs(x-target)<.045){x=target;vx=0;target=null}
if(gate&&!steer&&target===null&&gate.z-z<3.5){
 let center=choice()*3.33
 x=mix(x,center,min(1,dt*14));vx=0
}
let next=floorAt(x,z)
if(highRoad&&z%120>=84&&(!launchSpeed||z%120>=85||y>=5.2)){next=deckHeight(z%120);if(z%120>=102)highRoad=false}
let upper=Math.floor(z/120)%2?1:-1
if(floorAt(upper,z)>y+.44&&x*upper>-.77){x=-upper*.77;vx=0;next=0;target=null}
let grounded=air===0&&abs(baseY-y)<.25;baseY=next
if(grounded&&abs(y-next)<.45)y=baseY;
vy-=24*dt;y+=vy*dt;
if(gapAt(x,z)){
 if(y<=0&&grace<=0){fallTime=.001;launchSpeed=0;vy=-3;boost=0;tone(320,.46,55);say('落下！',.5);return}
 if(y<0)y=0
}else if(y<=baseY){if(air){if(launchSpeed&&highRoad){score+=150;burst(x,baseY,z,18,ice);say("SKY +150",.65)}landing=.19;burst(x,baseY+.1,z,6,white)}launchSpeed=vy=air=0;y=baseY}
}
for(let o of hazards){
let d=o.z-z;if(d>24)break;if(o.done||o.kind==='wall'||d< -1)continue;
if(o.kind==='enemy'){
let move=[0,.65,0,.45,.28,0,0,.52][o.species]
o.x=o.home+move*sin(time*(o.species===3?4:2.3)+o.z)*clamp((d-3)/5,0,1)
}
let delta=abs(o.x-x);
if(o.upper&&!highRoad)continue
if(o.kind==='quiz')solve(o,d)
else if(o.kind==='enemy'&&!fireCat&&attack>.09&&d<4.6&&delta<2.15&&abs(y-floorAt(o.x,o.z))<2.25)hit(o)
else if(o.kind==='coin'&&abs(d)<.84&&delta<1.15&&abs(y+.85-o.y)<1.45){coins++;o.done=true;tone(810+coins%5*85,.104);burst(o.x,o.y,o.z,4,yellow)}
else if(d<.54&&d>=-.44){if(o.kind==='block'&&delta<o.w/2&&y<floorAt(o.x,o.z)+1.02){o.done=true;hurt('赤い柵はジャンプ！')}if(o.kind==='enemy'&&delta<1.08&&abs(y-floorAt(o.x,o.z))<1.38){o.done=true;hurt(fireCat?'炎で遠くから攻撃！':'敵はひっかいて倒そう')}}
if(state!=='play')return
}
for(let p of particles){p.t-=dt;p.x+=p.a*dt;p.b-=16*dt;p.y+=p.b*dt;p.z+=p.c*dt}particles=particles.filter(p=>p.t>0);
if(z>=distance){z=distance;finish(true)}
}
function change(m){lobby(m);state=m;$("#logo").hidden=m!=="title";$("h1").hidden=m==="title";let active=m==='play';menu.hidden=start.hidden=$('#tip').hidden=active;pause.hidden=foot.hidden=$('#progress').hidden=!active;how.hidden=active;axis=0;keys={};stick.style.transform='';padId=null;hud()}
function finish(win){saveRun();let total=Math.floor(score+z+coins*5);best=max(best,total);try{localStorage.sky3best=best}catch{}change('end');txt($('h1'),win?'CLEAR!':'FINISH');txt($('#sub'),Math.floor(z)+' m　◆ '+coins+'　'+total+' pt\nベスト '+best+' pt');txt(start,'もう一度　▶');if(win)[440,554,659,880].forEach((f,i)=>tone(f,.6,f,i*.13));else tone(390,.6,130)}
function begin(){if(!audio&&(window.AudioContext||window.webkitAudioContext))audio=new (window.AudioContext||window.webkitAudioContext)();audio?.resume();if(state!=='pause'){reset();try{localStorage.skyHero=fireCat?'fire':'bolt'}catch{}}change('play');tone(540);if(!z)say(fireCat?'炎で遠くの敵を倒そう！':'敵に近づいたら「ひっかく」',1.35)}
function stopRun(){if(state!=='play')return;change('pause');txt($('h1'),'PAUSE');txt($('#sub'),fireCat?'フレアキトン':'ライボルトン');txt(start,'つづける　▶')}
how.onclick=()=>help.showModal();start.onclick=begin;pause.onclick=stopRun;$('#sound').onclick=e=>{sound=!sound;txt(e.currentTarget,sound?'♫':'×');tone(680)}
let padId=null,origin=0,padMode=false,originX=0;
for(let el of [pad,cv]){
el.onpointerdown=e=>{if(state!=='play'||padId!==null)return;padId=e.pointerId;el.setPointerCapture(padId);padMode=el===pad;origin=padMode?pad.getBoundingClientRect().left+pad.clientWidth/2:e.clientX;originX=x;el.onpointermove(e)}
el.onpointermove=e=>{if(e.pointerId!==padId)return;let a=e.clientX-origin;if(padMode){axis=clamp(a/(pad.clientWidth*.33),-1,1);if(abs(axis)<.1)axis=0;stick.style.transform='translateX('+axis*pad.clientWidth*.26+'px)'}else{target=clamp(originX+a*12/min(W,650),-4.44,4.44);if(wall&&target*wall<3.5){wall=0;prevent=.55}}}
el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===padId){padId=null;axis=0;stick.style.transform=''}}
}
$('#jump').onpointerdown=jump;$('#atk').onpointerdown=strike;
onkeydown=e=>{if(help.open)return;keys[e.key]=true;if(e.repeat)return;if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();state==='play'?jump():begin()}if(e.key==='z'||e.key==='Z')strike();if(e.key==='Escape')state==='pause'?begin():stopRun()}
onkeyup=e=>keys[e.key]=false;document.onvisibilitychange=()=>{if(document.hidden)stopRun()}
let last=0,follow=0,zoom=0;
function frame(ms){if((state==='title'||state==='end'||state==='pause')&&ms-last<41){requestAnimationFrame(frame);return}let dt=min(.12,(ms-last)*.001);last=ms;if(state!=='pause')time+=dt;
if(state==='play'){for(let n=dt;n>0;n-=.014)if(state==='play')step(min(.014,n));hud()}
let title=state==='title';stairCam=mix(stairCam,baseY,min(1,dt*8));follow=mix(follow,max(0,y),min(1,dt*6));zoom=mix(zoom,boost>0?1:0,min(1,dt*5));
scale=min(H*.91,W*1.04)*(1-zoom*.11);camX=x*.69;camY=title?2.9:4.05+follow*.69+stairCam*.31;camZ=title?-7.4:-9.35;pitch=title?(H<580?.195:.145):.166+(follow-stairCam)*.024;roll=mix(roll,-wall*.126-vx*.002,min(1,dt*7))
if(W<H*.92){let narrow=clamp((.81-W/H)*3.3,0,1);camY+=title?.08+narrow*.6:.39+narrow*.9;camZ+=narrow*.63;pitch-=narrow*.041}
$('#rush').hidden=zoom<.1||state!=='play';$('#rush').style.opacity=zoom*.62;
let words=$('#words');words.hidden=quiz.hidden;if(gate&&!words.hidden){for(let i=0;i<3;i++){let el=words.children[i],pos=project((i-1)*3.33,2.13,gate.z-z);el.style.left=pos[0]+'px';el.style.top=pos[1]+'px';el.style.fontSize=clamp(scale*0.59/pos[2],11,24)+'px';el.className=i-1===choice()?'sel':'';txt(el,gate.opts[i])}}
skyRealm();bridge();if(z>1120){
let goal=1200-z;for(let j of [-1,1])box(j*5,3,goal,.37,6,.37,yellow);for(let n=0;n<14;n++)for(let m=0;m<2;m++)box((n-6.5)*.74,5.2+m*.74,goal,.74,.74,.2,(m+n)%2?ink:white)}
rai();drawGhost();flush();requestAnimationFrame(frame)}
reset();change('title');requestAnimationFrame(frame)
