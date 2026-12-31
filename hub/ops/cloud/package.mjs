// Run from the isolated build directory with the Netlify tooling installed in its parent.
import {build} from 'esbuild'
import {cp,mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
const out='../runtime'
await mkdir(out+'/functions',{recursive:true})
await build({
  entryPoints:['ops/cloud/handler.mjs'],bundle:true,platform:'node',target:'node22',
  format:'cjs',outfile:out+'/server.cjs',external:['sharp'],
  define:Object.fromEntries(Object.entries({
    HUB_INTERACTIVE:'1',HUB_DEMO:'1',HUB_DISCORD_LOGIN:'1',HUB_DATA_DIR:'blobs',
    DISCORD_CLIENT_ID:'1577178615567753287'
  }).map(([key,value])=>['process.env.'+key,JSON.stringify(value)])),
  plugins:[{name:'cloud-storage',setup(b){
    b.onResolve({filter:/\/(store|media)$/},a=>{
      if(/^features\/(store|media)$/.test(resolve(a.resolveDir,a.path).slice(process.cwd().length+1)))
        return {path:resolve('ops/cloud/storage.mjs')}
    })
  }}]
})
await writeFile(out+'/functions/hub.mjs',`import server from '../server.cjs'
export default server.handle
export const config = {path:['/api/hub','/api/media','/api/discord']}
`)
await writeFile(out+'/netlify.toml',`[build]
publish = "public"
functions = "functions"
[functions]
node_bundler = "esbuild"
external_node_modules = ["sharp"]
included_files = ["node_modules/**"]
`)
await cp('public',out+'/public',{recursive:true})
await cp('.next/static',out+'/public/_next/static',{recursive:true})
for(const page of ['index','admin','404']) await cp('.next/server/pages/'+page+'.html',out+'/public/'+page+'.html')
