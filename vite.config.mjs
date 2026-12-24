import {defineConfig} from 'vite'
import {fileURLToPath} from 'node:url'
import {createReadStream,statSync} from 'node:fs'
import {resolve,extname,sep} from 'node:path'
const mediaDir=fileURLToPath(new URL('./media/',import.meta.url))
function mediaMiddleware(req,res,next){
 const url=new URL(req.url,'http://localhost')
 if(!url.pathname.startsWith('/media/'))return next()
 let filename;try{filename=resolve(mediaDir,decodeURIComponent(url.pathname.slice(7)))}catch{return next()}
 if(!filename.startsWith(resolve(mediaDir)+sep))return next()
 let size;try{const st=statSync(filename);if(!st.isFile())return next();size=st.size}catch{res.statusCode=404;res.end();return}
 const type={'.mp3':'audio/mpeg','.json':'application/json','.txt':'text/plain'}[extname(filename)]||'application/octet-stream'
 res.setHeader('Content-Type',type);res.setHeader('Accept-Ranges','bytes')
 const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
 let start=0,end=size-1
 if(range){start=+range[1];end=range[2]?Math.min(+range[2],end):end;if(start>end){res.statusCode=416;res.setHeader('Content-Range','bytes */'+size);res.end();return}res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)}
 res.setHeader('Content-Length',end-start+1);if(req.method==='HEAD')return res.end();createReadStream(filename,{start,end}).pipe(res)
}
export default defineConfig({root:'src',base:'./',plugins:[{name:'solar-media',configureServer(s){s.middlewares.use(mediaMiddleware)},configurePreviewServer(s){s.middlewares.use(mediaMiddleware)}}],build:{outDir:'../site',emptyOutDir:true,modulePreload:false}})
