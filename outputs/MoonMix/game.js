'use strict'
// WeChat Mini Game entry point. This is the first canvas and is the screen.
const createGame = require('./src/play')
const screen = wx.createCanvas()
const ctx = screen.getContext('2d')
const key='moon-mix-save-1'
const art={}, sounds={}
let bounds,game,running=true, activeTouch=null
function size() {
  const info=wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
  const width=info.windowWidth, height=info.windowHeight
  const pixel=Math.min(info.pixelRatio || 1, 2.5)
  let safeTop=info.safeArea ? info.safeArea.top : info.statusBarHeight || 0
  if(wx.getMenuButtonBoundingClientRect) {
    try {
      const menu=wx.getMenuButtonBoundingClientRect()
      if(menu && menu.bottom>0)safeTop=Math.max(safeTop,menu.bottom+3)
    }catch(e){}
  }
  const safeBottom=info.safeArea ? Math.max(0,height-info.safeArea.bottom):0
  bounds={width,height,pixel,safeTop,safeBottom}
  screen.width=Math.round(width*pixel)
  screen.height=Math.round(height*pixel)
  if(game)game.resize()
}
function image(file,name){
  const img=wx.createImage()
  img.onload=()=>{art[name]=img}
  img.onerror=e=>console.warn(file,e)
  img.src='assets/'+file
}
size()
image('sky.jpg','sky')
if(bounds.width/bounds.height>=1.07)image('shop.jpg','shop')
image('title.png','title')
const host={
  metrics:()=>bounds,ctx,art,
  sound(id) {
    try {
      if(!sounds[id]){
        const sound=wx.createInnerAudioContext()
        sound.src='assets/'+id+'.wav'
        sound.onError(err=>console.warn('audio',err))
        sounds[id]=sound
      } else sounds[id].stop()
      sounds[id].play()
    }catch(err){}
  },
  read() {try{return wx.getStorageSync(key)}catch(err){return null}},
  save(data) {try{wx.setStorageSync(key,data)}catch(err){console.warn('storage',err)}}
}
game=createGame(host)
function touch(kind,e){
  const changed=e.changedTouches&&e.changedTouches.length?e.changedTouches:e.touches
  if(!changed||!changed.length)return
  if(kind==='down'){
    if(activeTouch!==null)return
    activeTouch=changed[0].identifier
  }
  let t=null
  for(let i=0;i<changed.length;i++)if(changed[i].identifier===activeTouch)t=changed[i]
  if(!t)return
  game.pointer(kind,t.clientX,t.clientY)
  if(kind==='up'||kind==='cancel') activeTouch=null
}
wx.onTouchStart(e=>touch('down',e))
wx.onTouchMove(e=>touch('move',e))
wx.onTouchEnd(e=>touch('up',e))
wx.onTouchCancel(()=>{activeTouch=null;game.pointer('cancel',0,0)})
if(wx.onWindowResize)wx.onWindowResize(()=>{
  size()
  if(bounds.width/bounds.height>=1.07 && !art.shop)image('shop.jpg','shop')
})
wx.onHide(()=>{running=false;activeTouch=null;game.pointer('cancel',0,0)})
wx.onShow(()=>{running=true})
let last=-100
function loop() {
  const now=Date.now()
  if(running && now-last>=28){game.frame(now);last=now}
  requestAnimationFrame(loop)
}
loop()
