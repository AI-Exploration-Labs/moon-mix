'use strict'
const rules = require('./rules')
const levels = require('./levels')
const display = require('./view')
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))

module.exports = function createGame(host) {
  const saved = host.read() || {}
  const s = {
    levels, level:0, unlocked:1, records:{}, board:[], history:[],
    sound:saved.sound!==false, marks:!!saved.marks, selected:-1, extra:false,
    fx:[], modal:null, notice:null, hint:null, anim:null, pressed:null, hover:null,
    page:0, time:0, nextMoves:[], solving:null, seal:null
  }
  const ui = display(host,s)
  const tone=n=>{if(s.sound)host.sound(n)}
  function store() {
    host.save({level:s.level,unlocked:s.unlocked,records:s.records,history:s.history,extra:s.extra,
      sound:s.sound,marks:s.marks})
  }
  function say(text,duration=1900) { s.notice={text,end:s.time+duration} }
  function resetActions() {
    s.selected=-1; s.hint=null; s.solving=null; s.notice=null; s.shake=null
  }
  function load(index,extra=false,history=[]) {
    resetActions()
    s.level=index; s.extra=extra; s.history=[]; s.anim=null
    s.nextMoves=[]; s.modal=null; s.fx=[]; s.seal=null
    s.board=levels[index].slice()
    if(extra)s.board.push([])
    for(const pair of history) {
      if (!Array.isArray(pair) || !pair.every(Number.isInteger) || pair.length!==2)break
      const b=rules.move(s.board,...pair)
      if (!b)break
      s.board=b; s.history.push(pair)
      if (rules.won(b))break
    }
    if(rules.won(s.board))s.modal='win'
    ui.layout()
  }
  if (saved.records && typeof saved.records==='object') {
    levels.forEach((_,i)=>{
      let old=saved.records[i]
      if(Number.isInteger(old) && old>0) s.records[i]=old
    })
  }
  while(s.unlocked<levels.length && s.records[s.unlocked-1])s.unlocked++
  load(clamp(Number.isInteger(saved.level)?saved.level:0,0,s.unlocked-1),
    !!saved.extra,Array.isArray(saved.history)?saved.history:[])
  function finishMove() {
    const a=s.anim
    s.board=rules.move(s.board,a.i,a.j)
    s.history.push([a.i,a.j])
    s.anim=null
    if(rules.pure(s.board[a.j])) {
      s.seal={index:a.j,start:s.time}
      ui.burst(a.j)
      if(!rules.won(s.board))tone('seal')
    }
    if (rules.won(s.board)) {
      const n=s.history.length
      s.records[s.level]=Math.min(n,s.records[s.level]||Infinity)
      s.unlocked=Math.min(levels.length,Math.max(s.unlocked,s.level+2))
      s.victoryAt=s.time+550
      tone('win')
    } else if (!s.board.some(a=>s.board.some(b=>rules.amount(a,b) && (b.length || rules.run(a)!==a.length)))) {
      say('没有可合并的颜色了，试试撤销或加瓶',6000)
    }
    store()
  }
  function bottle(k, dragged=false) {
    const b=s.board, i=s.selected
    if (i===k) { resetActions(); tone('tap'); return }
    if (i>=0) {
      const n=rules.amount(b[i],b[k])
      if (n) {
        resetActions()
        const p=s.nextMoves[0]
        if (p && i===p[0] && k===p[1]) s.nextMoves.shift()
        else s.nextMoves=[]
        s.anim={i,j:k,n,start:s.time,duration:490+75*n,color:rules.top(b[i]),p:0}
        return
      }
      s.shake={index:k,start:s.time}
      s.hint=null
      say(b[k].length===4?'这瓶已满，换一瓶试试':'只能倒入空瓶或顶层同色的瓶子')
      if(!dragged && b[k].length && !rules.pure(b[k]))s.selected=k
      tone('no')
      return
    }
    if(!b[k].length){say('先选一个有颜色的瓶子');return}
    if(rules.pure(b[k])){say('这一瓶已经调好啦');return}
    s.selected=k; s.notice=null; s.hint=null
    tone('tap')
  }
  function hint() {
    resetActions()
    if(s.nextMoves.length) return showHint()
    s.solving=rules.search(s.board,30000)
  }
  function showHint() {
    s.hint=s.nextMoves[0]
    s.selected=s.hint[0]
  }
  function action(id,dragged=false) {
    if(!id || s.anim || s.victoryAt)return
    if (id.startsWith('b:')) {
      if(!s.solving && !s.modal)bottle(+id.slice(2),dragged)
      return
    }
    if(id==='outside'){
      if(!s.modal)resetActions()
      else if(s.modal!=='win'){s.notice=null;s.modal=rules.won(s.board)?'win':null}
      return
    }
    if (id==='sound') s.sound=!s.sound
    tone('tap')
    if(id.startsWith('l:')){
      const index=+id.slice(2)
      if(index>=s.unlocked)return say('先完成上一关吧')
      if(index===s.level && !rules.won(s.board))s.modal=null
      else load(index)
      store()
      return
    }
    if (id==='close') {
      s.notice=null
      s.modal=rules.won(s.board)?'win':null
      return
    }
    if(id==='hint') {hint();return}
    resetActions()
    switch(id){
      case 'levels': s.page=Math.floor(s.level/12); s.modal='levels';break
      case 'prev': s.page=Math.max(0,s.page-1);break
      case 'next': s.page=Math.min(4,s.page+1);break
      case 'options': s.modal='options';break
      case 'marks': s.marks=!s.marks;break
      case 'undo': {
        if (!s.history.length) {say('还没有可以撤销的步骤');break}
        load(s.level,s.extra,s.history.slice(0,-1))
        break
      }
      case 'restart':
        if(s.history.length)s.modal='restart'
        else {load(s.level);say('已重新开始')}
        break
      case 'again': load(s.level); break
      case 'advance':
        if(s.level===levels.length-1) {s.page=0;s.modal='levels'}
        else load(s.level+1)
        break
      case 'extra':
        if(s.extra) {say('每关可以加一个空瓶');break}
        s.extra=true;s.board=s.board.concat([[]])
        s.nextMoves=[];ui.layout()
        say('已添加一个空瓶')
        break
    }
    store()
  }
  let down=null
  function pointer(type,x,y) {
    const id=ui.hit(x,y)
    if (type==='move') {
      s.hover=id
      if(down && down.id.startsWith('b:') && !s.anim && !s.victoryAt && !s.modal && !s.solving) {
        const index=+down.id.slice(2)
        if(Math.hypot(x-down.x,y-down.y)>9 && s.board[index].length && !rules.pure(s.board[index])) {
          down.drag=true; s.selected=index;s.hint=null
          s.drag={x,y,id}
        }
      }
      return !!id && id!=='outside'
    }
    if(type==='down') {
      if(s.anim||s.victoryAt)return
      down={x,y,id:id||'outside'};s.pressed=id
    } else {
      const start=down
      s.pressed=null;s.drag=null;down=null
      if(type==='up' && start) {
        if(start.drag) {
          if(id && id!==start.id && id.startsWith('b:'))action(id,true)
        } else if((id||'outside')===start.id)action(start.id)
      }
    }
  }
  let last=0
  function frame(now) {
    const dt=last?clamp(now-last,0,80):16
    s.time+=dt;last=now
    if(s.notice && s.time>=s.notice.end)s.notice=null
    if(s.anim){
      const a=s.anim
      a.p=clamp((s.time-a.start)/a.duration,0,1)
      if (a.p>=.27&&!a.sounded){tone('pour');a.sounded=true}
      if (a.p===1)finishMove()
    }
    if(s.victoryAt && s.time>=s.victoryAt) {
      s.victoryAt=0; s.modal='win'; ui.burst(-1)
    }
    if (s.solving) {
      let result=s.solving(420)
      if(result.done){
        s.solving=null
        if(result.path && result.path.length) {s.nextMoves=result.path;showHint()}
        else say(result.limited?'暂时没找到解法，试试撤销或加瓶':'这一步走不通了，试试撤销或重玩',4500)
      }
    }
    ui.draw(dt)
  }
  return {frame,pointer,resize:ui.layout,action(id) {
    if (s.modal && id!=='close')return
    if (!s.modal && id==='close')return resetActions()
    action(id)
  }}
}
