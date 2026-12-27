'use strict'
const socialUI=(()=>{
 const storage=keyFor('social')
 let data
 try{data=JSON.parse(readLocal(storage))}catch{}
 if(!data)data={token:Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join(''),friends:{},mute:{}}
 const persist=()=>save('social',JSON.stringify(data))
 const invites=new Map(),bubbles=new Map()
 let friends=new Map(),history=[],results=[],room=-1,ready=false,unread=0,timer
 const send=msg=>{
  if(wsConn?.readyState!==1||!ready){notice(location.protocol==='file:'?'请用联机版或安卓 APP':'正在连接，请稍后再试');return false}
  wsConn.send(JSON.stringify(msg));return true
 }
 function contacts(){
  persist()
  if(ready)send({type:'contacts',ids:Object.keys(data.friends),mute:Object.keys(data.mute)})
 }
 function reset(){
  ready=false;friends.clear();invites.clear();results=[];room=-1;history=[];bubbles.clear();unread=0;renderMessages();refresh()
 }
 function join(sock){
  reset();persist()
  sock.send(JSON.stringify({type:'hello',token:data.token,name:data.me?.name}))
 }
 function switchRoom(id){
  if(room===id)return
  room=id;history=[];unread=0;bubbles.clear();renderMessages();refresh()
 }
 function notice(text){
  const el=$('#socialNote')
  if(!el){toast(text,2);return}
  el.textContent=text;clearTimeout(timer)
  timer=setTimeout(()=>{el.textContent=''},3200)
 }
 const who=a=>({uid:a[13],name:a[14],skin:a[5],face:a[6],island:zone.id})
 const peers=()=>linked&&zone.id===activeRoom?remote.filter(a=>a[13]).map(who):[]
 const find=id=>peers().find(p=>p.uid===id)||friends.get(id)||results.find(p=>p.uid===id)||invites.get(id)||data.friends[id]||data.mute[id]
 function handle(m){
  const u=m.user,id=u?.uid
  switch(m.type){
   case 'joined':room=-1;switchRoom(m.island);return
   case 'me':ready=true;data.me=u;contacts();break
   case 'note':notice(m.text);return
   case 'friends':
    friends=new Map(m.users.map(v=>[v.uid,v]))
    for(const v of m.users)if(data.friends[v.uid])data.friends[v.uid]={...v,island:undefined}
    persist();break
   case 'results':results=m.users;break
   case 'invite':
    if(data.mute[id])return
    invites.set(id,u);notice(u.name+' 想加你为好友');break
   case 'removed':delete data.friends[m.uid];friends.delete(m.uid);persist();break
   case 'added':invites.delete(id);data.friends[id]=u;persist();notice('你和'+u.name+'成为好友啦');break
   case 'chat':
    if(m.island!==zone.id||data.mute[id])return
    switchRoom(m.island)
    history.push(m);if(history.length>40)history.shift()
    bubbles.set(id,{text:m.text,until:Date.now()+4300})
    if(screen!=='chat'&&id!==data.me?.uid)unread++
    renderMessages();break
  }
  refresh()
 }
 function node(parent,tag,text,action){
  const el=document.createElement(tag);el.textContent=text
  if(action)el.onclick=action
  parent.append(el);return el
 }
 function panel(type,title,body){
  show(type,title,'<section id="socialPanel">'+body+'<div id="socialNote" role="status"></div></section>')
 }
 function renderMessages(){
  const list=$('#conversation');if(!list)return
  list.replaceChildren()
  if(!history.length)node(list,'p','还没有人说话，来打个招呼吧！')
  for(const m of history){
   const line=node(list,'div',''),me=m.user.uid===data.me.uid
   if(me)line.className='myLine'
   node(line,'button',me?'我':m.user.name,()=>detail(m.user,'chat'))
   node(line,'span',m.text)
  }
  list.scrollTop=list.scrollHeight
 }
 function chat(){
  unread=0
  panel('chat',zone.name+' · 同岛聊天','<small>同岛所有人可见，请勿发送电话、住址等个人信息。</small><div id="conversation"></div><form id="say"><input aria-label="聊天内容" id="words" maxlength="80" autocomplete="off" placeholder="说点什么…"><button>发送</button></form>')
  renderMessages();refresh()
  $('#say').onsubmit=e=>{
   e.preventDefault();const text=$('#words').value.trim()
   if(text&&linked&&activeRoom===zone.id&&send({type:'chat',island:zone.id,text}))$('#words').value=''
   else if(text&&!linked)notice('等待联机成功后再发送')
   $('#words').focus()
  }
  $('#words').focus()
 }
 function accept(u,yes){
  if(send({type:yes?'accept':'decline',uid:u.uid})){
   invites.delete(u.uid);refresh()
  }
 }
 function detail(u,back){
  const id=u.uid
  u=find(id)||u
  panel('detail','玩家详情','<div id="person"></div>')
  const el=$('#person')
  const cv=node(el,'canvas','');cv.width=280;cv.height=230
  c=cv.getContext('2d');push(140,130,1);egg(u.skin,0,0,0,0,false,0,{wear:[-1,-1,-1,-1,-1],face:u.face});pop();c=main
  node(el,'strong',u.name+'  #'+id)
  node(el,'p','皮肤 · '+skins[u.skin][0]+'　表情 · '+moods[u.face])
  const live=peers().find(v=>v.uid===id)||friends.get(id)
  if(live)node(el,'p','正在'+islands[live.island].name)
  if(id!==data.me?.uid){
   if(!data.mute[id]){
    if(data.friends[id]){
     if(live&&!peers().some(v=>v.uid===id))node(el,'button','去好友房间',()=>{
      if(send({type:'meet',uid:id,island:live.island})&&live.island!==zone.id)travelTo(live.island)
     })
     node(el,'button','删除好友',()=>{delete data.friends[id];friends.delete(id);contacts();directory()})
    }else if(invites.has(id))node(el,'button','同意申请',()=>{accept(u,true);directory()})
    else node(el,'button','加好友',()=>send({type:'invite',uid:id}))
   }
   node(el,'button',data.mute[id]?'取消屏蔽':'屏蔽',()=>{
    if(data.mute[id])delete data.mute[id]
    else{
     if(Object.keys(data.mute).length>=80){notice('屏蔽列表已满');return}
     data.mute[id]=u;invites.delete(id);bubbles.delete(id);history=history.filter(m=>m.user.uid!==id)
    }
    contacts();directory()
   })
  }
  node(el,'button',back==='chat'?'返回聊天':'好友列表',back==='chat'?chat:directory)
 }
 function directory(){
  results=[]
  panel('friends','好友','<div id="mine"></div><form id="findForm"><input id="lookup" placeholder="搜索在线昵称或编号" maxlength="16" aria-label="搜索玩家"><button>搜索</button></form><div id="people"></div>')
  $('#findForm').onsubmit=e=>{
   e.preventDefault()
   const q=$('#lookup').value.trim()
   results=[];refresh()
   if(q&&ready)send({type:'search',q})
  }
  refresh()
 }
 function refresh(){
  $('#friends').textContent='好友'+(invites.size?' ('+invites.size+')':'')
  $('#chat').textContent='聊天'+(unread?' ('+min(unread,99)+')':'')
  const status=location.protocol==='file:'?'离线版不支持联机，请用网页版或安卓 APP':!view3?'当前设备处于单人兼容模式':!ready?'正在连接联机服务…':''
  if(screen==='chat'&&$('#words')){
   $('#words').placeholder=status||'说点什么…'
   $('#words').disabled=!!status
  }
  if(screen!=='friends')return
  const mine=$('#mine'),list=$('#people')
  mine.replaceChildren();list.replaceChildren()
  if(data.me){
   node(mine,'span',data.me.name+' · 编号 '+data.me.uid)
   node(mine,'button','改昵称',()=>{
    panel('rename','修改公开昵称','<p>其他玩家可以看到和搜索这个名字。</p><form id="editName"><input id="alias" maxlength="10" aria-label="公开昵称" required><button>保存</button></form>')
    $('#alias').value=data.me.name
    $('#editName').onsubmit=e=>{
     e.preventDefault()
     const name=$('#alias').value.trim()
     if(name&&send({type:'rename',name}))directory()
    }
   })
  }
  if(status)node(list,'p',status)
  function group(title,users,kind){
   node(list,'h3',title+' · '+users.length)
   for(const u of users){
    const row=node(list,'div','');row.className='friendRow'
    const loc=kind==='saved'?(friends.has(u.uid)?islands[friends.get(u.uid).island].name:'离线'):skins[u.skin][0]
    const card=node(row,'button','',()=>detail(u))
    node(card,'strong',u.name+' · '+loc)
    node(card,'small','#'+u.uid)
    if(kind==='invite'){
     node(row,'button','同意',()=>accept(u,true))
     node(row,'button','拒绝',()=>accept(u,false))
    }else node(row,'button','详情',()=>detail(u))
   }
  }
  if(invites.size)group('好友申请',[...invites.values()],'invite')
  if($('#lookup').value.trim())group('在线搜索结果',results)
  const q=$('#lookup').value.trim().toLowerCase().replace(/^#/,'')
  group('我的好友',Object.values(data.friends).map(u=>friends.get(u.uid)||u).filter(u=>u.name.toLowerCase().includes(q)||u.uid.includes(q)),'saved')
  group('同岛玩家',peers())
  if(Object.keys(data.mute).length)group('已屏蔽',Object.values(data.mute))
 }
 function bubble(id){
  const b=bubbles.get(id)
  if(!b||b.until<Date.now())return ''
  return Array.from(b.text).slice(0,9).join('')+(Array.from(b.text).length>9?'…':'')
 }
 function open(a){
  if(a[13])detail(who(a))
  else toast('对方使用旧版游戏，暂时无法加好友')
 }
 $('#friends').onclick=directory
 $('#chat').onclick=chat
 let last=''
 function sync(id){
  switchRoom(id)
  const key=remote.map(a=>a[0]+':'+a[14]).join(',')
  if(key!==last){last=key;if(screen==='friends')refresh()}
 }
 return {join,reset,handle,sync,bubble,open,self:()=>data.me?.uid}
})()
