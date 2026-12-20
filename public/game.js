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

