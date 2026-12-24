const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const canvas=$('#pool'), view=$('#view'), day=$('#day'), night=$('#night'), texture=$('#texture')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const vert=`attribute vec2 a;
varying vec2 uv;
void main(){
  gl_Position=vec4(a,0.,1.);
  uv=vec2(a.x,-a.y)*.5+.5;
}`
const frag=`precision highp float;
varying vec2 uv;
uniform sampler2D sun,moon,water;
uniform vec4 camera,form,shape,opts,light,lens;
uniform vec3 tile,stone;
uniform vec2 imgScale,imgOffset;
uniform float time,phase,cover;
uniform vec4 drops[6];
#define size form.xy
#define K form.z
#define drift form.w
#define dusk light.x
#define lamps light.y
#define stairs light.z
#define jets light.w
float sat(float v){return clamp(v,0.,1.);}
float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float box(vec2 p,vec2 b,float r){
 vec2 d=abs(p)-b+r;
 return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
}
float sdf(vec2 p){
 float a=box(p,size,.045);
 float b=box(p,size,min(size.x,size.y)*.57);
 vec2 q=p/size;
 float c=(length(q)-1.)*length(q)/max(.001,length(q/size));
 if(length(q)<.001)c=-size.y;
 // A union keeps the distance positive across the entire open corner.
 float arm=box(p+size*vec2(0.,.515),size*vec2(1.,.485),.046);
 float leg=box(p+size*vec2(.62,0.),size*vec2(.38,1.),.046);
 float d=min(arm,leg);
 return dot(shape,vec4(a,b,c,d));
}
vec2 plane(float h){
 vec2 u=uv-camera.xy;
 float z=(u.y-h*lens.z)/max(.001,camera.w+K*u.y);
 float x=(u.x*(1.-K*z)-drift*z)/camera.z;
 return vec2(lens.x*x+lens.y*z,lens.x*z-lens.y*x);
}
vec3 photo(vec2 u){
 vec2 tc=u*imgScale+imgOffset;
 return mix(texture2D(sun,tc).rgb,texture2D(moon,tc).rgb,dusk);
}
float seam(vec2 p,float scale){
 vec2 m=abs(fract(p*scale+.5)-.5);
 return 1.-smoothstep(.001,.032,min(m.x,m.y));
}
vec2 waves(vec2 p){
 float t=time;
 vec2 w=vec2(sin(dot(p,vec2(4.2,6.7))+t*1.3),cos(dot(p,vec2(-4.8,8.3))-t));
 w+=.6*vec2(cos(p.y*16.+p.x*2.+w.x+t*1.6),sin(p.x*11.+p.y*9.+w.y-t*1.4));
 w+=.32*vec2(sin(p.y*31.+p.x*13.+w.x*2.-t*1.4),cos(p.y*25.-p.x*17.+w.y*2.+t*1.3));
 return w;
}
void main(){
 vec2 p=plane(0.);
 float edge=sdf(p);
 
 if(edge>.31)discard;
 vec3 bg=photo(uv);
 float grain=hash(floor(uv*vec2(2500.,1550.)))-.5;
 if(phase<.68){
   float line=1.-smoothstep(.015,.04,abs(edge));
   if(edge>0. && line<.01)discard;
   vec3 plan=mix(bg,bg*vec3(.8,.94,.96),.52);
   plan=mix(plan,vec3(1.),line);
   gl_FragColor=vec4(plan,1.);return;
 }
 if(edge>0.){
   float a=1.-smoothstep(.26,.30,edge);
   vec3 base=stone*mix(vec3(1.),vec3(.45,.5,.65),dusk);
   float lines=seam(p,1.12);
   vec3 col=base*(.5+.5*bg.r+grain*.08-.09*lines);
   col+=.09*(1.-smoothstep(0.,.044,edge));
   col-=.23*smoothstep(.235,.26,edge);
   gl_FragColor=vec4(col,a*smoothstep(1.36,1.95,phase));return;
 }
 float depth=opts.x*smoothstep(.68,1.25,phase);
 float fill=smoothstep(2.95,4.,phase);
 float level=mix(depth,.082,fill);
 vec2 surface=plane(level);
 float border=sdf(surface);
 vec2 w=waves(surface);
 float foam=0.;
 for(int i=0;i<6;i++){
   vec4 drop=drops[i];
   float age=time-drop.z;
   if(age>0. && age<3.6){
     vec2 delta=surface-drop.xy;
     float r=length(delta);
     float a=r-age*1.58;
     float wave=sin(21.*a)*exp(-6.*a*a)*exp(-1.05*age)*drop.w;
     w+=delta/(.03+r)*wave*3.8;
     foam+=abs(wave)*.11;
   }
 }
 if(jets>.01){
   float r=length(vec2(surface.x+size.x*.65,abs(surface.y)-size.y*.48));
   float j=jets*exp(-r*2.9);
   w+=j*sin(r*29.-time*6.)*3.;
   foam+=j*(.35+hash(floor(surface*98.+time*6.))*.65);
 }
 float wet=fill*smoothstep(-.016,.016,-border+w.y*.009);
 if(border>.015)wet=0.;
 vec2 bend=wet*w*vec2(.023,.027);
 vec2 floorP=plane(mix(depth,level+(depth-level)*.48,fill))+bend;
 float df=sdf(floorP);
 float wall=smoothstep(-.12,.09,df);
 float raw=1.-smoothstep(1.2,1.94,phase);
 float finish=smoothstep(2.35,2.98,phase);
 vec3 dry=mix(mix(vec3(.71,.71,.69),vec3(.42,.3,.22),raw),mix(vec3(.96),tile,.33),finish);
 vec2 coord=mix(floorP,vec2(p.x,p.y*1.25),wall);
 float grid=seam(coord,4.)*finish;
 float occ=.58+.42*smoothstep(-.03,.47,-df);
 float wallShade=.63-.23*exp(-abs(edge)*3.);
 float shade=mix(occ,wallShade,wall);
 shade*=1.-.4*exp(-abs(edge)*14.);
 float stairX=(floorP.x+size.x);
 float stepN=clamp(floor(stairX/.34),0.,4.);
 float steps=(1.-smoothstep(1.34,1.38,stairX))*stairs*(1.-smoothstep(-.08,.03,sdf(floorP)))*smoothstep(1.4,2.,phase);
 float riser=step(.76,fract(stairX/.34));
 float stepLight=1.17-stepN*.068-.24*riser;
 dry*=mix(shade,stepLight,steps)-grid*.065+grain*(.055+.2*raw);
 dry*=mix(vec3(1.),vec3(.41,.46,.67),dusk);
 // Move the light pattern independently from the surface reflection.
 vec2 swell=waves(surface*.49+vec2(time*.053,-time*.034));
 vec2 tex=coord*vec2(.235,.34)+w*.006+swell*.008;
 vec3 caustic=texture2D(water,abs(fract(tex*.5+.28)*2.-1.)).rgb;
 float shine=caustic.r*.76+caustic.g*.24;
 shine*=.93+.11*swell.y;
 vec3 pool=mix(tile,tile*vec3(.36,.63,.81),sat((depth-.85)*.68));
 pool*=mix(.76+.32*shade,.54+.29*shade,wall);
 pool*=.94+.23*(surface.y/size.y);
 pool+=vec3(.6,.86,.93)*(shine-.32)*.6;
 pool+=.016*grain-.034*grid;
 pool=mix(pool,mix(pool,vec3(.72,.985,.97),.46)*stepLight,steps);
 pool*=.72+.28*smoothstep(.0,.25,-border);
 pool*=mix(vec3(1.),vec3(.13,.35,.52),dusk);
 pool*=1.-.14*(depth-1.);
 float beams=0.;
 for(int i=0;i<3;i++){
   vec2 l=surface-vec2(float(i-1)*size.x*.69,-size.y);
   beams+=exp(-length(l*vec2(1.65,.96))*1.8)*1.7;
 }
 pool+=lamps*beams*vec3(.22,.89,1.)*(.14+dusk);
 vec2 rip=w*vec2(.0055,.015);
 rip+=.003*vec2(sin(p.y*57.+w.x),sin(p.y*119.+w.y*3.));
 vec2 reflectUV=vec2(uv.x,.98-uv.y)+rip;
 vec3 reflected=photo(reflectUV);
 float fresnel=sat(.31-.24*dot(surface,lens.yx)/size.y+.065*w.y)*mix(1.,.08,lens.w);
 pool=mix(pool,reflected,fresnel*(.86+dusk*.27));
 pool+=vec3(1.,.99,.93)*pow(sat((w.x*.7+w.y*.46)*.54),9.)*.64*(1.-dusk*.92);
 float sunStripe=exp(-pow(abs(surface.x+size.x*.32+.12*surface.y),2.)*.68);
 float sparkle=smoothstep(1.2,1.82,w.y+.23*swell.x+.16*sin(71.*surface.y+w.x));
 pool+=vec3(1.,.97,.8)*sparkle*sunStripe*.58*(1.-dusk);
 pool+=foam;
 pool+=.22*exp(-abs(border+w.y*.008)*98.);
 vec3 outCol=mix(dry,pool,wet);
 float lid=step(.001,cover)*(1.-smoothstep(cover*2.-1.-.009,cover*2.-1.+.009,p.y/size.y));
 vec3 slat=mix(vec3(.79,.82,.8),vec3(.31,.35,.45),dusk);
 slat*=.92+.055*sin(p.y*70.)-.19*step(.9,fract(p.y*11.));
 outCol=mix(outCol,slat,lid);
 gl_FragColor=vec4(outCol,smoothstep(.68,.92,phase));
}`
let gl=canvas.getContext('webgl',{alpha:true,antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:false})
let prog,loc={},ctx
const photos=[[day,night],[$('#corner'),$('#cornerNight')],[$('#aerial'),$('#aerialNight')]]
const backgroundLayers=[$('#angleCorner'),$('#angleAerial')]
let activeScene=0
const imagesGL=new Map()
function bindPhoto(img,unit){
 gl.activeTexture(gl.TEXTURE0+unit)
 if(imagesGL.has(img)){gl.bindTexture(gl.TEXTURE_2D,imagesGL.get(img));return}
 const tex=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
 for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR)
 imagesGL.set(img,tex)
}
function useScene(n){
 activeScene=n
 if(gl && prog)photos[n].forEach(bindPhoto)
}
function setup(){
 if(!gl) return fallback()
 try{
 prog=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
   const s=gl.createShader(type)
   gl.shaderSource(s,src);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(prog,s)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog)
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 let x=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(x);gl.vertexAttribPointer(x,2,gl.FLOAT,false,0,0)
 for(const k of ['camera','form','shape','opts','light','lens','tile','stone','imgScale','imgOffset','time','phase','cover','drops','sun','moon','water'])loc[k]=gl.getUniformLocation(prog,k)
 ;[day,night,texture].forEach((img,i)=>{
  bindPhoto(img,i)
  gl.uniform1i(loc[['sun','moon','water'][i]],i)
 })
 }catch(e){console.warn(e);fallback()}
}
function fallback(){
 gl=null
 const clone=canvas.cloneNode()
 canvas.replaceWith(clone);ctx=clone.getContext('2d')
}
const tiles=[[.075,.81,.89],[.055,.53,.84],[.1,.72,.62],[.13,.34,.45]]
const stones=[[1,.955,.86],[.69,.71,.71],[.33,.36,.38]]
let width,height,small,ratio,available
function resize(){
 width=view.clientWidth;height=view.clientHeight
 small=matchMedia('(max-width:850px)').matches
 available=small?1:1-($('#design .panel').offsetWidth+parseFloat(getComputedStyle($('header')).left))/width
 ratio=Math.min(devicePixelRatio,1.65,Math.sqrt(2300000/width/height))
 const c=gl?canvas:ctx?.canvas
 if(c){c.width=Math.round(width*ratio);c.height=Math.round(height*ratio)}
}
let clock=0,prev=0,cam,form,lens
const drops=new Float32Array(24)
let dropIndex=0,lastDrop=-1
function ripple(x,y,power=1){
 if(reduce.matches)return
 drops.set([x,y,clock,power],dropIndex*4);dropIndex=(dropIndex+1)%6
}
function pointer(e,force){
 if(!cam||e.target.closest('button,.panel,dialog,footer,nav')||(!force&&(clock-lastDrop<.16||e.pointerType==='touch')))return
 const y=e.clientY/height-cam[1],v=(y-.082*lens[2])/(cam[3]+form[2]*y)
 const u=((e.clientX/width-cam[0])*(1-form[2]*v)-form[3]*v)/cam[2]
 const x=lens[0]*u+lens[1]*v,z=lens[0]*v-lens[1]*u
 if(Math.abs(x)<form[0]&&Math.abs(z)<form[1]){ripple(x,z,force?1.65:.55);lastDrop=clock}
}
window.addEventListener('pointerdown',e=>pointer(e,true))
window.addEventListener('pointermove',e=>pointer(e,false))
function project(x,z,h=0){
 const u=lens[0]*x-lens[1]*z,v=lens[1]*x+lens[0]*z
 const scale=1-form[2]*v
 return [(cam[0]+(cam[2]*u+form[3]*v)/scale)*width,(cam[1]+(cam[3]*v+h*lens[2])/scale)*height]
}
// View-space fit for the two inspection cameras. The editing camera uses a
// continuous scale curve so every half-metre increment changes the footprint.
function composeCamera(len,wid,f,corner,overhead){
 const portrait=width<height
 const yaw=corner*(portrait?.94:.36)+overhead*(portrait?Math.PI/2:0)
 const c=Math.cos(yaw),s=Math.sin(yaw)
 const front=Math.max(0,1-corner-overhead)
 const k=.042*front+.041*corner
 const sx=f*.638*Math.pow(len/8,.54)/len
 const sy=.232*Math.pow(wid/4,.69)/wid
 cam=[f*.517,.654,sx,sy]
 form=[len/2,wid/2,k,-.006*f*front]
 lens=[c,s,.112*front+.09*corner,overhead]
 if(front>.99999)return
 const a=len/2+.29,b=wid/2+.29
 const xx=[],yy=[]
 for(const i of [-a,a])for(const j of [-b,b]){
  const u=c*i-s*j,v=s*i+c*j
  xx.push(u/(1-k*v));yy.push(v/(1-k*v))
 }
 const span=d=>Math.max(...d)-Math.min(...d)
 const mid=d=>(Math.max(...d)+Math.min(...d))/2
 const tilt=1-.48*corner
 const pixels=Math.min(width*(portrait?.88:.79)/span(xx),height*(.59-.095*corner)/(span(yy)*tilt))
 const ax=pixels/width,ay=pixels*tilt/height
 const angled=[.5-mid(xx)*ax,.51+.071*corner-mid(yy)*ay,ax,ay]
 cam=cam.map((v,i)=>v*front+angled[i]*(1-front))
}
function backgroundRect(img,scene,w,h){
 const top=scene?0:-.115*h,wh=scene?h:1.12*h
 const scale=Math.max(w/img.naturalWidth,wh/img.naturalHeight)
 const W=img.naturalWidth*scale,H=img.naturalHeight*scale
 return [(w-W)*(scene?.5:small?.36:.41),top+(wh-H)*(scene?.5:small?.52:.51),W,H]
}
function frame(now){
 const dt=Math.min(.06,Math.max(0,(now-prev)*.001));prev=now
 if(!reduce.matches)clock+=dt
 let mix=1-Math.exp(-dt*8)
 if(reduce.matches)mix=1
 for(let k in current){
   const v=target[k]-current[k]
   current[k]=Math.abs(v)<.0001?target[k]:current[k]+v*(!reduce.matches && (['phase','dusk','cover','corner','overhead','full'].includes(k))?1-Math.exp(-dt*3.8):mix)
 }
 const {len,wid,depth,dusk,phase,cover,full,stairs,lamps,jets}=current
 const f=available+(1-available)*full
 composeCamera(len,wid,f,current.corner,current.overhead)
 for(const pair of photos)pair[1].style.opacity=dusk
 backgroundLayers[0].style.opacity=current.corner/Math.max(1-current.overhead,.0001)
 backgroundLayers[1].style.opacity=current.overhead
 const label=(id,x,y)=>{const a=$(id);a.style.left=x+'px';a.style.top=y+'px'}
 let a=project(current.s3*-.59*len/2,wid/2),b=project(-len/2,0)
 const dx=lens[1]*26,dy=lens[0]*23
 const bound=(v,limit)=>Math.min(limit-30,Math.max(30,v))
 label('#long',bound(a[0]-dx,width),bound(a[1]+dy,height))
 label('#wide',bound(b[0]-dy,width),bound(b[1]-dx,height))
 const shape=[current.s0,current.s1,current.s2,current.s3]
 const palette=(list,id)=>[0,1,2].map(i=>list.reduce((v,c,n)=>v+current[id+n]*c[i],0))
 const tile=palette(tiles,'t'),stone=palette(stones,'r')
 if(gl){
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.clear(gl.COLOR_BUFFER_BIT)
   gl.enable(gl.SCISSOR_TEST)
   gl.scissor(0,0,canvas.width,Math.ceil(canvas.height*(current.corner+current.overhead>.001?1:.59)))
   gl.uniform4fv(loc.camera,cam);gl.uniform4fv(loc.form,form);gl.uniform4fv(loc.shape,shape)
   gl.uniform4f(loc.opts,depth,0,0,0);gl.uniform4f(loc.light,dusk,lamps,stairs,jets)
   gl.uniform3fv(loc.tile,tile);gl.uniform3fv(loc.stone,stone)
   gl.uniform4fv(loc.lens,lens)
   const [x,y,w,h]=backgroundRect(photos[activeScene][0],activeScene,width,height)
   gl.uniform2f(loc.imgScale,width/w,height/h);gl.uniform2f(loc.imgOffset,-x/w,-y/h)
   gl.uniform1f(loc.time,clock);gl.uniform1f(loc.phase,phase);gl.uniform1f(loc.cover,cover);gl.uniform4fv(loc.drops,drops)
   gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST)
 }else drawFlat(shape,tile,stone)
 requestAnimationFrame(frame)
}
async function start(){
 await Promise.all([texture,day,night].map(x=>x.decode()))
 setup();useScene(activeScene);resize();ripple(-1.1,.1,1.45);new ResizeObserver(resize).observe(view)
 window.addEventListener('resize',resize)
 requestAnimationFrame(frame)
}
