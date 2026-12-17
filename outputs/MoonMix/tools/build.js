'use strict'
const fs=require('fs'),path=require('path')
const root=path.resolve(__dirname,'..')
const src=name=>fs.readFileSync(path.join(root,name),'utf8')
const audio=['tap','pour','no','seal','win']
const files={}
for(let file of ['title.png','shop.jpg','sky.jpg',...audio.map(id=>id+'.wav')]) {
  let mime=file.endsWith('wav')?'audio/wav':file.endsWith('png')?'image/png':'image/jpeg'
  files[file]='data:'+mime+';base64,'+fs.readFileSync(path.join(root,'assets',file)).toString('base64')
}
const mods=fs.readdirSync(path.join(root,'src')).filter(n=>n.endsWith('.js')).map(n=>
 JSON.stringify(n.slice(0,-3))+': function(require,module) {\n'+src('src/'+n)+'\n}'
)
const html='<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">'+
 '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">'+
 '<title>星夜调色铺 · 倒水解谜</title><style>'+
 'body{margin:0;background:#080c34;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);overflow:hidden}'+
 'canvas{position:fixed;inset:0;width:100%;height:100%;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none}</style></head>'+
 '<body><canvas id="board" aria-label="星夜调色铺。选一瓶药水，点空瓶或顶层同色的瓶子倒入。Z 撤销，H 提示，R 重玩。"></canvas>'+
 '<script>(()=>{"use strict";const files='+JSON.stringify(files)+';\nconst modules={'+mods.join(',\n')+'};\n'+
 'const cache={};function loadModule(name){const id=name.split("/").pop();if(!cache[id]){let m={exports:{}};cache[id]=m;modules[id](loadModule,m)}return cache[id].exports}\n'+
 src('tools/web.js')+'\n})();</script></body></html>'
const out=path.join(root,'..','星夜调色铺.html')
fs.writeFileSync(out,html)
console.log(out,fs.statSync(out).size)
