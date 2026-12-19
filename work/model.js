const avg=x=>x.reduce((s,v)=>s+v,0)/x.length
const windows=[2,3,6],alphas=[.2,.3,.5,.8]
const specs=[]
function add(family,param,fn){specs.push({family,param,fn})}
add('Последний месяц','',x=>x.at(-1))
for(const k of windows)add('Скользящее среднее','k='+k,x=>avg(x.slice(-k)))
add('Взвешенное среднее','1:2:3',x=>(x.at(-3)+2*x.at(-2)+3*x.at(-1))/6)
for(const a of alphas)add('Экспоненциальное сглаживание','α='+a,x=>x.reduce((s,v)=>s+a*(v-s)))
function slope(x){const n=x.length,m=avg(x);return x.reduce((s,y,i)=>s+(y-m)*(i-(n-1)/2),0)*12/n/(n*n-1)}
add('Линейный тренд','',x=>avg(x)+slope(x)*(x.length+1)/2)
add('Тот же месяц год назад','',x=>x.at(-12))
function holt(x,a,b){
 let level=x[0],trend=0
 for(const y of x.slice(1)){
  const prev=level
  level=a*y+(1-a)*(level+trend)
  trend=b*(level-prev)+(1-b)*trend
 }
 return level+trend
}
for(const [a,b] of [[.2,.1],[.6,.4]])add('Хольт','α='+a+' β='+b,x=>holt(x,a,b))
// Standardized ridge regression with an unpenalized intercept.
function ridge(x,lambda,annual=true){
 const n=x.length,m=avg(x),sd=Math.sqrt(avg(x.map(y=>(y-m)**2)))||1
 const vec=t=>[1,(t-(n-1)/2)/n,annual?Math.sin(t*Math.PI/6):0,annual?Math.cos(t*Math.PI/6):0,(x[t-1]-m)/sd]
 const M=Array.from({length:5},(_,i)=>Array.from({length:6},(_,j)=>i===j&&i?lambda:0))
 for(let t=1;t<n;t++){
 const v=vec(t);v.push((x[t]-m)/sd)
 for(let i=0;i<5;i++)for(let j=0;j<6;j++)M[i][j]+=v[i]*v[j]
 }
 for(let i=0;i<5;i++){
 const pivot=M[i][i]
 for(let j=i;j<6;j++)M[i][j]/=pivot
 for(let r=0;r<5;r++)if(r!==i){
 const z=M[r][i];for(let j=i;j<6;j++)M[r][j]-=z*M[i][j]
 }
 }
 return m+sd*vec(n).reduce((s,v,i)=>s+v*M[i][5],0)
}
add('Регрессия с признаками','λ=1',x=>ridge(x,1))
const caption=i=>[specs[i].family,specs[i].param].filter(Boolean).join(' · ').replaceAll('.',',')
const predict=(x,id,h)=>{const a=Math.max(0,specs[id].fn(x));return h===1?a:Math.max(0,specs[id].fn([...x,a]))}
if(typeof module!=='undefined')module.exports={avg,specs,caption,predict,ridge}
