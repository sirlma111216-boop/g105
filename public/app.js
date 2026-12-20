const $=s=>document.querySelector(s),main=$('main')
const titles=['입장 대기','정지한 상자','미끄러지는 상자','접촉면과 무게','생활 속 마찰','걷기와 제동','빙하 썰매','알짜힘과 평형','속력 또는 방향','속력과 방향 모두','상승과 최고점','하강과 충돌','하늘섬 격파','기록과 정리']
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
 main.innerHTML=`<div class="row"><small>STEP ${String(k+1).padStart(2,"0")} / ${titles.length}　${titles[k]}</small><button class="soft" id="leave">나가기</button></div>`+
 (t?`<nav><button onclick="move(${k-1})" ${k?'':'disabled'}>이전</button><select aria-label="수업 단계" onchange="move(+this.value)">${titles.map((v,i)=>'<option value="'+i+'" '+(k===i?'selected':'')+'>'+(i+1)+' · '+v+'</option>').join('')}</select><button class="sun" onclick="move(${k+1})" ${k===13?'disabled':''}>다음 →</button></nav>`:'')+'<div id="body"></div>'+
 (t||k===13?'<article style="margin-top:16px"><h3>참여 기록 · 썰매 + 격파</h3><div id="list"></div></article>':'')
 $('#leave').onclick=()=>{if(!t||confirm('교사 화면에서 나가면 이 수업을 다시 진행할 수 없습니다. 나갈까요?')){sessionStorage.removeItem('room');location.reload()}}
 let body=$('#body')
 if(t&&!preview)addPreview($('nav'))
 if(preview){
  $('#leave').remove()
  $('#status').textContent='교사 미리보기'
  $('#list').parentElement.remove()
  if(k===13)body.insertAdjacentHTML('afterend','<article><h3>참여 기록 예시 · 썰매 + 격파</h3><div class="rank row"><b>1　구름</b><span>1800 + 2500　<strong>4300점</strong></span></div><button onclick="move(0)">처음부터 다시 보기</button></article>')
 }
 if(!k)body.innerHTML=`<section class="grid"><div><strong>수업 코드</strong><div class="code">${session.code}</div><h2>${t?'학생 입장을 기다리고 있어요':p.name+' 대원, 입장 완료!'}</h2>${t?location.host+' 에서 코드와 닉네임을 입력하세요.':'선생님이 시작하면 화면이 자동으로 바뀝니다.'}</div><div class="stage">${icon().replace('style="','style="left:50%;top:50%;width:48%;')}</div></section>`
 else if([6,12].includes(k)){
 body.innerHTML='<section class="play"></section><p class="quiet">'+(t?'교사 시범 · 점수는 기록되지 않습니다.':'최고 기록만 반영돼요. 선생님이 단계를 바꾸면 게임이 끝나요.')+'</p>'
 ;(k===6?race:flight)($('.play'))
 }else if(k===13)body.innerHTML='<section><h2>탐험 완료!</h2>같은 속력으로 출발했다면 마찰력이 클수록 먼저 멈춰요. 비스듬히 날아가는 동안에는 중력 때문에 속력과 방향이 모두 변해요.<div class="note">친구에게 설명해 보세요. 최고점에서도 중력이 작용한다는 증거는 무엇일까요?</div></section>'
 else lesson(body,k)
}
function record(score){if(!preview&&!state.teacher)sync('score',{score})}
if(preview)move(0);else if(session)sync();else home()
