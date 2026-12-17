'use strict'
const {pi,tau,sat,lerp,ease}=require('./ink')
const {pure,top}=require('./rules')

// Base, body, rim light and deep shade for each pigment
const hues=[
  ['#ec1956','#ff426d','#ff9ba6','#b30950'],
  ['#0c75ed','#20baff','#86eaff','#174acc'],
  ['#ff9211','#ffca24','#fff47c','#d96410'],
  ['#07b77f','#26e89c','#a0ffbc','#008882'],
  ['#8236e7','#b56aff','#ecb4ff','#5913b4'],
  ['#e43d12','#ff6c27','#ffb077','#b52812'],
  ['#007a97','#0aa9b1','#52ffff','#02547f'],
  ['#a1bc11','#cfe935','#faff96','#728808']
]
const outline=[[-16,-176],[-16,-155],[-28,-148],[-34,-142],[-36,-134],
  [-36,-22],[-34,-14],[-28,-9],[-20,-7],[20,-7],[28,-9],[34,-14],[36,-22],
  [36,-134],[34,-142],[28,-148],[16,-155],[16,-176]]
function rotate(a) {
  const co=Math.cos(a),si=Math.sin(a)
  return outline.map(([x,y])=>[x*co-y*si,x*si+y*co])
}
// Intersect the tilted cross section with the half-plane below the free surface.
function capacity(shape,y) {
  let prev=shape[shape.length-1],area=0
  for (const p of shape) {
    let [x0,y0]=prev, [x1,y1]=p
    if (y0>=y || y1>=y) {
      if (y0<y) {x0+=(x1-x0)*(y-y0)/(y1-y0); y0=y}
      if (y1<y) {x1+=(x0-x1)*(y-y1)/(y0-y1); y1=y}
      area+=(x1-x0)*(y0+y1-2*y)
    }
    prev=p
  }
  return Math.abs(area)*.5
}
const unit=capacity(outline,-137)/4
function surface(shape,vol){
  let lo=-194, hi=194
  for(let i=0;i<16;i++){
    const h=(lo+hi)/2
    if(capacity(shape,h)>unit*vol)lo=h
    else hi=h
  }
  return (lo+hi)/2
}
function angleFor(vol) {
  let lo=0,hi=pi*.68
  for(let k=0;k<16;k++){
    const a=(lo+hi)/2, shape=rotate(a)
    if(capacity(shape,shape[shape.length-1][1])>unit*vol)lo=a
    else hi=a
  }
  return (lo+hi)/2
}
const flat=Array.from({length:5},(_,i)=>i?surface(outline,i):-7)
function extent(shape,h) {
  let l=200,r=-200
  for(let i=1;i<=shape.length;i++){
    const [x,y]=shape[i-1],[u,v]=shape[i%shape.length]
    if((y<h)!==(v<h)){
      const t=x+(u-x)*(h-y)/(v-y)
      l=Math.min(l,t);r=Math.max(r,t)
    }
  }
  return r>=l ? [(l+r)/2,(r-l)/2] : [0,0]
}
function pose(src,dst,from,to,a,scale,width) {
  const p=a.p,lift=ease(p/.29),drop=ease((p-.70)/.3)
  const flow=sat((p-.26)/.46)
  const dir=dst.x>width/2?1:dst.x<width/2?-1:(src.x<dst.x?1:-1)
  const vol=from.length-a.n*flow
  const angle=dir*angleFor(Math.max(.001,vol))*lift*(1-drop)
  const lipX=(dir*16*Math.cos(angle)+176*Math.sin(angle))*scale
  const lipY=(dir*16*Math.sin(angle)-176*Math.cos(angle))*scale
  const tipY=dst.y-scale*(218+9*Math.sin(flow*pi))
  const k=lift*(1-drop)
  const fly=scale*44*Math.sin(k*pi)
  const x=lerp(src.x,dst.x-lipX,k),y=lerp(src.y-13*scale*(1-drop),tipY-lipY,k)-fly
  const received=sat((p-.29)/.46)
  const targetVol=to.length+a.n*received
  const surfaceY=targetVol?surface(outline,targetVol):-7
  return {x,y,angle,vol,targetVol,
    stream:p>.275 && p<.745?{
      x:dst.x,y:tipY,ty:dst.y+surfaceY*scale,w:Math.min(1,(p-.275)*24,(.745-p)*26),hue:hues[a.color]
    }:null}
}
function glass(ink,s) {
  const {c,gradient,box,paint,oval,line,glow,star,label}=ink
  function body(){
    c.beginPath()
    c.moveTo(-20,-175);c.lineTo(-20,-161)
    c.bezierCurveTo(-20,-152,-40,-155,-40,-134)
    c.lineTo(-40,-22);c.quadraticCurveTo(-40,-2,-22,-1)
    c.quadraticCurveTo(0,1,22,-1)
    c.quadraticCurveTo(40,-2,40,-22);c.lineTo(40,-134)
    c.bezierCurveTo(40,-155,20,-152,20,-161)
    c.lineTo(20,-175);c.closePath()
  }
  function inner(){
    c.beginPath()
    c.moveTo(-16,-176);c.lineTo(-16,-159)
    c.bezierCurveTo(-16,-150,-36,-152,-36,-133)
    c.lineTo(-36,-24);c.quadraticCurveTo(-36,-7,-19,-7)
    c.lineTo(19,-7);c.quadraticCurveTo(36,-7,36,-24)
    c.lineTo(36,-133);c.bezierCurveTo(36,-152,16,-150,16,-159)
    c.lineTo(16,-176);c.closePath()
  }
  function liquid(a,vol,angle,index) {
    const shape=angle?rotate(angle):outline
    c.save();inner();c.clip();c.rotate(-angle)
    let i=0, base=190,marks=[]
    while(i<vol-.0001) {
      const start=i, color=a[i], palette=hues[color]
      while (i<vol && a[i]===color)i++
      const end=Math.min(vol,i)
      const level=!angle && Number.isInteger(end)?flat[end]:surface(shape,end)
      const [cx,w]=extent(shape,level)
      const left=Math.min(...shape.map(p=>p[0])),right=Math.max(...shape.map(p=>p[0]))
      const [dark,mid,light,deep]=palette
      c.fillStyle=gradient(left,0,right,0,[0,deep],[.13,dark],[.45,mid],[.7,mid],[.92,dark],[1,deep])
      c.fillRect(left-6,level,right-left+12,base-level+1)
      c.fillStyle=gradient(0,level,0,level+27,'rgba(255,255,235,.19)','rgba(255,255,255,0)')
      c.fillRect(left-6,level,right-left+12,Math.min(27,base-level))
      const h=Math.min(4.8,w*.14)
      if(w>1 && h>0){
        oval(cx,level,w+1,h,gradient(cx-w,level,cx+w,level,mid,light,mid))
        c.beginPath()
        c.moveTo(cx-w,level);c.bezierCurveTo(cx-w*.77,level+h*1.17,cx+w*.68,level+h*1.38,cx+w,level)
        paint(null,'rgba(255,255,255,.42)',1.1)
      }
      if(!angle) {
        const yb=flat[start], height=yb-level
        if(height>14){
          c.save()
          for(let m=0;m<Math.floor(height/5);m++){
            let f=(13*m+8*index+start*11)%51
            let x=(f-25)*1.13
            let y=level+6+(height-10)*((m*.371+1000+index*.113-s.time*(.00011+(m%3)*.00003))%1)
            let r=m%3===0?1.85:1
            oval(x,y,r,r,'rgba(255,255,225,.23)',m%3===0?'rgba(255,255,235,.30)':null,.7)
          }
          c.restore()
          if(height>=24 && !pure(a))marks.push([color,(level+yb)/2])
        }
      }
      base=level
    }
    if(s.marks)for(let [color,y] of marks) {
      oval(0,y+1,9.6,9.6,'rgba(6,17,66,.49)')
      label(String(color+1),0,y+1,14,'#ffffff',700)
    }
    c.restore()
  }
  function cork(k) {
    const t=s.seal && s.seal.index===k?ease((s.time-s.seal.start)/255):1
    c.save();c.translate(0,-28*(1-t));c.globalAlpha*=t
    box(-16,-195,32,19,4,gradient(-16,0,16,0,'#893e25','#ffc678','#b16130','#6f3020'),'#542337',1.8)
    for(let i=0;i<7;i++)line(-13+i*4,-189+(i%3)*3,-12+i*4,-188+(i%3)*3,'#743b2c',1.6)
    oval(0,-194,16,3.8,'#fec67b','#824934',1.1)
    c.restore()
  }
  function bottle(a,k,pos,scale,angle=0,vol=a.length,active=false,target=false,finished=pure(a)){
    c.save()
    c.translate(pos.x,pos.y);c.scale(scale,scale);c.rotate(angle)
    if(active || target || finished){
      glow(0,-86,125,active?'rgba(255,197,56,.4)':target?'rgba(94,255,234,.33)':'rgba(255,191,72,.20)')
    }
    body()
    paint(gradient(-40,0,40,0,'rgba(107,152,242,.62)','rgba(84,128,223,.27)','rgba(74,115,210,.16)','rgba(80,132,236,.28)','rgba(176,214,255,.64)'),
      active?'#ffdf75':target?'#90fbed':finished?'#ffd878':'#abceff',active||target?3.4:2.3)
    if(vol>.0001)liquid(a,vol,angle,k)
    else if(!angle) {
      star(0,-74,15,'rgba(166,199,255,.14)',4,.38,0,'rgba(173,209,255,.5)',1.3)
      star(-12,-89,4,'#8ca4e1');star(14,-64,3,'#8ca4e1')
    }
    body()
    paint(gradient(-40,0,40,0,[0,'rgba(250,255,255,.36)'],[.11,'rgba(249,255,255,.08)'],[.23,'rgba(255,255,255,.14)'],[.42,'rgba(255,255,255,0)'],[.80,'rgba(200,210,255,0)'],[.96,'rgba(111,108,233,.17)'],[1,'rgba(200,240,255,.8)']))
    c.save();body();c.clip()
    c.beginPath();c.moveTo(-30,-127);c.quadraticCurveTo(-30,-139,-23,-142)
    paint(null,'rgba(255,255,255,.9)',4)
    box(-33,-119,5,67,3,'rgba(255,255,255,.50)')
    box(-33,-47,5,14,3,'rgba(255,255,255,.40)')
    box(31,-131,2.6,100,1.3,'rgba(228,255,255,.51)')
    c.beginPath();c.moveTo(-32,-13);c.quadraticCurveTo(-28,-4,-15,-5);c.lineTo(15,-5)
    paint(null,'rgba(209,242,255,.63)',2.5)
    oval(23,-7,4,1.7,'rgba(245,255,255,.9)')
    c.restore()
    if(finished)cork(k)
    // Brass neck band with a tiny star brooch
    box(-23,-166,46,7,3,gradient(-22,0,22,0,'#b46931','#ffea99','#e5a44d','#ffdf81','#9e5829'),'#76402d',1)
    line(-20,-165,20,-165,'#ffefaf',1.2)
    star(0,-161,7.7,'#ffe08a',4,.53,0,'#86491b',1.4)
    star(0,-162,4,'#fff7b4')
    box(-25,-179,50,10,4.6,gradient(0,-179,0,-169,'#deefff','#81a3e0','#42549a','#b9e1ff'),'#d6ecff',1.25)
    oval(0,-178,24.1,3.9,finished?'#b26a3b':'#1c2a62','#bcdafe',1.7)
    line(-18,-172,-12,-172,'#fff',2.4)
    oval(17,-173,2.2,1.4,'#efffff')
    if(finished){
      oval(0,-75,19,19,'#a35822','#fff0ad',2)
      oval(0,-76,16,16,gradient(0,-92,0,-60,'#fff497','#ef9a25'),'#73351f',1.3)
      c.beginPath();c.moveTo(-8,-76);c.lineTo(-2,-70);c.lineTo(9,-82);paint(null,'#9c511e',4.5)
      star(-17,-89,7,'#fffbd2')
    }
    if(active || target){
      const y=-196+2.5*Math.sin(s.time*.007)
      c.beginPath();c.moveTo(-10,y-6);c.lineTo(0,y+1);c.lineTo(10,y-6)
      paint(null,active?'#ffe07b':'#83fff1',5)
    }
    c.restore()
  }
  function stream(st,scale){
    if(!st)return
    const {x,y,ty,w,hue}=st
    const t=scale*w
    c.save()
    line(x,y,x,ty,hue[0],9*t)
    line(x-t,y,x-t,ty,hue[2],3.6*t)
    oval(x,ty,12*t,3.5*t,hue[2])
    for(let i=0;i<5;i++) {
      let u=(s.time*.004+i*.2)%1
      oval(x+(i%2?1:-1)*t*(6+u*11),ty-t*16*Math.sin(u*pi),2.2*t,2.2*t,hue[2])
    }
    c.restore()
  }
  return {bottle,stream}
}
module.exports={glass,pose}
