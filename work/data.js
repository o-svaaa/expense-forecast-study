const scenarios=['Стабильный бюджет','Рост расходов','Годовая сезонность','Крупные покупки','Смешанная динамика']
const categories=['Жильё','Продукты','Транспорт','Связь','Досуг','Прочее']
function synthetic(j,seed){
 let z=Math.imul(seed,2654435761)>>>0
 const rand=()=>((z=(Math.imul(1664525,z)+1013904223)>>>0)/4294967296)
 const phase=2*Math.PI*rand(),change=16+Math.floor(rand()*17)
 const rows=Array.from({length:36},(_,t)=>{
 const s=Math.sin(t*Math.PI/6+phase),p=rand(),v=8000+14000*rand()
 const a=[22000,14500,4300,900,5200,6000].map((x,i)=>x+[0,1050,450,0,1200,1500][i]*(2*rand()-1))
 if(j===1)a[1]+=245*t
 if(j===2){a[4]+=2900*s;a[5]+=1700*s}
 if(j===3&&p<.14)a[5]+=v

 if(j===4){a[1]+=200*t;a[4]+=3000*s;a[2]-=1400*s;if(p<.10)a[5]+=v;if(t>=change)a[0]+=3200}
 return a.map(Math.round)
 })
 return rows
}
const stressNames=['Мультипликативный цикл','Изменчивая амплитуда','Цикл 10 месяцев']
function stress(j,seed){
 let z=Math.imul(seed,2654435761)>>>0
 const phase=2*Math.PI*(((Math.imul(1664525,z)+1013904223)>>>0)/4294967296)
 return synthetic(0,seed).map((r,t)=>{
 const s=Math.sin(2*Math.PI*t/(j===2?10:12)+phase)
 if(j===0)r[1]=Math.round((r[1]+200*t)*(1+.25*s))
 else{
 const a=j===1?.7+.6*t/35:1
 r[4]+=Math.round(2900*a*s);r[5]+=Math.round(1700*a*s)
 }
 return r
 })
}

if(typeof module!=='undefined')module.exports={scenarios,categories,synthetic,stressNames,stress}

