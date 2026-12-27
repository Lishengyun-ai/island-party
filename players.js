'use strict';
function readLocal(key,fallback=null){try{return localStorage.getItem(key)??fallback}catch{return fallback}}
let profile=readLocal('isle.current','0')
try{profile=sessionStorage.getItem('isle.current')||profile}catch{}
const keyFor=(k,id=profile)=>'danzai.'+(id==='0'?'':id+'.')+k
let savedPosition=null
function rememberPlace(){
 if(!p||park||screen==='lobby')return
 const loc={x:riding?0:Math.round(p.x),y:riding?fairZ+1840:Math.round(p.y),yaw,heading,vehicle,altitude,gravity}
 const next=JSON.stringify(loc)
 if(next!==savedPosition){save('place',next);savedPosition=next}
}
function resumeGame(){
 try{
  const loc=JSON.parse(readLocal(keyFor('place')))
  if(!loc||![loc.x,loc.y,loc.yaw,loc.heading,loc.altitude].every(Number.isFinite))return
  p=player(loc.x,loc.y);yaw=loc.yaw;heading=loc.heading
  gravity=[0,1,2].includes(loc.gravity)?loc.gravity:1
  $('#formula').textContent=['轻重力','重力秘方','强重力'][gravity]
  vehicle=account.vehicles.includes(loc.vehicle)&&[1,2,3].includes(loc.vehicle)?loc.vehicle:0
  altitude=aircraft()?clamp(loc.altitude,0,vehicle===1?420:1150):0
  seaUpdate()
  focus=places.findIndex(([,a,b])=>hypot(a-p.x,b-p.y)<580)
 }catch{}
}
setInterval(rememberPlace,1800)
window.addEventListener('pagehide',rememberPlace)
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberPlace()})
const guest=id=>'岛友'+id.slice(-4)
function roster(){try{return JSON.parse(readLocal('isle.names','{"0":"岛友一号"}'))}catch{return {'0':'岛友一号'}}}
function useProfile(id){
 try{localStorage.setItem('isle.current',id);sessionStorage.setItem('isle.current',id);location.reload()}
 catch{alert('请允许本地存储后再切换玩家')}
}
function playersMenu(){
 const dialog=$('#appPanel')
 $('#panelTitle').textContent='当前存档 · '+(roster()[profile]||guest(profile))
 $('#panelBody').innerHTML='<p>输入原来的存档名继续玩，或输入新名字创建独立存档。请记住名字，进度只保存在这台设备的当前浏览器。</p><form id="switchSave"><input id="nickname" maxlength="10" autocomplete="off" required placeholder="请输入存档名" aria-label="存档名"><button class="cta" id="newPlayer">继续</button></form><p id="saveTip" role="status"></p><p><button id="exportSave">导出我的存档</button>　<button id="importSave">导入为新玩家</button></p><input type="file" hidden id="openSave" accept=".json">'
 cloudPanel()
 const field=$('#nickname'),tip=$('#saveTip')
 function add(name,data,look,place){
  const names=roster()
  const id=crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)
  let label=name.slice(0,10)||guest(id),n=1
  while(Object.values(names).includes(label)){
   const suffix=String(++n)
   label=name.slice(0,10-suffix.length)+suffix
  }
  names[id]=label
  try{
   if(data){localStorage.setItem(keyFor('island',id),JSON.stringify(data));localStorage.setItem(keyFor('look',id),look);if(place)localStorage.setItem(keyFor('place',id),JSON.stringify(place))}
   localStorage.setItem('isle.names',JSON.stringify(names));useProfile(id)
  }catch{alert('当前设备无法写入存档')}
 }
 let pending=''
 field.oninput=()=>{pending='';tip.textContent='';$('#newPlayer').textContent='继续'}
 $('#switchSave').onsubmit=e=>{
  e.preventDefault()
  const name=field.value.trim()
  if(!name){tip.textContent='请输入存档名';return}
  const matches=Object.entries(roster()).filter(([,v])=>v===name)
  if(matches.length===1){const id=matches[0][0];if(id===profile)dialog.close();else useProfile(id);return}
  if(matches.length>1){
   tip.textContent='有同名旧档，请选择：'
   matches.forEach(([id],i)=>{
    const b=document.createElement('button')
    b.type='button';b.textContent=name+' · '+(i+1);b.onclick=()=>useProfile(id);tip.append(b)
   });return
  }
  if(name===pending){add(name);return}
  pending=name;tip.textContent='没找到「'+name+'」。确认创建新存档？旧进度会保留。'
  $('#newPlayer').textContent='确认新建'
 }
 $('#exportSave').onclick=()=>{
  const a=document.createElement('a')
  a.download='团团星球-存档.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,name:roster()[profile],skin,account,place:JSON.parse(readLocal(keyFor("place")))})],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 $('#importSave').onclick=()=>$('#openSave').click()
 $('#openSave').onchange=async e=>{
  try{
   const f=e.target.files[0];if(!f||f.size>50000)throw Error()
   const b=JSON.parse(await f.text()),d=b.account
   if(b.version!==1||typeof b.name!=='string'||!Number.isInteger(b.skin)||b.skin<0||b.skin>13)throw Error()
   const clean={}
   for(const [key,limit] of Object.entries({coins:1e8,xp:180,rounds:3,face:8,claimed:10,vehicle:3})){
    if(!Number.isInteger(d[key])||d[key]<0||d[key]>limit)throw Error()
    clean[key]=d[key]
   }
   for(const key of ['vehicles','looks','expressions','owned','wear','souvenirs','stars']){
    if(!Array.isArray(d[key])||d[key].length>30||!d[key].every(v=>Number.isInteger(v)&&v>=-1&&v<20))throw Error()
    clean[key]=d[key]
   }
   if(clean.wear.length!==5||clean.wear.some((v,j)=>v!==-1&&v!==j&&v!==j+5))throw Error()
   for(const [k,min,max] of [['vehicles',1,3],['looks',10,13],['expressions',5,8],['owned',0,9],['stars',0,4],['souvenirs',0,3]]){
    if(clean[k].some(i=>i<min||i>max))throw Error()
   }
   if(Number.isSafeInteger(d.cityLevel)&&d.cityLevel>0)clean.cityLevel=d.cityLevel
   clean.records={};for(let i=0;i<10;i++)if(Number.isFinite(d.records?.[i]))clean.records[i]=d.records[i]
   clean.receipts=receiptsFor({...clean,receipts:d.receipts})
   add(b.name+'副本',clean,b.skin,b.place)
  }catch{alert('无法读取这份存档，请选择从游戏导出的 JSON 文件。')}
 }
 dialog.showModal()
}
$('#profiles').onclick=playersMenu
$('#profiles').textContent='存档 · '+(roster()[profile]||guest(profile))
const rides=['','摩天轮','旋转木马','蹦床'],motors=['步行','飞行滑板','小汽车','飞机']
const fairX=0,fairZ=14500
const stations=[[0,0],[-930,-340],[870,-270],[0,630]]
let riding=0,rideTime=0,vehicle=0,altitude=0,heading=0,remote=[],linked=false
function resetTrip(){
 riding=0;rideTime=0;altitude=0;vehicle=0;heading=0
}
function rideClock(){return (Date.now()%86400000)/1000}
function seatAngle(i,t,id){return t*(i===1?.56:1.14)+(id%(i===1?12:8))*TAU/(i===1?12:8)}
function rideSpot(i,t,id=localId){
 const [x,z]=stations[i],a=seatAngle(i,t,id)
 if(i===1)return [x+430*sin(a),510-430*cos(a),fairZ+z]
 if(i===2)return [x+247*sin(a),145+35*sin(a*3),fairZ+z+247*cos(a)]
 return [x,60+540*abs(sin(3*t)),fairZ+z]
}
function attractions(){
 if(riding){disembark();return}
 show('fun','游乐岛','<p>点选设施开始游玩，按「下车」或空格离开。</p><div class="rides">'+rides.slice(1).map((n,i)=>'<button class="cta" data-ride="'+(i+1)+'">'+n+'</button>').join('')+'</div>')
 document.querySelectorAll('[data-ride]').forEach((b,i)=>b.onclick=()=>{
  travelTo(5);resetTrip();riding=i+1;rideTime=0;beep(400,800,.3)
 })
}
function disembark(){
 if(riding){
  yaw=0;const [x,z]=stations[riding];p=player(x,fairZ+z+490);resetTrip();clearInputs()
 }
}
function surfing(){return !park&&afloat&&!vehicle}
function vehicles(){
 show('vehicles','我的载具','<button id="ponyRide" class="cta">小马冲浪板 · 免费出海</button><p>步行入海自动上板，速度为走路的两倍。飞行滑板、小汽车和飞机每辆 20 枚星星币。飞行时用升降按钮或 R、F 调整高度。</p><div class="rides">'+motors.map((name,i)=>'<button class="cta" data-car="'+i+'">'+name+(i&&!account.vehicles.includes(i)?' · 20 星星币':vehicle===i?' ✓':'')+'</button>').join('')+'</div><p id="cash">余额 '+account.coins+' 星星币</p>')
 $('#ponyRide').onclick=()=>{
  hide();disembark();resetTrip();clearInputs();goal=null;focus=-1
  if(!afloat)p=player(0,-7650)
  yaw=0;heading=1.05;seaUpdate();rememberPlace();toast('小马冲浪板 · 靠岸自动下板')
 }
 document.querySelectorAll('[data-car]').forEach((b,i)=>b.onclick=()=>{
   if(i&&!buyItem('vehicles',i,20,$('#cash')))return
   useVehicle(i)
 })
}
function useVehicle(i){
 if(park||i&&!account.vehicles.includes(i))return
 hide();disembark();goal=null;vehicle=i;altitude=i===1?155:i===3?390:0
 p.roll=p.dive=p.h=p.v=0;account.vehicle=i;syncAccount();rememberPlace()
}
function aircraft(){return !park&&(vehicle===1||vehicle===3)}
function tickTravel(dt){
 if(riding){
  rideTime=riding===3?rideTime+dt:rideClock()
  ;[p.x,p.h,p.y]=rideSpot(riding,rideTime)
  heading=riding===2?seatAngle(2,rideTime,localId)+PI/2:0
  if(riding===3&&sin(rideTime*3)>0&&abs(sin(rideTime*3))<dt*3)beep(260,680)
  return true
 }
 if(aircraft())altitude=clamp(altitude+dt*510*(Number(keys.has('KeyR'))-Number(keys.has('KeyF'))),0,vehicle===1?420:1150)
 return false
}
for(const [id,k] of [['#up','KeyR'],['#down','KeyF']]){
 $(id).onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);keys.add(k)}
 $(id).onlostpointercapture=()=>keys.delete(k)
}
$('#cars').onclick=vehicles;$('#fair').onclick=attractions
$('#wave').onclick=()=>{waveUntil=Date.now()+2800;beep(370,760)}
function statusUI(){
 $('#extra').hidden=park
 $('#fair').textContent=riding?'下车':'游乐岛'
 $('#cars').textContent=surfing()?'冲浪中':vehicle?motors[vehicle]:'载具'
 $('#heightKeys').hidden=!aircraft()
 $('#actions').hidden=!!riding
 joy.hidden=!!riding
}
let rejected=0,wsConn,localId=0,nextConnect=0,waveUntil=0,activeRoom=-1,lastFull=-1
function onlineTick(){
 const enabled=screen!=='lobby'&&!park&&screen!=='room'&&!document.hidden&&location.protocol!=='file:'
 if(!enabled){
   $('#presence').textContent='单人离线'
   if(wsConn){wsConn.close();wsConn=null;socialUI.reset()}
   remote=[];linked=false;activeRoom=-1;return
 }
 if(!wsConn&&navigator.onLine&&Date.now()>=nextConnect){
  const local=['localhost','127.0.0.1'].includes(location.hostname)
  const sock=new WebSocket(local?'ws://127.0.0.1:8787/play':'wss://island-party-live.onrender.com/play')
  wsConn=sock;nextConnect=Date.now()+5000
  sock.onmessage=e=>{
   if(wsConn!==sock)return
   const data=JSON.parse(e.data)
   if(data.type){socialUI.handle(data);return}
   if(data.id){localId=data.id;socialUI.join(sock);return}
   if(data.full!==undefined&&data.full===zone.id){
     if(++rejected>=6){rejected=0;nextConnect=Date.now()+15000;sock.close();wsConn=null;linked=false;remote=[];socialUI.reset();toast("六座岛都已满员，稍后会自动重试",5);return}
     lastFull=data.full;resetTrip();goal=null
     const other=data.previous>=0?data.previous:(zone.id+1)%6
     if(screen)hide()
     travelTo(other);toast(islands[lastFull].name+'已满 10 人，已换岛',3);return
   }
   if(data.island!==zone.id||!data.players)return
   rejected=0;linked=true;activeRoom=data.island
   remote=data.players.filter(a=>a[0]!==localId);socialUI.sync(zone.id)
  }
  sock.onclose=()=>{if(sock===wsConn){wsConn=null;remote=[];linked=false;socialUI.reset();nextConnect=Date.now()+3000}}
 }
 if(wsConn?.readyState===1&&wsConn.bufferedAmount<4096){
   wsConn.send(JSON.stringify([zone.id,Math.round(p.x),Math.round(p.y),Math.round(p.h+altitude),heading,skin,account.face,riding,vehicle,+p.moving,p.angle,+!!p.dive,+(Date.now()<waveUntil)]))
 }
 $('#presence').textContent=linked&&activeRoom===zone.id?'同岛 '+(remote.length+1)+'/10':navigator.onLine&&location.protocol!=='file:'?'联机中…':'单人离线'
}
setInterval(onlineTick,120)
window.addEventListener('pagehide',()=>wsConn?.close())
document.addEventListener('visibilitychange',onlineTick)
