import {DurableObject} from 'cloudflare:workers'
export default {async fetch(req,env){
 if(req.method!=='POST'||new URL(req.url).pathname!='/api'||req.headers.get('content-type')!=='application/json')return new Response('404',{status:404})
 const b=await req.json()
 if(!/^\d{6}$/.test(b.code)||!/^[-a-f0-9]{36}$/.test(b.id))return Response.json({error:'수업 코드를 확인하세요.'})
 return Response.json(await env.ROOM.getByName(String(b.code)).act(b))
}}
export class Room extends DurableObject{
 constructor(ctx,env){
 super(ctx,env)
 ctx.blockConcurrencyWhile(async()=>{this.s=await ctx.storage.get('room')})
 }
 async alarm(){this.s=null;await this.ctx.storage.deleteAll()}
 async act({id,op,name,step,score,rev}){
 let s=this.s, dirty=false
 if(op==='create'){
 if(s)return {error:'이미 사용 중인 코드입니다. 다시 시도하세요.'}
 s=this.s={owner:id,step:0,rev:0,players:{}}
 dirty=true
 this.ctx.storage.setAlarm(Date.now()+21600000)
 }
 if(!s)return {error:'수업이 없거나 종료되었습니다.'}
 const teacher=s.owner===id
 let p=s.players[id]
 if(!teacher&&!p){
 if(op!=='join'||!/^([가-힣a-zA-Z0-9_]{1,10})$/.test(name))return {error:'닉네임은 한글, 영문, 숫자, 밑줄 1~10자로 입력하세요.'}
 if(Object.values(s.players).some(x=>x.name===name))return {error:'다른 닉네임을 골라 주세요.'}
 if(Object.keys(s.players).length>=80)return {error:'정원이 찼습니다.'}
 p=s.players[id]={name,a:0,b:0};dirty=true
 }
 if(teacher&&op==='step'&&rev===s.rev&&Number.isInteger(step)&&step>=0&&step<=13){
 s.step=step;s.rev++;dirty=true
 }
 if(p&&op==='score'&&rev===s.rev&&[6,12].includes(s.step)&&Number.isInteger(score)&&score>=0&&score<=10000){
 let k=s.step===6?'a':'b'
 if(score>p[k]){p[k]=score;dirty=true}
 }
 if(dirty)await this.ctx.storage.put('room',s)
 let list=Object.values(s.players).sort((x,y)=>y.a+y.b-x.a-x.b)
 return {teacher,step:s.step,rev:s.rev,p,count:list.length,list:teacher||s.step===13?list:[]}
 }
}
