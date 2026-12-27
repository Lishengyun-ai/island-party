'use strict'
let city=null
const elementRules=[
 ['森之迷宫','穿过树丛，收集所有金星','#149678','#9bf0b2'],
 ['雷光塔','按数字顺序点亮所有灯塔','#6554ca','#c4bfff'],
 ['熔火广场','避开红色预警格，撑过火雨','#de514e','#ffcc91'],
 ['岩石工坊','把岩石推到发光的圆环上','#bc7331','#fee19b'],
 ['冰晶港','沿直线滑到尽头，停在水晶上','#267cc8','#a1eaff'],
 ['潮汐桥','走遍所有蓝格，不能走回头路','#146ca4','#71d4ff']
]
const cityLevel=()=>account.cityLevel||1
const tileSize=208
function cityMode(level){
 const m=elementRules.length,round=Math.floor((level-1)/m),i=(level-1)%m
 // 每组六关包含全部元素，交替改变顺序，组间也不连出两关相同玩法。
 return round%2?[2,0,4,5,1,3][i]:i
}
function makeCity(level){
 const rnd=randomSequence((level*7919+1531)>>>0)
 const mode=cityMode(level), tier=Math.floor((level-1)/elementRules.length)
 const n=tier<2?7:tier<6?8:9
 const cells=Array.from({length:n*n},(_,i)=>i)
 const dirs=[1,-1,n,-n],start=Math.floor(n/2)+n*(n-1)
 const pick=a=>a[Math.floor(rnd()*a.length)]
 function shuffle(a){
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 const g={level,n,mode,cells,dirs,pos:start,start,walls:new Set(),goals:[],rocks:[],hits:0,
  waves:[],elapsed:0,delay:0,from:start,queue:[],face:0,period:max(1.14,2.2-tier*.09),total:0}
 g.step=(i,d)=>{
  const j=i+d
  return j<0||j>=n*n||abs(i%n-j%n)>1||g.walls.has(j)?i:j
 }
 g.slide=(i,d)=>{
  let j
  while((j=g.step(i,d))!==i)i=j
  return i
 }
 // 共用寻路规则，生成地图和玩家实际移动时的阻挡一致。
 g.routes=(origin,ice=false,avoid=false)=>{
  const paths=new Map([[origin,[]]]),q=[origin]
  for(const i of q)for(const d of dirs){
   const j=ice?g.slide(i,d):g.step(i,d)
   if(paths.has(j)||avoid&&g.rocks.includes(j))continue
   paths.set(j,[...paths.get(i),d]);q.push(j)
  }
  return paths
 }
 if(mode===5){
  // 先生成一条不重复经过格子的路线，再把其它位置挖空。
  let best=[]
  for(let k=0;k<60;k++){
   const path=[start]
   while(path.length<min(29,13+2*tier)){
    const choices=dirs.map(d=>g.step(path[path.length-1],d)).filter(i=>!path.includes(i))
    if(!choices.length)break
    path.push(pick(choices))
   }
   if(path.length>best.length)best=path
   if(best.length>=min(29,13+2*tier))break
  }
  g.walls=new Set(cells.filter(i=>!best.includes(i)))
  g.goals=best.slice(1)
 }else if(mode===3){
  // 每条推送通道和玩家绕行的外圈均保持畅通。
  const rows=shuffle([1,3,n-2]).slice(0,tier?3:2)
  const vertical=rnd()<.5
  const id=(x,y)=>vertical?x*n+y:y*n+x
  for(const row of rows){
   const side=rnd()<.5
   g.rocks.push(id(side?2:n-3,row))
   g.goals.push(id(side?n-2:1,row))
  }
  for(let i=2;i<n-2;i++)if(!rows.includes(i))g.walls.add(id(2+Math.floor(rnd()*(n-4)),i))
 }else if(mode===2){
  g.total=min(14,6+tier)
  for(let k=0;k<g.total;k++){
   const row=Math.floor(rnd()*n),col=Math.floor(rnd()*n)
   const hot=cells.filter(i=>k%3===0?Math.floor(i/n)===row||i%n===col:k%3===1?(i+Math.floor(i/n)*(1-n)+Math.floor(k/3))%2===0:rnd()<.32)
   g.waves.push(new Set(hot))
  }
 }else{
  const ice=mode===4
  for(let attempt=0;attempt<80;attempt++){
   g.walls=new Set(cells.filter(i=>i!==start&&rnd()<(ice?.19:.24)))
   const paths=g.routes(start,ice)
   if(ice){
    const ends=[...paths.keys()].filter(i=>paths.get(i).length>=min(7,3+tier))
    if(ends.length){g.goals=[pick(ends)];break}
   }else if(paths.size>=n*n*.6){
    const targets=shuffle([...paths.keys()].filter(i=>paths.get(i).length>2))
    g.goals=targets.slice(0,min(8,4+tier))
    for(const i of cells)if(!paths.has(i))g.walls.add(i)
    break
   }
  }
  if(!g.goals.length){g.walls.clear();g.goals=ice?[0]:[0,n-1,n*n-1,n*n-n]}
 }
 if(mode!==2)g.total=g.goals.length
 return g
}
function enterCity(){
 if(screen)hide()
 city=makeCity(cityLevel())
 change(true)
 document.body.classList.add('inCity')
 $('#cityBar').hidden=false
 cityHUD()
}
function cityHUD(){
 const g=city
 const [name,hint]=elementRules[g.mode]
 $('#stats').textContent='第 '+g.level+' 关'
 $('#cityTask').textContent=name+'  ·  '+g.hits+'/'+g.total
 $('#cityHint').textContent=hint
}
function finishCity(){
 const g=city
 account.cityLevel=g.level+1
 const paid=++account.rounds===4
 if(paid){account.rounds=0;account.coins+=10}
 syncAccount();beep(460,1170,.4)
 const next=elementRules[cityMode(g.level+1)][0]
 show('win','第 '+g.level+' 关通过！','<p>'+(paid?'获得 10 枚星星币':'奖励进度 '+account.rounds+' / 4')+'　·　已保存进度</p><button class="cta blue" id="leaveCity">回星湾岛</button> <button class="cta" id="nextCity">下一关 · '+next+'</button>')
 $('#leaveCity').onclick=hide
 $('#nextCity').onclick=enterCity
}
function cityAction(d){
 const g=city
 const next=g.mode===4?g.slide(g.pos,d):g.step(g.pos,d)
 if(next===g.pos){g.queue=[];return}
 const rock=g.rocks.indexOf(next)
 if(rock!==-1){
  const after=g.step(next,d)
  if(after===next||g.rocks.includes(after)){g.queue=[];return}
  g.rocks[rock]=after;beep(175,310)
 }
 g.face=Math.atan2(d===1?1:d===-1?-1:0,d===g.n?1:d===-g.n?-1:0)
 if(g.mode===5)g.walls.add(g.pos)
 g.from=g.pos;g.pos=next;g.delay=g.duration=g.mode===4?.28:.16
}
function updateCity(dt){
 const g=city
 if(g.delay>0){
  g.delay=max(0,g.delay-dt)
  if(!g.delay){
   const index=g.goals.indexOf(g.pos),before=g.hits
   if(g.mode===3)g.hits=g.rocks.filter(i=>g.goals.includes(i)).length
   else if(index>=0){
    if(g.mode===1){if(index===g.hits)g.hits++;else if(index>g.hits)toast('先去 '+(g.hits+1)+' 号灯塔',.8)}
    else{g.goals[index]=-1;g.hits++}
   }
   if(before!==g.hits){beep(420,680+65*g.hits);cityHUD()}
   if(g.hits===g.total){finishCity();return}
   if(g.mode===5&&g.dirs.every(d=>g.step(g.pos,d)===g.pos))toast("路断啦！点重来换一条走法",2)
  }
 }
 if(g.mode===2){
  g.elapsed+=dt
  if(g.elapsed>=g.period){
   if(g.waves[g.hits].has(g.pos)){
    g.elapsed=0;g.hits=0;cityHUD();toast('被火雨击中，从第一波再来！',1);beep(310,115);return
   }
   g.elapsed=0;g.hits++;beep(450,690);cityHUD()
   if(g.hits===g.total){finishCity();return}
  }
 }
 if(g.delay)return
 const [x,y]=moveVector()
 if(x||y){g.queue=[];cityAction(abs(x)>abs(y)?Math.sign(x):Math.sign(y)*g.n)}
 else if(g.queue.length)cityAction(g.queue.shift())
}
function cityTap(i){
 const g=city
 if(i<0||i>=g.cells.length||g.mode!==4&&g.walls.has(i))return
 const dx=i%g.n-g.pos%g.n,dy=Math.floor(i/g.n)-Math.floor(g.pos/g.n)
 if(g.mode===4)g.queue=[abs(dx)>abs(dy)?Math.sign(dx):Math.sign(dy)*g.n].filter(Boolean)
 else if(g.rocks.includes(i)){
  if(abs(dx)+abs(dy)===1)g.queue=[i-g.pos]
  else toast('走到岩石旁边，再点岩石推它',1.3)
 }else g.queue=g.routes(g.pos,false,true).get(i)||[]
}
function cityPos(i){
 const n=city.n
 return [i%n-(n-1)/2,Math.floor(i/n)-(n-1)/2]
}
function cityPlayer(){
 const g=city,a=cityPos(g.from),b=cityPos(g.pos)
 return b.map((v,i)=>v+(a[i]-v)*(g.delay?g.delay/g.duration:0))
}
function cityHot(i){return city.waves[city.hits]?.has(i)}
function cityNumber(i){
 const g=city,k=g.goals.indexOf(i)
 return g.mode===1&&k>=g.hits?k+1:0
}
$('#city').onclick=enterCity
$('#cityReset').onclick=enterCity
world.addEventListener('pointerdown',e=>{
 if(!city||screen)return
 if(view3)view3.cityClick(e)
 else{
  const unit=min(innerWidth*.92,innerHeight*.65)/city.n
  const x=Math.floor((e.clientX-innerWidth/2)/unit+city.n/2),y=Math.floor((e.clientY-innerHeight*.55)/unit+city.n/2)
  if(x>=0&&x<city.n&&y>=0&&y<city.n)cityTap(y*city.n+x)
 }
})
function flatCity(){
 const w=world.width=innerWidth,h=world.height=innerHeight,g=city
 const u=min(w*.92,h*.65)/g.n
 main.fillStyle='#28467b';main.fillRect(0,0,w,h)
 main.translate(w/2,h*.55);main.textAlign='center';main.font='bold '+u*.52+'px sans-serif'
 for(const i of g.cells){
  const [x,y]=cityPos(i)
  main.fillStyle=g.walls.has(i)?'#334365':cityHot(i)?'#fb4c59':elementRules[g.mode][3]
  main.fillRect((x-.48)*u,(y-.48)*u,.96*u,.96*u)
  main.fillStyle='#473170'
  main.fillText(g.rocks.includes(i)?'◆':cityNumber(i)|| (g.goals.includes(i)&&g.mode!==1&&g.mode!==5?(g.mode===3?'◎':'★'):''),x*u,(y+.19)*u)
 }
 const [x,y]=cityPlayer()
 c=main;push(x*u,y*u,u/220);egg(skin);pop()
}