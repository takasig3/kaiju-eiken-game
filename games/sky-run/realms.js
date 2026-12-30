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
 group(o.x,ground+height,d,PI-clamp((x-o.x)*.09,-.34,.34)+head,airborne?f*.13:0,o.big?1.14:1)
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
 ['黄金の峡谷','#196bab','#ffbd6e','#fff6bf',0xbf4f20,0xda864f,0xecac47],
 ['氷河の洞窟','#111866','#137dc9','#a1fff6',0x47d8ff,0x2a6096,0xa0eafa],
 ['星降る神殿','#161341','#673db8','#ffae86',0x5e53c3,0xf9d5ba,0x9661bd]
]
const regionAt=Z=>clamp(Math.floor(Z/120),0,9)
let lastRegion=-1
function skyRealm(){
let id=regionAt(z)
if(id===lastRegion)return
lastRegion=id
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
c.fillStyle=[sky+'41',sky+'6a',sky+'a1'][k];c.beginPath();c.moveTo(u-width,600);c.lineTo(u-width*.25,v+24);c.lineTo(u,v);c.lineTo(u+width*.29,v+37);c.lineTo(u+width*1.72,600);c.fill();
c.fillStyle='#ffffff2a';c.beginPath();c.moveTo(u,v);c.lineTo(u-32,v+137);c.lineTo(u-17,v+87);c.lineTo(u+25,v+78);c.fill()
}}
for(let j=0;j<32;j++){let u=60*j+sin(25*j)*86,v=j%3?375+cos(j)*70:157+cos(j)*106;
for(let n=0;n<5;n++)spot(u+35*n,v-11*sin(n),34+8*sin(n),19+10*sin(n),night?'#c3eaff42':'#fffbe4a8')}
cv.style.background='center center / 100% 100% no-repeat url('+layer.toDataURL()+')'
txt($('#region'),name)
}
function island(u,v,d,r,col,base){
box(u,v-.55,d,r*2,1.1,r*1.95,base);box(u,v,d,r*2.11,.46,r*2.04,col)
spike(u,v-.94,d,r,0,r,u+.36*r,v-r*2.1,d+.23*r,0x514568)
}
function tower(u,v,d,h,r,roof,stone){
box(u,v+h/2,d,r*2,h,r*2,stone)
for(let j=0;j<2;j++)box(u,v+h*(.6+j*.39),d,r*2.25,r*.21,r*2.25,j?yellow:0xd68c50)
spike(u,v+h,d,r*1.36,0,r*1.36,u,v+h+3.1*r,d,roof)
for(let i of [-1,1]){
 box(u+.47*r*i,v+h*.79,d-r-.025,.36*r,.87*r,.08,0x2f3159)
 box(u+.47*r*i,v+h*.79,d-r-.08,.19*r,.57*r,.045,0xffda74)
}
box(u,v+h+3.31*r,d,.09,r, .09,yellow)
let p=v+h+3.82*r;tri([u,p,d],[u+1.15*r,p-.25,d+.38*sin(time*4+d)],[u,p-.63*r,d],0xff384b)
}
function crystal(u,v,d,h,w,col){
spike(u,v+h*.63,d,w,0,w,u+w*.6,v+h,d,col);spike(u,v+h*.63,d,w,0,w,u-w*.6,v,d,col)
tri([u-w,v+h*.63,d-w],[u+w*.6,v+h,d],[u-w*.46,v+h*.60,d-w-.04],white)
}
function scenery(k,d){
let id=regionAt(k*4),[,a,b,c,roof,rock,moss]=regions[id],zone=id%5
for(let s of [-1,1]){
let n=k*5+s,m=sin(n*13),u=s*(9.75+m*1.38),h=4.7+2*cos(n*3.3),p=d+2
if(k%3===0&&d> -7){
island(u,-.34,p,3.19,moss,rock)
if(zone===0){
if(k%6===0){tower(u,0,p,h,1.36,roof,rock);box(u,.98,p-1.4,.97,2,.2,0x533455)
for(let j of [-1,1])box(u+1.03*j,1.26,p-1.42,.14,2.55,.18,0x97403a)
}else{
box(u,1.07,p,.64,2.31,.68,0x773e33)
for(let j=-1;j<2;j++)ball(u+j*1.06,3.04+(1-abs(j))*1.04,p+j*.3,1.46,1.8,1.5,j===0?0x97e43f:0x36b653,6)
}}
if(zone===1){
let height=8+2*m;beam([u,-.3,p],[u+s*1.3,height,p],1.04,rock)
for(let j=-1;j<2;j++){
let end=u+s*j*2.65;beam([u+s*.5,3,p],[end,height-1,p+j],.48,rock)
ball(end,height,p+j,3.22,2.66,3,id===1?[0x24b94d,0x65c638,0x17804f][j+1]:[0x154774,0x107982,0x13aba6][j+1],6)
beam([end,height-1,p],[end+.3*sin(time+n),height-4,p],.052,0x3aa752)
ball(end+.3*sin(time+n),height-4,p,.23,.32,.23,light,5)
}
for(let j=0;j<3;j++){let r=.46+.16*j,U=u-s*(2+j*.49);box(U,r*.5,p+j,r*.58,r*1.8,r*.6,white);ball(U,r*1.42,p+j,r,.52*r,r,j?0xf54449:0x1ddff5,6);ball(U,r*1.79,p+j,r*.26,r*.21,r*.26,white,4)}
}
if(zone===2){
for(let j=0;j<4;j++)box(u+s*.29*j,(j+.5)*h*.39-.38,p,5.26-j*.59,h*.39+.06,4.97-.5*j,[rock,0xe58a54,roof,0xffbf63][j])
let r=u-2.6*s;box(r,1.51,p-1,.52,3,.58,0x237554)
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
if(k%10===2&&zone===0){let U=s*15,V=9+2*sin(time*.6+n);ball(U,V,p,2.19,2.71,2.19,0xff5048,8);box(U,V-3.94,p,1.22,.88,1.1,0x8a472c);for(let j of [-1,1])beam([U+j*.93,V-2,p],[U+j*.45,V-3.6,p],.071,ink)
box(U,V-.13,p,4.28,.59,2.49,light)}
if(k%5===1&&d>=-2){let r=s*5.6
box(r,1.35,p,.22,2.87,.23,0x473861)
box(r,2.91,p,.59,.74,.59,light);spike(r,3.25,p,.49,0,.49,r,3.78,p,roof)
box(r,2.49,p,.73,.14,.73,roof)
}
}
if(k%15===0&&d> -2&&k>0){
for(let s of [-1,1]){let U=s*5.8;box(U,4.4,d,1.08,9,1.32,rock)
for(let v of [.95,7,8.63])box(U,v,d,1.48,.43,1.64,roof)
beam([U,6.83,d],[s*3.35,9.2,d],.54,rock)
box(U,5.62,d-.71,.86,2.52,.14,0xae2246);crystal(U,4.93,d-.86,1.31,.29,yellow)}
box(0,9.42,d,13,.62,1.67,roof);box(0,9.04,d,12.6,.28,1.11,yellow)
if(zone===3)for(let n=-3;n<=3;n++)spike(n*1.45,9,d,.73,0,.74,n*1.45,7.55+.61*cos(n),d,ice)
else crystal(0,8.23,d-.94,2,.64,ice)
}}
