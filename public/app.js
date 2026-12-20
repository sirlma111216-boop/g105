const $=s=>document.querySelector(s),main=$('main')
const titles=['입장 대기','마찰력의 방향','마찰력 비교','빙하 썰매','알짜힘과 운동','포물선 비행','하늘섬 격파','기록과 정리']
const preview=location.search==='?preview'
let session=preview?{code:'예시 123456'}:JSON.parse(sessionStorage.room||'null'), rev=-1, state, timer
function addPreview(target){
 const btn=document.createElement('button')
 btn.id='preview'
 btn.textContent='교사 · 전체 수업 미리보기'
 btn.onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.innerHTML='<div class="row"><b>미리보기 · 학생 화면과 점수에 영향 없음</b><button id="closePreview">닫기</button></div><iframe title="전체 수업 미리보기" src="/?preview"></iframe>'
  document.body.append(dialog)
  dialog.onclose=()=>dialog.remove()
  $('#closePreview').onclick=()=>dialog.close()
  dialog.showModal()
 }
 target.after(btn)
}
const icon=(n=0)=>'<i class="sprite" style="background-position:'+n%2*100+'% '+Math.floor(n/2)*100+'%"></i>'
function home(){
 main.innerHTML=`<section class="home"><div class="hero"><b>중학교 과학 1 · V. 힘의 작용</b><h1>하늘섬 탐험대</h1>${icon()}</div><article><h2>수업 참여하기</h2><form><label>수업 코드<input id="code" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" placeholder="숫자 6자리" required></label><label>닉네임<input id="nick" maxlength="10" placeholder="실명 대신 별명 입력" required></label><button>탐험 시작하기 →</button></form><button id="create" class="soft">교사 · 수업 만들기</button><div class="quiet">로그인 없이 참여해요. 기록은 수업 개설 6시간 후 삭제됩니다.</div></article></section>`
 const start=async teacher=>{
 const code=teacher?String(Math.floor(100000+Math.random()*900000)):$('#code').value
 session={code,id:teacher?crypto.randomUUID():(localStorage['player'+code]||crypto.randomUUID())}
 await sync(teacher?'create':'join',{name:$('#nick').value.trim()})
 }
 $('form').onsubmit=e=>{e.preventDefault();start(false)}
 $('#create').onclick=()=>start(true)
 addPreview($('#create'))
}
async function sync(op='read',extra={}){
 let current=session
 try{
 const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...session,op,rev,...extra}),signal:AbortSignal.timeout(7000)})
 const s=await res.json()
 if(current!==session)return
 if(s.error){
 sessionStorage.removeItem('room');session=null;rev=-1;clearInterval(timer);home();$('aside').textContent=s.error;return
 }
 if(s.rev<rev)return
 $('aside').textContent=''
 sessionStorage.room=JSON.stringify(session)
 if(!s.teacher)localStorage['player'+session.code]=session.id
 if(rev<0){clearInterval(timer);timer=setInterval(()=>sync(),2000)}
 state=s
 if(rev!==s.rev){rev=s.rev;render(s)}
 $('#status').textContent=(s.teacher?'교사':s.p.name)+' · '+session.code+' · '+s.count+'명'
 if($('#list'))$('#list').innerHTML=s.list.map((x,i)=>`<div class="rank row"><b>${i+1}　${x.name}</b><span>${x.a} + ${x.b}　<strong>${x.a+x.b}점</strong></span></div>`).join('')||'아직 참여한 학생이 없어요.'
 }catch(e){console.error(e);$('aside').textContent='연결을 확인해 주세요.';if(rev<0)home()}
}
function move(step){
 if(preview){render({step,teacher:true});return}
 sync('step',{step})
}
function render({step:k,teacher:t,p}){
 scrollTo(0,0)
 main.innerHTML=`<div class="row"><small>STEP 0${k+1} / 08　${titles[k]}</small><button class="soft" id="leave">나가기</button></div>`+
 (t?`<nav><button onclick="move(${k-1})" ${k?'':'disabled'}>이전</button><select aria-label="수업 단계" onchange="move(+this.value)">${titles.map((v,i)=>'<option value="'+i+'" '+(k===i?'selected':'')+'>'+(i+1)+' · '+v+'</option>').join('')}</select><button class="sun" onclick="move(${k+1})" ${k===7?'disabled':''}>다음 →</button></nav>`:'')+'<div id="body"></div>'+
 (t||k===7?'<article style="margin-top:16px"><h3>참여 기록 · 썰매 + 격파</h3><div id="list"></div></article>':'')
 $('#leave').onclick=()=>{if(!t||confirm('교사 화면에서 나가면 이 수업을 다시 진행할 수 없습니다. 나갈까요?')){sessionStorage.removeItem('room');location.reload()}}
 let body=$('#body')
 if(t&&!preview)addPreview($('nav'))
 if(preview){
  $('#leave').remove()
  $('#status').textContent='교사 미리보기'
  $('#list').parentElement.remove()
  if(k===7)body.insertAdjacentHTML('afterend','<article><h3>참여 기록 예시 · 썰매 + 격파</h3><div class="rank row"><b>1　구름</b><span>1800 + 2500　<strong>4300점</strong></span></div><button onclick="move(0)">처음부터 다시 보기</button></article>')
 }
 if(!k)body.innerHTML=`<section class="grid"><div><strong>수업 코드</strong><div class="code">${session.code}</div><h2>${t?'학생 입장을 기다리고 있어요':p.name+' 대원, 입장 완료!'}</h2>${t?location.host+' 에서 코드와 닉네임을 입력하세요.':'선생님이 시작하면 화면이 자동으로 바뀝니다.'}</div><div class="stage">${icon().replace('style="','style="left:50%;top:50%;width:48%;')}</div></section>`
 else if([3,6].includes(k)){
 body.innerHTML='<section class="play"></section><p class="quiet">'+(t?'교사 시범 · 점수는 기록되지 않습니다.':'최고 기록만 반영돼요. 선생님이 단계를 바꾸면 게임이 끝나요.')+'</p>'
 ;(k===3?race:flight)($('.play'))
 }else if(k===7)body.innerHTML='<section><h2>탐험 완료!</h2>같은 속력으로 출발했다면 마찰력이 클수록 먼저 멈춰요. 비스듬히 날아가는 동안에는 중력 때문에 속력과 방향이 모두 변해요.<div class="note">친구에게 설명해 보세요. 최고점에서도 중력이 작용한다는 증거는 무엇일까요?</div></section>'
 else lesson(body,k)
}
function lesson(body,k){
 const [title,a,b,q,answer,n]={
 1:['왜 상자가 멈출까요?','두 물체가 맞닿은 면에서 서로 미끄러지거나 미끄러지려는 것을 방해하는 힘을 <strong>마찰력</strong>이라고 해요. 접촉면과 나란히 작용해요.','상자를 오른쪽으로 밀었는데 움직이지 않아요. 바닥이 상자에 왼쪽으로 마찰력을 가해 미는 힘과 평형을 이루기 때문이에요.','오른쪽으로 미끄러지는 상자에서 손을 떼면?','왼쪽으로 마찰력이 작용해 속력이 줄어요. 멈춘 뒤 수평으로 미는 힘도 없다면 마찰력은 0이에요.',1],
 2:['어떤 상자를 움직이기 더 어려울까요?','나무 도막에 힘 센서를 연결하고 수평으로 천천히 당겨요. <strong>막 움직이기 직전</strong>의 눈금을 비교하면 버틸 수 있는 마찰력의 최댓값을 알 수 있어요.','① 무게를 같게 하고 나무 면과 사포 면을 비교해요. 보통 더 거친 사포 쪽의 눈금이 커요.<br><br>② 접촉면을 그대로 두고 추를 얹어요. 바닥을 더 세게 눌러 필요한 힘이 커져요.','고무장갑과 매끈한 미끄럼틀의 차이는?','고무장갑은 마찰을 키워 그릇이 손에서 빠지는 것을 막고, 매끈한 미끄럼틀은 마찰을 줄여 잘 내려가게 해요.',2],
 4:['움직이면 알짜힘이 꼭 있을까요?','한 물체에 작용하는 모든 힘을 방향까지 고려해 합한 힘이 <strong>알짜힘</strong>이에요. 오른쪽 5 N과 왼쪽 3 N이 함께 작용하면 오른쪽 2 N이에요.','알짜힘이 0이면 정지한 물체는 그대로 있고, 움직이던 물체는 같은 속력과 방향으로 계속 가요. 0이 아니면 속력이나 운동 방향, 또는 둘 다 변해요.','선풍기로 굴러가는 스펀지 공을 조종하려면?','알짜힘이 진행 방향과 같으면 빨라지고 반대면 멈출 때까지 느려져요. 옆에서 바람을 보내면 진행 방향도 바꿀 수 있어요.',1],
 5:['최고점에서 잠깐 멈출까요?','발사할 때 힘을 받아 출발한 뒤, 공기 저항을 무시하면 비행 중에는 <strong>아래쪽으로 중력</strong>만 작용해요. 앞으로 미는 힘이 계속 필요하지 않아요.','가로 속도는 일정해요. 세로로는 올라갈 때 느려지고 최고점에서 세로 속도가 0이 된 뒤 아래로 점점 빨라져요. 두 운동이 합쳐져 포물선을 그려요.','최고점에서 속력과 알짜힘은 각각 얼마일까요?','가로로 계속 이동하므로 속력은 0보다 커요. 알짜힘은 여전히 아래로 작용하는 중력과 같아요.',0]
 }[k]
 body.innerHTML=`<section class="lesson"><small>비상교육 과학 1 · ${k<3?'170–171쪽':'178–181쪽'}</small><h2>${title}</h2><div class="grid"><div><div class="mini">${icon(n)}</div>${a}</div><div class="note">${b}</div></div><details><summary>${q}</summary>${answer}</details><div id="try"></div></section>`
 if(k===4){
 $('#try').innerHTML='<hr><b>무엇이 변할까요? 사례를 눌러 확인하세요.</b>'+['곧게 떨어지는 사과','일정한 속력으로 도는 대관람차','비스듬히 던진 농구공'].map((x,i)=>'<button class="soft" data-i="'+i+'">'+x+'</button>').join('')+'<p id="why"></p>'
 $('#try').onclick=e=>{let i=e.target.dataset.i;if(i)$('#why').textContent=['속력만 증가해요. 아래로 향하는 방향은 같아요.','방향만 변해요. 속력이 일정해도 알짜힘은 0이 아니에요.','속력과 방향이 모두 변해요. 올라갈 때와 내려올 때를 비교하세요.'][i]}
 }
}
function record(score){if(!preview&&!state.teacher)sync('score',{score})}
if(preview)move(0);else if(session)sync();else home()

