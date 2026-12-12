const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const code=require('node:fs').readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
function run(body){
  const ctx=new Proxy({},{get:()=>()=>{}})
  const document={querySelector:()=>({getContext:()=>ctx})}
  vm.runInNewContext(code+'\ntoggle();draw();'+body,{document,window:{},requestAnimationFrame(){},assert})
}
test('minério acelera o tiro, reparo e escudo protegem',()=>run(`
  p.hp=5
  items=[1,2,3].map(type=>({...p,type}))
  keys.add('Space')
  step()
  assert.equal(p.delay,10)
  assert.equal(p.hp,9)
  fire({...p},0,0)
  step()
  assert.equal(p.hp,9)
  assert.equal(items.length,0)
`))
test('combate passa pelos dois chefes até a vitória',()=>run(`
  keys.add('Space')
  p.shield=5000
  let seen=new Set()
  for(let i=0;i<4800&&state==='playing';i++){
    step()
    seen.add(stage)
    if(i%60===0)draw()
  }
  assert.equal(seen.size,3)
  assert.equal(state,'won')
`))
test('derrota e reinício',()=>run(`
  p.hp=1
  fire({...p},0,0)
  step()
  assert.equal(state,'lost')
  toggle()
  assert.equal(p.hp,10)
  assert.equal(enemies.length,4)
`))
