'use strict'
const {pi,tau}=require('./ink')
function controls(ink,s,zones) {
  const {c,gradient,paint,box,oval,line,star,label}=ink
  const gold='#ffe2a1'
  function icon(type,x,y,size,col=gold) {
    c.save();c.translate(x,y);c.scale(size/30,size/30)
    const path=(pts,w=3,fill)=>{
      c.beginPath()
      for (let i=0;i<pts.length;i+=2)c[i?'lineTo':'moveTo'](pts[i],pts[i+1])
      paint(fill,col,w)
    }
    if(type==='levels'){
      for(let i=0;i<4;i++)box(-12+(i%2)*14,-12+Math.floor(i/2)*14,10,10,2.7,col)
    }else if(type==='options'){
      for(let i=0;i<8;i++){box(-2.35,-14,4.7,8,1.4,col);c.rotate(pi/4)}
      oval(0,0,8,8,null,col,5)
    }else if(type==='undo'){
      path([-4,-11,-13,-3,-4,5],3.6)
      c.beginPath();c.moveTo(-11,-3);c.lineTo(4,-3);c.bezierCurveTo(15,-3,15,11,4,11);c.lineTo(-3,11)
      paint(null,col,3.6)
    }else if(type==='restart'){
      c.beginPath();c.arc(0,0,10.7,-.7,pi*1.47);paint(null,col,3.3)
      path([-6,-14,0,-10,-5,-5],3)
    }else if(type==='hint'){
      c.beginPath();c.arc(0,-4,8.6,pi*.23,pi*.77,true)
      c.quadraticCurveTo(-4,3,-4,7);c.lineTo(4,7);c.quadraticCurveTo(4,3,6.4,1.8)
      paint('#ffdf70',col,2.2)
      line(-3.3,11,3.3,11,col,2.5);line(-1,14,1,14,col,1.8)
      for(let i=0;i<5;i++){
        const a=(i-2)*.75
        line(Math.sin(a)*12,-4-Math.cos(a)*12,Math.sin(a)*14,-4-Math.cos(a)*14,col,1.8)
      }
      path([-3,-3,0,0,3,-3],1.5,'#efb747')
    }else if(type==='extra'||type==='vial'){
      c.beginPath();c.moveTo(-5,-12);c.lineTo(-5,-6)
      c.quadraticCurveTo(-10,-4,-10,0);c.lineTo(-10,9)
      c.quadraticCurveTo(-10,13,-6,13);c.lineTo(6,13)
      c.quadraticCurveTo(10,13,10,9);c.lineTo(10,0);c.quadraticCurveTo(10,-4,5,-6)
      c.lineTo(5,-12);c.closePath();paint(null,col,2.6)
      line(-7,-12,7,-12,col,3.2)
      if(type==='extra'){line(0,0,0,8,col,2.5);line(-4,4,4,4,col,2.5)}
      else star(0,3,6,col)
    }else if(type==='close'){
      line(-8,-8,8,8,col,3);line(-8,8,8,-8,col,3)
    }else if(type==='prev'||type==='next'){
      if(type==='prev')c.scale(-1,1)
      path([-4,-9,5,0,-4,9],3.4)
    }else if(type==='lock'){
      box(-9,-2,18,14,3,col)
      c.beginPath();c.arc(0,-3,6,pi,0);paint(null,col,3)
      oval(0,4,2,2,'#343465')
    }else if(type==='check')path([-9,-1,-2,6,10,-7],4)
    else if(type==='steps'){
      for(let i=0;i<2;i++){
        c.save();c.translate(i?6:-6,i?-3:3);c.rotate(i?.23:-.23)
        oval(0,-3,4.2,6.4,col);oval(0,6,3.3,2.7,col)
        c.restore()
      }
    }
    c.restore()
  }
  function button(id,x,y,w,h,text,sym,style='plain',size=18,inactive=false) {
    const round=w===h, bright=style==='bright', warm=style==='warm'
    const pressed=s.pressed===id, over=s.hover===id && !inactive
    const r=round?h/2:Math.min(h*.41,22)
    zones.push({id,x,y,w:Math.max(w,44),h:Math.max(h,44)})
    c.save();c.translate(x,y+(pressed?2:0))
    if(over && !pressed)c.scale(1.035,1.035)
    if(inactive)c.globalAlpha=.65
    const border=gradient(0,-h/2,0,h/2,'#fff2b2','#e2ac53','#965734','#ffd487')
    const fill=bright?gradient(0,-h/2,0,h/2,'#ffed99','#ffcf5f','#ee9332'):
      warm?gradient(0,-h/2,0,h/2,'#754cbc','#553097','#3e246e'):
        gradient(0,-h/2,0,h/2,over?'#6262ba':'#4b519e','#282e6b','#191c4f')
    const l=-w/2, t=-h/2
    box(l,t+3.2,w,h,r,'#0c0a30','#090b25',2.7)
    box(l,t,w,h,r,fill,border,2.2)
    box(l+3.6,t+3.6,w-7.2,h-7.2,r-3.4,null,bright?'#fff5ab':'rgba(206,201,255,.24)',1)
    const color=bright?'#562c33':'#fff1ce'
    const isTall=h>=66 && sym && text && !round
    if(sym) {
      const isize=round?h*.54:isTall?28:size*1.55
      icon(sym,isTall||!text?0:-size*1.27,isTall?-11:.5,isize,bright?'#794121':gold)
    }
    if(text)label(text,sym&&!isTall?size*.94:0,isTall?17:.6,size,color,600)
    c.restore()
  }
  function panel(x,y,w,h,title){
    const l=x-w/2,t=y-h/2
    box(l,t+8,w,h,31,'rgba(0,0,20,.55)')
    box(l,t,w,h,31,gradient(l,t,l,t+h,'#303875','#191e50','#12173e'),
      gradient(l,t,l,t+h,'#ffefa8','#cb8b4b','#85513d','#fbd48a'),3)
    box(l+6,t+6,w-12,h-12,25,null,'rgba(255,214,135,.36)',1)
    label(title,x,t+47,28,'#ffe4a3',700)
    for(let d of [-1,1]){
      star(x+d*90,t+46,7,'#f5cb83')
      line(x+d*42,t+76,x+d*(w/2-38),t+76,'#877196')
      line(x+d*7,t+76,x+d*42,t+76,'#dbab75')
    }
    star(x,t+76,5,'#ffe09a')
  }
  function toggle(id,x,y,text,on){
    label(text,x-133,y,18,'#fff2d9',500,'left')
    box(x+70,y-15,62,30,15,on?'#21b995':'#484e7b',on?'#a1ffdb':'#828abb',1.3)
    oval(x+(on?116:86),y,11.6,11.6,on?'#f0fff3':'#d2d2ec')
    if(on)icon('check',x+87,y,16,'#fff')
    zones.push({id,x,y,w:290,h:48})
  }
  function modal(W,H) {
    zones.length=0
    const x=W/2, y=H/2, type=s.modal
    c.fillStyle='rgba(3,3,26,.68)';c.fillRect(0,0,W,H)
    if(type==='options') {
      panel(x,y,364,440,'调色手册')
      button('close',x+143,y-177,37,37,'','close')
      label('轻点选瓶，再点目标瓶即可倒水',x,y-103,18)
      label('也可以直接拖到另一个瓶子上',x,y-72,16,'#c7d5ff',400)
      label('只能倒入空瓶，或顶层同色的瓶子',x,y-26,16,'#dae2ff',400)
      label('每瓶装满同一种颜色即可过关',x,y+2,16,'#dae2ff',400)
      line(x-135,y+35,x+135,y+35,'#414976')
      toggle('sound',x,y+72,'游戏音效',s.sound)
      toggle('marks',x,y+127,'颜色编号',s.marks)
      label('每关可加一个空瓶，撤销次数不限',x,y+181,14,'#c9c8eb',400)
    }else if(type==='levels'){
      const page=s.page
      panel(x,y,386,470,'选择关卡')
      button('close',x+154,y-192,37,37,'','close')
      label(['月光初调','薄荷微风','蔷薇入梦','暮色琥珀','星河绮想'][page],x,y-123,20,'#eee5ff')
      for(let i=0;i<12;i++){
        const lv=page*12+i, xx=x+(i%4-1.5)*79, yy=y-53+Math.floor(i/4)*78
        const locked=lv>=s.unlocked
        button('l:'+lv,xx,yy,61,61,locked?'':String(lv+1),locked?'lock':null,lv===s.level?'bright':'plain',21,locked)
        if(s.records[lv]){oval(xx+19,yy-21,10,10,'#1a9681','#ffde95',1.5);icon('check',xx+19,yy-21,14)}
      }
      if(page>0)button('prev',x-112,y+180,42,42,'','prev')
      if(page<4)button('next',x+112,y+180,42,42,'','next')
      label((page+1)+' / 5',x,y+180,18)
    }else if(type==='restart'){
      panel(x,y,360,248,'重新开始')
      label('回到本关开局，清空本关步数？',x,y-5,18,'#e1e2fc',400)
      button('close',x-77,y+64,127,50,'继续玩')
      button('again',x+77,y+64,127,50,'重新开始',null,'bright')
    }else if(type==='win'){
      const last=s.level===s.levels.length-1
      panel(x,y,370,418,last?'全部通关':'调色成功')
      for(let i=-1;i<=1;i++){
        let xx=x+i*58,yy=y-74+Math.abs(i)*14
        star(xx,yy,i?24:35,gradient(xx,yy-25,xx,yy+24,'#fff9c0','#ffda4b','#ff9c20'),5,.56,.15*i,'#ffeeb1',2)
      }
      label('第 '+(s.level+1)+' 关    ·    '+s.history.length+' 步',x,y+2,24,'#fff2c6')
      label('最佳记录  '+s.records[s.level]+' 步',x,y+43,17,'#dfe0ff',400)
      button('advance',x,y+103,252,56,last?'回顾关卡':'下一关',null,'bright',21)
      button('again',x-67,y+163,118,40,'再玩一次',null,'plain',16)
      button('levels',x+67,y+163,118,40,'选择关卡',null,'plain',16)
    }
  }
  return {icon,button,modal}
}
module.exports=controls
