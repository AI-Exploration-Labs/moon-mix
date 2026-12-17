'use strict'
const {ink,pi,tau,lerp,ease,sat}=require('./ink')
const R=require('./rules')
const {glass,pose}=require('./glass')
const controls=require('./controls')
module.exports=function view(host,s){
  const pen=ink(host.ctx), {c,gradient,paint,box,line,star,oval,glow,label}=pen
  const {bottle,stream}=glass(pen,s)
  const zones=[],{icon,button,modal}=controls(pen,s,zones)
  let W,H,mobile,compact,scale,top,bot,pts,rows,bsize,shelfWidth,pitch,titleY,infoY,toolsY,helperY
  const particles=Array.from({length:66},(_,i)=>({
    x:(i*.618034)%1,y:(i*.38721+.12)%1,p:i*1.748,r:.5+(i*1.74)%1.4
  }))
  function layout(){
    const {width,height,safeTop=0,safeBottom=0}=host.metrics()
    mobile=width/height<1.07
    scale=mobile?Math.min(width/440,height/764):height/900
    W=width/scale; H=height/scale
    top=safeTop/scale
    bot=safeBottom/scale
    compact=mobile && (H<852 || (top>79 && H<898))
    if(mobile) {
      titleY=Math.max(top+38,compact?65:88)
      infoY=titleY+(compact?64:74)
      toolsY=Math.min(H-bot-45, H*.738)
      helperY=toolsY-(compact?49:68)
    } else {
      titleY=69;infoY=160
      toolsY=H-88;helperY=H-170
    }
    const end=helperY-(compact?38:mobile?49:64)
    const gap=(end-infoY+(mobile?14:32))/2
    rows=[end-gap,end]
    const count=s.board.length,n=Math.ceil(count/2)
    const maxWidth=mobile?Math.min(W-18,600):Math.min(W*.56,708)
    bsize=Math.min(mobile?.96:1.14,(gap-(mobile?33:54))/214,(maxWidth-32)/(n*104))
    pitch=Math.min((maxWidth-32)/n,mobile?136:172)
    shelfWidth=pitch*n+22
    pts=s.board.map((_,i)=>{
      const idx=i<n?i:i-n,cols=i<n?n:count-n
      return {x:W/2+(idx-(cols-1)/2)*pitch,y:rows[i<n?0:1]}
    })
    zones.length=0
  }
  function hit(x,y){
    x/=scale; y/=scale
    for(let i=zones.length-1;i>=0;i--){
      const z=zones[i]
      if(Math.abs(x-z.x)<=z.w/2 && Math.abs(y-z.y)<=z.h/2)return z.id
    }
    return 'outside'
  }
  function sky() {
    const img=host.art[mobile?'sky':'shop']
    c.fillStyle='#080e38';c.fillRect(0,0,W,H)
    if(img && img.width){
      const w=Math.max(W,H*(mobile?.415:1.20))
      const normal=H*img.width/img.height
      if(w>normal*1.06) {
        // Keep the illustrated corners proportionate on tablets and ultrawide screens.
        const cut=Math.round(img.width*.39),side=normal*cut/img.width
        c.drawImage(img,0,0,cut,img.height,0,0,side+.5,H)
        c.drawImage(img,cut,0,img.width-2*cut,img.height,side,0,W-2*side+.5,H)
        c.drawImage(img,img.width-cut,0,cut,img.height,W-side,0,side,H)
      }else c.drawImage(img,(W-w)/2,0,w,H)
    }
    glow(W/2,H*.445,Math.min(H*.61,W*.73),'rgba(39,61,160,.34)')
    for(const p of particles){
      const t=s.time*.001+p.p
      const xx=p.x*W,yy=p.y*H+Math.sin(t*.45)*6
      c.globalAlpha=(.55+.37*Math.sin(t*1.6))
      if(p.r>1.6){
        star(xx,yy,p.r*2.2,'#ffdd8b')
        glow(xx,yy,p.r*5,'rgba(255,197,90,.32)')
      } else oval(xx,yy,p.r*.8,p.r*.8,'#bbd8ff')
    }
    c.globalAlpha=1
  }
  function header(){
    const x=W/2,img=host.art.title
    const w=mobile?Math.min(255,W*.56):315
    if (img && img.width) c.drawImage(img,x-w/2,titleY-w/6,w,w/3)
    else label('星夜调色铺',x,titleY,43)
    const side=mobile?Math.min(W/2-36,245):Math.min(W*.217,321)
    const size=mobile?46:56
    button('levels',x-side,mobile?infoY:titleY,size,size,'','levels')
    button('options',x+side,mobile?infoY:titleY,size,size,'','options')
    const unit=mobile?1:1.17
    const y=infoY
    c.save();c.translate(x,y);c.scale(unit,unit)
    const done=s.board.filter(R.pure).length
    const goal=s.levels[s.level].length-2
    for(const d of [-1,1]){
      const xx=d*61
      star(xx,0,4.8,'#f5c66e')
      if(!mobile){
        line(d*143,0,d*204,0,gradient(d*143,0,d*204,0,'#e3b76d','rgba(202,152,76,0)'),1.2)
        star(d*148,0,2.6,'#ffda85')
      }
    }
    label('第 '+(s.level+1)+' 关',0,0,23,'#ffedc0',700)
    icon('vial',-121,-1,21,'#ffd78a')
    label(done+' / '+goal,-91,.5,17,'#f2e4cf',500)
    icon('steps',85,-1,21,'#ffd78a')
    label(s.history.length+' 步',114,.5,17,'#f2e4cf',500)
    c.restore()
  }
  function shelf(y){
    const x=W/2,a=x-shelfWidth/2,b=x+shelfWidth/2
    c.save();c.translate(0,y)
    c.scale(1,mobile?.78:1)
    box(a+13,6,shelfWidth-26,19,8,'rgba(2,5,29,.49)')
    box(a+11,5,shelfWidth-22,14,6,gradient(a,4,a,19,'#62304a','#30193b','#110d2b'),'#140f2b',2)
    box(a+5,2,shelfWidth-10,11,4,gradient(a,0,a,14,'#e69550','#994d3b','#5a2941','#af6040'),'#311433',1.4)
    c.beginPath();c.moveTo(a+16,-6);c.lineTo(b-16,-6);c.lineTo(b,3);c.lineTo(a,3);c.closePath()
    paint(gradient(0,-6,0,4,'#69425a','#be7658','#e8a164'),'#5e3040',1)
    box(a-1,2,shelfWidth+2,5,2.4,gradient(a,0,b,0,'#aa5d38','#fbd48a','#cd8053','#f8c681','#a95731'),'#653039',1)
    line(a+11,9,b-13,9,'rgba(247,165,88,.38)',1.5)
    for(let d of [-1,1]){
      const end=x+d*(shelfWidth/2-14)
      box(end-6,1,12,14,3,gradient(end-6,0,end+6,0,'#995126','#ffdc8c','#ad582c'),'#613037',1)
      line(x+d*12,12,x+d*68,12,gradient(x+d*10,0,x+d*68,0,'#ffcf77','rgba(255,195,91,0)'),1.3)
      star(x+d*17,12,3.5,'#ffe1a1')
    }
    star(x,12,10,'#f8bb64',4,.61,0,'#613043',1.7)
    star(x,12,5.4,'#fae0a0',4,.68)
    c.restore()
  }
  function board(){
    const a=s.anim
    const p=a?pose(pts[a.i],pts[a.j],s.board[a.i],s.board[a.j],a,bsize,W):null
    for(const y of rows)shelf(y)
    for(let k=0;k<s.board.length;k++){
      const pt=pts[k],arr=s.board[k],id='b:'+k
      const focus=s.selected===k, highlight=s.hint && s.hint[1]===k
      const valid=s.selected>=0 && R.amount(s.board[s.selected],arr)>0
      const hover=s.hover===id
      const target=highlight || (valid&&hover)
      const rise=focus?9+Math.sin(s.time*.006)*1.5:hover&&!a&&!s.modal?3:0
      const shake=s.shake && s.shake.index===k?s.time-s.shake.start:400
      const dx=shake<310?Math.sin(shake*.079)*4*(1-shake/310):0
      const xy={x:pt.x+dx,y:pt.y-rise*bsize}
      zones.push({id,x:pt.x,y:pt.y-bsize*92,w:Math.min(pitch,126*bsize),h:200*bsize})
      oval(pt.x,pt.y+1,46*bsize,5*bsize,'rgba(25,9,36,.61)')
      if(a && a.i===k)continue
      if(a && a.j===k){
        const end=arr.concat(new Array(a.n).fill(a.color))
        bottle(end,k,xy,bsize,0,p.targetVol,false,false,false)
      }else bottle(arr,k,xy,bsize,0,arr.length,focus,target)
    }
    if(s.drag && s.selected>=0) {
      const pt=pts[s.selected]
      c.save()
      if(c.setLineDash)c.setLineDash([5,9])
      line(pt.x,pt.y-173*bsize,s.drag.x/scale,s.drag.y/scale,'#ffd378',2.6)
      c.restore()
    }
    if(a){
      stream(p.stream,bsize)
      bottle(s.board[a.i],a.i,p,bsize,p.angle,p.vol)
    }
  }
  function footer(){
    const x=W/2,y=helperY
    let msg=s.level===0 && !s.history.length?'先选一瓶，再点空瓶或顶层同色的瓶子':'把相同颜色的药水装满一瓶'
    if(s.selected>=0) msg='点空瓶或顶层同色的瓶子倒入'
    if(s.hint) msg='已选好金边瓶，点亮起的蓝边瓶倒水'
    if(s.solving)msg='正在寻找下一步…'
    if(s.notice&&!s.modal)msg=s.notice.text
    if(s.victoryAt)msg='全部调好啦！'
    let size=mobile?17:20
    if(msg.length*size>W-52)size=(W-52)/msg.length
    const col=s.notice?'#ffdb90':s.hint?'#b5ffef':'#dee4ff'
    label(msg,x,y,size,col,500)
    const d=msg.length*size/2+16
    star(x-d,y,4.4,'#f8c074');star(x+d,y,4.4,'#f8c074')
    const step=mobile?Math.min((W-23)/4,123):150
    const items=[['undo','撤销'],['restart','重玩'],['hint','提示'],['extra','加瓶']]
    items.forEach(([id,txt],i)=>{
      const inactive=(id==='undo'&&!s.history.length)||(id==='extra'&&s.extra)
      button(id,x+(i-1.5)*step,toolsY,step-(mobile?10:18),compact?51:mobile?68:61,txt,id,id==='hint'?'warm':'plain',mobile?16:20,inactive)
    })
  }
  function burst(index) {
    const win=index<0, pos=win?{x:W/2,y:H*.42}:pts[index]
    for(let i=0;i<(win?98:26);i++) {
      const a=Math.random()*tau,v=(win?170:52)+Math.random()*(win?410:140)
      s.fx.push({x:pos.x,y:pos.y-(win?0:85*bsize),dx:Math.cos(a)*v,dy:Math.sin(a)*v-115,
        life:win?1.45:.76,t:0,size:Math.random()*5+2,col:['#ffdc77','#fff2bd','#9cfcff','#f8a8ff'][i%4]})
    }
  }
  function fx(dt){
    for(const f of s.fx) {
      f.t+=dt/1000
      f.dy+=390*dt/1000;f.x+=f.dx*dt/1000;f.y+=f.dy*dt/1000
      c.globalAlpha=sat((f.life-f.t)*2.9)
      star(f.x,f.y,f.size,f.col,4,.35,f.t*4)
    }
    c.globalAlpha=1
    s.fx=s.fx.filter(f=>f.t<f.life)
  }
  function draw(dt){
    const {pixel}=host.metrics()
    c.save();c.scale(pixel*scale,pixel*scale)
    c.lineJoin='round';c.lineCap='round'
    zones.length=0
    sky();header();board();footer()
    if(s.modal){
      modal(W,H)
      if(s.notice) {
        box(W/2-119,H/2+247,238,40,19,'#161638','#a58c72')
        label(s.notice.text,W/2,H/2+267,17)
      }
    }
    fx(dt)
    c.restore()
  }
  return {layout,hit,draw,burst}
}
