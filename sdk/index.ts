type Context={locale:string;theme:string;authenticated:boolean;muted:boolean;capabilities:string[];room?:string;path?:string;environment:string}
type Listener=(value:any)=>void
const protocol="mgs-game-v1"
export function connect(origin:string,mock?:{context:Context;call:(method:string,params:any)=>Promise<any>}){
 if(!mock && (parent===window || new URL(origin).origin!==origin))throw Error("HOST_REQUIRED")
 const listeners=new Map<string,Set<Listener>>()
 const pending=new Map<string,{resolve:Listener;reject:Listener;timer:number}>()
 let sessionId="",context:Context,disposed=false
 const send=(body:object)=>parent.postMessage({protocol,sessionId,...body},origin)
 const on=(name:string)=>(fn:Listener)=>{
  if(!listeners.has(name))listeners.set(name,new Set())
  listeners.get(name)!.add(fn)
  return ()=>listeners.get(name)?.delete(fn)
 }
 function dispose(){
  disposed=true
  window.removeEventListener("message",receive)
  for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error("CLOSED"))}
  pending.clear();listeners.clear()
 }
 const ready=new Promise<Context>((resolve,reject)=>{
  if(mock){context=mock.context;resolve(context);return}
  const timer=window.setTimeout(()=>{dispose();reject(Error("TIMEOUT"))},15000)
  pending.set("hello",{resolve,reject,timer})
  window.addEventListener("message",receive)
  send({type:"hello"})
 })
 function receive(e:MessageEvent){
  const m=e.data
  if(e.origin!==origin || e.source!==parent || m?.protocol!==protocol || typeof m.sessionId!=="string" || !m.sessionId)return
  if(m.type==="welcome"&&!sessionId && Array.isArray(m.context?.capabilities)){
   sessionId=m.sessionId;context=m.context
   const p=pending.get("hello")!;clearTimeout(p.timer);pending.delete("hello");p.resolve(context);return
  }
  if(m.sessionId!==sessionId)return
  if(m.type==="response"){
   const p=pending.get(m.requestId)
   if(p){pending.delete(m.requestId);clearTimeout(p.timer);m.ok?p.resolve(m.data):p.reject(Object.assign(Error(m.error?.code||"FAILED"),{latest:m.error?.latest,retryable:m.error?.retryable}))}
  }else if(m.type==="event" && ["pause","resume","visibility","audio","locale","theme","beforeExit","capabilities","multiplayer"].includes(m.event)){
   if(m.event==="audio")context.muted=m.payload
   if(["locale","theme","capabilities"].includes(m.event))Object.assign(context,{[m.event]:m.payload})
   listeners.get(m.event)?.forEach(fn=>fn(m.payload))
  }
 }
 const rpc=(method:string)=>async(params:any={})=>{
  await ready
  if(disposed)throw Error("CLOSED")
  if(mock)return mock.call(method,params)
  if(pending.size>=16)throw Error("RATE_LIMITED")
  const requestId=crypto.randomUUID()
  return new Promise<any>((resolve,reject)=>{
   const timer=window.setTimeout(()=>{pending.delete(requestId);reject(Error("TIMEOUT"))},12000)
   pending.set(requestId,{resolve,reject,timer})
   send({type:"request",requestId,method,params:JSON.parse(JSON.stringify(params))})
  })
 }
 return {dispose,context:{get:()=>ready,supports:(name:string)=>!!context?.capabilities.includes(name),
 onLocaleChange:on("locale"),onThemeChange:on("theme"),onAudioChange:on("audio"),onCapabilitiesChange:on("capabilities")},
 lifecycle:{ready:rpc("ready"),setProgress:(progress:number)=>rpc("progress")({progress}),start:rpc("start"),finish:rpc("finish"),
 setExitGuard:(dirty:boolean)=>rpc("guard")({dirty}),onBeforeExit:on("beforeExit"),onPause:on("pause"),onResume:on("resume"),onVisibilityChange:on("visibility"),reportError:rpc("error")},
 leaderboard:{get:rpc("leaderboard"),selectBoard:rpc("selectBoard")},
 storage:{list:rpc("list"),get:(key:string,schemaVersion?:number)=>rpc("get")({key,schemaVersion}),set:(key:string,input:object)=>rpc("set")({key,...input})},
 multiplayer:{createRoom:rpc("createRoom"),joinRoom:rpc("joinRoom"),leaveRoom:rpc("leaveRoom"),sendAction:rpc("sendAction"),syncState:rpc("syncState"),onEvent:on("multiplayer")}}
}
