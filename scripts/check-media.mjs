import { readFileSync, existsSync,statSync } from 'node:fs'
import assert from 'node:assert/strict'

const json=f=> JSON.parse(readFileSync(f,'utf8'))
const stories=json('src/journey.json')
const lines=[...Object.values(stories.intro),...Object.values(stories.tour)]
assert.equal(Object.keys(stories.intro).length,36)
assert.equal(Object.keys(stories.tour).length,11)
assert.equal(new Set(lines.map(c=>c.id)).size,lines.length)
for(const {hi,en,id,label} of lines) {
  assert.ok(hi&&en&&label, id+' missing text')
  assert.ok(!/[A-Za-z]/.test(hi+label)&&!/\p{Script=Devanagari}/u.test(en),id+' language mismatch')
}
for (const lang of ['en','hi']) {
  const lengths=json('media/'+lang+'/lengths.json')
  const n=Object.keys(lengths).length
  assert.equal(n,lines.length,lang+' recordings incomplete')
  for(const id of Object.keys(lengths)){assert.ok(lines.some(x=>x.id===id)&&lengths[id]>0&&statSync('media/'+lang+'/'+id+'.mp3').size>1000,lang+' '+id)}
  console.log(lang,n,'recordings;',lines.length,'localised stories')
}
const soundIds = new Set([...readFileSync('src/studio.js','utf8').matchAll(/(?:effect|url)\('([a-z]+)(?:\.mp3)?'\)/g)].map(m=>m[1]))
assert.equal(soundIds.size,4)
for (const key of soundIds) assert.ok(existsSync('media/'+key+'.mp3'),key)
for(const path of readFileSync('index.html','utf8').matchAll(/(?:href|src)="\.\/(assets\/[^"]+)"/g))assert.ok(existsSync(path[1]),path[1])
