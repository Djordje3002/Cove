function drawFlat(shape,tile,stone){
 const c=ctx,{len,wid,phase,dusk,depth,cover,stairs,lamps,jets}=current
 const rgb=(v,f)=>'rgb('+v.map(x=>Math.round(x*f*255)).join(',')+')'
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,width,height)
 const a=len/2,b=wid/2,fill=Math.min(1,Math.max(0,phase-3))
 function path(level=0,extra=0){
  c.beginPath()
  for(let i=0;i<=240;i++){
   let t=i/240*2*Math.PI,x=Math.cos(t),z=Math.sin(t)
   let n=1/Math.max(Math.abs(x),Math.abs(z)),m=1/Math.pow(x**4+z**4,.25)
   let lx=x*n,lz=z*n
   if(lx===1 && lz>-.03 || lx>.99999 && lz>-.03){
     lx=1-(lz+.03)/1.03*1.24;lz=-.03
   }else if(lz>.99999&&lx>-.24){
     lz=1-(lx+.24)/1.24*1.03;lx=-.24
   }
   let d=shape[0]*n+shape[1]*m+shape[2]
   c.lineTo(...project((x*d+lx*shape[3])*(a+extra),(z*d+lz*shape[3])*(b+extra),level))
  }
  c.closePath()
 }
 if(phase<.68){path();c.strokeStyle='white';c.lineWidth=2;c.setLineDash([9,5]);c.stroke();c.setLineDash([]);return}
 c.save();c.globalAlpha=Math.min(1,(phase-.68)*5)
 if(phase>1.4){path(0,.19);c.strokeStyle='#0004';c.lineWidth=2;c.stroke();c.fillStyle=rgb(stone,1-dusk*.46);c.fill()}
 path();c.clip()
 c.fillStyle=phase<1.55?'#654737':rgb([.55,.58,.58],1-dusk*.5);c.fillRect(0,0,width,height)
 path(depth);c.fillStyle=phase<1.55?'#946e50':rgb([.82,.85,.85],1-dusk*.5);c.fill()
 path(.08+(depth-.08)*(1-fill));c.clip()
 const bounds=[project(a,b)[1],project(-a,b)[1],project(a,-b)[1],project(-a,-b)[1]]
 const top=Math.min(...bounds),bottom=Math.max(...bounds),h=bottom-top
 const g=c.createLinearGradient(0,top,0,bottom)
 g.addColorStop(0,rgb(tile,.45-dusk*.23));g.addColorStop(.4,rgb(tile,.88-dusk*.35));g.addColorStop(1,rgb(tile,1.09-dusk*.52))
 c.fillStyle=g;c.globalAlpha=fill;c.fillRect(0,top,width,h)
 c.globalAlpha=fill*.47
 for(let y=0;y<h;y+=2){
  const x=Math.sin(y*.23+clock)*5+Math.sin(y*.6+clock*2)*2
  c.drawImage(texture,60+x*3,40+y/h*830+4*Math.sin(y*.3+clock),1540,12,0,top+y,width,2.2)
  c.globalAlpha=fill*(.42-.37*y/h)
  c.drawImage(photos[activeScene][dusk>.5?1:0],30+x*3,Math.max(1,448-y/h*395+x),1580,5,0,top+y,width,2.2)
  c.globalAlpha=fill*(.49-dusk*.3)
 }
 c.globalAlpha=stairs*.29
 for(let j=0;j<4;j++){
  c.beginPath()
  for(let [x,y] of [[0,-b],[1,-b],[1,b],[0,b]])c.lineTo(...project(-a+(j+x)*.34,y))
  c.fillStyle='white';c.fill();c.strokeStyle='#112f36';c.lineWidth=2;c.stroke()
 }
 c.globalAlpha=1
 for(let j=0;j<6;j++){
  let k=j*4,age=clock-drops[k+2]
  if(age>3||!drops[k+3])continue
  const [x,y]=project(drops[k],drops[k+1])
  for(let s=0;s<3;s++){
   let r=Math.max(0,age*115-s*10)
   c.beginPath();c.ellipse(x,y,r,r*.45,0,0,Math.PI*2)
   c.strokeStyle='rgba(255,255,255,'+Math.exp(-age*1.6)*.63+')';c.stroke()
  }
 }
 for(let j=0;j<5;j++){
  const jet=j>=3
  const [x,y]=jet?project(-a*.65,(j-3.5)*b):project((j-1)*a*.69,-b)
  let r=jet?25+5*Math.sin(clock*4):75
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'white');g.addColorStop(1,'#a0ffff00');c.fillStyle=g
  c.globalAlpha=fill*(jet?jets:lamps*(.1+.8*dusk));c.fillRect(x-r,y-r,r*2,r*2)
 }
 if(cover>0){
  c.globalAlpha=1;c.fillStyle='#abb9bf';c.beginPath()
  for(const [x,z] of [[-a,-b],[a,-b],[a,b*(cover*2-1)],[-a,b*(cover*2-1)]])c.lineTo(...project(x,z))
  c.fill()
 }
 c.restore()
}
