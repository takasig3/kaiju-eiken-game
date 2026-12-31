const $=s=>document.querySelector(s),cv=$('#world'),gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false}),ctx=gl?null:cv.getContext('2d'),{sin,cos,abs,min,max,sqrt,PI}=Math,clamp=(x,l,h)=>min(h,max(l,x)),mix=(a,b,p)=>a+(b-a)*p;
let W,H,camX,camY,camZ,pitch,scale,angle=0,roll=0,buf=new Float32Array(2500000),count=0,prog,buffer,trans=null;
if(gl){
prog=gl.createProgram()
for(let [type,src] of [[gl.VERTEX_SHADER,`attribute vec3 p,col;varying vec3 rgb;uniform vec4 eye;uniform vec3 lens;
void main(){vec3 d=p-eye.xyz;float y=d.y*cos(eye.w)+d.z*sin(eye.w),z=d.z*cos(eye.w)-d.y*sin(eye.w);float a=lens.z;
gl_Position=vec4((d.x*cos(a)-y*sin(a))*lens.x,(y*cos(a)+d.x*sin(a))*lens.y,z*1.002-.22,z);
rgb=mix(col,vec3(.84,.93,1.),smoothstep(22.,113.,z));}`],[gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 rgb;void main(){gl_FragColor=vec4(rgb,1.);}`]]){
let shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(prog,shader)}
gl.linkProgram(prog);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW)
for(let [name,offset] of [['p',0],['col',12]]){let id=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,3,gl.FLOAT,false,24,offset)}
}
function resize(){W=innerWidth;H=innerHeight;let r=min(devicePixelRatio,1.65,sqrt(2100000/(W*H)));if(!gl)r=min(r,950/max(W,H));cv.width=W*r;cv.height=H*r;if(gl)gl.viewport(0,0,cv.width,cv.height);else ctx.setTransform(1,0,0,1,0,0)}
onresize=resize;resize()
function vert(p,r,g,b){buf[count++]=p[0];buf[count++]=p[1];buf[count++]=p[2];buf[count++]=r;buf[count++]=g;buf[count++]=b}
function tri(a,b,c,col,k=1){let r=(col>>16)*k/255,g=(col>>8&255)*k/255,v=(col&255)*k/255;vert(a,r,g,v);vert(b,r,g,v);vert(c,r,g,v)}
function quad(a,b,c,d,col,k=1){tri(a,b,c,col,k);tri(a,c,d,col,k)}
function point(x,y,z){if(!trans)return [x,y,z];let [u,v,w,ca,sa,cr,sr,s]=trans;let X=x*cr-y*sr;return [u+s*(X*ca+z*sa),v+s*(x*sr+y*cr),w+s*(z*ca-X*sa)]}
function group(x,y,z,a=0,r=0,s=1){trans=[x,y,z,cos(a),sin(a),cos(r),sin(r),s]}
function box(x,y,z,w,h,d,C){w*=.5;h*=.5;d*=.5;let a=point(x-w,y-h,z-d),b=point(x+w,y-h,z-d),c=point(x+w,y+h,z-d),e=point(x-w,y+h,z-d),f=point(x-w,y-h,z+d),g=point(x+w,y-h,z+d),i=point(x+w,y+h,z+d),j=point(x-w,y+h,z+d);quad(a,b,c,e,C,.82);quad(b,g,i,c,C,.67);quad(e,c,i,j,C,1.08);quad(a,e,j,f,C,.95);if(trans||y>0){quad(f,j,i,g,C,.78);quad(a,f,g,b,C,.55)}}
function spike(x,y,z,w,h,d,X,Y,Z,C){let a=point(x-w,y,z-d),b=point(x+w,y,z-d),c=point(x+w,y,z+d),e=point(x-w,y,z+d),v=point(X,Y,Z);tri(a,b,v,C,.94);tri(b,c,v,C,.72);tri(c,e,v,C,.85);tri(e,a,v,C,1.08);quad(a,b,c,e,C,.65)}
function ball(x,y,z,w,h,d,C,n=7){let ring;for(let i=0;i<=4;i++){let a=i*PI/4,ar=[];for(let j=0;j<n;j++){let b=j*2*PI/n;ar.push(point(x+w*sin(a)*cos(b),y+h*cos(a),z+d*sin(a)*sin(b)))}if(ring)for(let j=0;j<n;j++){let k=(j+1)%n;quad(ring[j],ring[k],ar[k],ar[j],C,.68+.4*(1+cos(a-.48))*.5-.1*cos(j*2*PI/n))}ring=ar}}
function beam(a,b,r,C){let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1,h=Math.hypot(dx,dz)||1;let m=abs(dy)/l>.999?[r,0,0]:[r*dz/h,0,-r*dx/h],n=[-m[2]*dy/l,(m[2]*dx-m[0]*dz)/l,m[0]*dy/l];let f=(p,s,t)=>point(...p.map((q,i)=>q+m[i]*s+n[i]*t)),A=[f(a,1,0),f(a,0,1),f(a,-1,0),f(a,0,-1)],B=[f(b,1,0),f(b,0,1),f(b,-1,0),f(b,0,-1)];for(let i=0;i<4;i++){let j=(i+1)%4;quad(A[i],A[j],B[j],B[i],C,1-i*.085)}quad(...B,C);quad(...A,C)}
function project(x,y,z){let X=x-camX,Y=y-camY,Z=z-camZ,d=Z*cos(pitch)-Y*sin(pitch),v=Y*cos(pitch)+Z*sin(pitch);return [W/2+scale*(X*cos(roll)-v*sin(roll))/d,H/2-scale*(v*cos(roll)+X*sin(roll))/d,d]}
function flush(){
if(gl){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform4f(gl.getUniformLocation(prog,'eye'),camX,camY,camZ,pitch);gl.uniform3f(gl.getUniformLocation(prog,'lens'),2*scale/W,2*scale/H,roll);gl.bufferSubData(gl.ARRAY_BUFFER,0,buf.subarray(0,count));gl.drawArrays(gl.TRIANGLES,0,ghostStart/6)
if(count>ghostStart){gl.enable(gl.BLEND);gl.blendColor(0,0,0,.38);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.drawArrays(gl.TRIANGLES,ghostStart/6,(count-ghostStart)/6);gl.disable(gl.BLEND)}}
else raster()
count=0}
let screenImage,pixels,depth
function raster(){
const w=cv.width,h=cv.height;if(!screenImage||screenImage.width!==w||screenImage.height!==h){screenImage=ctx.createImageData(w,h);pixels=new Uint32Array(screenImage.data.buffer);depth=new Float32Array(w*h)}
pixels.fill(0);depth.fill(0);let rx=w/W,ry=h/H
for(let i=0;i<count;i+=18){
let a=project(buf[i],buf[i+1],buf[i+2]),b=project(buf[i+6],buf[i+7],buf[i+8]),c=project(buf[i+12],buf[i+13],buf[i+14])
if(min(a[2],b[2],c[2])<.08)continue
let x0=a[0]*rx,y0=a[1]*ry,x1=b[0]*rx,y1=b[1]*ry,x2=c[0]*rx,y2=c[1]*ry;
let l=max(0,Math.ceil(min(x0,x1,x2))),r=min(w-1,Math.floor(max(x0,x1,x2))),u=max(0,Math.ceil(min(y0,y1,y2))),v=min(h-1,Math.floor(max(y0,y1,y2)));if(r<l||u>v)continue;
let det=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);if(abs(det)<.0001)continue;
let ax=(y2-y0)/det,ay=(x0-x2)/det,bx=(y0-y1)/det,by=(x1-x0)/det,iz=1/a[2],da=1/b[2]-iz,db=1/c[2]-iz
let fog=clamp(((a[2]+b[2]+c[2])/3-22)/90,0,1),color=0xff000000|min(255,mix(buf[i+3]*255,214,fog))|(min(255,mix(buf[i+4]*255,237,fog))<<8)|(min(255,mix(buf[i+5]*255,255,fog))<<16)
const shade=buf[i+3]!==buf[i+9]||buf[i+3]!==buf[i+15]||buf[i+4]!==buf[i+10]||buf[i+4]!==buf[i+16]||buf[i+5]!==buf[i+11]||buf[i+5]!==buf[i+17]
for(let j=u;j<=v;j++){
let A=ax*(l-x0)+ay*(j-y0),B=bx*(l-x0)+by*(j-y0),k=j*w+l;
for(let q=l;q<=r;q++,k++,A+=ax,B+=bx){if(A<-.00001||B<-.00001||A+B>1.00001)continue;let Z=iz+A*da+B*db;if(Z>=depth[k]){depth[k]=Z;
if(shade){
 let C=1-A-B,F=(1-fog)*255
 color=0xff000000|min(255,F*(C*buf[i+3]+A*buf[i+9]+B*buf[i+15])+214*fog)|(min(255,F*(C*buf[i+4]+A*buf[i+10]+B*buf[i+16])+237*fog)<<8)|(min(255,F*(C*buf[i+5]+A*buf[i+11]+B*buf[i+17])+255*fog)<<16)
}
if(i>=ghostStart){let bg=pixels[k];pixels[k]=0xff000000|(((color&0xfefefe)>>>1)+((bg&0xfefefe)>>>1))}
else pixels[k]=color}}
}}
ctx.putImageData(screenImage,0,0)}
const meshCache=new Map()
let portraitLight=false
function smooth(x,y,z,w,h,d,C,n=14){
let m=Math.ceil(n*.64),mesh=meshCache.get(n)
if(!mesh){mesh=[];for(let i=0;i<=m;i++)for(let j=0;j<n;j++){let a=i*PI/m,b=j*2*PI/n;mesh.push([sin(a)*cos(b),cos(a),sin(a)*sin(b)])}meshCache.set(n,mesh)}
let points=[],r=(C>>16)/255,g=(C>>8&255)/255,b=(C&255)/255;
let [,,,ca,sa,cr,sr]=trans||[0,0,0,1,0,1,0]
for(let [u,v,t] of mesh){
 let p=point(x+w*u,y+h*v,z+d*t),X=u*cr-v*sr,Y=v*cr+u*sr,Z=t*ca-X*sa;
 X=X*ca+t*sa;
 let k=.72+.31*(-X*.48+Y*.77-Z*.36)+.06*Y,gloss=.24*Math.pow(max(0,-X*.33+Y*.72-Z*.609),20)+.13*Math.pow(max(0,X*.75+Y*.48+Z*.45),10);
 if(portraitLight){
  let side=-X*.38+Y*.72-Z*.36
  k=(side>.24?1.15:side>-.09?.95:.74)+.08*Y
  if(Z>-.23)k*=.48
  gloss=.055*max(0,Y)+.15*Math.pow(max(0,-.5*X+.76*Y-.38*Z),22)
 }
 p.push(r*k+gloss,g*k+gloss,b*k+gloss);points.push(p)
}
function put(p){for(let j=0;j<6;j++)buf[count++]=p[j]}
for(let i=0;i<m;i++)for(let j=0;j<n;j++){let a=i*n+j,q=i*n+(j+1)%n;if(i){put(points[a]);put(points[q]);put(points[a+n])}if(i<m-1){put(points[q]);put(points[q+n]);put(points[a+n])}}
}
