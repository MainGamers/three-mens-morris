import {readFileSync} from "node:fs"
import {createHash,randomUUID} from "node:crypto"
const {GAME_ADMIN_ORIGIN:origin,GAME_ID:id,GAME_UPLOAD_TOKEN:token}=process.env
if(!token||!/^https:\/\//.test(origin)||new URL(origin).origin!==origin||!/^[\w-]+$/.test(id))throw Error("CONFIG")
const file=readFileSync("game.zip")
const {version}=JSON.parse(readFileSync("public/manifest.json","utf8"))
async function post(path,data){
 const response=await fetch(origin+"/api/play-games/"+id+"/releases"+path,{
  method:"POST",redirect:"error",headers:{"Content-Type":"application/json","X-Game-Upload":token},
  body:JSON.stringify({...data,requestId:randomUUID()})
 })
 if(!response.ok)throw Error("UPLOAD_REQUEST")
 const result=await response.json()
 if(result.c!==200)throw Error("DENIED")
 return result.d
}
const row=await post("",{sha:createHash("sha256").update(file).digest("hex"),size:file.length,version})
const response=await fetch(row.url,{method:"PUT",body:file,redirect:"error"})
if(!response.ok)throw Error("TRANSFER")
await post("/"+row.id+"/complete",{})
console.log("已提交草稿校验",row.id)
