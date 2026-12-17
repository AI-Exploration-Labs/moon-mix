'use strict'
// Each array is ordered base to rim. A move always pours the whole top run
// up to the target's remaining capacity.
const CAP = 4
const top = a => a[a.length - 1]
const pure = a => a.length === CAP && a.every(c => c === a[0])
const won = board => board.every(a => !a.length || pure(a))
const run = a => {
  let i = a.length
  while (i && a[i-1] === top(a)) i--
  return a.length - i
}

function amount(a,b) {
  if (!a || !b || a === b || !a.length || b.length === CAP || pure(a)) return 0
  if (b.length && top(a) !== top(b)) return 0
  return Math.min(CAP-b.length, run(a))
}
function move(board, i, j) {
  const n = amount(board[i],board[j])
  if (!n) return null
  const next = board.slice()
  next[i] = board[i].slice(0,-n)
  next[j] = board[j].concat(board[i].slice(-n))
  return next
}
function key(board) {
  return board.map(a => a.join('')).sort().join('.')
}

// Best-looking merges first. Search one representative of each equivalent
// arrangement, including symmetric empty bottles. Yield periodically so the
// app can still draw on a phone. No claim of shortest solution is made.
function search(start, limit) {
  const seen = new Set()
  const stack = [{b:start}]
  let count = 0
  function candidates(b) {
    const list = [], used = new Set()
    const empty = b.findIndex(a => !a.length)
    for (let i=0; i<b.length; i++) {
      const a=b[i]
      if (!a.length || pure(a) || used.has(a.join(''))) continue
      used.add(a.join(''))
      const r=run(a)
      for (let j=0;j<b.length;j++) {
        const t=b[j]
        if (!t.length && (j!==empty || r===a.length)) continue
        const n=amount(a,t)
        if (!n) continue
        const score = (t.length ? 12 : 0) + (n===r ? 5 : -9) +
          (n===a.length ? 5 : 0) + (n+t.length===CAP && run(t)===t.length ? 20:0) +
          (run(t)===t.length ? 3:0) + n
        list.push({i,j,score})
      }
    }
    return list.sort((a,b)=>b.score-a.score)
  }
  return function step(budget) {
    while (stack.length && budget-- > 0) {
      const f=top(stack)
      if (!f.list) {
        if (won(f.b)) return {done:true, path:stack.slice(1).map(t=>t.action), count}
        const k=key(f.b)
        if (seen.has(k)) {stack.pop(); continue}
        if (++count > limit) return {done:true,limited:true,count}
        seen.add(k)
        f.list=candidates(f.b)
        f.index=0
      }
      if (f.index===f.list.length) {stack.pop();continue}
      const {i,j}=f.list[f.index++]
      stack.push({b:move(f.b,i,j),action:[i,j]})
    }
    return {done:!stack.length,count}
  }
}
module.exports = {CAP,top,pure,won,run,amount,move,key,search}
