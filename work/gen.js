const fs=require('fs'), r=require('../outputs/MoonMix/src/rules')
let seed=9345260
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const layout=[]
for (let z=0;z<60;z++) {
  let n=4+Math.floor(z/12), stage=z%12
  for (let attempt=0;attempt<4000;attempt++) {
    let b=[], digits=Array.from({length:n},(_,i)=>i)
    const pool = shuffle([...digits,...digits,...digits,...digits])
    // Reduce initial fragmentation in each chapter's opening puzzles.
    for(let i=0;i<n;i++) b.push(pool.slice(i*4,i*4+4))
    if(!z) b=[[0,0,1,2],[1,1,2,3],[2,2,3,0],[3,3,0,1]]
    if (b.some(r.pure))continue
    const breaks=b.reduce((s,a)=>s+a.filter((x,i)=>i&&a[i-1]!==x).length,0)
    let goal=Math.round(n*(2+Math.min(stage/9,1)))
    if (breaks!==goal)continue
    if(z) shuffle(b)
    b.splice(Math.ceil((n+2)/2),0,[])
    b.push([])
    if(layout.some(x=>r.key(x)===r.key(b)))continue
    let sol=r.search(b,1500)(20000)
    if(!sol.path || sol.path.length>breaks+n+4 || (stage>7 && sol.path.length<breaks+1)) continue
    layout.push(b)
    console.log(z+1,sol.count,sol.path.length,breaks, z?'':JSON.stringify(sol.path))
    break
  }
  if(layout.length<=z)throw Error('bad '+z)
}
fs.writeFileSync('outputs/MoonMix/src/levels.js', '// Original puzzles, base to rim. Every color occurs four times.\nmodule.exports = [\n'+layout.map(b=>'  '+JSON.stringify(b)).join(',\n')+'\n]\n')
