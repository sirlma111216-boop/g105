const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 let t=await b.newPage(),s=await b.newPage({viewport:{width:360,height:740},hasTouch:true,isMobile:true})
 for(let p of [t,s]){
 p.setDefaultTimeout(9000)
 p.on('pageerror',console.error)
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto('https://g105-force.sirlma.workers.dev/')
 }
 const assert=require('node:assert/strict')
 const demo=t.frameLocator('iframe')
 await t.click('#preview')
 for(let i=0;i<7;i++)await demo.getByText('다음 →').click()
 await demo.getByText('탐험 완료!').waitFor()
 await t.click('#closePreview')
 await t.click('#create')
 await s.fill('#code',await t.innerText('.code'))
 await s.fill('#nick','테스트')
 await s.click('form button')
 await s.waitForSelector('#body')
 await t.click('#preview')
 await demo.locator('select').selectOption('6')
 await demo.locator('#fire').click()
 await t.waitForTimeout(2800)
 assert.equal(await s.locator('.code').count(),1)
 assert.equal(await s.locator('#preview').count(),0)
 await t.click('#closePreview')
 assert.equal(await t.inputValue('select'),'0')
 console.log('Preview isolation OK')
 for(let k of [1,2,3,4,5,6,7]){
 await t.selectOption('select',String(k))
 await s.getByText('STEP 0'+(k+1),{exact:false}).first().waitFor()
 console.log(k,await s.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]))
 if(k===3){await s.click('#task button');await s.click('#task button:first-child');await s.waitForTimeout(1300)}
 if(k===6){await s.click('#fire');await s.waitForTimeout(2400);console.log(await s.innerText('.play'));await s.reload();await s.waitForSelector('#fire')}
 }
 console.log(await t.innerText('#list'))
 }finally{await b.close()}
})()
