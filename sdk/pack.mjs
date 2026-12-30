import {readdirSync,readFileSync,writeFileSync} from "node:fs"
import {crc32} from "node:zlib"
import {join} from "node:path"
// 固定时间、固定排序，重试时不改变摘要。
const files=[],directory=[]
let offset=0
function add(path=""){
 for(const file of readdirSync(join("dist",path),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,"en"))){
  const key=path+file.name
  if(file.isDirectory()){add(key+"/");continue}
  if(!file.isFile()||!/^[\w./-]+$/.test(key))throw Error(key)
  const name=Buffer.from(key),data=readFileSync(join("dist",key)),h=Buffer.alloc(30),c=Buffer.alloc(46)
  h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(33,12)
  h.writeUInt32LE(crc32(data),14);h.writeUInt32LE(data.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(name.length,26)
  c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);h.copy(c,6,4);c.writeUInt32LE(offset,42)
  files.push(h,name,data);directory.push(c,name);offset+=30+name.length+data.length
 }
}
add()
const end=Buffer.alloc(22),central=Buffer.concat(directory)
end.writeUInt32LE(0x06054b50);end.writeUInt16LE(directory.length/2,8);end.writeUInt16LE(directory.length/2,10)
end.writeUInt32LE(central.length,12);end.writeUInt32LE(offset,16)
if(directory.length>1000||offset+central.length+22>Number(process.env.GAME_LIMIT_MIB||30)*1024**2)throw Error("PACKAGE_LIMIT")
writeFileSync("game.zip",Buffer.concat([...files,central,end]))
