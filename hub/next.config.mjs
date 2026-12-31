export default {
 devIndicators:false,turbopack:{root:process.cwd()},serverExternalPackages:['@electric-sql/pglite','pg','sharp'],
 async rewrites(){return [{source:'/api/discord',destination:'/api/hub?discord=callback'},{source:'/api/media',destination:'/api/hub?media=yes'}]},
}
