const ink=0x20203c,coal=0x30304e,yellow=0xffce0a,light=0xfff464,ice=0x08edff,white=0xfff9eb,blue=0x126fbe,teal=0x06b9bc;
let state='title',x=0,y=0,z=0,time=0,vx=0,vy=0,wall=0,wallTime=0,air=0,attack=0,shield=0,boost=0,coins=0,health=3,score=0,best=0,gate=null,hazards=[],particles=[],target=null,axis=0,keys={},notice=0,sound=true,audio,combo=0,landing=0,prevent=0,trackTime=0;
let menu=$('#menu'),quiz=$('#quiz'),note=$('#note'),start=$('#start'),foot=$('footer'),pad=$('#pad'),stick=$('#stick'),pause=$('#pause'),how=$('#how'),answers=$('#answers'),help=$('#help')
try{best=+localStorage.skyMarathonScore||0}catch{}
function txt(el,s){if(el.textContent!==s)el.textContent=s}
function say(s,d=1.3){note.textContent=s;notice=d}
function tone(f,d=.14,b=f*1.25,delay=0,type='sine'){if(!audio||!sound)return;let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.075,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d)}
function burst(X,Y,Z,n,C){for(let i=0;i<n;i++)particles.push({x:X,y:Y,z:Z,a:Math.random()*12-6,b:Math.random()*10,c:Math.random()*9-4,t:.28+Math.random()*.4,C:i%3?C:white})}
let helloAt=-10,victoryAt=-10
function greet(f){
 selectHero(f);helloAt=time
 if(!audio&&(window.AudioContext||window.webkitAudioContext))audio=new (window.AudioContext||window.webkitAudioContext)()
 tone(f?410:625,.12,f?640:1050);tone(f?740:960,.17,f?550:1350,.11)
}
cv.onclick=e=>{if(!moved&&state==='title'&&abs(e.clientX-W/2)<min(W*.42,H*.3)&&abs(e.clientY-H*.51)<H*.25)greet(fireCat)}
// Soft tapered tufts, built around a curved spine with elliptical sections.
function tuft(rows,c,n=14){
 let prev
 for(let [u,v,w,a,b] of rows){
  let ring=[]
  for(let j=0;j<n;j++){let t=j*PI*2/n;ring.push(point(u+a*cos(t),v,w+b*sin(t)))}
  if(prev)for(let j=0;j<n;j++){
   let k=(j+1)%n,t=(j+.5)*PI*2/n
   quad(prev[j],prev[k],ring[k],ring[j],c,.84+.14*cos(t-trans[4]*.8))
  }
  prev=ring
 }
}
let inspectModel=false,azimuth=.83,grab=null,moved=false
$('#inspect').onclick=()=>{
 inspectModel=!inspectModel;azimuth=.83
 document.body.classList.toggle('model',inspectModel)
 txt($('#inspect'),inspectModel?'イラストに戻す':'3Dで見る')
}
function spinStart(e){
 if(!inspectModel)return
 grab=[e.pointerId,e.clientX,azimuth];cv.setPointerCapture(e.pointerId)
}
function spinMove(e){
 if(grab&&grab[0]===e.pointerId){
  moved=abs(e.clientX-grab[1])>5
  azimuth=grab[2]+(e.clientX-grab[1])*6/min(W,650)
 }
}
// Tapered strands around a curved spine. Width is perpendicular to the
// projected spine, so tips can point up, down and sideways.
function lock(a,b,c,w,h,color,n=8){
 let old
 for(let t of [0,.32,.62,.84,1]){
  let p=a.map((v,i)=>(1-t)**2*v+2*t*(1-t)*b[i]+t*t*c[i])
  let dx=(1-t)*(b[0]-a[0])+t*(c[0]-b[0]),dy=(1-t)*(b[1]-a[1])+t*(c[1]-b[1]),l=Math.hypot(dx,dy)||1
  let ring=[],r=(1-t)*(.66+2.15*t)
  for(let j=0;j<n;j++){
   let q=j*PI*2/n,u=w*cos(q)*r
   ring.push(point(p[0]+dy/l*u,p[1]-dx/l*u,p[2]+h*sin(q)*r))
  }
  if(old)for(let j=0;j<n;j++){
   let k=(j+1)%n
   quad(old[j],old[k],ring[k],ring[j],color,.95+.13*cos(j*2*PI/n)-.05*sin(j*4*PI/n))
  }
  old=ring
 }
}
function plume(cat,wag,coat,gold,night){
 let t=time*7,tip=wag+.045*sin(t)
 let root=trans
 lock([0,.06,-.56],[wag*.62,-.29,-1.27],[wag,.75,-1.35],.263,.241,cat?0x75261d:coat)
 if(state==='title'){
  let at=point(wag,0,-1.36)
  group(...at,PI+azimuth-.69,0,root[7])
  trans[0]-=root[7]*(wag*trans[3]-1.36*trans[4])
  trans[2]-=root[7]*(-1.36*trans[3]-wag*trans[4])
 }
 if(cat){
  let X=wag,Y=.59
  smooth(X,Y,-1.36,.36,.432,.29,0xff5009,11)
  for(let side of [-1,1]){
   lock([X+side*.11,Y-.18,-1.37],[X+side*.51,Y+.09,-1.36],[X+side*(.39+.08*sin(t+side)),Y+.6,-1.37],.15,.144,0xff5104)
   lock([X,Y-.12,-1.35],[X+.2,Y+.47,-1.35],[tip-.16,Y+.87+.08*cos(t),-1.38],.268,.16,0xff6c08)
   lock([X,Y-.24,-1.36+side*.23],[X+.1,Y+.13,-1.36+side*.36],[tip-.12,Y+.56,-1.36+side*.12],.255,.095,0xffb80b)
   lock([X,Y-.19,-1.36+side*.31],[X-.078,Y+.044,-1.36+side*.39],[tip+.093,Y+.312,-1.36+side*.28],.162,.07,0xffec28)
  }
 }else{
  for(let s of [-1,1]){
   lock([wag*.58,.09,-1.02],[wag*.87,.16,-1.35],[wag+s*.316,.55,-1.29],.163,.158,coat)
   lock([wag*.63,.088,-1.18],[wag*.94,.18,-1.42],[wag+s*.219,.416,-1.44],.092,.1,gold)
  }
  // Solid, stepped thunderbolt with a contrasting edge.
  let pts=[[-.37,.84],[.277,1.43],[.089,1.005],[.373,1.08],[-.241,.407],[-.098,.85]].map(([u,v])=>[state==='title'?-u:u,v])
  smooth(wag,.471,-1.35,.188,.179,.142,coat,10)
  for(let s of [-1,1])lock([wag,.22,-1.31],[wag+s*.22,.25,-1.37],[wag+s*.326,.596,-1.331],.104,.174,coat)
  for(let side of [-1,1])for(let layer of [0,1]){
   let r=layer?.88:1,face=pts.map(([u,v])=>point(tip+u*r,.926+(v-.926)*r,-1.36+side*(.076+.008*layer)))
   for(let [i,j,k] of [[0,1,2],[0,2,5],[5,2,3],[5,3,4]])tri(face[i],face[j],face[k],layer?gold:night)
   if(!layer&&side===1)for(let i=0;i<6;i++){
    let j=(i+1)%6
    quad(face[i],face[j],point(tip+pts[j][0],pts[j][1],-1.436),point(tip+pts[i][0],pts[i][1],-1.436),coat)
   }
  }
 }
 trans=root
}
function mane(cat,s,cream,orange){
 let edge=cat?0xff9958:0xe1c8c0
 for(let j=0;j<5;j++){
  let t=j*.38-.18,U=s*(cat?1.05:.95)*cos(t),V=.435-.8*sin(t)
  let u=.29*s*cos(t),v=.33-.16*sin(t),D=.57+sin(t)*.56
  let a=[u,v,D*.86],b=[U*.83,V*.65+.025,D],c=[U,V,D+.01]
  lock(a,b,c,.221,.179,edge)
  lock(a,[b[0],b[1]+.018,b[2]+.068],[U*.948,V+.032,D+.04],.203,.166,cat?0xffe3b0:cream)
  if(cat)lock(a,[b[0]*.95,b[1]+.025,b[2]+.141],[U*.91,V*.95+.039,D+.061],.192,.174,cream)
 }
 for(let j=0;j<3;j++){
  let v=.82-j*.195
  lock([s*.31,v,.52],[s*.689,v-.14,.28],[s*(1.006-j*.044),v+.139-j*.07,.038],.196,.16,cat?0xe13910:0x2c2630)
  lock([s*.31,v,.55],[s*.695,v-.105,.322],[s*(.967-j*.044),v+.134-j*.07,.079],.153,.157,cat?(j===2?cream:orange):(j===0?0x45404a:cream))
 }
}
function face(cat,s,cream,night,coat,gold,joy){
 // Sloping eye sockets traced on the front of the skull.
 const iris=cat?0xcd3b14:0x00bdfa
 function surface(u,v,d){return point(s*u,v,.62+.548*sqrt(max(.03,1-(u/.624)**2-((v-.82)/.57)**2))+d)}
 let closed=joy>.56||time%3.8<.106
 const eye=(t,k,off)=>{
  let u=.09+.403*t,v=.768+.217*t
  let h=Math.pow(max(0,sin(t*PI)),.7)
  return surface(u,v+(closed?-.066*h:(.037-.245*k)*h)+off,.024)
 }
 for(let n=0;n<24;n++){
  let a=n/24,b=(n+1)/24
  if(!closed){
   let t=(a+b)*.5
   let col=t>.183&&t<.65?iris:0xfffdf7
   for(let j=0;j<6;j++){
    let r=j/6,q=(j+1)/6
    let pupil=((t-.373)/.158)**2+((r-.296)/.535)**2<1
    quad(eye(a,r,0),eye(b,r,0),eye(b,q,0),eye(a,q,0),pupil?night:col,.84+.21*r)
   }
   quad(eye(a,1,0),eye(b,1,0),eye(b,1,-.012),eye(a,1,-.012),night)
  }
  quad(eye(a,0,0),eye(b,0,0),eye(b,0,.033),eye(a,0,.033),night)
 }
 if(!closed){
  let p=surface(.195,.797,.04)
  let keep=trans;trans=null
  smooth(...p,.026,.029,.018,white,9)
  trans=keep
 }
}
function rai(ghost=false){
const cat=fireCat,title=state==='title',ink=cat?0xff920a:0x403a46,coal=cat?0x862919:0x292633,yellow=cat?0xffb322:0xffdf05,ice=cat?0xffec80:0x22caff
const milk=cat?0xffedcd:0xfff5ee,night=0x231821
let stride=trackTime*.96,breath=sin(time*3),age=time-helloAt,joy=title?sin(PI*clamp(age/.83,0,1)):ghost?0:sin(PI*clamp((time-victoryAt)/.74,0,1))
let run=title||duel&&abs(vx)<.1?0:sin(stride),jump=!title&&y>baseY+.04&&!wall,bob=title?.031*breath+.19*joy:jump?0:.09*abs(run)-.1*max(0,landing/.19),dir=title?PI+azimuth+.045*sin(time*1.6)+.11*joy:vx*.023+(!cat&&attack>0?swipeSide*.52*sin(attack*11):0)
let size=title?1.075:duel&&W<H?.81:.625,bank=title?.025*breath+.11*joy:-wall*1.07-vx*.016
group(x,y+bob+.79*size,0,dir,bank,size)
smooth(0,.02,-.08,.406,.38+(title?.019*breath:0),.925,ink,16)
smooth(0,.06,-.48,.398,.356,.46,ink)
smooth(0,-.05,.42,.415,.45,.37,milk)
for(let s of [-1,1]){
for(let f of [-1,1]){
let phase=stride+(f<0?2.35:0)+s*.46
let r=jump?f*.64:title||duel&&abs(vx)<.1?0:sin(phase),u=s*.255,p=f*.521,dy=title&&f===1&&s===1?.46*joy:jump?.2:title?0:max(0,cos(phase))*.28,knee=[u*1.2,-.27+dy*.5,p+r*.24+f*.12],paw=[u*1.16,-.651+dy,p+r*.43];
if(title&&f===1&&s===1){
 paw[0]+=.36*joy;paw[2]+=.38*joy;paw[1]+=.15*joy
 knee[0]+=.17*joy;knee[2]+=.14*joy
 if(joy>.4) smooth(paw[0],paw[1],paw[2]+.2,.089,.077,.025,0xff9880,10)
}
if(!fireCat&&f===1&&s===swipeSide&&attack>0){
let t=1-attack/.48,k=sin(t*PI),end=[s*(.32+1.05*k*cos(PI*t)),.01+k*(1.52-1.88*t),.65+1.35*k];
beam([u,0,p],end,.224,yellow);smooth(...end,.27,.24,.31,white,11)
for(let i=-1;i<=1;i++)beam([end[0]+.13*i,end[1],end[2]+.19],[end[0]+.17*i,end[1]-.24,end[2]+.51],.063,ice)
continue}
let sock=cat?0xbd3618:coal
smooth(u,-.046,p,.213,.246,.251,ink,11)
beam([u,0,p],knee,.198,ink)
smooth(...knee,.165,.195,.191,yellow,9)
beam(knee,paw,.168,yellow)
smooth(...paw,.176,.157,.199,sock,11)
for(let toe=-1;toe<=1;toe++)smooth(paw[0]+toe*.094,paw[1]-.033,paw[2]+.112,.079,.094,.124,milk,8)
if(!cat){
 let U=u+s*.181
 lock([U,-.16,p+.11],[U+.032*s,-.008,p-.097],[U,.121,p-.275],.084,.115,yellow)
 lock([u,-.104,p-.178],[u,-.036,p-.261],[u-.128*s,.146,p-.204],.101,.074,yellow)
 beam([paw[0],paw[1]+.018,paw[2]-.142],[knee[0]+s*.093,knee[1],knee[2]-.109],.052,white)
}
}
if(!cat){
 lock([s*.368,.216,.159],[s*.425,.14,-.177],[s*.396,.064,-.424],.1,.135,yellow)
 lock([s*.356,.196,-.18],[s*.442,.11,-.409],[s*.42,-.102,-.627],.089,.152,yellow)
 lock([s*.28,.216,.249],[s*.363,.335,-.406],[s*.157,.239,-.843],.106,.13,yellow)
 lock([s*.287,.189,-.851],[s*.433,.068,-.73],[s*.394,-.095,-.542],.095,.131,yellow)
}
}
let wag=(title?-.72:.68)+.12*sin(time*(title?3:8))+.086*joy
plume(cat,wag,coal,yellow,night)
smooth(0,.28,.504,.529,.434,.456,milk,14)
for(let s of [-1,1])mane(cat,s,milk,0xff6207)
if(!cat){
 for(let [r,c,D] of [[.266,night,1.05],[.234,yellow,1.066],[.15,night,1.086],[.127,ice,1.109]]){
  let a=point(0,.035+r*1.42,D),b=point(r,.035,D),e=point(0,.035-r*1.42,D),f=point(-r,.035,D),m=point(0,.035,D+.035)
  tri(a,b,m,c,1.14);tri(b,e,m,c,.77);tri(e,f,m,c,.99);tri(f,a,m,c,1.34)
 }
}
let body=trans
group(x,y+bob+.79*size,0,dir+ (title?-.16+.076*sin(time*2.3):0),bank+(title?.043*sin(time*1.9)+.06*joy:0),size)
portraitLight=true
smooth(0,.82,.62,.624,.57,.548,cat?0xffb51c:yellow,title?40:17)
portraitLight=false
for(let s of [-1,1]){
 let twitch=.028*sin(time*4+s)+.078*joy+(jump?.07:0)
 let tip=s*((cat?.598:1.03)+twitch),height=(cat?1.927:1.64)-twitch*.45
 let start=[s*.31,1.068,.563],mid=[s*(cat?.45:.681),1.48,.3],end=[tip,height,cat?.189:.029]
 lock(start,mid,end,cat?.249:.224,.197,coal,12)
 lock([s*.33,1.135,.706],[s*(cat?.466:.69),1.46,.49],[tip*.963,height-.041,end[2]+.044],.164,.111,cat?0xa33919:0x35c8fc,10)
 lock([s*.29,1.078,.444],[s*(cat?.47:.66),1.454,.174],[tip*.94,height-.061,end[2]-.028],.143,.087,cat?0xff7012:ice)
 for(let j=0;j<3;j++){
  let X=s*(.345+j*.106),V=1.099-.193*j
  lock([s*.19,V-.076,.349],[s*.453,V-.216,.151],[X+s*.34,V+.031,-.203],.164,.182,cat?0xe13b0b:coal)
  lock([s*.23,V-.075,.359],[s*.5,V-.17,.086],[X+s*.306,V+.032,-.183],.113,.101,cat?0xff7813:j===2?milk:yellow)
 }
 lock([s*.16,.36,.316],[s*.49,.415,.09],[s*.78,.323,-.322],.193,.146,milk)
 if(!cat){
  lock([s*.345,.874,.298],[s*.44,1.211,.258],[s*.227,1.34,.035],.239,.23,coal)
  lock([s*.042,.79,.136],[s*.325,.993,.004],[s*.396,1.039,.01],.139,.088,coal)
 }
 if(cat){
  lock([s*.374,.72,.869],[s*.587,.714,.783],[s*.842,.799,.406],.093,.116,0xff7520)
  lock([s*.211,.558,.974],[s*.538,.623,.94],[s*.823,.788,.564],.131,.126,milk)
  lock([s*.291,1.062,.717],[s*.551,1.283,.656],[s*.645,1.576,.425],.126,.11,0xff8412)
  lock([s*.067,1.14,.407],[s*.275,1.359,.096],[s*.429,1.441,-.138],.159,.127,0xf7470e)
 }else{
  lock([s*.125,1.076,.568],[s*.257,1.616,.078],[s*.384,2.042-.156*(s+1),-.364],.206,.25,coal,12)
  lock([s*.091,1.18,.749],[s*.239,1.696,.17],[s*.37,1.999-.156*(s+1),-.328],.129,.179,yellow)
  lock([s*.122,1.152,.308],[s*.209,1.588,-.073],[s*.371,1.994-.156*(s+1),-.374],.108,.153,yellow)
  lock([s*.355,.965,.983],[s*.525,1.191,.81],[s*.804,1.316,.431],.149,.134,coal)
  lock([s*.409,.68,.944],[s*.54,.728,.921],[s*.74,.813,.537],.09,.09,coal)
 }
 if(title){
  face(cat,s,milk,night,ink,yellow,joy)
  if(cat)smooth(s*.254,.541,.976,.245,.147,.123,milk,16)
 }
}
if(cat){
 lock([0,1.017,1.119],[0,1.41,.942],[0,1.66,.253],.19,.135,0xed3f0a)
 lock([0,1.023,1.122],[0,1.339,1.064],[0,1.49,.726],.105,.069,milk)
}else{
 lock([0,1.019,1.112],[0,1.385,.884],[.085,1.757,.061],.153,.153,coal)
 lock([0,.995,1.143],[0,1.41,.918],[.071,1.739,.139],.093,.139,yellow)
}
if(title){
 smooth(0,.572,1.062,.329,.179,.223,cat?milk:yellow,22)
 smooth(0,.636,1.283,.078,.041,.044,night,13)
 smooth(.025,.655,1.317,.024,.009,.009,white,8)
 for(let s of [-1,1])for(let j=0;j<5;j++){
  let u=j*.029
  beam([s*u,.557-.023*sin(j*.72),1.286-u*.142],[s*(u+.029),.557-.023*sin((j+1)*.72),1.286-(u+.029)*.142],.009,night)
 }
}
trans=body
if(title&&joy>.05)for(let s of [-1,1]){
 let h=1.21+age*.73,u=s*(1+.21*age),r=.135*joy
 smooth(u,h,.4,r,r*.235,r*.27,ice,8);smooth(u,h,.4,r*.23,r,r*.27,white,8)
}
trans=null;if(ghost)return;
if(fireCat)flame();else slash()
if(boost>0||wall||air===2)for(let i=-1;i<2;i++){let u=x+i*.27;beam([u,y+.46,-.4],[u+i*.22,y+.32,-2.3+sin(i+time*22)*.53],.05,i?yellow:ice)}
if(!gapAt(x,z)&&y<baseY+7){
 let r=(title?.99:.44)/(1+.085*max(0,y-baseY))
 smooth(x,baseY+.028,0,r,.018,r*1.23,regionAt(z)===10?0xd08b61:0x776575,18)
 smooth(x,baseY+.047,0,r*.78,.016,r*.96,regionAt(z)===10?0xaa665c:0x514864,16)
}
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
let segment=Math.floor(Z/120),p=Z-segment*120,side=-sideOf(segment);
if(!stairs(segment)||X*side<=0||p<28||p>=56)return 0;
return min(12,Math.floor(p-28)+1,Math.ceil(56-p))*.265
}
function land(k,d){
let Z=k*4,p=((Z%120)+120)%120,area=Math.floor((Z+4)/40)%3;
if(!field(Math.floor(Z/120))){if(p>=64&&p<80&&Z>=0)return chasm(Z,d);if(p===56||p===60)runway(d)}
let grass=area===0,dirt=area===1,top=grass?(k%2?0x8fd441:0x95da45):dirt?(k%2?0xe69953:0xe99f59):(k%2?0xe1dbba:0xeae3cc)
if(regionAt(Z)===10&&(p<28||p>=80||(p>=56&&field(Math.floor(Z/120))))){
 boardwalk(d);return
}
let biome=regionAt(Z),zone=biome%5
if(zone)top=[[0,0,0],[0x5cb96b,0xb97d49,0xc4bca5],[0xe7a450,0xd77640,0xfbc584],[0x7380d9,0x645598,0x849fee],[0x7cd6b4,0xffbc83,0xffebc7]][zone][area]+(k%2?0:0x000306)
let road=roadColors[biome]
if(road)top=road[area]+(k%2?0:0x030303)
for(let s of [-1,1]){
let h=floorAt(s,Z),stair=(p>=28&&p<40||p>=44&&p<56)&&h>0;
if(stair){for(let i=0;i<4;i++){
let a=floorAt(s,Z+i+.5),u=d+i+.5;box(s*2.5,a/2-.447,u,4.985,a+.586,.999,0x854937);box(s*2.5,a-.077,u,5,.154,1,road?road[2]:0xffcc79);box(s*2.5,a-.09,u-.505,5,.067,.032,white)
}}
else{box(s*2.5,h/2-.48,d+2,5,h+.92,4.01,road?road[3]:grass?0x725135:0x995f46);box(s*2.5,h-.127,d+2,5,.252,4.005,top)
for(let i=0;i<4;i++){let u=.3+4.45*abs(sin(k*8.27+i*17+s)),v=d+.37+i*.91;
if(road){box(s*u,h+.01,v,.17+i*.065,.014,.067,road[4])}
else if(grass){tri([s*u,h+.01,v],[s*(u+.09),h+.15,v+.04],[s*(u+.08),h+.01,v],0x5fb946);tri([s*(u+.05),h+.01,v],[s*(u-.08),h+.12,v],[s*(u+.13),h+.01,v],0xc7ef49)}
else if(dirt)box(s*u,h+.009,v,.19+i*.08,.014,.15,0xca824b)
else box(s*2.5,h+.003,v,4.98,.007,.03,0xb1a994)
}}
box(s*5.17,h/2-.27,d+2,.37,h+.54,4,road?road[3]:grass?0x389238:dirt?0xaa673b:0x496b8a);
if(h>0){box(s*.076,h+.026,d+2,.14,.058,4,light)}
if(grass||dirt){box(s*7.7,-.6,d+2,5.1,1.1,4.01,regions[regionAt(Z)][6])
if(biome===7){if(k%2===0)spike(s*6,0,d,.75,0,.72,s*6.33,1.6,d,0x401c39)}else if(zone===3||zone===2){if(k%2===0)crystal(6.4*s,0,d+1,1.48,.44,zone===3?ice:0xff9856)}else for(let n=0;n<3;n++){let u=s*(5.55+abs(sin(n*11+k*8))*1.26),v=d+n*1.3;spike(u,-.08,v,.39,0,.44,u+.25,.54+.45*cos(k+n),v,biome===6?0x147b91:biome===9?0x59459b:0x29a355);if(n===0&&d<32)ball(u,.58,v,.18,.21,.14,k%2?white:yellow,4)}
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
function fullGap(Z){return Z>=120&&hash(Math.floor(Z/120),37)<.58}
function gapAt(X,Z){return !field(Math.floor(Z/120))&&Z%120>=64&&Z%120<80&&(fullGap(Z)||abs(X)<2.72)}
function takeoff(){return !field(Math.floor(z/120))&&!launchSpeed&&!fallTime&&((z%120>=53.8&&z%120<64)||grace>0)}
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
let d=o.z-z;if(d>82)break;if(at&&(o.kind==='enemy'||d<10))continue;if(at&&(o.kind==="heart"||o.kind==="charm"))continue;if(o.kind==='enemy'&&d<-.56)continue;if(o.done||d< -3&&o.kind!=='wall')continue
if(o.upper&&!highRoad&&z%120>75)continue
if(o.kind==='wall'){
if(d< -o.len-6)continue;
let u=o.x;for(let n=0;n<o.len;n+=4){let len=min(4,o.len-n);if(d+n+len> -3)box(u,2.37,d+n+len/2,.65,5,len+.01,0x144981)}
for(let h of [.42,2.38,4.75])box(u*.94,h,d+o.len/2,.14,.14,o.len,ice)
for(let n=0;n<o.len;n+=5){box(u*.938,2.42,d+n,.18,4.9,.24,0x2a90db);for(let f of [-1,1])beam([u*.917,2.6+f*.65,d+n],[u*.917,2.6,d+n+1.5],.121,light)}
}else if(o.kind==='heart'||o.kind==='charm')prize(o,d)
else if(o.kind==='coin'){if(d>31){box(o.x,o.y,d,.43,.53,.18,yellow);continue}group(o.x,o.y+.08*sin(time*4+d),d,time*3+d);ball(0,0,0,.36,.43,.135,yellow,6);ball(0,0,0,.19,.29,.15,light,5);trans=null}
else if(o.kind==='gem')crystal(o.x,o.y-.6,d,1.33,.42,0xff35c5);else if(o.kind==='enemy')monster(o,d);
else if(o.kind==='block')barricade(o.x,d,o.w)
else if(o.kind==='quiz')hoops(o,d)
}

for(let p of particles)box(p.x,p.y,p.z-z,.115,.13,.32,p.C)
}
function reset(){duel=null;practice=false;helloAt=victoryAt=-10;beginTrace();launchSpeed=fallTime=grace=0;baseY=sceneY=stairCam=0;
z=x=y=vx=vy=wall=wallTime=air=shield=boost=attack=coins=score=notice=axis=trackTime=prevent=landing=combo=0;health=3;keys={};gate=target=null;hazards=[];particles=[];
startCourse();hud()
}
function choice(){return clamp(Math.round(x/3.33),-1,1)}
function jump(){
if(state!=='play'||fallTime||duel?.stage==='clear')return;
if(launchSpeed){climb();return}
if(takeoff()){leap();return}
if(wall){target=null;vx=-wall*15;wall=0;prevent=.64;air=2;vy=12;boost=.85;say('壁キック！',.75);burst(x,y,z,18,ice)}
else if(air<(fury>0&&!fireCat?3:2)){vy=fireCat?(air?9:8.8):(air?12:11);air++;if(air===2){boost=.56;burst(x,y,z,12,yellow)}}else return;
tone(290,.22,990)
}
function hit(o){kick=.32;o.done=true;score+=100;collect(10);burst(o.x,1+floorAt(o.x,o.z),o.z,27,beasts[o.species][1]);tone(245,.19,48,0,'triangle');tone(755,.14,1330,.09);say(beasts[o.species][0]+'  +100',.86);boost=.36}
function swing(){swipeSide*=-1;attack=.48;tone(1090,.112,85,0,'triangle');tone(580,.13,96,.055,'sawtooth')}
function strike(){if(state!=='play'||attack>(fireCat?.045:.14)||gate||fallTime||duel?.stage==='clear'||duel?.stage==='ready')return;if(fireCat){breathe();return}swing();
if(duel){duel.shots.push({x,y:y+.83,d:1.4});return}
let o=hazards.find(o=>o.kind==='enemy'&&!o.done&&o.z>=z-.6&&o.z<z+5.5&&abs(o.x-x)<2.15&&abs(y-floorAt(o.x,o.z))<2.2);if(o)hit(o)}
function solve(o,d){
 if(!gate&&d<=60&&preview!==o){preview=o;tone(587,.09,740)}
 if(!gate&&d<=26){preview=null;showQuiz(o)}
 if(d>0)return
 let chosen=choice(),inside=Math.hypot(x-3.33*chosen,y+.69-1.51)<1.55
 o.done=true;gate=null;target=null
 let solved=inside&&o.opts[chosen+1]===o.q[2];if(solved){
  victoryAt=time;coins+=10;score+=200;reward(o,true);boost=.8;tone(650);tone(980,.26,1260,.12)
  for(let i=0;i<12;i++)burst(chosen*3.33+1.47*cos(i*PI/6),1.51+1.47*sin(i*PI/6),o.z,2,yellow)
 }else {reward(o,false);hurt((inside?'':'輪の中を通ろう　')+'正解は '+o.q[2])}
 if(o.boss&&state==='play')enterArena(solved)
}
function hurt(s){if(fury>0||shield>0){say(s);return}if(guard){guard=false;shield=1.2;say('バリアで防御！ '+s);burst(x,y+1,z,15,ice);return}
 if(charm){charm=false;shield=1.36;itemToast('身代わりが守ってくれた！',ice);say(s);return}
 health--;shield=1.36;combo=boost=0;tone(200,.38,50,0,'sawtooth');say(s);burst(x,y+.8,z,15,0xff6034);if(!health)finish()}
function showQuiz(o){
gate=o;txt($('#prompt'),o.q[0]);answers.replaceChildren();o.opts.forEach((s,i)=>{let b=document.createElement('button');b.textContent=s;b.onpointerdown=()=>{target=(i-1)*3.33;axis=0;wall=0};answers.append(b)})
}
function hud(){
txt($('#hp'),'♥'.repeat(health)+'♡'.repeat(3-health));txt($('#dist'),Math.floor(z)+' m');txt($('#gold'),'◆ '+coins);$('#hp').style.background=shield>0?'#94264c':'#092348de';journeyHUD();
if(gate){txt($('#prompt'),gate.q[0]);txt($('#remaining'),(gate.boss?'ボス戦　':'')+'正解の輪へ　あと '+Math.ceil(gate.z-z)+' m')}
let up=launchSpeed&&!highRoad&&z%120<83.5,ready=takeoff()||up;$('#jump').classList.toggle('launch',ready);txt($('#jumpText'),up?'上の道へ':ready?'大ジャンプ':'ジャンプ')
quiz.hidden=!gate||state!=='play';if(gate)[...answers.children].forEach((b,i)=>b.classList.toggle('sel',i===choice()+1))
note.hidden=notice<=0||!!gate||!!preview||state!=='play';let charge=$('#charge');charge.hidden=state!=='play'||!!gate;txt(charge,up?'もう一度ジャンプで上段へ':ready?'今だ！ ジャンプを1回タップ':wall?'もう一度ジャンプで壁キック':boost>0?'⚡ BOOST':air===1?'もう一度で大ジャンプ':'');arenaHUD()
}
function step(dt){
if(state==='break')return
elapsed+=dt
if(fallTime>0){
 fallTime+=dt;vy-=34*dt;y+=vy*dt
 if(fallTime>.48)finish()
 return
}
tickRun(dt)
if(!practice&&elapsed>=trace.length*interval)capture()
if(duel){arenaStep(dt);return}
if((strikeHeld||keys.z||keys.Z)&&attack<=(fireCat?.045:.08))strike()
moveFire(dt)
let prior=z%120

if(z<26&&notice<=0&&z+dt*baseSpeed(z)*(fury>0?1.45:boost>0?1.22:1)>=26)say(!stairs(0)?'赤い柵を跳び越えよう！':sideOf(0)>0?'左は階段　右は壁走り！':'右は階段　左は壁走り！',1.15)
let speed=launchSpeed||(gate?5.7:!field(Math.floor(z/120))&&prior>=52&&prior<64?9+(baseSpeed(z)-14)*.17:baseSpeed(z)*(fury>0?1.45:boost>0?1.22:1));actualSpeed=speed;z+=dt*speed;milestone();trackTime+=dt*speed;notice-=dt;attack-=dt;shield-=dt;boost-=dt;landing-=dt;prevent-=dt
if(prior<51&&z%120>=51)say(field(Math.floor(z/120))?'コインの列に宝石！':fullGap(z)?'崖の先へ！ 金色の床でジャンプ':'床に穴！ 金色の床でジャンプ',1.26)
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
let upper=-sideOf(Math.floor(z/120))
if(floorAt(upper,z)>y+.44&&x*upper>-.77){x=-upper*.77;vx=0;next=0;target=null}
let grounded=air===0&&abs(baseY-y)<.25;baseY=next
if(grounded&&abs(y-next)<.45)y=baseY;
vy-=24*dt;y+=vy*dt;
if(gapAt(x,z)){
 if(fury>0&&grace>0&&y>=0&&y<.5){leap();return}
 if(y<=0&&grace<=0){fallTime=.001;preview=null;actualSpeed=0;launchSpeed=0;vy=-3;boost=0;tone(320,.46,55);say('落下！',.5);return}
 if(y<0)y=0
}else if(y<=baseY){if(air){if(launchSpeed&&highRoad){score+=150;burst(x,baseY,z,18,ice);say("SKY +150",.65)}landing=.19;burst(x,baseY+.1,z,6,white)}launchSpeed=vy=air=0;y=baseY}
}
for(let o of hazards){
let d=o.z-z;if(d>60)break;if(d>24&&o.kind!=='quiz')continue;if(o.done||o.kind==='wall'||d< -1)continue;
if(o.kind==='enemy'){
let move=[0,.65,0,.45,.28,0,0,.52][o.species]
o.x=o.home+move*sin(elapsed*(o.species===3?4:2.3)+o.z)*clamp((d-3)/5,0,1)
}
let delta=abs(o.x-x);
if(o.upper&&!highRoad)continue
if(o.kind==='quiz')solve(o,d)
else if(fury>0&&o.kind==='enemy'&&d<(fireCat?16:7)&&d>0){
 if(fireCat){burst(o.x,1,o.z,10,0xff8020)}
 else for(let i=0;i<7;i++)particles.push({x:mix(x,o.x,i/7),y:y+.72+sin(i)*.23,z:z+d*i/7,a:0,b:1,c:0,t:.18,C:ice})
 hit(o)
}
else if((o.kind==='heart'||o.kind==='charm')&&abs(d)<1&&delta<1.35&&abs(y+.85-o.y)<1.68)pickup(o)
else if(o.kind==='gem'&&abs(d)<.9&&delta<1.25&&abs(y+.9-o.y)<1.45){stars++;coins+=15;score+=100;o.done=true;collect(18);burst(o.x,o.y,o.z,17,0xff42cb);say('秘宝！ ◆ +15');tone(790,.29,1680)}
else if(o.kind==='enemy'&&!fireCat&&attack>.09&&d<4.6&&delta<2.15&&abs(y-floorAt(o.x,o.z))<2.25)hit(o)
else if(o.kind==='coin'&&abs(d)<.84&&delta<1.15&&abs(y+.85-o.y)<1.45){coins++;o.done=true;collect(2);tone(810+coins%5*85,.104);burst(o.x,o.y,o.z,4,yellow)}
else if(d<.54&&d>=-.44){if(o.kind==='block'&&delta<o.w/2&&y<floorAt(o.x,o.z)+1.02){o.done=true;hurt('赤い柵はジャンプ！')}if(o.kind==='enemy'&&delta<1.08&&abs(y-floorAt(o.x,o.z))<1.38){o.done=true;hurt(fireCat?'炎で遠くから攻撃！':'敵はひっかいて倒そう')}}
if(state!=='play'||duel)return
}
tickParticles(dt)

}
function change(m){strikeHeld=false;lobby(m);state=m;$("#logo").hidden=m!=="title";$("h1").hidden=m==="title";let active=m==='play';menu.hidden=start.hidden=$('#tip').hidden=active;pause.hidden=foot.hidden=$('#progress').hidden=!active;how.hidden=active;axis=0;keys={};stick.style.transform='';padId=null;hud()}
function finish(){
 if(practice){
  let win=bossCount>0
  change('end');txt($('h1'),win?'VICTORY!':'TRY AGAIN')
  txt($('#sub'),'ボス練習　'+(win?'撃破！':'もう一度挑戦しよう')+'　'+elapsed.toFixed(1)+' 秒')
  txt(start,'もう一度　▶');return
 }
 saveRun();let total=Math.floor(score+z+coins*5);storeResult(total);best=max(best,total)
 try{localStorage.skyMarathonScore=best}catch{saved=false}
 change('end');txt($('h1'),fallTime?'FALL OUT':passed?'NEW BEST!':'FINISH')
 txt($('#sub'),(fallTime?'落下で終了　':'')+Math.floor(z).toLocaleString('en-US')+' m　◆ '+coins+'　'+total+' pt\n最長 '+Math.floor(recordRun?.distance||z).toLocaleString('en-US')+' m　正解 '+correct+'　ボス '+bossCount+'　最大 '+maxChain+' コンボ\n'+(saved?'ベスト '+best+' pt':'この端末に保存できませんでした'))
 txt(start,'もう一度　▶');tone(390,.6,130)
}
function begin(){if(!audio&&(window.AudioContext||window.webkitAudioContext))audio=new (window.AudioContext||window.webkitAudioContext)();audio?.resume();if(state!=='pause'){reset();practice=mode==='practice';if(practice)enterArena(false);try{localStorage.skyHero=fireCat?'fire':'bolt'}catch{}}change('play');tone(540);if(!z&&!practice)say(fireCat?'炎で遠くの敵を倒そう！':'敵に近づいたら「ひっかく」',1.35)}
function stopRun(){if(state!=='play')return;change('pause');txt($('h1'),'PAUSE');txt($('#sub'),fireCat?'フレアキトン':'ライボルトン');txt(start,'つづける　▶')}
how.onclick=()=>help.showModal();start.onclick=begin;pause.onclick=stopRun;$('#sound').onclick=e=>{sound=!sound;txt(e.currentTarget,sound?'♫':'×');tone(680)}
let padId=null,origin=0,padMode=false,originX=0;
for(let el of [pad,cv]){
el.onpointerdown=e=>{if(state==='title'){moved=false;spinStart(e);return}if(state!=='play'||padId!==null)return;padId=e.pointerId;el.setPointerCapture(padId);padMode=el===pad;origin=padMode?pad.getBoundingClientRect().left+pad.clientWidth/2:e.clientX;originX=x;el.onpointermove(e)}
el.onpointermove=e=>{if(state==="title"){spinMove(e);return}if(e.pointerId!==padId)return;let a=e.clientX-origin;if(padMode){axis=clamp(a/(pad.clientWidth*.33),-1,1);if(abs(axis)<.1)axis=0;stick.style.transform='translateX('+axis*pad.clientWidth*.26+'px)'}else{target=clamp(originX+a*12/min(W,650),-4.44,4.44);if(wall&&target*wall<3.5){wall=0;prevent=.55}}}
el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{grab=null;if(e.pointerId===padId){padId=null;axis=0;stick.style.transform=''}}
}
$('#jump').onpointerdown=jump;let strikeHeld=false
$('#atk').onpointerdown=e=>{strikeHeld=true;e.currentTarget.setPointerCapture(e.pointerId);strike()}
$('#atk').onpointercancel=$('#atk').onpointerup=$('#atk').onlostpointercapture=()=>{strikeHeld=false}
onkeydown=e=>{if(state==='break'){if(!e.repeat&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();continueRun()}return}if(help.open||settings.open)return;keys[e.key]=true;if(e.repeat)return;if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();state==='play'?jump():begin()}if(e.key==='z'||e.key==='Z')strike();if(e.key==='Escape')state==='pause'?begin():stopRun()}
onkeyup=e=>keys[e.key]=false;document.onvisibilitychange=()=>{if(document.hidden)stopRun()}
let last=0,follow=0,zoom=0;
function frame(ms){if(state==='break'){last=ms;requestAnimationFrame(frame);return}if((state==='title'||state==='end'||state==='pause')&&ms-last<41){requestAnimationFrame(frame);return}let dt=min(.12,(ms-last)*.001);last=ms;if(state!=='pause')time+=dt;
if(state==='play'){for(let n=dt;n>0;n-=.014)if(state==='play')step(min(.014,n));hud()}
routeFrame();motes(dt);soundtrack()
let title=state==='title';stairCam=mix(stairCam,baseY,min(1,dt*8));follow=mix(follow,max(0,y),min(1,dt*6));zoom=mix(zoom,boost>0||fury>0?1:0,min(1,dt*5));
scale=min(H*.91,W*1.04)*(1-zoom*.11-kick*.05);camX=x*.69+turn*1.48;camY=title?2.9:4.05+follow*.69+stairCam*.31;camZ=title?-7.4:-9.35;pitch=title?(H<580?.195:.145):.166+(follow-stairCam)*.024;camY+=camZ*grade*.68;pitch-=grade*.66;roll=mix(roll,-wall*.126-vx*.002-turn*.195,min(1,dt*7))
if(W<H*.92){let narrow=clamp((.81-W/H)*3.3,0,1);camY+=title?.08+narrow*.6:.39+narrow*.9;camZ+=narrow*.63;pitch-=narrow*.041}
$('#rush').hidden=zoom<.1||state!=='play';$('#rush').style.opacity=zoom*.62;
if(title){camX=0;camY=2.32;camZ=-6.3;pitch=H<550?.165:.086;scale=min(H*(H<550?.70:.845),W*1.39);roll=0}
let words=$('#words');words.hidden=quiz.hidden;if(gate&&!words.hidden){for(let i=0;i<3;i++){let el=words.children[i],pos=hoopLabel((i-1)*3.33,2.13,gate.z-z);el.style.left=pos[0]+'px';el.style.top=pos[1]+'px';el.style.fontSize=clamp(scale*0.59/pos[2],11,24)+'px';el.className=i-1===choice()?'sel':'';txt(el,gate.opts[i])}}
skyRealm()
if(duel){
 camX=.21*x;camZ=-9.65;camY=W<H?5.72:4.88;roll=0;pitch=W<H?.11:.139
 scale=min(H*.88,W*.96)
 arenaDraw();rai();ghostStart=count;flush();titanFrame(duel);requestAnimationFrame(frame);return
}
if(!stageArt.hidden){stageArt.hidden=true;cv.classList.toggle('battling',false)}
bridge();atmosphere();drawEffects()
if(title){
 curveMesh(buf,count,6)
 if(inspectModel)rai();ghostStart=count
}else{
 rai();drawGhost();curveMesh(buf,count,6)
}
flush();requestAnimationFrame(frame)}
reset();change('title');requestAnimationFrame(frame)
