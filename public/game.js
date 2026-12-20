let sound
function tone(freq){
 try{sound??=new AudioContext();sound.resume()
 const o=sound.createOscillator(),g=sound.createGain()
 o.frequency.value=freq;o.connect(g);g.connect(sound.destination)
 g.gain.setValueAtTime(.07,sound.currentTime);g.gain.exponentialRampToValueAtTime(.001,sound.currentTime+.19)
 o.start();o.stop(sound.currentTime+.2)}catch{}
}
function sprite(stage,n,x,y,w){
 stage.insertAdjacentHTML('beforeend',icon(n))
 let el=stage.lastChild
 el.style.width=w/10+'%'
 el.pos=(x,y)=>{el.style.left=x/10+'%';el.style.top=y/5+'%'}
 el.pos(x,y);return el
}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function race(box){
 let deck=shuffle([
 ['오른쪽으로 미끄러지는 상자에 작용하는 마찰력은?','왼쪽','오른쪽','미끄러지는 방향과 반대예요.'],
 ['눈길에서 타이어 체인을 쓰면 마찰은?','커져요','작아져요','바퀴가 헛도는 것을 막아요.'],
 ['같은 상자에 책을 더 담으면 움직이기 시작할 때 필요한 힘은?','커져요','작아져요','바닥을 더 세게 눌러요.'],
 ['미끄럼틀을 더 잘 내려가려면?','매끈하게','거칠게','마찰을 줄여야 해요.'],
 ['같은 도막으로 바닥 재질의 효과만 비교해요. 같게 할 조건은?','도막 무게','바닥 재질','한 가지 조건만 바꾸세요.'],
 ['경사면에서 아래로 미끄러지는 썰매가 받는 마찰력은?','비탈 위쪽','비탈 아래쪽','접촉면을 따라 거슬러요.'],
 ['상자를 밀어도 가만히 있어요. 마찰력이 작용할까요?','작용해요','없어요','미끄러지려는 것을 막아요.'],
 ['같은 속력으로 출발한 같은 상자, 더 멀리 가려면?','작은 마찰력','큰 마찰력','마찰력이 작으면 천천히 느려져요.'],
 ['병뚜껑을 열 때 고무장갑을 끼는 까닭은?','마찰 증가','마찰 감소','손이 미끄러지지 않아요.'],
 ['경첩에 윤활유를 바르는 목적은?','마찰 감소','마찰 증가','부드럽게 움직이게 해요.']
 ])
 let i=0,score=0,combo=0,hits=0
 box.innerHTML='<div class="stage"></div><div id="hud"></div><div id="task"><h2>구름길 추격전</h2>8문제 중 6개를 맞혀 먼지몽을 따라잡으세요. 연속 정답과 빠른 선택으로 보너스!<button class="sun">질주 시작</button></div><div id="feedback"></div>'
 let stage=$('.stage'),h=sprite(stage,0,90,355,175),m=sprite(stage,3,800,355,150),task=$('#task'),hud=$('#hud'),fb=$('#feedback')
 h.style.transition='left .45s';m.style.animation='float 1.6s infinite'
 task.querySelector('button').onclick=ask
 function ask(){
 if(!box.isConnected)return
 hud.textContent=score+'점　·　'+combo+' 콤보　·　정답 '+hits+'/8'
 if(i===8){
 task.innerHTML='<h2>'+(hits>=6?'추격 성공!':'한 번 더 도전해요!')+'</h2><button>다시 달리기</button>'
 task.querySelector('button').onclick=()=>race(box);return
 }
 let [q,a,b,why]=deck[i++],start=performance.now()
 task.innerHTML='<progress max="12" value="12"></progress><b>'+i+'/8　'+q+'</b><div class="row">'+shuffle([a,b]).map(x=>'<button>'+x+'</button>').join('')+'</div>'
 let bar=task.firstChild,done=false
 function answer(x){
 if(done||!box.isConnected)return
 done=true
 let ok=x===a
 combo=ok?combo+1:0
 let bonus=ok?200+combo*30+Math.round(bar.value*10):0
 score+=bonus;if(ok){hits++;record(score)}
 tone(ok?440+combo*70:150)
 h.style.left=Math.min(91,9+hits*13)+'%'
 h.animate([{scale:1},{scale:1.25},{scale:1}],450)
 if(hits>=6)m.style.opacity=.25
 fb.textContent=(ok?'+'+bonus+'점! ':('정답 · '+a+'　'))+why
 task.querySelectorAll('button').forEach(el=>{el.disabled=true;if(el.textContent===a)el.className='sun'})
 setTimeout(ask,ok?1050:2000)
 }
 task.querySelectorAll('button').forEach(el=>el.onclick=()=>answer(el.textContent))
 function tick(){if(done||!bar.isConnected)return;bar.value=12-(performance.now()-start)/1000;if(bar.value<=0)answer('');else requestAnimationFrame(tick)}
 tick()
 }
}
function flight(box){
 let level=1,score=0,shots=4,blocks=[],busy=false,hero,ghosts=[],aim
 box.innerHTML=`<div class="stage"></div><div class="row"><b id="hud"></b><strong id="points"></strong></div><div><label>발사 각도 <output></output><input type="range" min="8" max="72" value="36"></label><label>당기는 세기 <output></output><input type="range" min="25" max="100" value="77"></label></div><button class="sun" id="fire">발사!</button><div><b id="feedback"></b><p class="quiet">화면을 왼쪽 아래로 당겼다 놓거나 슬라이더로 조준하세요. 탑을 무너뜨려 모든 먼지몽을 제거하세요. 남긴 발사 기회마다 150점!</p></div>`
 const stage=$('.stage'),fire=$('#fire'),fb=$('#feedback'),[angle,power]=box.querySelectorAll('input')
 function hud(){$('#hud').textContent='섬 '+level+' / 3　·　남은 발사 '+shots;$('#points').textContent=score+'점'}
 function setup(){
 stage.innerHTML='';blocks=[];ghosts=[];shots=4
 let towers=[[[675,2],[820,1]],[[540,1],[700,3],[865,2]],[[485,2],[620,1],[755,4],[890,3]]][level-1]
 for(let [x,height] of towers)for(let i=0;i<=height;i++){
 let y=393-i*69,n=i===height?3:1+(height+i+level)%2
 blocks.push({x,y,n,el:sprite(stage,n,x,y,n===3?83:88)})
 }
 hero=sprite(stage,0,115,373,110)
 for(let i=1;i<=7;i++){let g=sprite(stage,0,0,0,32);g.style.opacity=.55;ghosts.push(g)}
 fb.textContent='얼음 100 · 나무 150 · 먼지몽 300점'
 hud();preview()
 }
 function velocity(){
 let a=angle.value*Math.PI/180,v=power.value*8.4
 return [Math.cos(a)*v,-Math.sin(a)*v]
 }
 function preview(){
 angle.previousElementSibling.value=angle.value+'°';power.previousElementSibling.value=power.value+'%'
 let [vx,vy]=velocity()
 ghosts.forEach((g,i)=>{let t=(i+1)*.083;g.pos(115+vx*t,373+vy*t+425*t*t);g.hidden=busy})
 }
 angle.oninput=power.oninput=preview
 stage.onpointerdown=e=>{if(busy)return;stage.setPointerCapture(e.pointerId);aim=[e.clientX,e.clientY]}
 stage.onpointermove=e=>{
 if(!aim||busy)return
 let dx=aim[0]-e.clientX,dy=e.clientY-aim[1]
 if(dx<4)return
 angle.value=Math.atan2(dy,dx)*180/Math.PI
 power.value=Math.hypot(dx,dy)/Math.min(200,stage.clientWidth*.32)*100
 aim[2]=true;preview()
 }
 stage.onpointercancel=()=>aim=null
 stage.onpointerup=()=>{if(aim?.[2])launch();aim=null}
 function smash(b){
 blocks.splice(blocks.indexOf(b),1)
 score+=[0,150,100,300][b.n]
 tone([0,240,820,540][b.n])
 b.el.animate([{opacity:1},{opacity:0,rotate:'120deg',scale:1.7}],320).finished.then(()=>b.el.remove())
 for(let j=0;j<5;j++){
 let chip=sprite(stage,b.n,b.x,b.y,26)
 chip.animate([{opacity:1},{translate:(Math.random()*120-60)+'px '+(Math.random()*90-70)+'px',rotate:'190deg',opacity:0}],450).finished.then(()=>chip.remove())
 }
 hud()
 }
 function launch(){
 if(busy)return
 busy=true;shots--;fire.disabled=true;preview();hud();tone(370)
 let [vx,vy]=velocity(),x=115,y=373,last=performance.now(),combo=0,bounce=0
 fb.textContent='비행 중 · 중력은 아래로!'
 function frame(now){
 if(!box.isConnected)return
 let remaining=Math.min(.05,(now-last)/1000);last=now
 while(remaining>0){
 let dt=Math.min(.006,remaining);remaining-=dt
 x+=vx*dt;y+=vy*dt+425*dt*dt;vy+=850*dt
 for(let b of [...blocks]){
 if(Math.hypot(Math.max(0,Math.abs(x-b.x)-33),Math.max(0,Math.abs(y-b.y)-33))>34)continue
 smash(b);combo++;vx*=b.n===1?.68:.91;vy*=.77
 for(let upper of [...blocks].filter(u=>u.x===b.x&&u.y<b.y)){
 if(upper.n===3){smash(upper);combo++}
 else{upper.y+=69;upper.el.style.transition='top .23s ease-in';upper.el.pos(upper.x,upper.y)}
 }
 fb.textContent=combo+' 연쇄 격파!'
 }
 if(y>392&&vy>0){y=392;vy*=-.37;vx*=.65;bounce++}
 }
 hero.pos(x,y);hero.style.rotate=Math.atan2(vy,vx)*57+'deg'
 if(x<1060&&bounce<2&&vx>8){requestAnimationFrame(frame);return}
 hero.style.rotate='0deg';hero.pos(115,373)
 let win=!blocks.some(b=>b.n===3)
 if(win)score+=shots*150
 hud();record(score);fire.disabled=false
 if(win||!shots){
 fb.textContent=win?(level===3?'전 섬 정복!':'섬 탈환! 남은 기회 보너스 +'+shots*150):'다음엔 탑 아래를 노려 보세요!'
 fire.textContent=win&&level<3?'다음 섬으로 →':'처음부터 재도전'
 fire.onclick=()=>{if(win&&level<3){level++;busy=false;fire.onclick=launch;fire.textContent='발사!';setup()}else flight(box)}
 }else{busy=false;preview();if(!combo)fb.textContent='빗나갔어요. 각도나 세기를 바꿔 보세요.'}
 }
 requestAnimationFrame(frame)
 }
 fire.onclick=launch;setup()
}
