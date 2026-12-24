// Content-address the published experience and audio, independent of machine and timestamps.
import {createHash} from 'node:crypto'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
const h=createHash('sha256')
function visit(dir){for(const e of readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en'))){const p=dir+'/'+e.name;if(p==='src/release.js'||p==='src/public/release.json')continue;if(e.isDirectory())visit(p);else if(e.isFile()){h.update(p+'\0');h.update(readFileSync(p))}}}
visit('src');visit('media')
const release=h.digest('hex').slice(0,16)
writeFileSync('src/release.js',"export const RELEASE='"+release+"'\n")
writeFileSync('src/public/release.json',JSON.stringify({release})+'\n')
