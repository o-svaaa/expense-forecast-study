const {avg,ridge,predict}=require('./model'),{analyze,sum}=require('./advanced')
const {synthetic,stress}=require('./data')
function smooth(x,phi,season){
 const m=season?12:1,base=avg(x.slice(0,m)),s=x.slice(0,m).map(y=>y-base)
 let l=base,b=0
 for(let t=m;t<x.length;t++){
 const z=season?s[t%m]:0,trend=l+phi*b
 const next=.6*(x[t]-z)+.4*trend
 b=.4*(next-l)+.6*phi*b
 if(season)s[t%m]=.2*(x[t]-trend)+.8*z
 l=next
 }
 return Math.max(0,l+phi*b+(season?s[x.length%m]:0))
}
function run({cases,interval}){
 const all=cases.map((group,j)=>group.map((pair,i)=>{
 const rows=j<5?synthetic(j,21001+i):stress(j-5,21001+i)
 return pair.map((r,k)=>{
 const x=rows.map(sum)
 const fixed=[y=>predict(y,12,1),y=>smooth(y,.85,false),y=>smooth(y,1,true),y=>Math.max(0,ridge(y,1,false)),y=>predict(y,13,1)].map(fn=>avg(r.test.map(p=>{
 const a=x.slice(0,p.origin+1),f=fn(a)
 return Math.abs((k?fn([...a,f]):f)-p.y)
 })))
 const short=[12,24,36].map(n=>{
 const z=n===36?r:analyze(rows.slice(-n),k+1)
 const last=z.test.slice(-(3-k))
 return {mae:z.scores[2].mae,matched:[0,1,2,5].map(i=>avg(last.map(t=>Math.abs(t.values[i]-t.y)))),next:z.next.values[2]}
 })
 return {fixed,short}
 })
 }))
 const summary=[0,1].map(k=>{
 const main=all.slice(0,5).flat().map(x=>x[k])
 const fixed=[main,...all.map(g=>g.map(x=>x[k]))].map(g=>g[0].fixed.map((_,i)=>avg(g.map(r=>r.fixed[i]))))
 const matched=[main,...all.map(g=>g.map(x=>x[k]))].map(g=>[0,1,2].map(n=>g[0].short[n].matched.map((_,i)=>avg(g.map(x=>x.short[n].matched[i])))))
 const blocks=cases[0].map((_,b)=>avg(cases.slice(0,5).map(g=>{
 const r=g[b][k],d=r.scores[1-r.pick].mae-r.scores[r.pick].mae
 return Math.abs(d)<1e-7?.5:d>0?1:0
 })))
 const lengthCI=interval(all[0].map((_,b)=>avg(all.slice(0,5).map(g=>g[b][k].short[0].matched[2]-g[b][k].short[2].matched[2]))))
 return {fixed,matched,hit:interval(blocks),lengthCI}
 })
 require('fs').writeFileSync('work/study.json',JSON.stringify({summary,all}))
}
module.exports=run
