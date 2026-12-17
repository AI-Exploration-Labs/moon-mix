const {open,file}=require('./preview')
const {move,won,search}=require('../outputs/MoonMix/src/rules')
const levels=require('../outputs/MoonMix/src/levels')
const assert=require('assert')
;(async()=>{
 const {page:p,browser}=await open()
 let errors=[]
 p.on('pageerror',e=>errors.push(e))
 const shot=async n=>p.screenshot({path:'work/'+n+'.png'})
 const wait=ms=>p.waitForTimeout(ms)
 const tap=async(x,y)=>{await p.touchscreen.tap(x,y);await wait(70)}
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('moon-mix-save-1')))
 try{
  await p.setViewportSize({width:390,height:844})
  await wait(280)
  await tap(240,624)
  await shot('hint')
  await tap(80,431)
  await wait(140)
  await shot('pour')
  await wait(640)
  assert.deepEqual((await save()).history,[[0,3]])
  await p.reload();await wait(350)
  await shot('restored')
  await tap(56,626)
  assert.equal((await save()).history.length,0)
  await tap(355,142);await shot('settings')
  await tap(285,534)
  await tap(285,486)
  assert.equal((await save()).marks,true)
  assert.equal((await save()).sound,false)
  await tap(325,264)
  await shot('markers')
  await tap(32,144)
  await shot('levels')
  await tap(332,251)
  await tap(333,627);await shot('extra')
  assert.equal((await save()).extra,true)
  await tap(143,626)
  assert.equal((await save()).extra,false)
  await p.setViewportSize({width:1440,height:900})
  await wait(200)
  const coords=i=>[548+172*(i%3),i<3?298:582]
  const path=search(levels[0],5000)(50000).path
  let step=0
  for(const [a,b] of path) {
    if(step===0){
      await p.mouse.move(...coords(a));await p.mouse.down()
      await p.mouse.move(...coords(b),{steps:6});await p.mouse.up()
    } else{
      await tap(...coords(a));await tap(...coords(b))
    }
    await p.waitForFunction(n=>JSON.parse(localStorage.getItem('moon-mix-save-1')).history.length===n,++step,{timeout:3000})
    console.log('move ok',step)
    if(step===6)await shot('mid')
  }
  await wait(950);await shot('won')
  assert.equal((await save()).unlocked,2)
  await tap(725,551)
  assert.equal((await save()).level,1)
  await tap(550,280);await tap(550,560);await wait(830)
  await tap(643,810);await shot('restart')
  await tap(797,515);assert.equal((await save()).history.length,0)
  await p.evaluate(()=>{
    let records={};for(let i=0;i<59;i++)records[i]=35
    localStorage.setItem('moon-mix-save-1',JSON.stringify({records,level:59,marks:true,extra:true}))
  })
  await p.setViewportSize({width:375,height:667});await p.reload();await wait(400)
  await shot('advanced');await tap(230,492);await shot('advancedHint')
  await p.setViewportSize({width:1280,height:720});await wait(250);await shot('advancedWide')
  assert.equal(errors.length,0)
  console.log('UI assertions passed')
 }catch(e){console.error(e);await shot('failure');console.log(await save());process.exitCode=1}
 finally{await browser.close()}
})()

