/* Local WebGL sculpture: extruded V/A geometry, scroll rotation, no remote runtime. */
(() => {
'use strict';
const media=matchMedia('(prefers-reduced-motion: reduce)');
if('IntersectionObserver' in window && !media.matches){
 const entrances=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   entry.target.classList.add('va-in');
   entrances.unobserve(entry.target);
  }
 },{rootMargin:'0px 0px -5%'});
 document.querySelectorAll('#live .section-heading,.live-bills,#about .artist,#press .section-heading,#booking h2').forEach(el=>entrances.observe(el));
}
const canvas=document.querySelector('#sculpture'),section=document.querySelector('.signal'),button=document.querySelector('.motion-toggle');
const motionQuery=callback=>media.addEventListener?media.addEventListener('change',callback):media.addListener(callback);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function scrollPosition(){
 const {top,height}=section.getBoundingClientRect();
 const panel=section.querySelector('.signal-sticky');
 const travel=Math.max(1,height-panel.offsetHeight);
 return clamp((parseFloat(getComputedStyle(panel).top)||0)-top,0,travel)/travel;
}
function startFallback(){
 button.hidden=true;
 const mark=canvas.parentElement.querySelector('.scene-fallback');
 let frame=0;
 const draw=()=>{frame=0;mark.style.setProperty('--fallback-yaw',media.matches?'0deg':(scrollPosition()*360).toFixed(2)+'deg')};
 const update=()=>{if(!frame)frame=requestAnimationFrame(draw)};
 window.addEventListener('scroll',update,{passive:true});
 window.addEventListener('resize',update,{passive:true});motionQuery(update);update();
}
let gl;
try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'})}catch{}
if(!gl){startFallback();return}
const vs=`attribute vec3 aPosition;attribute vec3 aNormal;uniform float uYaw;uniform float uPitch;uniform float uAspect;varying vec3 vNormal;varying vec3 localPos;varying vec3 vPosition;
void main(){float c=cos(uYaw),s=sin(uYaw),cx=cos(uPitch),sx=sin(uPitch);mat3 ry=mat3(c,0.,-s,0.,1.,0.,s,0.,c);mat3 rx=mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);mat3 m=rx*ry;vec3 p=m*aPosition;localPos=aPosition;vNormal=m*aNormal;vPosition=p;float z=5.2-p.z;gl_Position=vec4(p.x*min(3.95,uAspect*2.66)/uAspect,p.y*min(3.95,uAspect*2.66),-p.z*.5,z);}`;
const fs=`precision highp float;
varying vec3 vNormal;varying vec3 localPos;
varying vec3 vPosition;
void main(){
 vec3 eye=normalize(vec3(0.,0.,5.2)-vPosition);
 vec3 n=normalize(vNormal);
 if(dot(n,eye)<0.)n=-n;
 vec3 r=reflect(-eye,n);
 float edge=pow(1.-clamp(dot(n,eye),0.,1.),3.);
 vec2 uv=vec2(localPos.x+localPos.z*.65,localPos.y);
 vec2 cell=floor(uv*vec2(125.,385.));
 vec3 hash=fract(cell.xyx*.1031);hash+=dot(hash,hash.yzx+33.33);
 float grain=fract((hash.x+hash.y)*hash.z)-.5;
 float brush=sin(uv.y*345.+sin(uv.x*9.))*.45+grain;
 float e=r.y-.36*r.x+.024*brush;
 float sky=smoothstep(-.31,.32,e);
 float strip=exp(-abs(e-.17)*24.)+.6*exp(-abs(e+.19)*44.);
 float rim=exp(-abs(r.x+.46*r.y-.55)*13.);
 vec3 metal=mix(vec3(.065,.105,.15),vec3(.39,.55,.66),sky);
 metal+=vec3(.48,.68,.78)*strip+vec3(.8,.65,.45)*rim;
 metal+=edge*vec3(.36,.6,.77)+.082*brush+.045*grain;
 metal*=1.-.33*exp(-abs(e+.07)*18.);
 gl_FragColor=vec4(metal,1.);
}`;
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
let program;try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('WebGL program link failed')}catch{startFallback();return}
gl.useProgram(program);const points=[],normals=[];
function triangle(a,b,c){const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n);for(const p of [a,b,c]){points.push(...p);normals.push(...n.map(x=>x/len))}}
function prism(poly,z=.265){for(let i=1;i<poly.length-1;i++){triangle([...poly[0],z],[...poly[i],z],[...poly[i+1],z]);triangle([...poly[0],-z],[...poly[i+1],-z],[...poly[i],-z])}for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];triangle([...a,z],[...a,-z],[...b,-z]);triangle([...a,z],[...b,-z],[...b,z])}}
// Silhouette traced from the supplied original logo. Convex pieces preserve the A counter.
const glyph=poly=>prism(poly.map(([x,y])=>[(x-540)/300,(533-y)/300]));
glyph([[19,231],[208,231],[331,606],[255,835]]);
glyph([[255,835],[331,606],[452,231],[640,231],[408,835]]);
glyph([[420,835],[657,231],[737,419],[596,835]]);
glyph([[657,231],[818,231],[1061,835],[879,835],[737,419]]);
glyph([[671,606],[804,606],[844,737],[630,737]]);
function attribute(name,data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0)}attribute('aPosition',points);attribute('aNormal',normals);
const yaw=gl.getUniformLocation(program,'uYaw'),pitch=gl.getUniformLocation(program,'uPitch'),aspect=gl.getUniformLocation(program,'uAspect');gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);canvas.parentElement.classList.add('webgl-ready');
let visible=!('IntersectionObserver' in window),paused=false,frame=0,last=0,phase=0,lost=false;
let yawNow=-.18,pitchNow=.08,dx=0,dy=0;
function schedule(){
 if(!frame && visible && !document.hidden && !lost)frame=requestAnimationFrame(render);
}
function stop(){cancelAnimationFrame(frame);frame=0;last=0}
function render(time){
 frame=0;
 const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.75);
 const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);
 const dt=last?Math.min(.08,(time-last)/1000):.016;
 last=time;
 if(media.matches){yawNow=-.18;pitchNow=.08}
 else if(!paused){
  const position=scrollPosition();
  phase+=dt*.48;
  const ease=1-Math.exp(-dt*5);
  yawNow=position*2*Math.PI+dx*.11*Math.sin(position*Math.PI);
  pitchNow+=(.06+dy*.17+.06*Math.cos(phase*.72)-pitchNow)*ease;
 }
 gl.uniform1f(yaw,yawNow);gl.uniform1f(pitch,pitchNow);gl.uniform1f(aspect,w/h);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.drawArrays(gl.TRIANGLES,0,points.length/3);
 if(!paused&&!media.matches)schedule();
}
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;
 if(visible)schedule();else stop();
}).observe(canvas);
window.addEventListener('scroll',()=>{if(!paused&&!media.matches)schedule()},{passive:true});
window.addEventListener('resize',schedule,{passive:true});
if('ResizeObserver' in window)new ResizeObserver(schedule).observe(canvas);
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 dx=2*e.offsetX/canvas.clientWidth-1;dy=2*e.offsetY/canvas.clientHeight-1;
},{passive:true});
canvas.addEventListener('pointerleave',()=>{dx=dy=0});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else schedule()});
function motionPreference(){button.hidden=media.matches||lost;schedule()}
motionQuery(motionPreference);motionPreference();
button.addEventListener('click',()=>{
 paused=!paused;button.setAttribute('aria-pressed',String(paused));
 button.textContent=window.VA_I18N.text(paused?'Включить анимацию':'Остановить анимацию');
 last=0;schedule();
});
canvas.addEventListener('webglcontextlost',()=>{
 lost=true;stop();canvas.parentElement.classList.remove('webgl-ready');startFallback();
});
})();
