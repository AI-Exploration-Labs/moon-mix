'use strict'
const hostCanvas=document.getElementById('board')
const ctx=hostCanvas.getContext('2d')
const key='moon-mix-save-1'
const art={},sounds={}
let bounds,game,active=null
function resize(){
  const width=window.innerWidth,height=window.innerHeight,pixel=Math.min(window.devicePixelRatio||1,2.5)
  const css=getComputedStyle(document.body)
  bounds={width,height,pixel,safeTop:parseFloat(css.paddingTop)||0,safeBottom:parseFloat(css.paddingBottom)||0}
  hostCanvas.width=Math.round(width*pixel)
  hostCanvas.height=Math.round(height*pixel)
  if(game)game.resize()
}
function preload(name,file) {
  const img=new Image()
  img.onload=()=>{art[name]=img}
  img.src=files[file]
}
resize()
preload('shop','shop.jpg');preload('sky','sky.jpg');preload('title','title.png')
const host={
  metrics:()=>bounds,ctx,art,
  sound(id) {
    try{
      if(!sounds[id])sounds[id]=new Audio(files[id+'.wav'])
      sounds[id].currentTime=0
      const sound=sounds[id].play()
      if(sound)sound.catch(()=>{})
    }catch(e){}
  },
  read(){ try{return JSON.parse(localStorage.getItem(key))}catch(e){return null}},
  save(data){try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}}
}
game=loadModule('play')(host)
function send(type,e){
  if(type==='down'){
    if(active!==null||e.button!==0)return
    active=e.pointerId
    hostCanvas.setPointerCapture(active)
  }
  if(active!==null && active!==e.pointerId)return
  const hit=game.pointer(type,e.clientX,e.clientY)
  if(type==='move')hostCanvas.style.cursor=hit?'pointer':'default'
  if(type==='up'||type==='cancel')active=null
}
for (const type of ['down','move','up','cancel'])hostCanvas.addEventListener('pointer'+type,e=>send(type,e))
window.addEventListener('resize',resize)
window.addEventListener('blur',()=>{active=null;game.pointer('cancel',0,0)})
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  const id=({z:'undo',h:'hint',r:'restart',Escape:'close'})[e.key]
  if(id)game.action(id)
})
let last=-100
function loop(time) {
  if(time-last>=14 && !document.hidden){game.frame(time);last=time}
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
