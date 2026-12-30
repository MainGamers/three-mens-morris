import {ref,reactive,watch} from "vue"
import {connect} from "./sdk/index"
export * from "vue"
export {useI18n} from "vue-i18n"
const params=new URLSearchParams(location.hash.slice(1))
const origin=params.get("host")||""
const mock=import.meta.env.DEV && params.get("mock")==="1"
const allowed=(import.meta.env.VITE_GAME_HOSTS||"https://www.maingamers.com").split(",")
if(!mock && (parent===window||!allowed.includes(origin))){
 document.body.textContent="MainGamers · www.maingamers.com"
 throw Error("HOST_REQUIRED")
}
export const sdk=connect(origin,mock?{
 context:{environment:"dev",locale:params.get("locale")||"zh",authenticated:params.has("login"),theme:"neutral",muted:false,capabilities:params.getAll("cap")},
 async call(method){if(params.has("fail")||method==="set"&&params.has("conflict"))throw Error("CONFLICT");return null}
}:undefined)
export const context=await sdk.context.get()
export const hostOrigin=origin
const legacy=(context as any).legacy
if(legacy){
 try{
  const key="play-game:"+legacy.slug
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(legacy.data))
 }catch{}
 delete (context as any).legacy
}
const route=reactive({path:context.path||"/",query:{room:context.room}})
export const useRoute=()=>route
export const useRouter=()=>({replace:({query}:any)=>{route.query=query}})
export const useLocalePath=()=> (s:string)=>s
export const useRuntimeConfig=()=>({public:{}})
export const useAuthStore=()=>({})
export const useAuth=()=>({status:ref(context.authenticated?"authenticated":"unauthenticated")})
export const useConfirm=()=>({show:async({message}:any)=>new Promise<boolean>(resolve=>{
 const box=document.createElement("dialog")
 box.textContent=message
 for(const [label,ok] of [["✓",true],["×",false]] as const){
  const button=document.createElement("button");button.textContent=label;button.onclick=()=>{box.close();box.remove();resolve(ok)}
  box.append(button)
 }
 box.oncancel=()=>{box.remove();resolve(false)}
 document.body.append(box);box.showModal()
})})
const states=new Map()
export function useState(key:string,init:()=>any){
 if(!states.has(key)){
  const value=ref(init())
  states.set(key,value)
  if(key.startsWith("play-game-leaderboard-board:"))watch(value,boardKey=>{
   if(sdk.context.supports("leaderboard"))void sdk.leaderboard.selectBoard({boardKey}).catch(()=>{})
  })
 }
 return states.get(key)
}
export const usePlayGameLeaderboardStore=()=>useState("boards",()=>({}))
export const playGameLeaderboardStateKey=(slug:string,key="")=>slug+":"+key
let started=Promise.resolve<any>(null)
export function recordPlayGamePlay(){
 void sdk.lifecycle.setExitGuard(true)
 started=sdk.lifecycle.start({startKey:crypto.randomUUID()})
 return started.catch(()=>null)
}
export async function submitPlayGameScore(slug:string,value?:number,boardKey=""){
 try{
  await started
  const results=context.authenticated && sdk.context.supports("leaderboard")?[{boardKey,value}]:[]
  const result=await sdk.lifecycle.finish({eventKey:crypto.randomUUID(),results})
  await sdk.lifecycle.setExitGuard(false)
  if(results.length)usePlayGameLeaderboardStore().value[playGameLeaderboardStateKey(slug,boardKey)]=await sdk.leaderboard.get({boardKey})
  return result?.[0]
 }catch{return null}
}
export const submitPlayGamePlayCount=(slug:string)=>submitPlayGameScore(slug)
export const readStoredReconnectToken=()=>true
export const doApi={get:(path:string)=>sdk.multiplayer.joinRoom({roomId:path.split("/").pop(),inspect:true})}
export function usePlayGameMultiplayer(){
 const state:any={roomId:ref(""),playerId:ref(""),players:ref([]),roomState:ref(null),connectionState:ref("idle"),lastError:ref("")}
 const actions=new Set<Function>(),snapshots=new Set<Function>(),players=new Set<Function>()
 sdk.multiplayer.onEvent(e=>{
  if(e.kind==="action")actions.forEach(fn=>fn(e.payload,e.from))
  else if(e.kind==="state"){state.roomState.value=e.payload;snapshots.forEach(fn=>fn(e.payload))}
  else {for(const k of Object.keys(state))if(k in e)state[k].value=e[k]
    if(e.players)players.forEach(fn=>fn(e.players))}
 })
 return {...state,createRoom:(maxPlayers:number)=>sdk.multiplayer.createRoom({maxPlayers}),
 connect:(roomId:string,playerName:string)=>sdk.multiplayer.joinRoom({roomId,playerName}),
 sendAction:(payload:any)=>sdk.multiplayer.sendAction({payload}),syncState:(state:any)=>sdk.multiplayer.syncState({state}),
 leaveRoom:()=>sdk.multiplayer.leaveRoom(),onAction:(fn:Function)=>actions.add(fn),onState:(fn:Function)=>snapshots.add(fn),onPlayersChange:(fn:Function)=>players.add(fn)}
}
