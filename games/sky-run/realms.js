// Flying creatures hover and bank. Terrestrial creatures move with the terrain.
const beasts=[
 ['ツノデビル',0xb143eb,0x511888],['夜羽コウモリ',0x6042ba,0x261245],['岩の番兵',0x537387,0x19325d],['マグマガニ',0xf6433c,0x7f193b],
 ['モリダマ',0x28bb71,0x125144],['氷の魔導士',0x4adffe,0x264996],['ヨロイイノシシ',0xba6840,0x4f2840],['雷の飛竜',0x11b1c7,0x12396c]
]
function monster(o,d){
 let species=o.species||0
 if(!species)return imp(o,d)
 const [,skin,dark]=beasts[species],t=time*5+o.z,f=sin(t),a=abs(f),airborne=species===1||species===7,red=0xff4962,ivory=0xfff4d2
 let height=[1,1.23,1,.68,.69,1.08,.82,1.2][species]+(airborne?.22*f:species===4?.65*a:species===5?.16*f:.08*a)
 let ground=floorAt(o.x,o.z),L=d<14?11:d<25?7:5,head=species===6?.14*sin(t):0
 if(d<32)ball(o.x,ground+.03,d,.66,.026,.55,0x66445b,6)
 group(o.x,ground+height+(o.titan?2.47:0),d,PI-clamp((x-o.x)*.09,-.34,.34)+head,airborne?f*.13:0,o.titan?2.92:o.big?1.14:1)
 const orb=(u,v,w,r,h,l,col)=>L>7?smooth(u,v,w,r,h,l,col,L):ball(u,v,w,r,h,l,col,L)
 if(d>34){ball(0,0,0,.78,.83,.68,skin,5);for(let s of [-1,1]){box(s*.27,.13,.71,.32,.18,.1,light);if(airborne)spike(s*.65,0,0,.35,0,.25,s*1.67,.42+f*.39,0,dark)}trans=null;return}
 function eyes(v,w,col=yellow,brow=true){for(let s of [-1,1]){
 orb(.274*s,v,w,.195,.217,.092,col)
 if(L>5){ball(s*.242,v-.021,w+.081,.076,.138,.039,ink,6);ball(.22*s,v+.044,w+.112,.036,.039,.02,white,5)}
 if(brow)beam([.067*s,v+.102,w+.076],[.511*s,v+.29,w-.01],.079,dark)
 }}
 if(airborne){
 let dragon=species===7
 orb(0,-.12,0,.6,.67,.62,skin);orb(0,.1,.29,.705,.57,.56,skin)
 for(let s of [-1,1]){
 let end=1.75+.13*f,lift=.18+.69*sin(t*1.7),root=point(s*.4,.07,0),elbow=point(s*1.04,.39+lift*.5,.04),tip=point(s*end,lift,-.23)
 tri(root,elbow,tip,dark);tri(root,tip,point(s*1.26,lift-.48,-.2),dragon?ice:0xe558cc);tri(root,point(s*1.26,lift-.48,-.2),point(s*.83,lift*.6-.62,-.23),dark)
 beam([s*.4,.07,0],[s*1.04,.39+lift*.5,.04],.079,dark);beam([s*1.04,.39+lift*.5,.04],[s*end,lift,-.23],.068,dark)
 spike(s*.38,.42,.24,.245,0,.21,s*.69,1.04,dragon?-.39:.22,dragon?yellow:dark)
 spike(s*.207,-.16,.82,.07,0,.08,s*.196,-.43,.83,ivory)
 }
 if(dragon){orb(0,-.15,.83,.46,.25,.34,dark);for(let s of [-1,1])ball(.18*s,-.062,1.142,.052,.044,.03,ice,5);for(let i=0;i<3;i++)spike(0,.54-i*.04,.19-i*.31,.16,0,.18,0,1-i*.05,-.18-i*.31,yellow)}
 else orb(0,-.155,.746,.284,.115,.075,ink)
 eyes(.167,.787,dragon?light:0xff9a32)
 }else if(species===2){
 box(0,0,0,1.29,1.17,1.07,dark);box(0,.44,0,1.45,.83,1.18,skin);box(0,.42,.625,1.12,.29,.09,ink)
 for(let s of [-1,1]){
 box(.26*s,.4,.687,.29,.117,.042,ice);box(.41*s,-.692,.1+s*.18*f,.44,.58,.68,skin);box(s*.912,.11,0,.49,.73,.88,skin)
 box(s*.97,-.28+f*.23*s,.275,.59,.55,.61,dark);box(s*.97,-.19+f*.23*s,.28,.61,.105,.64,yellow)
 spike(s*.42,.85,0,.27,0,.28,.55*s,1.24,.03,ice)
 }spike(0,-.22,.59,.255,0,.21,0,.143,.69,ice);spike(0,-.22,.59,.255,0,.21,0,-.5,.69,teal)
 }else if(species===3){
 orb(0,0,0,.89,.51,.64,skin);orb(0,-.16,.38,.69,.29,.38,0xff924b)
 for(let s of [-1,1]){
 for(let i=-1;i<=1;i++){let p=[s*(1.01+.092*i),-.14+.1*i*f,i*.38];beam([.39*s,-.09,i*.29],p,.08,dark);beam(p,[s*1.23,-.62,i*.53+f*.17],.074,skin)}
 let h=.34+s*.25*f;beam([.68*s,0,0],[1.14*s,h,.14],.135,dark);orb(1.12*s,h,.22,.366,.327,.27,skin)
 for(let j of [-1,1])spike(s*1.14+j*.174,h+.144,.25,.141,0,.14,s*1.14+j*(.072+.05*f),h+.595,.45,skin)
 }eyes(.374,.419,ivory,false)
 }else if(species===4){
 orb(0,0,0,.87-.157*a,.636+.17*a,.73,skin);orb(0,-.05,.354,.68,.444,.417,dark)
 for(let j=-2;j<=2;j++){let q=j*.58+.18*f;beam([0,.46,0],[sin(q)*.83,.77+cos(q)*.44,0],.18,j%2?0xb4ef34:0x78da32)}
 orb(0,1.15,.13,.24,.22,.21,red);eyes(0,.75,light,false)
 for(let s of [-1,1])spike(s*.183,-.18,.787,.069,0,.06,s*.183,-.34,.744,white)
 }else if(species===5){
 spike(0,-.82,0,.64,0,.58,0,.37,0,dark);orb(0,.1,0,.665,.55,.593,ink);eyes(.08,.535,ice,false)
 orb(0,.49,0,.98,.13,.92,skin);spike(0,.51,0,.637,0,.66,.3,1.58,-.13,dark);box(0,.63,0,1.08,.12,1.09,yellow)
 beam([.91,-.77,.1],[.91,1.06,.1],.064,0xb98146);for(let s of [-1,1])spike(.91,1.11,.1,.246,0,.23,.91,1.11+.34*s,.1,ice)
 for(let i=0;i<3;i++)ball(.95*sin(t+i*2.1),-.43,.98*cos(t+i*2.1),.125,.14,.13,ice,5)
 }else{
 orb(0,.08,0,.864,.75,.99,skin);orb(0,.36,.32,.864,.536,.65,dark);eyes(.117,.882,0xffc233)
 orb(0,-.193,1,.473,.301,.234,0xff9270)
 for(let s of [-1,1]){ball(.153*s,-.191,1.21,.082,.091,.034,dark,6)
 spike(s*.439,-.374,.869,.15,0,.148,s*.654,.198,1.07,ivory);spike(s*.538,.535,.173,.181,0,.211,s*.9,.87,.2,skin)
 for(let j of [-1,1])box(s*.467,-.559,j*.455+.17*s*j*f,.285,.438,.34,dark)}
 for(let j=0;j<3;j++)spike(0,.716,.554-.44*j,.16,0,.19,0,1.18-.075*j,.12-.44*j,red)
 }
 trans=null
}
const regions=[
 ['風の王都','#1684df','#87e5ff','#fff2bb',0x3686d0,0xf7dda3,0x67cb57],
 ['巨樹の森','#075981','#54cebe','#fff5ae',0x176762,0x945232,0x33a85b],
 ['紅砂の峡谷','#992e77','#ff9f54','#ffdf8c',0xcb4325,0xcc7647,0xf6b65b],
 ['水晶の洞窟','#160c4f','#6245a5','#5fcefd',0x5e99ef,0x514680,0x9869da],
 ['雲上の神殿','#5623a6','#fc94b9','#ffde88',0xe79d34,0xffedda,0x7ecabb],
 ['夕焼けの王都','#5e41c1','#fd929f','#ffdb93',0xed583b,0xffeac6,0x85bb47],
 ['月光の森','#0c1947','#18648e','#63ded3',0x1e3d65,0x653f4c,0x0f827d],
 ['灼熱の火口','#311432','#ff5734','#ffc341',0xfe4912,0x3b203a,0x792935],
 ['氷河の洞窟','#111866','#137dc9','#a1fff6',0x47d8ff,0x2a6096,0xa0eafa],
 ['星降る神殿','#161341','#673db8','#ffae86',0x5e53c3,0xf9d5ba,0x9661bd],
 ['潮風の桟橋','#007de1','#72dfff','#ffedac',0x058def,0xe9c273,0x35caa8]
]
const roadColors={
 2:[0xf1b56d,0xd88554,0xffd491,0x984734,0xffdea6],
 3:[0x7160ac,0x585196,0x9487ca,0x39296b,0x95daff],
 6:[0x225267,0x253b57,0x316977,0x102a45,0x66cfa9],
 7:[0x62313a,0x48243c,0x753438,0xff4d0a,0xff8634],
 8:[0x93d8fc,0x78b8ed,0xc0eaff,0x337acc,0xe8fbff],
 9:[0x8f7da9,0xa28cbb,0xd5b9b9,0x594582,0xffde96]
}
const regionAt=Z=>state==='title'?10:courseRegion()
let lastRegion=-1
function skyRealm(){
let id=regionAt(z)
let key=state==='title'?-2:id
if(key===lastRegion)return
lastRegion=key
if(state!=='title'){
 let i=currentScene()
 cv.style.background='center 39% / cover no-repeat '+backdrop(i)+', '+regions[id][1]
 txt($('#region'),'STAGE '+(i+1)+'　'+stages[i][2])
 return
}
let [name,sky,middle,horizon]=regions[id],night=[3,6,8,9].includes(id)
let layer=document.createElement('canvas');layer.width=1600;layer.height=960
let c=layer.getContext('2d'),g=c.createLinearGradient(0,0,0,960)
g.addColorStop(0,sky);g.addColorStop(.29,middle);g.addColorStop(.46,horizon);g.addColorStop(1,sky)
c.fillStyle=g;c.fillRect(0,0,1600,960)
function spot(u,v,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(u,v,w,h,0,0,PI*2);c.fill()}
let sx=id%2?520:1100,sy=171
let halo=c.createRadialGradient(sx,sy,18,sx,sy,162);halo.addColorStop(0,'#fffdd9df');halo.addColorStop(1,'#ffffdd00')
spot(sx,sy,162,162,halo);spot(sx,sy,48,48,'#fffdd8')
if(night)for(let i=0;i<210;i++){let u=(71*i+154*sin(i*73)+1600)%1600,v=(i*113)%289;spot(u,v,i%3+.3,1.6,'#e3ffffdf');if(i%12===0)spot(u,v,1,5,'white')}
for(let k=0;k<3;k++){
for(let i=0;i<26;i++){
let u=i*69+29*cos(i*11+k),v=150+81*k+136*abs(cos(i*11+k)),width=91+43*sin(i*4)
let fog=c.createLinearGradient(u,v,u,520)
fog.addColorStop(0,[sky+'76',sky+'aa',sky+'ce'][k]);fog.addColorStop(1,horizon+'55');c.fillStyle=fog
c.beginPath();c.moveTo(u-width,550);c.bezierCurveTo(u-width*.45,v+170,u-width*.38,v,u,v)
c.bezierCurveTo(u+width*.45,v,u+width*.35,v+130,u+width*1.83,550);c.fill()
c.fillStyle='#ffffff32';c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u-10,v+74,u-53,v+138);c.quadraticCurveTo(u+31,v+6,u,v);c.fill()
}}
for(let j=0;j<23;j++){let u=86*j+sin(25*j)*86,v=j%3?335+cos(j)*68:129+cos(j)*100
for(let n=0;n<9;n++){
 let r=18+28*sin(n*.39),Y=v-.53*r,X=u+19*n
 let puff=c.createLinearGradient(X,Y-r,X,Y+r)
 puff.addColorStop(0,night?'#cceeff88':'#ffffffed');puff.addColorStop(1,night?'#90c8ff00':'#caf0ff08')
 spot(X,Y,r*1.25,r,puff)
}}
cv.style.background='center center / cover no-repeat url('+layer.toDataURL()+')'
txt($('#region'),name)
}
// Turn a radius/height profile into a shaded surface with fewer sides at distance.
function lathe(x,y,z,profile,color){
 const n=z<18?22:z<40?14:9
 let prev
 for(let [r,h,tint] of profile){
  let ring=[]
  for(let j=0;j<n;j++){
   let t=2*PI*j/n,u=cos(t),v=sin(t),k=tint*(.82-.18*u-.21*v)
   ring.push([[x+r*u,y+h,z+r*v],(color>>16)*k/255,(color>>8&255)*k/255,(color&255)*k/255])
  }
  if(prev)for(let j=0;j<n;j++){
   let q=(j+1)%n,a=prev[j],b=prev[q],c=ring[q],d=ring[j]
   vert(...a);vert(...b);vert(...c);vert(...a);vert(...c);vert(...d)
  }
  prev=ring
 }
}
function island(u,v,d,r,col,base){
 lathe(u,v,d,[[.09,-r*1.8,.48],[r*.76,-r*.6,.65],[r,-.42,.95],[r,-.08,1]],base)
 lathe(u,v,d,[[r,-.15,.63],[1.06*r,.08,.95],[r,.31,1.18],[0,.33,1.12]],col)
}
function tower(u,v,d,h,r,roof,stone){
 lathe(u,v,d,[[r*1.08,0,.76],[r,.4,1],[r,h-.4,1.18],[r*1.13,h,.76]],stone)
 for(let a of [.56,.96])lathe(u,v,d,[[r,h*a-.12,.73],[r*1.13,h*a,1.25],[r*1.12,h*a+.13,1],[r,h*a+.17,.9]],yellow)
 for(let i=0;i<3;i++){
  let R=r*(1.48-i*.44)
  lathe(u,v+h+i*r*.91,d,[[0,0,.5],[R,0,.6],[R,.11,1.24],[R*.86,.25,1],[i===2?.02:R*.56,r*1.26,1.18]],roof)
 }
 for(let i=-2;i<=2;i++){
 let a=i*.69,X=u+r*sin(a),Z=d-r*cos(a)
 group(X,v+h*.76,Z,-a)
 box(0,0,0,.34*r,.66*r,.13,0x243471);smooth(0,.32*r,0,.17*r,.22*r,.085,0x243471,7)
 box(0,0,-.08,.17*r,.49*r,.039,0xffde73)
 trans=null
 }
 smooth(u,v+h+3.08*r,d,.14*r,.18*r,.14*r,yellow,8)
box(u,v+h+3.31*r,d,.09,r, .09,yellow)
let p=v+h+3.82*r;tri([u,p,d],[u+1.15*r,p-.25,d+.38*sin(time*4+d)],[u,p-.63*r,d],0xff384b)
}
function crystal(u,v,d,h,w,col){
spike(u,v+h*.63,d,w,0,w,u+w*.6,v+h,d,col);spike(u,v+h*.63,d,w,0,w,u-w*.6,v,d,col)
tri([u-w,v+h*.63,d-w],[u+w*.6,v+h,d],[u-w*.46,v+h*.60,d-w-.04],white)
}
function scenery(k,d){
if(regionAt(k*4)===10){coast(k,d);return}
let id=regionAt(k*4),[,a,b,c,roof,rock,moss]=regions[id],zone=id%5
for(let s of [-1,1]){
let n=k*5+s,m=sin(n*13),u=s*(9.75+m*1.38),h=4.7+2*cos(n*3.3),p=d+2
if(d<24&&d> -4&&zone<2){
 for(let j=0;j<3;j++){
 let X=s*(6.45+.71*sin(n+j)),Z=p+j-.5
 smooth(X,.16,Z,.72,.63+.22*cos(n+j),.89,j?0x36bb76:0x7dda39,8)
 if(d<14)for(let f=-1;f<=1;f++)smooth(X+.26*f,.59+.1*cos(j+f),Z-.38,.115,.12,.14,[0xffec58,0xff7a9f,white][f+1],6)
 }}
if(k%3===0&&d> -7){
island(u,-.34,p,3.19,moss,rock)
if(zone===0){
if(k%12===0){tower(u,0,p,h,1.36,roof,rock);box(u,.98,p-1.4,.97,2,.2,0x533455)
for(let j of [-1,1])box(u+1.03*j,1.26,p-1.42,.14,2.55,.18,0x97403a)
}else{
lathe(u,0,p,[[.55,0,.8],[.29,1,1],[.33,3,1]],0x964631)
for(let j=-1;j<2;j++)smooth(u+j*1.06,3.04+(1-abs(j))*1.04,p+j*.3,1.46,1.8,1.5,j===0?0x97e43f:0x36b653,p<23?12:7)
}}
if(zone===1){
let height=8+2*m;beam([u,-.3,p],[u+s*1.3,height,p],1.04,rock)
for(let j=-1;j<2;j++){
let end=u+s*j*2.65;beam([u+s*.5,3,p],[end,height-1,p+j],.48,rock)
smooth(end,height,p+j,3.22,2.66,3,id===1?[0x24b94d,0x65c638,0x17804f][j+1]:[0x154774,0x107982,0x13aba6][j+1],p<24?13:7)
beam([end,height-1,p],[end+.3*sin(time+n),height-4,p],.052,0x3aa752)
ball(end+.3*sin(time+n),height-4,p,.23,.32,.23,light,5)
}
for(let j=0;j<3;j++){let r=.46+.16*j,U=u-s*(2+j*.49);box(U,r*.5,p+j,r*.58,r*1.8,r*.6,white);smooth(U,r*1.42,p+j,r,.52*r,r,j?0xf54449:0x1ddff5,10);ball(U,r*1.79,p+j,r*.26,r*.21,r*.26,white,4)}
}
if(id===7){
 lathe(u,-.5,p,[[3.4,0,1],[2.32,h*.58,1],[1.34,h,1],[.95,h+.28,1]],rock)
 lathe(u,h-.24,p,[[1.49,0,1],[1.44,.44,1],[0,.46,1]],0xff7821)
 for(let j=-1;j<=1;j++){
  beam([u+j*.74,h,p-1.12],[u+2*j,.01,p-3.24],.16,0xff4714)
  let q=(time*.75+j*.36+k)%1
  ball(u+j*q*1.66,h+q*3,p,.21,.34,.21,yellow,5)
 }
 box(s*8,-1.17,p,6,.29,12,0xff5812)
}else if(zone===2){
for(let j=0;j<4;j++)lathe(u+s*.29*j,j*h*.39-.38,p,[[2.6-j*.29,0,.7],[2.73-j*.3,.24,1],[2.51-j*.3,h*.39,1.22],[0,h*.39,1.1]],[rock,0xe58a54,roof,0xffbf63][j])
let r=u-2.6*s;smooth(r,1.31,p-1,.39,1.82,.41,0x28a673,11)
for(let j of [-1,1]){box(r+j*.43,1.35+j*.3,p-1,.9,.34,.36,0x258957);box(r+.82*j,1.75+j*.3,p-1,.36,.99,.36,0x31aa65)}
}
if(zone===3){
for(let j=-1;j<2;j++){let w=h*(j===0?1.62:.91);crystal(u+1.5*j,0,p+j,w,1.06,j?roof:ice);spike(u+1.83*j,12,p+j,2.11,0,1.75,u+j*1.67,9.34+m,p+j,rock)}
}
if(zone===4){
for(let j of [-1,1]){let U=u+s*1.57*j;box(U,3.44,p,1.31,7,1.42,rock)
for(let Y of [.46,5.91,6.74])box(U,Y,p,1.7,.42,1.81,roof)}
box(u,7.42,p,6.21,1.08,2,rock);spike(u,7.94,p,3.44,0,1.28,u,10.01,p,roof);crystal(u,2.4+.28*sin(time*2+p*.02),p,2,.63,light)
}
}
if(k%9===4){
let U=s*(17+3*m),Y=3+2.7*m;island(U,Y,p,4.2,moss,rock)
if(zone===0||zone===4){tower(U,Y,p,7,1.58,roof,rock);for(let i of [-1,1])tower(U+i*2.52,Y,p-1,4.28,1.01,roof,rock)}
else if(zone===3)crystal(U,Y,p,9,2,ice)
else spike(U,Y,p,4,0,4,U,13,p,rock)
if(zone!==2){for(let j=-1;j<=1;j++){let a=U+j*.59;box(a,Y-7,p-4.36,.65,14,.31,j?0x36c9ee:0x6eeeff);box(a,Y-((time*5+j+9)%10),p-4.56,.085,2.8,.07,white)}}
}
if(k%10===2&&zone===0){let U=s*15,V=9+2*sin(time*.6+n);smooth(U,V,p,2.19,2.71,2.19,0xff5048,14);box(U,V-3.94,p,1.22,.88,1.1,0x8a472c);for(let j of [-1,1])beam([U+j*.93,V-2,p],[U+j*.45,V-3.6,p],.071,ink)
lathe(U,V,p,[[2.14,-.55,.85],[2.21,-.3,1.12],[2.21,.29,1.19],[2.14,.54,.96]],light)}
if(k%5===1&&d>=-2){let r=s*5.6
box(r,1.35,p,.22,2.87,.23,0x473861)
box(r,2.91,p,.59,.74,.59,light);spike(r,3.25,p,.49,0,.49,r,3.78,p,roof)
box(r,2.49,p,.73,.14,.73,roof)
}
}
if(k%15===0&&d> -2&&k>0&&id!==0&&id!==6&&id!==7){
for(let s of [-1,1]){let U=s*5.8;box(U,4.4,d,1.08,9,1.32,rock)
for(let v of [.95,7,8.63])box(U,v,d,1.48,.43,1.64,roof)
beam([U,6.83,d],[s*3.35,9.2,d],.54,rock)
box(U,5.62,d-.71,.86,2.52,.14,0xae2246);crystal(U,4.93,d-.86,1.31,.29,yellow)}
box(0,9.42,d,13,.62,1.67,roof);box(0,9.04,d,12.6,.28,1.11,yellow)
if(zone===3)for(let n=-3;n<=3;n++)spike(n*1.45,9,d,.73,0,.74,n*1.45,7.55+.61*cos(n),d,ice)
else crystal(0,8.23,d-.94,2,.64,ice)
}}
