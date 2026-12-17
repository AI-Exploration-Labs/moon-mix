const path=require('path'),fs=require('fs')
const {open,take}=require('./preview')
;(async()=>{
  const {page,browser}=await open()
  try{
  let file=fs.readFileSync('outputs/星夜调色铺.html','utf8')
  let idx=file.indexOf('const hostCanvas=')
  let wxshim=String.raw`
  const require=loadModule
  const events={}
  const can=document.getElementById('board')
  const wx={createCanvas(){return can},createImage(){
    const img=new Image()
    return {set src(s){img.src=files[s.slice(7)]},set onload(fn){img.onload=()=>{fn();artFix()}},set onerror(fn){img.onerror=fn},img}
  },getWindowInfo(){
     return {windowWidth:innerWidth,windowHeight:innerHeight,pixelRatio:2,safeArea:{bottom:innerHeight-27,top:45}}
  },getMenuButtonBoundingClientRect(){return {bottom:innerHeight<720?61:91}},
    getStorageSync(){return null},setStorageSync(){},
    createInnerAudioContext(){return {onError(){},stop(){},play(){}}}}
  function artFix(){for(const key of Object.keys(art))if(art[key].img)art[key]=art[key].img}
  for (const event of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Show','Hide','WindowResize'])wx['on'+event]=fn=>events[event]=fn
  addEventListener('resize',()=>events.WindowResize())
  addEventListener('pointerdown',e=>events.TouchStart({changedTouches:[e]}))
  addEventListener('pointerup',e=>events.TouchEnd({changedTouches:[e]}))
  `
  let html=file.slice(0,idx)+wxshim+fs.readFileSync('outputs/MoonMix/game.js','utf8')+'\n})();</script></body></html>'
  fs.writeFileSync('work/wxShim.html',html)
  await page.setViewportSize({width:390,height:844})
  await page.goto(require('url').pathToFileURL(path.resolve('work/wxShim.html')).href)
  await take(page,'wxPortrait',390,844)
  await take(page,'wxShort',375,667)
  await page.touchscreen.tap(230,492);await take(page,'wxHint',375,667)
  }finally{await browser.close()}
})()
