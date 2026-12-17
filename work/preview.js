const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const {pathToFileURL}=require('url')
const path=require('path')
const file=pathToFileURL(path.resolve("outputs/星夜调色铺.html")).href
const executablePath=process.env.USERPROFILE+'/.cache/puppeteer/chrome-headless-shell/win64-146.0.7680.153/chrome-headless-shell-win64/chrome-headless-shell.exe'
const open=async()=>{
 const browser=await chromium.launch({executablePath,headless:true})
 const page=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true})
 page.on('pageerror',e=>console.log('ERROR',e))
 page.on('console',m=>{if(m.type()==='error')console.log('ERROR',m.text())})
 await page.goto(file)
 return {page,browser}
}
async function take(page,name,width,height) {
 await page.setViewportSize({width,height})
 await page.waitForTimeout(460)
 await page.screenshot({path:'work/'+name+'.png'})
}
if(require.main===module) (async()=>{
 const {page,browser}=await open()
 try{
 await take(page,'wide',1440,900)
 await take(page,'phone',390,844)
 await take(page,'small',320,568)
 await take(page,'square',900,920)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
module.exports={open,take,file,executablePath,chromium}
