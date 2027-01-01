// Arc length coordinates. Geometry, labels and ghost share the same local road frame.
const frames3D=new Float32Array(601*6)
let turn=0,grade=0,kick=0,nextSpark=0,thump=0
function heading(s){return .68*sin(s*.062+.16)+.19*sin(s*.099+seed%7)+.23*sin(s*.024+seed%8)}
function hill(s){return 4.5*sin(.047*s-.65)+2.4*sin(.023*s+seed%10)}
function routeFrame(){
 let h=heading(z),v=hill(z),tangent=(hill(z+1)-hill(z-1))*.5
 grade=tangent;turn=heading(z+9)-h
 let dx=0,dz=0
 for(let sign of [-1,1]){
  dx=dz=0
  for(let n=0;n<=(sign<0?80:520);n++){
   let d=n*.25*sign,k=(80+sign*n)*6,a=heading(z+d)-h
   if(n){let half=heading(z+d-sign*.125)-h;dx+=.25*sign*sin(half);dz+=.25*sign*cos(half)}
   frames3D[k]=dx;frames3D[k+1]=hill(z+d)-v
   frames3D[k+2]=dz;frames3D[k+3]=cos(a);frames3D[k+4]=-sin(a)
   frames3D[k+5]=clamp((heading(z+d+6)-heading(z+d-6))*.22,-.08,.08)
  }
 }
}
function curveMesh(data,end,stride){
 const f=frames3D
 for(let j=0;j<end;j+=stride){
  let u=data[j],s=data[j+2]*4+80
  if(s<0||s>=600)continue
  let i=s|0,a=s-i,k=i*6,b=1-a
  data[j]=(f[k]+u*f[k+3])*b+(f[k+6]+u*f[k+9])*a
  data[j+1]+=(f[k+1]+u*f[k+5])*b+(f[k+7]+u*f[k+11])*a
  data[j+2]=(f[k+2]+u*f[k+4])*b+(f[k+8]+u*f[k+10])*a
 }
}
function hoopLabel(u,v,d){let p=[u,v,d];curveMesh(p,3,3);return project(...p)}
function coast(k,d){
 let p=d+2
 for(let side of [-1,1]){
  let u=side*(10+sin(k)*1.1)
  shore(k,d,side)
  for(let j=0;j<4;j++){
   let a=5+j*6,b=a+6.04
   quad([side*a,-2.3,d],[side*b,-2.3,d],[side*b,-2.3,d+4.02],[side*a,-2.3,d+4.02],[0x39e5d6,0x26cbdc,0x1096d3,0x1478c4][j])
   let q=side*(a+2+sin(k*j+time)),f=d+j*.94
   box(q,-2.25,f,1.1+.76*cos(3*k+j+time*2),.018,.09,0xa7fff3)
  }
  if(k%4===0&&d> -5){
   lathe(u,-2.27,p,[[4.1,0,.72],[3.42,.55,1],[2.98,.69,1.18],[0,.75,1.2]],0xffce83)
   let X=u+side*.77,Y=3.56+.8*sin(k)
   beam([u,-1.66,p],[X,Y,p],.24,0x995433)
   for(let i=0;i<8;i++){
    let a=i*PI/4+.14*k,w=sin(a),l=cos(a),t=Y+.89+.23*sin(time*2+i)
    let tip=[X+2.84*w,Y-.54+.39*cos(i),p+2.8*l],L=[X+1.41*w-.55*l,t,p+1.41*l+.55*w],R=[X+1.41*w+.55*l,t,p+1.41*l-.55*w],M=[X+1.43*w,t+.27,p+1.43*l]
    for(let q of [L,R]){tri([X,Y,p],q,M,i%2?0x199657:0x54c844);tri(q,M,tip,i%2?0x62cf40:0x27b574)}
   }
   for(let i=-1;i<=1;i++)smooth(X+.27*i,Y-.15,p-.23,.21,.25,.21,0xe68820,7)
  }
  if((k+side)%7===0&&d>0){
   let X=side*15,Y=-2+.16*sin(time*2+k)
   smooth(X,Y,p,2.48,.57,1.12,0x943755,10)
   beam([X,Y,p],[X,Y+5.9,p],.061,ink)
   tri([X-.09,Y+.62,p],[X-.09,Y+5.78,p],[X-2.31,Y+1,p],white)
   tri([X+.08,Y+.72,p],[X+.08,Y+4.71,p],[X+1.84,Y+.95,p],0xff5344)
  }
  if(k%10===3&&d> -2){
   let X=side*16
   island(X,-.25,p,4.1,0x6ce352,0xfaca81)
   lathe(X,0,p,[[1.8,0,.85],[1.5,3,1.17]],white)
   lathe(X,3,p,[[1.5,0,.7],[1.28,2.25,1.19]],0xff4636)
   lathe(X,5.25,p,[[1.28,0,.9],[1,2.1,1.13],[1.52,2.25,.75],[1.55,2.49,1.1]],white)
   lathe(X,7.74,p,[[1,0,1],[1,1.5,1.2]],0xffdc39)
   lathe(X,9.24,p,[[1.61,0,1],[0,1.4,1.07]],0xe73743)
   for(let j of [-1,1])box(X+j*.73,8.45,p-.72,.13,1.58,.14,ink)
  }
  let U=side*5.14
  box(U,.56,d,.24,1.25,.24,0x773c2c)
  box(U,1.22,d,.32,.14,.32,0xffc22f)
  beam([U,1.04,d],[U,.78,p],.058,0xffe29d);beam([U,.78,p],[U,1.04,d+4],.058,0xffe29d)
  if(k%6===1){
   box(U,2,d,.18,4,.18,white)
   tri([U,3.9,d],[U,2.7,d],[U+side*1.8,3.28,d+sin(time*4)*.45],side===1?0xff3648:0x1567f5)
  }
 }
 if(k%6===2){
  for(let j=-1;j<=1;j++){
   let X=sin(time*.52+k)*7+j*2.11,Y=6.9+.55*sin(k+time+j)
   for(let s of [-1,1])tri([X,Y,p],[X+s*.92,Y+.45*sin(time*5+j),p],[X+s*.21,Y+.1,p+.34],white)
  }
 }
}
function boardwalk(d){
 for(let i=0;i<6;i++){
  let D=d+(i+.5)*2/3
  box(0,-.15,D,10.2,.29,.652,[0xffcc80,0xf5b86f,0xeeb471][i%3])
  for(let s of [-1,1]){
   box(s*4.62,.009,D,.22,.024,.68,0xffefb0)
   if(d<17)box(s*4.94,.009,D,.085,.025,.085,0x7f5140)
  }
 }
}
function motes(dt){
 if(state!=='play')return
 kick=max(0,kick-dt*3)
 if(!duel&&!air&&time>=nextSpark){
  nextSpark=time+.067
  for(let s of [-1,1])particles.push({x:x+s*.21,y:y+.12,z:z-.33,a:s*.8,b:2.2,c:-1,t:.17,C:boost>0?0x75fffb:0xffeabc})
 }
}
let music=true,trackBuffer=null,loadingSong=false,backing=null,musicBus=null,mixMode=''
try{music=localStorage.skyMusic!=='off'}catch{}
const tune=$('#music')
function musicLabel(){tune.textContent=music?'BGM ON':'BGM OFF'}
musicLabel()
tune.onclick=()=>{music=!music;musicLabel();soundtrack();try{localStorage.skyMusic=music?'on':'off'}catch{}}
async function loadSong(){
 loadingSong=true
 try{
  const res=await fetch('sky.mp3')
  if(!res.ok)throw Error('BGM unavailable')
  trackBuffer=await audio.decodeAudioData(await res.arrayBuffer())
  soundtrack()
 }catch(e){console.warn(e);setTimeout(()=>loadingSong=false,20000)}
}
function soundtrack(){
 if(!audio)return
 if(!music||!sound||state!=='play'){
  if(backing){
   const now=audio.currentTime
   musicBus.gain.setTargetAtTime(0,now,.025);backing.stop(now+.12)
   backing=null;mixMode=''
  }
  return
 }
 if(!trackBuffer){if(!loadingSong)loadSong();return}
 if(!backing){
  backing=audio.createBufferSource();musicBus=audio.createGain()
  backing.buffer=trackBuffer;backing.loop=true
  backing.connect(musicBus);musicBus.connect(audio.destination)
  musicBus.gain.value=0;backing.start()
 }
 const mode=gate?'quiz':duel?'battle':fury>0?'boost':'run'
 if(mixMode===mode)return
 mixMode=mode
 musicBus.gain.setTargetAtTime(gate?.085:duel?.29:.35,audio.currentTime,.11)
 backing.playbackRate.setTargetAtTime(duel?1.05946:fury>0?1.03:1,audio.currentTime,.22)
}

