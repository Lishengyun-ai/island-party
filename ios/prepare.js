const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8').replace(/^\uFEFF/,'')
let html=read('index.html')
 .replace(/<link rel="(?:manifest|apple-touch-icon|icon)"[^>]*>/g,'')
 .replace(/<meta property="og:[^>]+>/g,'')
 .replace('<head>',"<head>\n<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src https://*.supabase.co wss://island-party-live.onrender.com; base-uri 'none'; form-action 'none'\">")
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace('<script src="art.js">',()=>'<script>'+read('ios/bridge.js')+'</script>\n<script src="art.js">')
 .replace(/<script src="([\w-]+\.js)"><\/script>/g,(_,name)=>{
  let src=read(name==='app.js'?'ios/app.js':name)
  if(name==='three.js')src='/* '+read('THREE-LICENSE.txt')+' */\n'+src
  else src=src.replace(/\b(localStorage|sessionStorage)\./g,'planetStorage.').replace('location.reload()', "postPlanet('reload')")
  return '<script>\n'+src+'\n</script>'
 })
if(/<script src|<link rel=|location\.reload\(\)/.test(html))throw Error('Unbundled resource')
fs.writeFileSync(path.join(__dirname,'Game.html'),html)
