function race(box){
 box.classList.add('ice')
 let level=1,total=0
 function round(){
 box.innerHTML=`<div class="snow"><div class="track"></div><div class="meter"></div><div class="flash"></div></div>
 <div class="pit"><div class="stats row"></div><div class="brief"></div>
 <div class="keys"><button data-key="ArrowLeft" aria-label="왼쪽">◀</button><button data-key="Space">브레이크</button><button data-key="ArrowRight" aria-label="오른쪽">▶</button></div>
 <button class="sun" id="run">썰매 출발</button></div>`
 const find=q=>box.querySelector(q),track=find('.track'),run=find('#run'),stats=find('.stats'),brief=find('.brief'),meter=find('.meter'),flash=find('.flash')
 const keys=new Set(),controls=[...box.querySelectorAll('[data-key]')]
 let x=180,vx=0,y=0,v=175,chain=0,gems=0,points=0,hits=0,clock=0,active=false,last,expires=0,previous
 const finish=3000+level*500,goalX=[0,180,255,105][level],items=[]
 function art(n,w){
 let el=document.createElement('i')
 el.style.cssText='width:'+w/3.6+'%;background-position:'+n%2*100+'% '+Math.floor(n/2)*100+'%'
 track.append(el);return el
 }
 const target=art(3,142)
 for(let i=0;i<13+level*3;i++){
 let lane=Math.round(1+Math.sin(i*(.69+level*.08)+level-1))
 let d=260+i*(finish-900)/(12+level*3)
 function add(j,bad){items.push({el:art(bad?2:1,bad?57:34),bad,d,x:85+95*j})}
 add(lane,false)
 if(i>0&&i%4!==1)add((lane+1+i%2)%3,true)
 if(level===3&&i%5===3)add((lane+2-i%2)%3,true)
 }
 const sled=art(0,74)
 sled.style.zIndex=2
 function place(el,a,b){
 el.style.left=a/3.6+'%';el.style.top=(118+b-y)/5.4+'%'
 }
 function draw(){
 track.style.backgroundPositionY=-y/5.4+'cqh'
 place(sled,x,y);sled.style.transform='translate(-50%,-50%) rotate('+(-vx/8)+'deg)'
 place(target,goalX,finish)
 for(let it of items)if(!it.gone&&it.d-y<510)place(it.el,it.x,it.d)
 const summary='<b>코스 '+level+'/3</b><strong>'+ (total+points)+'점</strong><b>'+chain+' 연속</b>'
 if(previous!==summary){stats.innerHTML=summary;previous=summary}
 const dist=(finish-y)/10,stop=v*v/((dist>45?2*(brake-hill):2*brake)*10)
 meter.textContent=Math.round(v*.36)+' km/h　'+(dist>45?'과녁까지 '+Math.round(dist)+'m':(dist>=0?'남은 '+dist.toFixed(1)+'m':'통과')+' · 제동 '+stop.toFixed(1)+'m')
 if(clock>expires)flash.textContent=''
 }
 function notify(msg){flash.textContent=msg;expires=clock+.72}
 const hill=74+level*12,brake=315-level*21
 function clearKeys(){keys.clear();controls.forEach(c=>c.classList.remove('held'))}
 function press(key,on){
 const c=controls.find(c=>c.dataset.key===key)
 if(!c||!active)return
 if(on)keys.add(key);else keys.delete(key)
 c.classList.toggle('held',on)
 }
 controls.forEach(c=>{
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);press(c.dataset.key,true)}
 c.onlostpointercapture=c.onpointercancel=c.onpointerup=()=>press(c.dataset.key,false)
 c.oncontextmenu=e=>e.preventDefault()
 })
 const events=new AbortController()
 function keyboard(e){
 if(!track.isConnected||!active||!['Space','ArrowLeft','ArrowRight'].includes(e.code))return
 e.preventDefault();press(e.code,e.type==='keydown')
 }
 function finishRun(){
 active=false;clearKeys();events.abort()
 let miss=Math.hypot(x-goalX,finish-y),bonus=miss<22?900:miss<65?550:miss<110?200:0
 total+=points+bonus;points=0;draw();record(total)
 tone(bonus?880:245)
 flash.textContent=bonus?'과녁 +'+bonus:'별 '+gems+'개'
 const result=miss<22?'정중앙 명중!':bonus?'착지 성공!':y<finish-60?'조금 일찍 멈췄어요':y>finish+60?'과녁을 지나쳤어요':'옆으로 빗나갔어요'
 brief.innerHTML='<b>'+result+'</b><br>별 '+gems+'개 · 충돌 '+hits+'회 · 누적 '+total+'점<br>'+(y<finish-60?'조금 더 미끄러진 뒤 제동해 보세요.':'같은 속력이라면 마찰력이 클수록 짧은 거리에서 멈춰요.')
 run.hidden=false;run.textContent=level===3?'다시 도전':'다음 코스 →'
 run.onclick=()=>{if(level===3){total=0;level=1}else level++;round()}
 }
 function update(dt){
 clock+=dt
 const braking=keys.has('Space'),dir=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
 const flat=y>=finish-450
 const grip=braking?9:2.1-level*.27
 vx+=(dir*205-vx)*grip*dt
 x=Math.max(61,Math.min(299,x+vx*dt))
 v=Math.max(flat?0:90,Math.min(310+level*38,v+((flat?0:hill)-(braking?brake:13))*dt))
 y+=v*dt
 if(flat&&brief.dataset.mode!=='flat'){
 brief.dataset.mode='flat';tone(610);brief.innerHTML='<b>평지 · 과녁에 멈춰요!</b> 남은 거리와 제동 거리가 비슷할 때 브레이크를 꾹 누르세요.'
 }
 for(let it of items){
 if(it.gone)continue
 const gap=it.d-y
 if(gap< -50){it.gone=true;it.el.remove();if(!it.bad)chain=0;continue}
 if(Math.hypot((it.x-x)*1.23,gap)>(it.bad?46:41))continue
 it.gone=true
 it.el.animate([{opacity:1},{opacity:0,scale:2,rotate:'90deg'}],300).finished.then(()=>it.el.remove())
 if(it.bad){
 chain=0;hits++;v*=.52;vx=(x>=it.x?1:-1)*195
 notify('충돌! 콤보 종료');tone(110)
 track.animate([{translate:'-6px'},{translate:'6px'},{translate:'0px'}],180)
 }else{
 gems++;chain++
 let gain=30+Math.min(chain,5)*10
 points+=gain;notify(chain+' 연속 +'+gain);tone(450+Math.min(chain,10)*55)
 }
 }
 }
 function frame(now){
 if(!track.isConnected){events.abort();return}
 let dt=Math.min((now-last)/1000,.06);last=now
 while(dt>0){let tick=Math.min(dt,.01);update(tick);dt-=tick}
 draw()
 if(y>finish+145||v===0)finishRun()
 else requestAnimationFrame(frame)
 }
 brief.innerHTML='<b>'+['','별빛 계곡','서리 협곡','극한 빙하'][level]+'</b> · 별을 잇고 바위를 피한 뒤 과녁에 멈춰요. 브레이크를 누르면 마찰이 커져 덜 미끄러져요.'
 draw()
 run.onclick=()=>{
 active=true;run.hidden=true;tone(520)
 box.scrollIntoView({block:'center'})
 for(const type of ['keydown','keyup'])window.addEventListener(type,keyboard,{signal:events.signal})
 window.addEventListener('blur',clearKeys,{signal:events.signal})
 brief.innerHTML='<b>내리막</b> · 좌우로 조종하고 급커브에서 브레이크를 짧게!<br>키보드 ← → · 스페이스로 제동'
 last=performance.now();requestAnimationFrame(frame)
 }
 }
 round()
}
