'use strict';
(() => {
  const onWeb = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1'
  const base = 'https://lishengyun-ai.github.io/island-party/2d.html'
  const install = $('#installApp'), share = $('#shareApp'), panel = $('#appPanel')
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone
  let promptInstall
  if(onWeb && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{install.dataset.offline='failed'})
  }
  install.hidden = !onWeb || !!standalone
  window.addEventListener('beforeinstallprompt', e => {e.preventDefault();promptInstall=e})
  window.addEventListener('appinstalled',()=>{install.hidden=true;promptInstall=null})
  function message(title,body){
    $('#panelTitle').textContent=title
    $('#panelBody').innerHTML=body
    panel.showModal()
  }
  $('#panelClose').onclick=()=>panel.close()
  panel.onclose=()=>install.blur()
  panel.addEventListener('keydown',e=>e.stopPropagation())
  install.onclick=async()=>{
    if(promptInstall){
      const request=promptInstall
      promptInstall=null
      try{await request.prompt();await request.userChoice;return}catch{}
    }
    const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
    const help=ios?'在 Safari 中打开游戏，点分享按钮，选择「添加到主屏幕」。':'用 Chrome 或 Edge 打开游戏，点浏览器菜单，选择「安装应用」或「添加到主屏幕」。'
    message('安装到桌面','<p>'+help+'</p><p>如果在聊天软件中看不到安装选项，请先用系统浏览器打开链接。</p>')
  }
  share.onclick=async()=>{
    if(navigator.share){
      try {await navigator.share({title:'团团星球',text:'一起来星球，快乐滚不停！',url:base});return}
      catch(err){if(err.name==='AbortError')return}
    }
    let copied=false
    try{await navigator.clipboard.writeText(base);copied=true}catch{}
    message('分享给朋友','<p>'+(copied?'游戏链接已复制，粘贴给朋友就能玩。':'复制下方链接发给朋友。')+'</p><input id="shareLink" readonly value="'+base+'" aria-label="游戏链接">'+(onWeb?'<img src="play-qr.png" alt="扫码打开游戏">':''))
    $('#shareLink').onclick=e=>e.target.select()
    if(!copied)$('#shareLink').select()
  }
})()
