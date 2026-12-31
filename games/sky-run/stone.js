// One phase function for rendering, the player's collisions and both rivals.
const stones=[
 [0xd58049,0x8a4734,0xacc938,0xffcb42,2.18],
 [0x56b9cf,0x28588a,0x62e5cf,0x91ffff,1.47],
 [0xe24b52,0x80284a,0xff9351,0xff4373,1.05],
 [0xa076da,0x57317f,0xf49dff,0xf27bff,1.8]]
function rise(o,t){
 const phase=(t/stones[o.skin][4]+o.offset)%1
 const f=o.skin===3?(phase*2)%1:phase
 const a=clamp(min((f-.22)*9,(.92-f)*7),0,1)
 return a*a*(3-2*a)
}
function drawStone(o,d){
 const [body,shade,moss,glow]=stones[o.skin],base=floorAt(o.x,o.z)
 const h=rise(o,elapsed-lapStart),pulse=rise(o,elapsed-lapStart+.22)>h
 const Y=base+.08
 for(let j=0;j<14;j++){
  let a=j*PI/7,b=a+PI/7
  const p=(t,r)=>[o.x+cos(t)*r,Y,d+sin(t)*r*.63]
  quad(p(a,1.44),p(b,1.44),p(b,1.21),p(a,1.21),pulse?white:glow)
  tri([o.x,Y,d],p(a,1.2),p(b,1.2),0x422537)
  if(d<30)ball(o.x+1.22*cos(a),Y+.09+h*.18*abs(sin(j*4)),d+.69*sin(a),.16,.12,.13,j%2?shade:body,5)
 }
 if(h<.02)return
 group(o.x,Y,d,0,0,.13+.87*h)
 const rings=[[0,1.14],[.84,1],[1.45,.76],[2.12,.48],[3,.014]]
 let prev
 for(let k=0;k<rings.length;k++){
  const [v,r]=rings[k],pts=[]
  for(let j=0;j<10;j++){
   let a=(j+.5)*PI/5
   pts.push(point(r*sin(a)+.033*v,v+(k&&k<4?.09*sin(j*11+k):0),-.88*r*cos(a)))
  }
  if(prev)for(let j=0;j<10;j++){
   let n=(j+1)%10,l=.83+.24*cos((j-1)*PI/5)
   tri(prev[j],prev[n],pts[j],body,l)
   tri(pts[j],prev[n],pts[n],body,l+.12)
  }
  prev=pts
 }
 for(let s of [-1,1]){
  ball(s*.37,1.07,-.743,.294,.164,.108,0x3b1d27,7)
  ball(s*.37,1.09,-.798,.22,.1,.105,0xffe948,7)
  ball(s*.32,1.1,-.897,.044,.085,.02,0x39152b,6)
  beam([s*.08,1.18,-.89],[s*.64,1.39,-.63],.103,shade)
  beam([s*.78,.79,0],[s*1.22,1.02,-.13],.174,shade)
  ball(s*1.26,.95,-.26,.33,.35,.36,body,7)
  for(let j=0;j<3;j++)ball(s*(1.07+.18*j),.83,-.52,.115,.214,.14,body,5)
  for(let j=0;j<4;j++){
   ball(s*(.14+j*.135),1.73+.13*sin(j*1.7+s),-.51+j*.09,.146,.128,.135,moss,6)
   ball(s*(1.09+.096*j),1.24+.035*sin(j*2),-.34,.105,.093,.12,moss,5)
  }
  if(d<28)for(let j=0;j<5;j++){
   let f=(elapsed*1.8+j*.21)%1
   ball(s*(.91+f*1.08),.1+sin(PI*f)*.55,-.38-.42*f,.13,.11,.12,j%2?shade:0xffd6a3,5)
  }
 }
 ball(0,.54,-.86,.71,.245,.132,0x442028,10)
 for(let j=-3;j<=3;j++)box(j*.167,.53+.014*j*j,-.989+.009*j*j,.151,.32-.016*j*j,.102,0xffefbf)
 trans=null
}
function dirtCenter(i){return i===0?0:3*(Math.floor(hash(i,780)*3)-1)}
function inMud(u,s){return !field(Math.floor(s/120))&&s%120>=60&&s%120<84&&abs(u-dirtCenter(Math.floor(s/120)))<2.04}
function dirtPatch(k,d){
 let u=dirtCenter(Math.floor(k/30))
 box(u,.028,d+2,4.08,.05,4.01,0x85432b)
 for(let n=0;n<8;n++){
  let a=n*.5+.23
  for(let side of [-1,1]){
   let x=u+side*(1.84+.21*sin(k*4+n*8))
   ball(x,.052,d+a,.32,.056,.34,0xad6536,6)
   box(u+side*(.88+.08*sin(k+n)),.062,d+a,.19,.024,.46,0x5a3024)
   if(n%2===0)ball(u+side*(.3+hash(k,n)*1.31),.08,d+a,.14,.064,.12,0xd59257,5)
  }
 }
 if(k%30===15)for(let i=-2;i<=2;i++)beam([u+i*.75-.22,.08,d],[u+i*.75+.04,.08,d+.25],.065,0xffcd42)
}
function bossPoints(hits,taken){return Math.max(0,600+hits*40-taken*150)}
