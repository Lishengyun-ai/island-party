'use strict'
const http=require('node:http')
const {WebSocketServer,WebSocket}=require('ws')
const rooms=Array.from({length:6},()=>new Set())
const server=http.createServer((req,res)=>{
 if(req.url==='/healthz'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({ok:true,islands:rooms.length,limit:10,social:1}))}
 res.writeHead(302,{Location:'https://lishengyun-ai.github.io/island-party/'});res.end()
})
const sockets=new WebSocketServer({server,path:'/play',maxPayload:1024,perMessageDeflate:false,
 verifyClient:({origin})=>origin==='https://lishengyun-ai.github.io'||(!process.env.RENDER&&/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin))})
const {createHash}=require('node:crypto')
const online=new Map()
const clean=(s,n)=>typeof s==='string'?Array.from(s.replace(/[\p{Cc}\p{Cf}]/gu,'').trim()).slice(0,n).join(''):''
function send(ws,msg){
 if(ws?.readyState===WebSocket.OPEN&&ws.bufferedAmount<32768)ws.send(JSON.stringify(msg))
}
function card(ws){
 return {uid:ws.uid,name:ws.nick,skin:ws.state?.[5]||0,face:ws.state?.[6]||0}
}
function detach(ws){
 if(online.get(ws.uid)===ws)online.delete(ws.uid)
 if(ws.uid)for(const other of online.values())other.pending.delete(ws.uid)
}
function social(ws,a,now){
 if(!a||typeof a.type!=='string')return
 const note=text=>send(ws,{type:'note',text})
 if(a.type==='hello'){
  if(ws.uid||typeof a.token!=='string'||!/^([0-9a-f]{32})$/.test(a.token))return
  const uid=createHash('sha256').update(a.token).digest('hex').slice(0,12)
  if(online.has(uid)){note('这个存档已在另一窗口联机，请切换玩家');return}
  ws.uid=uid;ws.nick=clean(a.name,10)||'团团'+uid.slice(-4)
  ws.pending=new Set();ws.friends=new Set();ws.muted=new Set();ws.cool=new Map()
  online.set(uid,ws)
  send(ws,{type:'me',user:card(ws)})
  return
 }
 if(!ws.uid||online.get(ws.uid)!==ws)return
 if(a.type==='contacts'){
  if(!Array.isArray(a.ids)||!Array.isArray(a.mute))return
  for(const id of ws.friends)if(!a.ids.includes(id)){
   const peer=online.get(id)
   if(peer?.friends.delete(ws.uid))send(peer,{type:'removed',uid:ws.uid})
  }
  ws.friends=new Set(a.ids.slice(0,80))
  ws.muted=new Set(a.mute.slice(0,80))
  return
 }
 if(a.type==='rename'){
  const name=clean(a.name,10)
  if(name){ws.nick=name;send(ws,{type:'me',user:card(ws)})}
  return
 }
 if(ws.island<0)return
 if(a.type==='chat'){
  const text=clean(a.text,80)
  if(!text||a.island!==ws.island)return
  if(now-ws.spoke<950)return note('慢一点，稍后再发送')
  ws.spoke=now
  for(const peer of rooms[ws.island]){
   if(peer.uid&&!peer.muted.has(ws.uid)&&!ws.muted.has(peer.uid))
    send(peer,{type:'chat',island:ws.island,user:card(ws),text})
  }
  return
 }
 if(a.type==='search'){
  const q=clean(a.q,16).toLowerCase().replace(/^#/,'')
  const users=[]
  for(const peer of online.values()){
   if(peer===ws||peer.island<0||peer.muted.has(ws.uid)||ws.muted.has(peer.uid))continue
   if(q&&(peer.uid===q||peer.nick.toLowerCase().includes(q)))users.push(card(peer))
  }
  send(ws,{type:'results',users:users.slice(0,30)})
  return
 }
 const peer=online.get(a.uid)
 if(!peer||peer===ws||peer.island<0||peer.muted.has(ws.uid)||ws.muted.has(peer.uid))return note('对方暂时无法接收申请')
 if(a.type==='invite'){
  if(peer.pending.has(ws.uid))return note('已发过申请，请等对方回应')
  if(now-ws.cool.get(peer.uid)<30000)return note('请稍后再申请')
  if(peer.pending.size>=40||ws.friends.size>=80||peer.friends.size>=80)return note('申请或好友数量已满')
  peer.pending.add(ws.uid);ws.cool.set(peer.uid,now)
  send(peer,{type:'invite',user:card(ws)})
  note('好友申请已发送')
 }else if(a.type==='accept'||a.type==='decline'){
  if(!ws.pending.delete(peer.uid))return note('申请已过期，请重新申请')
  peer.pending.delete(ws.uid)
  if(a.type==='decline')return
  ws.friends.add(peer.uid);peer.friends.add(ws.uid)
  send(peer,{type:'added',user:card(ws)})
  send(ws,{type:'added',user:card(peer)})
 }
}
setInterval(()=>{
 for(const ws of online.values()){
  if(ws.island<0)continue
  const users=[]
  for(const id of ws.friends){
   const peer=online.get(id)
   if(peer?.friends.has(ws.uid)&&peer.island>=0&&!peer.muted.has(ws.uid)&&!ws.muted.has(id))
    users.push({...card(peer),island:peer.island})
  }
  const data=JSON.stringify({type:'friends',users})
  if(ws.directory!==data){ws.directory=data;send(ws,JSON.parse(data))}
  for(const [id,t] of ws.cool)if(Date.now()-t>30000)ws.cool.delete(id)
 }
},1100).unref()
let serial=0
function leave(ws){rooms[ws.island]?.delete(ws);ws.island=-1}
sockets.on('connection',ws=>{
 ws.id=++serial;ws.island=-1;ws.last=Date.now();ws.lastState=0;ws.budget=16;ws.refill=Date.now()
 ws.send(JSON.stringify({id:ws.id}))
 ws.on('error',()=>leave(ws))
 ws.on('close',()=>{leave(ws);detach(ws)})
 ws.on('message',raw=>{
  const now=Date.now()

  let a
  try{a=JSON.parse(raw.toString())}catch{return}
  if(!Array.isArray(a)){
   ws.budget=Math.min(16,ws.budget+(now-ws.refill)/250);ws.refill=now
   if(ws.budget>=1){ws.budget--;social(ws,a,now)}
   return
  }
  if(now-ws.lastState<40)return
  ws.lastState=now
  if(a.length!==13||!a.every(Number.isFinite))return
  let [id,x,y,h,angle,skin,face,ride,vehicle,moving,roll,dive,emote]=a
  if(!Number.isInteger(id)||id<0||id>=rooms.length||Math.abs(x)>23000||Math.abs(y)>18000||h<0||h>2500)return
  ws.last=now
  if(ws.island!==id){
    if(rooms[id].size>=10){
      if(ws.refusal!==id)ws.send(JSON.stringify({full:id,previous:ws.island}))
      ws.refusal=id;return
    }
    leave(ws);rooms[id].add(ws);ws.island=id
  }
  ws.refusal=-1
  const bounded=(n,m)=>Math.max(0,Math.min(m,Math.floor(n)))
  ws.state=[ws.id,x,y,h,angle%6.283185,bounded(skin,13),bounded(face,8),bounded(ride,3),bounded(vehicle,3),+!!moving,roll%6.283185,+!!dive,bounded(emote,3)]
 })
})
setInterval(()=>{
 const now=Date.now()
 for(const ws of sockets.clients)if(now-ws.last>18000)ws.terminate()
 rooms.forEach((room,island)=>{
  if(!room.size)return
  const payload=JSON.stringify({island,players:Array.from(room,w=>w.uid?[...w.state,w.uid,w.nick]:w.state)})
  for(const ws of room)if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<8192)ws.send(payload)
 })
},100).unref()
server.listen(Number(process.env.PORT||8787),'0.0.0.0',()=>console.log('Island party ready'))
process.once('SIGTERM',()=>{for(const w of sockets.clients)w.terminate();server.close()})
