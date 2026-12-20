const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 let t=await b.newPage(),s=await b.newPage({viewport:{width:360,height:740},hasTouch:true,isMobile:true})
 for(let p of [t,s]){
 p.setDefaultTimeout(9000)
 p.on('pageerror',err=>{console.error(err);process.exitCode=1})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto('https://g105-force.sirlma.workers.dev/')
 }
 const assert=require('node:assert/strict')
 const demo=t.frameLocator('iframe')
 await t.click('#preview')
 for(let i=1;i<=13;i++){
 await demo.getByText('다음 →').click()
 if(![6,12,13].includes(i)){
 await demo.locator('.concept img').first().waitFor()
 await demo.locator('.concept img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())))
 }
 }
 await demo.getByText('탐험 완료!').waitFor()
 await t.click('#closePreview')
 await t.click('#create')
 await s.fill('#code',await t.innerText('.code'))
 await s.fill('#nick','테스트')
 await s.click('form button')
 await s.waitForSelector('#body')
 await t.click('#preview')
 await demo.locator('select').selectOption('12')
 await demo.locator('#fire').click()
 await t.waitForTimeout(2800)
 assert.equal(await s.locator('.code').count(),1)
 assert.equal(await s.locator('#preview').count(),0)
 await t.click('#closePreview')
 assert.equal(await t.inputValue('select'),'0')
 console.log('Preview isolation OK')
 for(let k of Array.from({length:13},(_,i)=>i+1)){
 await t.selectOption('nav select',String(k))
 await s.getByText('STEP '+String(k+1).padStart(2,'0'),{exact:false}).first().waitFor()
 console.log(k,await s.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]))
 if(![6,12,13].includes(k)){
 await s.waitForSelector('.goal')
 assert.ok(await s.evaluate(()=>document.body.scrollWidth<=innerWidth))

 assert.equal(await s.locator(".concept img").count(),2)
 for(const page of [t,s])await page.locator(".concept img").evaluateAll(images=>Promise.all(images.map(img=>img.decode())))
 assert.equal(await s.locator(".lesson input,.lesson button,.lesson select").count(),0)
 assert.doesNotMatch(await s.innerText(".lesson"),/센서|실험|측정/)
 }
 if(k===6){
 await s.tap('#run')
 const cdp=await s.context().newCDPSession(s)
 const keys=await s.locator('.keys button').evaluateAll(nodes=>nodes.map((el,id)=>{
 const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,id}
 }))
 assert.ok(keys[1].y<740)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:keys.slice(0,2)})
 await s.waitForTimeout(350)
 assert.equal(await s.locator('.held').count(),2)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await s.locator('#run').waitFor({timeout:40000})
 console.log(await s.innerText('.pit'))
 await s.tap('#run')
 assert.match(await s.innerText('.stats'),/2\/3/)
 }
 if(k===12){await s.click('#fire');await s.waitForTimeout(2400);console.log(await s.innerText('.play'));await s.reload();await s.waitForSelector('#fire')}
 }
 console.log(await t.innerText('#list'))
 }finally{await b.close()}
})()
