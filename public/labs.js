function inquiry(body,k){
 const root=body.querySelector('#try')
 const goals={
 1:'물체가 미끄러지려는 방향을 보고 마찰력의 방향을 설명할 수 있어요.',
 2:'접촉면과 무게 중 한 조건만 바꾸어 마찰력의 크기를 비교할 수 있어요.',
 4:'알짜힘을 구하고 운동을 속력과 방향의 변화로 분류할 수 있어요.',
 5:'비스듬히 던진 물체의 운동을 중력의 방향과 연결해 설명할 수 있어요.'
 }
 body.querySelector('h2').insertAdjacentHTML('afterend','<p class="goal"><strong>학습 목표</strong>　'+goals[k]+'</p>')
 const lab=(title,text,html)=>{
 root.insertAdjacentHTML('beforeend','<div class="lab"><h3>'+title+'</h3><p>'+text+'</p>'+html+'</div>')
 return root.lastChild
 }
 function choose(title,text,options,correct,feedback){
 const el=lab(title,text,'<div class="choices">'+options.map(x=>'<button class="soft">'+x+'</button>').join('')+'</div><div role="status"></div>')
 const keys=[...el.querySelectorAll('button')]
 keys.forEach((btn,i)=>btn.onclick=()=>{
 keys.forEach(b=>b.setAttribute('aria-pressed',b===btn))
 el.lastChild.textContent=(correct===i?'맞아요! ':'다시 생각해 봐요. ')+feedback[i]
 })
 }
 if(k===1){
 const el=lab('상자를 조금씩 세게 밀어 봐요','수평인 바닥에서 오른쪽으로 밀어요. 이 상자는 최대 4 N의 마찰력으로 버티고, 미끄러질 때는 3 N의 마찰력을 받아요. 가상 실험값이에요.',
 '<label>미는 힘 <output></output><input type="range" min="0" max="7" value="2"></label><div class="bench"><i class="sprite"></i></div><div class="readout"></div><p class="quiet">눈금을 바꿀 때마다 정지 상태에서 새로 시작해요. N은 힘의 단위인 뉴턴이에요.</p>')
 let slider=el.querySelector('input'),crate=el.querySelector('i')
 function update(){
 const f=+slider.value,fr=f>4?3:f
 el.querySelector('output').textContent=f+' N →'
 crate.getAnimations().forEach(a=>a.cancel())
 if(f>4)crate.animate([{left:'0%'},{left:'78%'}],{duration:2200/Math.sqrt(f-fr),easing:'ease-in',fill:'forwards'})
 el.querySelector('.readout').innerHTML='<strong>마찰력 '+(fr?'← '+fr+' N':'0 N')+'　·　알짜힘 '+(f-fr?f-fr+' N →':'0 N')+'</strong><br>'+(!f?'서로 닿아 있어도 미끄러지려는 경향이 없으면 마찰력이 0일 수 있어요.':f<=4?'아직 정지해요. 미는 힘이 커진 만큼 반대쪽 마찰력도 커져요.':'버틸 수 있는 한계를 넘었어요. 오른쪽으로 움직이며 점점 빨라져요.')
 }
 slider.oninput=update;update()
 choose('걸을 때도 마찰력이 필요할까요?','걸음을 내디디며 발로 바닥을 뒤로 밀어요. 발이 뒤로 미끄러지지 않도록 바닥이 발에 주는 마찰력은 어느 쪽일까요?',['뒤쪽','앞쪽'],1,['발이 바닥을 미는 방향과 바닥이 발을 미는 방향을 구분하세요.','발이 뒤로 밀리려는 것을 막아 몸을 앞으로 나아가게 해요. 그래서 빙판에서는 걷기 어려워요.'])
 }
 if(k===2){
 const el=lab('힘 센서로 비교하기','같은 책상 위에서 도막을 수평으로 천천히 당겨요. 어떤 조건에서 가장 큰 힘이 필요할지 먼저 예상하세요.',
 '<div class="choices"><label>접촉면<select><option>나무</option><option>사포</option></select></label><label>전체 무게<select><option>5 N</option><option>10 N</option></select></label></div><button>당겨서 측정하기</button><table><caption>모의 측정값 · 실제 교과서 측정 자료와 구분해요</caption><thead><tr><th>접촉면</th><th>무게</th><th>움직이기 직전</th></tr></thead><tbody></tbody></table><div role="status">조건 네 가지를 비교해 보세요.</div>')
 const [material,weight]=el.querySelectorAll('select'),seen=new Set()
 el.querySelector('button').onclick=()=>{
 let a=material.selectedIndex,b=weight.selectedIndex,id=a*2+b,value=[1.5,3,2.5,5][id]
 if(seen.has(id)){el.lastChild.textContent='이미 측정한 조건이에요. 한 가지 조건만 바꿔 보세요.';return}
 seen.add(id)
 el.querySelector('tbody').insertAdjacentHTML('beforeend','<tr><td>'+material.value+'</td><td>'+weight.value+'</td><td>'+value+' N</td></tr>')
 el.lastChild.textContent=seen.size===4?'무게가 5 N일 때 나무는 1.5 N, 사포는 2.5 N이에요. 사포에서 무게를 두 배로 늘리면 2.5 N에서 5 N으로 커졌어요.':value+' N까지 버텼어요. '+(seen.has(id^2)?'같은 무게에서 두 표면의 눈금을 비교하세요.':'무게는 그대로 두고 접촉면을 바꿔 보세요.')
 }
 choose('공정한 실험 설계','접촉면의 차이만 알아보려면 어느 두 조건을 비교해야 할까요?',['나무 5 N과 사포 10 N','나무 5 N과 사포 5 N','나무 5 N과 나무 10 N'],1,['두 조건이 동시에 달라 어느 것이 원인인지 알 수 없어요.','무게와 당기는 방향을 같게 두고 접촉면만 바꿨어요.','이 비교로는 무게에 따른 차이를 알 수 있어요.'])
 lab('마찰을 조절하는 생활 속 기술','눈길의 타이어 체인은 미끄럼을 줄이고, 자전거 체인의 윤활유는 부품 사이의 마찰과 마모를 줄여요.','<b>썰매 미션</b>　같은 속력에서 브레이크를 짧게 누른 경우와 계속 누른 경우를 비교해 보세요. 어느 쪽이 더 멀리 미끄러질까요?')
 }
 if(k===4){
 const el=lab('두 힘을 합쳐 봐요','오른쪽으로 굴러가는 수레에 두 수평 힘이 작용해요. 위아래 힘은 평형이고 다른 힘은 무시해요.',
 '<div class="choices">'+['← 왼쪽','오른쪽 →'].map((label,i)=>'<label>'+label+' <output></output><input type="range" min="0" max="10" value="'+(i?5:3)+'"></label>').join('')+'</div><div role="status"></div>')
 const forces=[...el.querySelectorAll('input')]
 function sum(){
 forces.forEach(f=>f.previousElementSibling.textContent=f.value+' N')
 const net=forces[1].value-forces[0].value
 el.lastChild.innerHTML='<strong>알짜힘 '+Math.abs(net)+' N '+(net>0?'→':net<0?'←':'')+'</strong><br>'+(net>0?'진행 방향과 같아 속력이 커져요.':net<0?'진행 방향과 반대라서 느려져요. 멈춘 뒤에도 같은 힘이 계속 작용하면 왼쪽으로 움직이기 시작해요.':'힘이 평형을 이루어 지금의 속력과 방향을 유지해요. 처음에 정지해 있었다면 정지를 유지해요.')
 }
 forces.forEach(f=>f.oninput=sum);sum()
 lab('스펀지 공을 과녁에 멈추려면?','책상에 놓인 공은 중력과 책상이 받치는 힘이 평형을 이뤄요. 작은 선풍기로 공을 밀어 출발시킨 뒤, 옆에서 바람을 보내 경로를 꺾어 보세요.','과녁 가까이에서 진행 방향과 반대로 바람을 보내면 속력이 줄어요. 너무 오래 불면 반대로 되돌아갈 수 있어요.')
 const opts=['속력만','방향만','둘 다','둘 다 그대로']
 ;[['곧게 아래로 떨어지며 빨라지는 사과',0,'아래쪽으로 계속 움직이며 같은 시간 동안 이동하는 거리가 늘어요.'],['일정한 속력으로 원을 도는 대관람차',1,'원의 중심 쪽 알짜힘이 매 순간 진행 방향을 바꿔요.'],['비스듬히 던져 골대로 향하는 농구공',2,'올라가며 느려지고 내려오며 빨라져요. 진행 방향도 계속 달라져요.'],['직선 컨베이어에서 일정한 속력으로 이동하는 상자',3,'이 경우 알짜힘이 0이에요. 움직인다는 사실만으로 알짜힘이 있다고 할 수 없어요.']].forEach(([name,i,why],j)=>choose('운동 분류 '+(j+1)+' · 무엇이 변하나요?',name,opts,i,opts.map(()=>why)))
 }
 if(k===5){
 const el=lab('같은 시간마다 위치를 찍어 봐요','가로로 매초 6 m, 위로 처음에 초속 10 m로 출발해요. 아래로 작용하는 중력 때문에 세로 속도는 1초마다 아래쪽으로 10 m/s씩 변한다고 가정해요.',
 '<div class="arc"></div><label>발사 후 <output></output><input type="range" min="0" max="4" value="2"></label><div role="status"></div><p class="quiet">흐린 햄스터는 0.5초 간격의 위치예요. 충돌과 공기 저항은 생략했어요.</p>')
 let slider=el.querySelector('input'),arc=el.querySelector('.arc')
 for(let i=0;i<=4;i++){
 arc.insertAdjacentHTML('beforeend',icon())
 let t=i/2
 arc.lastChild.style.left=8+42*t+'%'
 arc.lastChild.style.bottom=12+12*(10*t-5*t*t)+'%'
 }
 function time(){
 let t=slider.value/2,vy=10-10*t
 ;[...arc.children].forEach((c,i)=>c.style.opacity=i===+slider.value?1:.32)
 el.querySelector('output').textContent=t+'초'
 el.lastChild.previousElementSibling.innerHTML='<strong>가로 거리 '+6*t+' m · 높이 '+(10*t-5*t*t)+' m</strong><br>가로 속도 6 m/s →　세로 속도 '+Math.abs(vy)+' m/s '+(vy>0?'↑':vy<0?'↓':'')+'<br>'+(vy>0?'상승 중에는 중력이 위쪽 운동을 늦춰요.':vy<0?'하강 중에는 중력이 아래쪽 운동을 더 빠르게 해요.':'최고점에서도 오른쪽으로 매초 6 m만큼 나아가요. 중력은 계속 아래를 향해요.')
 }
 slider.oninput=time;time()
 choose('발사 직후의 힘','발사대를 떠난 뒤 첫 충돌 전까지 햄스터를 앞으로 계속 밀어 주는 힘은 무엇일까요?',['발사대의 힘','중력','없어요'],2,['발사대와 접촉이 끝났어요.','중력은 아래로 작용해요.','가로 방향 알짜힘이 0이므로 가로 속도는 유지돼요. 충돌할 때는 블록이 가하는 힘도 작용해요.'])
 lab('격파 미션 · 한 번에 하나씩 바꾸기','같은 세기로 25°와 55°에서 발사해 최고 높이를 비교하세요. 그다음에는 각도를 고정하고 세기만 바꿔 보세요.','어떤 조건에서 더 높은 탑을 넘었나요? 블록에 닿기 전과 직후의 운동 방향도 비교해 보세요.')
 }
}
