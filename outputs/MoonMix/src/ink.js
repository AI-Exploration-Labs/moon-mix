'use strict'
const pi=Math.PI, tau=2*pi
const lerp=(a,b,k)=>a+(b-a)*k
const sat=k=>Math.max(0,Math.min(1,k))
const ease=k=>sat(k)**2*(3-2*sat(k))
function ink(c) {
  function gradient(x,y,x2,y2,...stops){
    const g=c.createLinearGradient(x,y,x2,y2)
    stops.forEach((col,i)=>Array.isArray(col)?g.addColorStop(...col):g.addColorStop(i/(stops.length-1),col))
    return g
  }
  function paint(fill,line,w){
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=w||1;c.strokeStyle=line;c.stroke()}
  }
  function box(x,y,w,h,r,fill,line,t){
    r=Math.min(r,w/2,h/2)
    c.beginPath()
    c.moveTo(x+r,y)
    c.arcTo(x+w,y,x+w,y+h,r)
    c.arcTo(x+w,y+h,x,y+h,r)
    c.arcTo(x,y+h,x,y,r)
    c.arcTo(x,y,x+w,y,r)
    c.closePath();paint(fill,line,t)
  }
  function oval(x,y,w,h,fill,line,t){
    c.save();c.translate(x,y);c.scale(w,h)
    c.beginPath();c.arc(0,0,1,0,tau);c.restore()
    paint(fill,line,t)
  }
  function line(x,y,a,b,col,t=1) {
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);paint(null,col,t)
  }
  function star(x,y,r,col,points=4,inner=.32,spin=0,stroke,w){
    c.beginPath()
    for(let i=0;i<2*points;i++){
      let a=i*pi/points+spin, d=i%2?r*inner:r
      c[i?'lineTo':'moveTo'](x+Math.sin(a)*d,y-Math.cos(a)*d)
    }
    c.closePath();paint(col,stroke,w)
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)')
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function label(str,x,y,size,color='#ffedc6',weight=600,align='center'){
    c.fillStyle=color
    c.textAlign=align
    c.font=weight+' '+size+'px "Microsoft YaHei", "PingFang SC", sans-serif'
    c.textBaseline='middle'
    c.fillText(str,x,y)
  }
  return {c,gradient,paint,box,oval,line,star,glow,label}
}
module.exports={ink,pi,tau,sat,lerp,ease}
