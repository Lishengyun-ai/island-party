// 运行 node pack.js，把本地资源内嵌到可单独携带的离线版。
const fs = require('node:fs')
const path = require('node:path')
function read(name) {
  return fs.readFileSync(path.join(__dirname,name),'utf8').replace(/^\uFEFF/,'').trimEnd()
}
const html = read('index.html')
  .replace(/<link rel="(?:manifest|apple-touch-icon|icon)"[^>]*>\n/g,'')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n'+read('style.css')+'\n</style>')
  .replace(/<script src="([\w-]+\.js)"><\/script>/g, (_,name) => '<script>\n'+(name==='three.js'?'/* '+read('THREE-LICENSE.txt')+' */\n':'')+read(name)+'\n</script>')
if (/<(?:script src|link rel="stylesheet")/.test(html)) throw new Error('离线文件中仍有外部资源')
fs.writeFileSync(path.join(__dirname,'团团星球.html'),html+'\n')

fs.writeFileSync(path.join(__dirname,'2d.html'),html.replace('<head>','<head><link rel="manifest" href="manifest.webmanifest">')+'\n')
