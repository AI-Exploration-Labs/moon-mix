const fs=require('fs'),sr=22050,pi=Math.PI,omega=pi*2
function audio(name,duration,tracks) {
  const n=Math.ceil(sr*duration)
  const buf=Buffer.alloc(n*2+44)
  buf.write('RIFF');buf.writeUInt32LE(n*2+36,4);buf.write('WAVEfmt ',8)
  buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22)
  buf.writeUInt32LE(sr,24);buf.writeUInt32LE(sr*2,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34)
  buf.write('data',36);buf.writeUInt32LE(n*2,40)
  for(let i=0;i<n;i++){
    let y=0
    for(const [at,f,l,g,bend=0] of tracks) {
      const t=i/sr-at
      if(t<0||t>l)continue
      const w=omega*(f*t+bend*t*t*.5)
      y+=g*Math.min(t/.006,1)*Math.exp(-5*t/l)*Math.min(1,(l-t)*100)*(Math.sin(w)+.24*Math.sin(2.01*w)+.11*Math.sin(3.04*w))
    }
    buf.writeInt16LE(Math.round(y*25000),44+i*2)
  }
  fs.writeFileSync('outputs/MoonMix/assets/'+name+'.wav',buf)
}
audio('tap',.16,[[0,680,.14,.35,2400],[.014,1370,.14,.13]])
audio('no',.18,[[0,320,.18,.28,-450]])
audio('pour',.36,[[0,411,.16,.36,2990],[.048,380,.09,.23,4300],[.089,590,.12,.2,3900],[.151,470,.12,.3,5120],[.197,683,.14,.22,3580]])
audio('seal',.53,[[0,784,.39,.31],[.063,1175,.46,.24],[.132,1568,.37,.18]])
audio('win',1.25,[523.25,659.25,784,1046.5,1318.5,1568].map((f,i)=>[i*.097,f,.72,.25]))
