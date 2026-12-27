'use strict'
const cloudPanel=(()=>{
 const configKey='tt.cloud.config',sessionKey='tt.cloud.session'
 const read=k=>JSON.parse(readLocal(k)||'null')
 const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
 let cfg=read(configKey),session=read(sessionKey),busy=false,conflict=null,status=''
 const active=()=>session&&profile===session.profile
 const snapshot=()=>Object.fromEntries(['island','place','look','social'].map(k=>[k,readLocal(keyFor(k))]))
 function show(msg){
  status=msg
  const el=$('#cloudState')
  if(el)el.textContent=msg
 }
 async function request(path,body,token){
  const headers={apikey:cfg.key,'Content-Type':'application/json'}
  if(token)headers.Authorization='Bearer '+token
  const r=await fetch(cfg.url+path,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(15000)})
  if(!r.ok)throw Error('连接失败 '+r.status+'，请检查配置、邮箱验证或重新登录')
  return r.json()
 }
 function credentials(auth){
  return {token:auth.access_token,refresh:auth.refresh_token,until:Date.now()+auth.expires_in*1000-60000,email:auth.user.email,profile:'cloud-'+cfg.url.split('.')[0].slice(8)+'-'+auth.user.id}
 }
 const baseKey=()=>session.profile+'.base'
 function install(row){
  const id=session.profile,names=roster()
  names[id]||='云端'+id.slice(-5)
  put('isle.names',names)
  for(const k of ['island','place','look','social']){
   const v=row.data[k]
   if(typeof v==='string')localStorage.setItem(keyFor(k,id),v)
  }
  put(baseKey(),row);put(sessionKey,session);useProfile(id)
 }
 async function sync(first=false,choice=''){
  if(busy||!session||(!first&&!active())||(conflict&&!choice))return
  busy=true
  try{
   if(session.until<Date.now()){
    session=credentials(await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh}))
    put(sessionKey,session)
   }
   const rpc=(fn,args)=>request('/rest/v1/rpc/'+fn,args,session.token)
   const base=read(baseKey()),local=snapshot()
   const row=await rpc('tt_read',{})
   if(first&&row){install(row);return}
   if(!first&&!row&&base){show('云端记录不可用，已暂停上传');return}
   if(!first&&row&&row.rev!==base?.rev){
    if(choice==='remote'&&conflict?.rev===row.rev){install(row);return}
    if(choice!=='local'||conflict?.rev!==row.rev){
     if(screen==='lobby'&&Object.keys(local).every(k=>local[k]===base?.data?.[k])){install(row);return}
     conflict=row;show('另一台设备有新进度，请选择继续哪份。两份都保留至选择时。')
     if($('#cloudChoice'))$('#cloudChoice').hidden=false
     else toast('云进度有更新，回首页打开存档选择',5)
     return
    }
   }
   if(!first&&!choice&&row&&Object.keys(local).every(k=>local[k]===base?.data?.[k])){show('已同步');return}
   const saved=await rpc('tt_write',{expected:row?.rev||0,payload:local})
   if(!saved){show('另一台设备刚刚保存，请稍后再试');return}
   if(first){install(saved);return}
   put(baseKey(),saved);conflict=null;show('已同步')
   if($('#cloudChoice'))$('#cloudChoice').hidden=true
  }catch(e){show(e.message||'同步失败，保留本机进度');if(first)session=read(sessionKey)}
  finally{busy=false}
 }
 setInterval(()=>{if(active()&&!document.hidden)sync()},12000)
 window.addEventListener('online',()=>sync())
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 if(active())setTimeout(()=>sync(),600)
 return function(){
  const block=document.createElement('div');$('#panelBody').append(block)
  block.innerHTML='<hr><b>跨设备同步 · 测试版</b><p id="cloudState"></p><div id="cloudChoice" hidden><button id="cloudRemote">使用云端，覆盖本机</button><button id="cloudLocal">使用本机，覆盖云端</button></div>'
  $('#cloudChoice').hidden=!conflict
  $('#cloudRemote').onclick=()=>sync(false,'remote')
  $('#cloudLocal').onclick=()=>sync(false,'local')
  if(active()){
   show(session.email+' · '+(status||'等待同步'))
   const button=document.createElement('button');button.textContent='立即同步';button.onclick=()=>sync();block.append(button)
  }else if(!session){
   block.insertAdjacentHTML('beforeend','<details><summary>配置测试项目</summary><input id="project" placeholder="https://项目编号.supabase.co"><input id="publicKey" placeholder="sb_publishable_…"><button id="setProject">保存配置</button></details>')
   $('#setProject').onclick=()=>{
    const url=$('#project').value.trim().replace(/\/$/,''),key=$('#publicKey').value.trim()
    if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!/^sb_publishable_[\w-]+$/.test(key))return show('请检查项目网址和公开密钥')
    put(configKey,{url,key});cfg={url,key};block.remove();cloudPanel()
   }
   if(!cfg)return show('未配置云服务，进度仅保存在本机')
   show('首次登录新账号将复制当前进度，已有账号将打开云端档案。')
   block.insertAdjacentHTML('beforeend','<input id="mail" type="email" placeholder="邮箱"><input id="pass" type="password" placeholder="密码"><button id="loginCloud">登录</button><button id="signupCloud">注册</button>')
   async function login(register){
    if(busy)return
    busy=true
    try{
     const auth=await request(register?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{email:$('#mail').value.trim(),password:$('#pass').value})
     $('#pass').value=''
     if(!auth.access_token)return show('请查收验证邮件，验证后登录')
     session=credentials(auth);busy=false;await sync(true)
    }catch(e){show(e.message)}finally{busy=false}
   }
   $('#loginCloud').onclick=()=>login(false);$('#signupCloud').onclick=()=>login(true)
  }else{
   const b=document.createElement('button');b.textContent='返回云端存档';b.onclick=()=>useProfile(session.profile);block.append(b)
  }
  if(session){
   const b=document.createElement('button');b.textContent='断开同步（保留本机档案）'
   b.onclick=()=>{if(!busy){put(sessionKey,null);session=null;conflict=null;block.remove();cloudPanel()}};block.append(b)
  }
 }
})()
