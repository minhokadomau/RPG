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
test('vespa dispara com o piloto e acerta o alvo',()=>run(`
  enemies=[enemy(2,wasp.x+49,wasp.y)]
  keys.add('Space')
  step()
  assert.ok(shots.some(b=>b.sting&&!b.hostile))
  keys.clear()
  for(let i=0;i<5;i++)step()
  assert.equal(enemies[0].hp,6)
`))
test('sentinela intercepta, recarrega e reinicia',()=>run(`
  fire({x:p.x+32,y:p.y},Math.PI,2)
  step()
  assert.equal(guard.cooldown,300)
  assert.equal(shots.length,0)
  fire({x:p.x+13,y:p.y},Math.PI,2)
  step()
  assert.equal(p.hp,9)
  reset()
  assert.equal(guard.cooldown,0)
`))
