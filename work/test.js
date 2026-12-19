const assert=require('node:assert/strict')
const {analyze}=require('./advanced')
const {specs,predict}=require('./model')
const {synthetic,stress}=require('./data')
assert.equal(specs.length,14)
assert.throws(()=>analyze([[1]]))
const seq=Array.from({length:12},(_,i)=>10*(i+1))
assert.equal(predict(seq,1,1),115)
assert.equal(predict(seq,2,1),110)
assert.equal(predict(seq,3,1),95)
assert.equal(predict(seq,4,1),680/6)
assert.equal(predict(seq,7,1),110.0048828125)
for(const h of [1,2]){
 assert.equal(predict(seq,9,h),120+10*h)
 assert.equal(predict(seq,10,h),10*h)
 for(let i=0;i<14;i++)assert(Math.abs(predict(seq.map(()=>42),i,h)-42)<1e-6)
 const z=analyze(Array.from({length:36},()=>[200,30]),h)
 assert.equal(z.scores[0].mase,null)
 for(const x of [...Array.from({length:5},(_,i)=>synthetic(i,21001)),...Array.from({length:3},(_,i)=>stress(i,21001))]){
 const a=analyze(x,h),b=analyze(x.map((r,t)=>r.map(v=>v+(t>=30?10000:0))),h)
 for(const key of ['tuning','ids','control','pick','w','scale'])assert.deepEqual(a[key],b[key])
 assert.deepEqual(a.test[0].values,b.test[0].values)
 assert.equal(a.test.length,7-h)
 assert.equal(a.test.at(-1).target,35)
 for(const r of a.test){
 assert.equal(r.target-r.origin,h)
 assert.equal(r.values[2],r.values[a.pick])
 assert(Math.abs(r.c-r.parts.reduce((s,v)=>s+v,0))<1e-7)
 }
 for(const i of [0,1,2,3,4,5,6,7,8,9,10,11,12]){
 const d=predict(x.map(r=>r.reduce((s,v)=>s+v,0)),i,h)
 const c=x[0].reduce((s,_,j)=>s+predict(x.map(r=>r[j]),i,h),0)
 if(x[0].length===6)assert(Math.abs(d-c)<1e-6)
 }
 }
}
console.log('OK: formulas, horizons, aggregation, control, test isolation')

for(let j=0;j<5;j++){
 const b={rows:synthetic(j,21001)}
 for(let n=12;n<=36;n++)for(const h of [1,2]){
 const x=b.rows.slice(-n),a=analyze(x,h),z=analyze(x.map((r,t)=>r.map(v=>v+(t>=a.end?1000:0))),h)
 assert.deepEqual(a.ids,z.ids);assert.equal(a.pick,z.pick);assert.equal(a.test.length,n-a.end-h+1)
 assert(a.next.values.every(Number.isFinite));assert.deepEqual(a.test[0].values,z.test[0].values)
 }
}
