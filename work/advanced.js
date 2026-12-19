// Одна схема для всех рядов. Прогноз на второй месяц строится рекурсивно.
const engine=typeof module==='undefined'?{avg,specs,predict}:require('./model')
const sum=x=>x.reduce((s,v)=>s+v,0)
const rules=['Общая сумма','По категориям','Выбор по контролю','Регрессия (λ = 1)','Сглаживание (α = 0,3)','Прошлый месяц','Смесь','Выбор из 9 вариантов']
function analyze(rows,h=1){
 const {avg,specs,predict}=engine
 if((rows.length<12||rows.length>36)||![1,2].includes(h)||!rows[0].length||rows.some(r=>r.length!==rows[0].length||r.some(v=>!Number.isFinite(v)||v<0)))throw Error('Нужно от 12 до 36 месяцев с неотрицательными суммами')
 const n=rows.length,short=n<24,start=short?4:12,end=n===36?30:n>=24?n-4:n-3,mid=end-(n===36?6:n>=24?4:2)
 const active=short?[0,1,2,4,6,9]:specs.map((_,i)=>i)
 const x=[rows.map(sum),...rows[0].map((_,i)=>rows.map(r=>r[i]))]
 const choose=a=>a.findIndex(v=>v<=Math.min(...a)+1e-7)
 function period(start,end,fn){
  return Array.from({length:end-start-h+1},(_,i)=>fn(start+i))
 }
 function errors(series,start,end){
  return specs.map((_,k)=>!active.includes(k)?Infinity:avg(period(start,end,t=>Math.abs(predict(series.slice(0,t),k,h)-series[t+h-1]))))
 }
 const tuning=x.map(s=>errors(s,start,mid)),ids=tuning.map(choose)
 const basic=tuning.map(a=>choose(a.map((v,k)=>[0,1,2,3,4,5,7,8,9].includes(k)?v:Infinity)))
 function calc(t,which){
  const parts=x.map((s,i)=>predict(s.slice(0,t),which[i],h))
  return {target:t+h-1,origin:t-1,y:x[0][t+h-1]??null,d:parts[0],c:sum(parts.slice(1)),parts:parts.slice(1)}
 }
 const mix=(p,w)=>p.d*(1-w)+p.c*w
 function setup(which){
  const control=period(mid,end,t=>calc(t,which))
  const val=[0,.25,.5,.75,1].map(w=>avg(control.map(p=>Math.abs(mix(p,w)-p.y))))
  return {control,val,w:choose(val)/4,pick:choose([val[0],val[4]])}
 }
 const plan=setup(ids),base=setup(basic)
 function result(t){
  const p=calc(t,ids),s=x[0].slice(0,t)
  p.values=[p.d,p.c,mix(p,plan.pick),predict(s,13,h),predict(s,6,h),predict(s,0,h),mix(p,plan.w),mix(calc(t,basic),base.pick)]
  return p
 }
 const test=period(end,n,result)
 const scale=avg(x[0].slice(1,end).map((v,i)=>Math.abs(v-x[0][i])))
 const scores=rules.map((_,i)=>{
  const e=test.map(p=>p.values[i]-p.y),mae=avg(e.map(Math.abs))
  return {mae,rmse:Math.sqrt(avg(e.map(v=>v*v))),bias:avg(e),mase:scale>1e-10?mae/scale:null}
 })
 return {n,start,mid,end,active,h,ids,tuning,...plan,test,scores,scale,next:result(n),raw:errors(x[0],end,n)}
}
if(typeof module!=='undefined')module.exports={analyze,sum,rules}
