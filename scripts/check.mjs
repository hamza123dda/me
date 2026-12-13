import assert from 'node:assert/strict'
const origin='http://127.0.0.1:3100'
let cookie=''
async function request(body,status){
const res=await fetch(origin+'/api/vault',{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify(body)})
assert.equal(res.status,status,body.op)
return res
}
assert.equal((await fetch(origin)).status,200)
await request({op:'check'},401)
const login=await request({op:'login',key:process.env.VAULT_KEY},200)
cookie=login.headers.get('set-cookie').split(';')[0]
const {data,version}=await (await request({op:'check'},200)).json()
assert.ok(Array.isArray(data))
await request({op:'save',data:[null],version},422)
await request({op:'logout'},200)
await request({op:'check'},401)
assert.equal((await fetch(origin+'/api/reminders')).status,401)
console.log('Production checks passed. Project count:',data.length)
