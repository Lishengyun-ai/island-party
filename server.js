'use strict'
const http=require('node:http')
const {WebSocketServer,WebSocket}=require('ws')
const limit=10
const rooms=Array.from({length:6},()=>({active:new Set(),available:new Set()}))
const server=http.createServer((req,res)=>{
 if(req.url==='/healthz'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({ok:true,islands:rooms.length,limit,social:0,autoRooms:true}))}
 res.writeHead(302,{Location:'https://lishengyun-ai.github.io/island-party/'});res.end()
})
const sockets=new WebSocketServer({server,path:'/play',maxPayload:1024,perMessageDeflate:false,
 verifyClient:({origin})=>origin==='https://lishengyun-ai.github.io'||(!process.env.RENDER&&/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin))})
let serial=0
function leave(ws){
 if(!ws.room)return
 const pool=rooms[ws.island],room=ws.room
 room.delete(ws)
 if(room.size)pool.available.add(room)
 else{pool.active.delete(room);pool.available.delete(room)}
 ws.room=null;ws.island=-1
}
function enter(ws,id){
 const pool=rooms[id]
 const room=pool.available.values().next().value||new Set()
 leave(ws)
 room.add(ws);ws.room=room;ws.island=id
 pool.active.add(room)
 if(room.size===limit)pool.available.delete(room)
 else pool.available.add(room)

}
sockets.on('connection',ws=>{
 ws.id=++serial;ws.island=-1;ws.last=Date.now();ws.lastState=0
 ws.send(JSON.stringify({id:ws.id}))
 ws.on('error',()=>leave(ws))
 ws.on('close',()=>{leave(ws)})
 ws.on('message',raw=>{
  const now=Date.now()

  let a
  try{a=JSON.parse(raw.toString())}catch{return}
  if(!Array.isArray(a))return
  if(now-ws.lastState<40)return
  ws.lastState=now
  if(a.length!==13||!a.every(Number.isFinite))return
  let [id,x,y,h,angle,skin,face,ride,vehicle,moving,roll,dive,emote]=a
  if(!Number.isInteger(id)||id<0||id>=rooms.length||Math.abs(x)>23000||Math.abs(y)>18000||h<0||h>2500)return
  ws.last=now
  if(ws.island!==id)enter(ws,id)
  const bounded=(n,m)=>Math.max(0,Math.min(m,Math.floor(n)))
  ws.state=[ws.id,x,y,h,angle%6.283185,bounded(skin,13),bounded(face,8),bounded(ride,3),bounded(vehicle,3),+!!moving,roll%6.283185,+!!dive,bounded(emote,3)]
 })
})
setInterval(()=>{
 const now=Date.now()
 for(const ws of sockets.clients)if(now-ws.last>18000)ws.terminate()
 rooms.forEach((pool,island)=>pool.active.forEach(room=>{
  const payload=JSON.stringify({island,players:Array.from(room,w=>w.state)})
  for(const ws of room)if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<8192)ws.send(payload)
 }))
},100).unref()
server.listen(Number(process.env.PORT||8787),'0.0.0.0',()=>console.log('Island party ready'))
process.once('SIGTERM',()=>{for(const w of sockets.clients)w.terminate();server.close()})