// Drifting silk balloons and an animated shoreline.
function balloon(X,Y,D,accent){
 const n=20
 let prev
 for(let [v,r] of [[0,.42],[.55,.78],[1.55,1.59],[2.18,1.85],[2.91,1.88],[3.52,1.68],[4,1.29],[4.36,.71],[4.47,0]]){
  let ring=[]
  for(let i=0;i<n;i++){
   let a=i*PI*2/n,rho=r*(i%2?1.025:1)
   ring.push([X+rho*cos(a),Y+v,D+rho*sin(a)])
  }
  if(prev)for(let j=0;j<n;j++){
   let a=j*2*PI/n,l=(j+1)%n
   quad(prev[j],prev[l],ring[l],ring[j],j%4<2?accent:0xfff3d5,.7+v*.084-.19*cos(a)-.11*sin(a))
  }
  prev=ring
 }
 box(X,Y-.81,D,.84,.49,.76,0x9b5031)
 box(X,Y-.56,D,.92,.109,.81,0xffb438)
 for(let j of [-1,1])beam([X+j*.37,Y-.55,D],[X+j*.42,Y+.05,D],.035,ink)
}
function shore(k,d,side){
 if(d>54||d< -6)return
 if((k+side*4)%15===0&&d>5){
  balloon(side*(11.2+sin(time*.4+k)),3.9+sin(time*.7+k),d+2,side>0?0xff5776:0x0cd9c4)
 }
 if(d>25)return
 for(let j=0;j<9;j++){
  let a=k*17+j*37+side,f=.5+.5*sin(a+time*2.6),u=side*(5.8+11*abs(sin(a))),v=d+j*.44
  let r=.032+.29*f
  tri([u-r,-2.23,v],[u+r,-2.23,v],[u,-2.23+f*.13,v+.035],f>.77?white:0x74edff)
 }
 if(k%4===0){
  for(let j=0;j<4;j++){
   let u=side*(8.3+1.48*j),q=d+.5+.41*cos(j)
   smooth(u,-1.46,q,.76,.45+.22*sin(j+k),.76,j%2?0x32bc6b:0x99e83b,8)
   for(let a=0;a<3;a++)ball(u+.27*cos(a*2),-1.19+.17*sin(j+k),q+.28*sin(a*2),.14,.17,.16,[0xff5277,0xffdf42,white][a],5)
  }
 }
 if(k%3===0){
  let X=side*5.14
  for(let i=0;i<4;i++){
   let v=d+.38+i*.91,h=.95-.157*sin((i+.5)*PI/4)
   tri([X,h,v-.26],[X,h,v+.26],[X+side*(.12+.1*sin(time*4+i)),h-.38,v],i%2?0x16dcea:0xff504b)
  }
 }
}
