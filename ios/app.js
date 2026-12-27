'use strict'
$('#installApp').hidden=true
$('#panelClose').onclick=()=>$('#appPanel').close()
$('#appPanel').addEventListener('keydown',event=>event.stopPropagation())
$('#shareApp').onclick=()=>postPlanet('share')
$('#profiles').onclick=()=>{
 playersMenu()
 $('#panelBody p').textContent='输入原存档名继续，输入新名字建号。进度保存在本机。换设备前请导出存档，好友名单不会随存档转移。'
 $('#exportSave').onclick=()=>{
  const place=JSON.parse(readLocal(keyFor('place')))
  postPlanet('export',{json:JSON.stringify({version:1,name:roster()[profile]||guest(profile),skin,account,place})})
 }
}
window.pausePlanet=()=>{
 rememberPlace();clearInputs()
 if(ac?.state==='running')ac.suspend()
}
new MutationObserver(()=>{if(screen==='win')postPlanet('reward')}).observe(modal,{attributes:true,attributeFilter:['open']})
