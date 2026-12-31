import {test} from 'node:test'
import assert from 'node:assert/strict'
import {persistence} from './persistence.mjs'
test('independent instances share state and images and reject stale saves', async()=>{
  const rows=new Map()
  const store={
    getWithMetadata:async k=>structuredClone(rows.get(k)),
    get:async k=>rows.get(k)?.data,
    async set(k,data,condition) {
      const current=rows.get(k)
      if (current ? condition.onlyIfMatch!==current.etag : !condition.onlyIfNew) return {modified:false}
      rows.set(k,{data:structuredClone(data),etag:String(rows.size+Number(current?.etag||0)+1)})
      return {modified:true}
    },
    setJSON(...args){return this.set(...args)}
  }
  const first=persistence(store,s=>s), second=persistence(store,s=>s)
  const seed=()=>({users:[]})
  await first.transaction(seed,false,async()=>{})
  await assert.rejects(first.transaction(seed,true,async s=>{
    s.users.push('stale')
    await second.transaction(seed,true,async other=>other.users.push('saved'))
  }),/try again/)
  assert.deepEqual(await first.transaction(seed,false,async s=>s.users),['saved'])
  const id=await first.put(Buffer.from('demo'))
  assert.equal((await second.get(id)).toString(),'demo')
  assert.equal(await second.get('workspace'),null)
})
