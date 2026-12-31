// Store the modules together so an action cannot commit half of a vote or session.
import {randomUUID} from 'node:crypto'
export function persistence(store, initialize) {
  const key = 'workspace'
  async function transaction(seed, write, run) {
    const row = await store.getWithMetadata(key, {type:'json'})
    const state = row?.data ?? initialize(seed())
    const result = await run(state)
    if (write || !row) {
      const {modified} = await store.setJSON(key, state,
        row ? {onlyIfMatch:row.etag} : {onlyIfNew:true})
      // Mutations can have side effects. Never replay them automatically.
      if (!modified) {
        if (!write) return transaction(seed, false, run)
        throw Error('The town changed. Please try again.')
      }
    }
    return result
  }
  async function put(bytes) {
    const id = randomUUID()
    const {modified} = await store.set('images/'+id,bytes,{onlyIfNew:true})
    if (!modified) throw Error('Image unavailable.')
    return id
  }
  async function get(id) {
    if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return null
    const bytes = await store.get('images/'+id,{type:'arrayBuffer'})
    return bytes && Buffer.from(bytes)
  }
  return {transaction,put,get}
}
