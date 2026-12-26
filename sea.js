'use strict';
// 四季岛、淡宅岛和游乐岛，海图、落脚点和地形共用这些固定坐标。
const seasons=[
 ['春樱岛',-13100,-10200,'#b7e98f','#fa7ca9','樱花雨'],
 ['夏日岛',13100,-10200,'#74e5b3','#ff903c','海边泡泡'],
 ['秋枫岛',-13100,10200,'#ffe095','#d36724','红枫落叶'],
 ['冬雪岛',13100,10200,'#f1faff','#678be9','漫天飞雪']
]
function seasonalIsland([name,x,y,grass,accent,weather],id){
 const rnd=randomSequence(1387+id*103)
 const a=5210+320*id,b=4350+210*id,q=rnd()*TAU
 const radius=t=>1+.065*cos(4*t+q)+.073*sin(3*t-q)+.03*cos(7*t)
 const edge=(u,v)=>hypot((u-x)/a,(v-y)/b)/radius(Math.atan2((v-y)/b,(u-x)/a))
 const contours=[1.045,1.018,1,.958,.82,.80].map(k=>Array.from({length:98},(_,n)=>{
  const t=n*TAU/98,r=k*radius(t);return [x+a*cos(t)*r,y+b*sin(t)*r]
 }))
 const objects=[]
 function put(kind,u,v,s){objects.push({kind,x:x+u,y:y+v,s,season:id})}
 const plants=[['blossom','flowers','bush'],['tree','shade','shell'],['maple','pumpkin','maple'],['pine','snowman','pine']][id]
 for(let n=0;n<420;n++){
  let t=rnd()*TAU,r=Math.sqrt(rnd())*.97*radius(t),u=a*cos(t)*r,v=b*sin(t)*r
  if(abs(u)<1240&&abs(v)<1650)continue
  let kind=r/radius(t)>.83?(id===3?'pine':rnd()<.16?'shade':'shell'):plants[Math.floor(rnd()*3)]
  put(kind,u,v,.52+rnd()*1.32)
 }
 for(let side of [-1,1]){
  for(let k=0;k<5;k++){
   put(plants[0],side*(805+80*sin(k*8)),1150-k*639,1.45+k*.16)
   put(plants[1],side*(460+100*cos(k*12)),870-k*558,.88)
  }
 }
 put(['blossom','shade','maple','snowman'][id],0,-670,2.7)
 put('souvenir',0,350,1)
 return {id,x,y,name,grass,accent,weather,banks:contours,objects,shore:edge}
}
const islands=seasons.map(seasonalIsland)
islands.push({id:4,x:0,y:0,main:true,banks,objects:scenery,shore,name:'淡宅岛',grass:'#9be64f',accent:'#19a977'})
const fairBanks=[1.04,1.016,1,.96,.84,.80].map(k=>Array.from({length:80},(_,i)=>[fairX+5400*k*cos(i*TAU/80),fairZ+3700*k*sin(i*TAU/80)]))
islands.push({id:5,x:fairX,y:fairZ,grass:'#90edb2',name:'游乐岛',accent:'#9855df',banks:fairBanks,shore:(x,y)=>hypot((x-fairX)/5400,(y-fairZ)/3700),objects:[]})
let zone=islands[4],afloat=false,gravity=1
const limits=[21400,18000]
function seaUpdate(){
 const before=zone,wasAtSea=afloat
 p.x=clamp(p.x,-limits[0],limits[0]);p.y=clamp(p.y,-limits[1],limits[1])
 let distance=Infinity
 for(const island of islands){
  const d=island.shore(p.x,p.y)
  if(d<distance){zone=island;distance=d}
 }
 afloat=distance>1
 if(!afloat&&(wasAtSea||zone!==before)&&!screen)toast('欢迎来到'+zone.name,1.3)
 if(!afloat&&zone.id<4&&!account.souvenirs.includes(zone.id)&&hypot(p.x-zone.x,p.y-zone.y-350)<108){
  account.souvenirs.push(zone.id);account.coins+=2;syncAccount();burst(24,true)
  toast('找到四季礼物！获得 2 枚 B 币',2);beep(610,1220,.24)
 }
}
function seaFloor(){
 const list=islands.filter(z=>abs(z.x-p.x)<15400&&abs(z.y-p.y)<14200)
 for(const z of list){
  const cols=z.id===3?['#81e9ff','#fff','#87c9fe','#d2f1ff','#addef8',z.grass]:
    ['#6ff9ef','#eeffff','#ffe292','#ffe9a9',['#7ecd58','#4acaa7','#efaa46','#92caf5','#74cc4a'][z.id],z.grass]
  z.banks.forEach((poly,i)=>ground(poly,cols[i]))
  if(!z.main){
   road(z.x,z.y-650,z.x,z.y+1750,245,['#ffebda','#fff3b9','#ffefc8','#c9e7ff'][z.id])
   for(let j=0;j<15;j++)road(z.x,z.y-576+j*161,z.x,z.y-556+j*161,224,'#ffffff87')
  }
 }
 if(afloat){
  let x=240*Math.round(p.x/240),y=240*Math.round(p.y/240)
  for(let j=-11;j<=11;j++)for(let i=-12;i<=12;i++){
   const u=x+240*i+50*cos(y+j),v=y+j*240+47*sin(x+i)
   let [a,d]=cameraPoint(u,v)
   if(d<350||abs(a)>d*1.5||list.some(z=>z.shore(u,v)<1.02))continue
   let s=focal/d
   oval(a*s,horizon+s*heightCam,41*s,6*s,'#ffffff85')
  }
 }
 return list
}
function seasonArt(o){
 const id=o.season
 if(o.kind==='souvenir'){
  if(account.souvenirs.includes(id))return
  oval(0,0,78,19,'#65381438');push(0,-72+9*sin(time*3))
  dot(0,0,126,glow(0,0,126,'#fffecb','#fff97300'))
  c.drawImage($('#events canvas'),-90,-85,180,161)
  shine(78,-36,14);shine(-78,9,10);pop();return
 }
 oval(0,0,90,20,'#65381428')
 if(o.kind==='blossom'||o.kind==='maple'){
  const pink=o.kind==='blossom'
  path('M-26 0L-14 -115L-92 -182L-77 -194L-9 -150L0 -228L12 -228L17 -148L90 -196L93 -173L18 -104L28 0Z','#955542','#824739',4)
  for(let [u,v,r] of [[-75,-168,79],[71,-173,77],[4,-222,98],[0,-164,65]]){
   dot(u,v,r,glow(u-19,v-33,r*1.5,...(pink?['#fff0f4','#ffaccc','#ea609b']:['#ffe662','#ff902b','#de3822'])))
  }
  for(let k=0;k<16;k++){
   const x=120*cos(k*1.72)*sin(6*k+.45),y=-198+76*sin(k*2.2)
   if(pink)flower(x,y,.63,k%2)
   else star(x,y,13,k%2?'#ffdc52':'#e93b25',null,0,k)
  }
 }else if(o.kind==='pine'){
  box(-15,-94,30,94,6,'#884e3c')
  for(let k=0;k<3;k++){
   push(0,-55-k*70,1-k*.18)
   path('M0 -152L124 0Q0 40 -124 0Z','#31948a','#22738c',5)
   path('M0 -160L107 -20Q83 -3 52 -27Q47 4 0 -12Q-52 5 -63 -24Q-94 -10 -106 -22Z','#fff','#cbebff',4);pop()
  }
  gold(0,-292,19)
 }else if(o.kind==='snowman'){
  for(let m of [-1,1])line(0,-61,105*m,-110,'#8b5b45',7)
  dot(0,-66,74,v(-120,8,'#fff','#d4ecff'),'#8acafa',3)
  for(let y of [-73,-45])dot(0,y,6,'#494c78')
  dot(0,-164,59,'#fff','#8acafa',3)
  box(-55,-128,110,19,9,'#ff456b')
  box(22,-123,17,50,7,'#ed4160')
  box(-51,-235,102,51,[50,50,0,0],'#fc5275');box(-57,-199,114,17,8,'#ea325b');dot(0,-238,15,'white')
  for(let m of [-1,1])dot(m*21,-165,6,'#344164')
  path('M-4 -157L30 -146L-4 -143Z','#ff9429')
 }else if(o.kind==='pumpkin'){
  line(0,-62,7,-105,'#52823c',11)
  for(let m of [-1,1,0])oval(m*32,-45,32,44,'#ff9827','#ea5f11',4)
 }
}
function weather(){
 if(afloat||zone.main)return
 const summer=zone.id===1
 for(let i=0;i<61;i++){
  const x=((i*.618)%1-.5)*vw+sin(i+time)*33
  let y=((i*151+time*(42+(i%5)*13))%vh)
  if(summer)y=vh-y
  push(x,y,.55+(i%4)*.2,time+i)
  if(summer){dot(0,0,10,'#ffffff30','#ffffff96',2);dot(-3,-5,2,'white')}
  else if(zone.id===3)dot(0,0,4,'#fffd')
  else oval(0,0,zone.id===0?5:4,10,zone.id===0?'#ff96b5dd':'#e95827ce')
  pop()
 }
}
function lifeRing(){
 oval(0,8,113,29,'#fff9');oval(0,3,103,25,'#32c9f2')
 oval(0,-10,90,26,'#ff7965','white',6);oval(0,-13,65,13,'#ffe597')
 for(let m of [-1,1])oval(72*m,-5,9,14,'white')
}
function seaMap(ctx,large){
 const w=ctx.canvas.width,h=ctx.canvas.height,s=min(w/45400,h/41300)
 for(let z of islands){
  const x=z.x*s,y=z.y*s
  for(let k of [2,4]){
   c.beginPath()
   for(let [a,b] of z.banks[k])c.lineTo(a*s,b*s)
   c.closePath();paint(k===2?'#ffe6ae':z.grass,k===2?'white':null,2)
  }
  if(large){
   box(x-57,y-22,114,37,18,z.accent,'white',3)
   c.font='bold 21px Microsoft YaHei';c.textAlign='center';c.fillStyle='white';c.fillText(z.name,x,y+4)
   if(z.id<4&&!account.souvenirs.includes(z.id))gold(x+53,y-20,15)
  }
 }
 const yMarker=large&&!afloat&&abs(p.y-zone.y)*s<34?zone.y*s+33:p.y*s
 push(p.x*s,yMarker,large?1:.87,yaw)
 path('M0 -18L12 12L0 6L-12 12Z','#3459c1','white',3);pop()
}
function travelTo(i){
 const z=islands[i]
 if(screen)hide();resetTrip();goal=null;yaw=0;focus=-1;particles.length=0
 p=player(z.x,z.y+(z.main?350:i===5?1840:1280))
 clearInputs();seaUpdate();render()
}
function sailingMap(){
 show('map','六岛地图','<canvas id="largeMap" width="740" height="452"></canvas><div class="destinations">'+islands.map((z,i)=>'<button data-island="'+i+'">'+(i+1)+' · '+z.name+'</button>').join('')+'</div><p>点岛名直接登岛，游乐岛可乘坐摩天轮和旋转木马。每座四季岛的礼盒可领取一次，内含 2 枚 B 币。</p>')
 drawMap($('#largeMap'),true)
 document.querySelectorAll('[data-island]').forEach((b,i)=>b.onclick=()=>travelTo(i))
 $('#largeMap').onclick=e=>{
  const r=e.target.getBoundingClientRect(),s=min(r.width/45400,r.height/41300)
  let x=(e.clientX-r.left-r.width/2)/s,y=(e.clientY-r.top-r.height/2)/s
  let z=islands.find(o=>o.shore(x,y)<1.07)
  if(z)travelTo(z.id)
 }
}
function gravityMenu(){
 show('formula','重力秘方','<p>选择岛上的重力。乐园赛道保持普通重力。</p><div class="rides">'+['轻重力 · 跳得高','普通重力','强重力 · 落得快'].map((label,i)=>'<button class="cta" data-gravity="'+i+'">'+(gravity===i?'✓ ':'')+label+'</button>').join('')+'</div>')
 document.querySelectorAll('[data-gravity]').forEach((b,i)=>b.onclick=()=>{
  gravity=i;hide();$('#formula').textContent=['轻重力','重力秘方','强重力'][i]
  toast(['已开启轻重力','已恢复普通重力','已开启强重力'][i])
 })
}
