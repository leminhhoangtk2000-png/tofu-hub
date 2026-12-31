import hub from '../../pages/api/hub'
import {revision} from './storage.mjs'
export async function handle(request, context) {
  const url = new URL(request.url)
  const headers = new Headers({'Cache-Control':'private, no-store'})
  const query = Object.fromEntries(url.searchParams)
  if (url.origin !== process.env.HUB_PUBLIC_URL) return new Response(null,{status:403,headers})
  if(url.pathname==='/api/discord') query.discord='callback'
  else if(url.pathname==='/api/media') query.media='yes'
  else if(url.pathname!=='/api/hub') return new Response(null,{status:404,headers})
  if(query.live==='stream') return new Response(null,{status:405,headers})
  const version = request.method==='GET' && !query.discord && !query.media ? await revision() : null
  if(version && query.live==='version') return Response.json({revision:version},{headers})
  const inputHeaders = Object.fromEntries(request.headers)
  inputHeaders.host=url.host
  delete inputHeaders['cf-connecting-ip']
  let body
  if(request.method==='POST'){
    try {body=await request.json()} catch {return new Response(null,{status:400,headers})}
  }
  const cookies = Object.fromEntries((request.headers.get('cookie')||'').split(';').map(piece=>{
    const split=piece.indexOf('=')
    return [piece.slice(0,split).trim(),piece.slice(split+1)]
  }))
  let status=200, payload=null
  const res={
    headersSent:false,
    setHeader(k,v){headers.delete(k); for(const item of [v].flat()) headers.append(k,item)},
    status(code){status=code;return this},
    end(data=null){this.headersSent=true;payload=data},
    json(data){
      if(version && data?.revision) data.revision=version
      this.setHeader('Content-Type','application/json')
      this.end(JSON.stringify(data))
    },
    redirect(code,path){this.setHeader('Location',path);this.status(code).end()}
  }
  await hub({method:request.method,headers:inputHeaders,query,cookies,body,socket:{remoteAddress:context.ip}},res)
  return new Response(payload,{headers,status})
}
