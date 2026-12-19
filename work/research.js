const fs=require('fs'),{analyze,rules}=require('./advanced'),{avg,caption,specs}=require('./model')
const {scenarios,categories,synthetic,stress,stressNames}=require('./data')
const names=[...scenarios,...stressNames]
const date=t=>(2023+Math.floor(t/12))+'-'+String(t%12+1).padStart(2,'0')
const csv=(n,rows)=>fs.writeFileSync('work/'+n+'.csv','\ufeff'+rows.map(r=>r.join(';')).join('\n'))
const raw=[['Сценарий','Seed','Месяц',...categories]]
const lines=[['Сценарий','Seed','Шаг','Выбор','Вес категорий','Масштаб',...['mae','mase','rmse','bias'].flatMap(k=>rules.map(n=>k+' '+n)),...specs.map((_,i)=>caption(i))]]
const cases=names.map((name,j)=>Array.from({length:60},(_,i)=>{
 const seed=21001+i
 const rows=j<5?synthetic(j,seed):stress(j-5,seed)
 rows.forEach((r,t)=>raw.push([name,seed,date(t),...r]))
 return [1,2].map(h=>{
 const r=analyze(rows,h)
 lines.push([name,seed,h,rules[r.pick],r.w,r.scale,...['mae','mase','rmse','bias'].flatMap(k=>r.scores.map(s=>s[k])),...r.raw])
 return r
 })
}))
function group(arr){
 const means=fn=>fn(arr[0]).map((_,i)=>avg(arr.map(r=>fn(r)[i])))
 return {mae:means(r=>r.scores.map(s=>s.mae)),mase:means(r=>r.scores.map(s=>s.mase)),raw:means(r=>r.raw),tune:means(r=>[r.tuning[0][r.ids[0]],r.tuning[0][13]]),pickC:arr.filter(r=>r.pick===1).length,
 wins:arr.filter(r=>r.scores[1].mae<r.scores[0].mae-1e-7).length,
 losses:arr.filter(r=>r.scores[0].mae<r.scores[1].mae-1e-7).length,
 correct:arr.filter(r=>r.scores[r.pick].mae<r.scores[1-r.pick].mae-1e-7).length,
 worse:arr.filter(r=>r.scores[r.pick].mae>r.scores[1-r.pick].mae+1e-7).length}
}
function interval(blocks){
 let z=80421
 const boot=Array.from({length:10000},()=>{
 let s=0
 for(let i=0;i<60;i++){
 z=(Math.imul(z,1664525)+1013904223)>>>0
 s+=blocks[Math.floor(60*z/4294967296)]
 }
 return s/60
 }).sort((a,b)=>a-b)
 return [avg(blocks),boot[249],boot[9749]]
}
const report=[0,1].map(h=>{
 const groups=cases.map(g=>g.map(row=>row[h]))
 const main=groups.slice(0,5)
 const pairs=[[1,0],[2,1],[2,0],[0,3],[0,4],[6,1],[6,2],[2,7]].map(([i,j])=>[i,j,...['mae','mase'].flatMap(k=>interval(main[0].map((_,b)=>avg(main.map(g=>g[b].scores[i][k]-g[b].scores[j][k])))))])
 return {avg:group(main.flat()),groups:groups.map(group),pairs}
})
csv('series',raw);csv('results',lines)
fs.writeFileSync('work/examples.json',JSON.stringify(cases.map(g=>g[0]),null,2))
fs.writeFileSync('work/summary.json',JSON.stringify({names,rules,labels:specs.map((_,i)=>caption(i)),report},null,2))
for(const o of report){
 console.log(o.avg.mae.map(x=>x.toFixed(2)),o.avg.mase.map(x=>x.toFixed(3)),o.avg.tune)
 for(const g of o.groups)console.log(g.mae.map(Math.round).join(' '),g.pickC,g.wins,g.losses,g.correct,g.worse)
 console.log(o.pairs.map(row=>row.map(x=>+x.toFixed(3)).join(' ')).join('\n'))
}
require('./study')({cases,interval})
