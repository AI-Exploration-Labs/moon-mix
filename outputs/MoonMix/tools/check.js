'use strict'
// Run with node tools/check.js. No dependencies and no live WeChat connection.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const levels=require('../src/levels'), r=require('../src/rules')
const {pose}=require('../src/glass')
assert.equal(levels.length,60)
assert.equal(r.amount([2,1,1],[1,1,1]),1)
assert.equal(r.amount([2,1,1],[]),2)
assert.equal(r.amount([1],[2]),0)
assert.equal(r.amount([1],[2,2,2,1]),0)
assert.equal(r.amount([1,1,1,1],[]),0)
assert.equal(r.amount([],[2]),0)
assert.equal(r.won([[1,1],[],[1,1]]),false)
const seen=new Set()
const paths=levels.map((level,index)=>{
  let board=level, count=level.length-2
  assert.equal(count,4+Math.floor(index/12))
  assert.equal(level.filter(x=>!x.length).length,2)
  assert(!seen.has(r.key(board)))
  seen.add(r.key(board))
  const colors=level.flat()
  for (let color=0;color<count;color++)assert.equal(colors.filter(i=>i===color).length,4)
  const solver=r.search(level,30000)
  let result
  do{result=solver(420)}while(!result.done)
  assert(result.path,'No solution for '+(index+1))
  for(const [i,j] of result.path) {
    const before=JSON.stringify(board)
    const n=r.amount(board[i],board[j])
    assert(n>0)
    for(const p of [0,.29,.5,.73,1]) {
      const output=pose({x:100,y:340},{x:300,y:515},board[i],board[j],{p,n,color:r.top(board[i])},.8,400)
      assert([output.angle,output.x,output.y,output.vol,output.targetVol].every(Number.isFinite))
      assert(output.vol>=0&&output.targetVol<=4)
    }
    const next=r.move(board,i,j)
    assert.equal(before,JSON.stringify(board))
    assert.equal(next[i].length,board[i].length-n)
    assert.equal(next[j].length,board[j].length+n)
    assert.deepEqual(next.flat().sort(),colors.slice().sort())
    board=next
  }
  assert(r.won(board))
  return result.path
})
console.log('Verified all '+paths.length+' levels and '+paths.flat().length+' pours without extra bottles.')

// Exercise game.js through touch callbacks at a portrait logical resolution.
// Mock calls validate control flow only. Rendering and audio still require a device.
let save=null,t=5000,tick,events={},played=[],names=[]
function noop(){}
function gradient(){return {addColorStop:noop}}
const ctx={createLinearGradient:gradient,createRadialGradient:gradient,
  fillText:text=>names.push(text)}
for (const fn of 'fillRect beginPath closePath fill stroke arc arcTo lineTo moveTo bezierCurveTo quadraticCurveTo save restore scale rotate translate clip drawImage setLineDash'.split(' '))ctx[fn]=noop
const root=path.resolve(__dirname,'..')
function asset(){
  return {width:911,height:1727,set src(file){assert(fs.existsSync(path.join(root,file)));this.file=file;if(this.onload)this.onload()},
    onError:noop,play(){played.push(this.file)},stop:noop}
}
global.wx={
  getWindowInfo:()=>({windowWidth:440,windowHeight:950,pixelRatio:2,safeArea:{top:40,bottom:918}}),
  getMenuButtonBoundingClientRect:()=>({bottom:80}),
  createCanvas:()=>({getContext:kind=>{assert.equal(kind,'2d');return ctx}}),
  createImage:asset, createInnerAudioContext:asset,
  getStorageSync:()=>save,setStorageSync:(key,data)=>{save=JSON.parse(JSON.stringify(data))}
}
for(const event of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Hide','Show','WindowResize'])global.wx['on'+event]=cb=>{events[event]=cb}
global.requestAnimationFrame=cb=>{tick=cb}
Date.now=()=>t
const skip=(n=1)=>{while(n--){names=[];t+=80;tick()}}
function tap(x,y) {
  const e={changedTouches:[{identifier:0,clientX:x,clientY:y}]}
  events.TouchStart(e);events.TouchEnd(e)
}
function bottle(id,count) {
  const n=Math.ceil(count/2),bottom=id>=n
  const pitch=Math.min(390/n,136),col=id-(bottom?n:0)
  const x=220+(col-((bottom?count-n:n)-1)*.5)*pitch
  tap(x,bottom?516:316)
}
require('../game')
events.Hide();skip();events.Show();events.WindowResize();skip()
tap(87,316);tap(220,316);skip()
assert.equal(save,null)
tap(220,316);tap(87,316);tap(87,516);skip(10)
assert.deepEqual(save.history,[[0,3]])
delete require.cache[require.resolve('../game')]
require('../game')
assert(names.includes('1 步'))
tap(64,701);skip()
assert.deepEqual(save.history,[])
for(let lv=0;lv<levels.length;lv++){
  for(let i=0;i<paths[lv].length;i++){
    const [a,b]=paths[lv][i],count=levels[lv].length
    if(i===0){tap(272,701);skip(2)}
    else bottle(a,count)
    bottle(b,count);skip(10)
    assert.equal(save.level,lv)
    assert.equal(save.history.length,i+1,'touch at level '+(lv+1)+' step '+(i+1))
    assert.deepEqual(save.history[i],[a,b])
  }
  skip(8)
  assert(names.includes(lv===59?'全部通关':'调色成功'))
  assert.equal(save.records[lv],paths[lv].length)
  assert.equal(save.unlocked,Math.min(60,lv+2))
  tap(220,578);skip()
}
assert(names.includes('选择关卡'))
assert.equal(played.filter(f=>f==='assets/win.wav').length,60)
console.log('WeChat API simulation passed: startup, lifecycle, restore, undo, hints, touch, progression and ending.')
