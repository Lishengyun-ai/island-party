'use strict';
// 世界坐标以广场为原点，北方是负 Y。地形、落脚点和小地图共用同一条海岸线。
const places=[
 ['彩虹乐园',0,-1840,'#9852ed'],['活动商城',1350,-920,'#f64e85'],
 ['星光广场',0,350,'#ee8d26'],['摩天轮',-1650,-1260,'#3687e5'],
 ['灯塔湾',2670,-1540,'#f95c52'],['椰林海滩',-700,5160,'#139f92'],
 ['花田',-4750,450,'#e85c9f'],['贝壳湾',3250,2500,'#218fc8'],['我的家园',-1640,1530,'#0a9e94']
]
const islandStars=[[-1240,-1060],[2470,-1240],[-4600,390],[-620,5010],[3100,2460]]
const coast=a=>1+.059*sin(5*a+.3)+.044*cos(3*a)+.026*sin(9*a)
function shore(x,y){return hypot(x/7960,y/6340)/coast(Math.atan2(y/6340,x/7960))}
function contour(k){
 return Array.from({length:150},(_,i)=>{
  let a=TAU*i/150,r=coast(a)*k
  return [7960*cos(a)*r,6340*sin(a)*r]
 })
}
const banks=[1.041,1.016,1,.966,.815,.80].map(contour)
const scenery=[]
function add(kind,x,y,s=1,r=0){scenery.push({kind,x,y,s,r})}
function populate(){
 const rng=randomSequence(710)
 add('cottage',-1640,1530,1.44,248)
 add('gate',0,-1840,1.85)
 add('shop',1350,-920,1.33,270)
 add('wheel',-1650,-1260,2.65,185)
 add('house',2670,-1540,2.25,150)
 for(let i=0;i<1140;i++){
  let x=rng()*15920-7960,y=rng()*12680-6340,d=shore(x,y)
  if(d>.96||places.some(([,a,b])=>hypot(x-a,y-b)<480)||abs(x)<360||abs(y)<290)continue
  if(d>.81){add(i%5?'shell':'shade',x,y,.8+rng()*.6);continue}
  if(i%4===0)add('tree',x,y,1+rng()*1.2)
  else add(i%4===1?'bush':'flowers',x,y,rng()+.6)
 }
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   add('flowers',s*(320+i*24),-460-i*208,1.2)
   if(i%2===0)add('bush',s*(390+i*23),-530-i*208,1.32)
  }
  for(let i=0;i<5;i++)add('tree',s*(550+90*sin(i*5)),-530-i*605,1.62)
  for(let i=0;i<5;i++)add('tree',s*(950+160*sin(i*4)),1290+i*344,1.8)
  for(let i=0;i<12;i++)add('flowers',s*(570+i*180),205,1.1)
 }
 for(let i=0;i<86;i++)add('flowers',-4750+rng()*1200-550,510+rng()*960-480,1+rng())
 for(let [x,y] of [[-980,5270],[320,5320],[3480,2590],[3950,2170],[-5470,0]])add('shade',x,y,1.5)
 for(let [x,y] of [[-600,94],[600,94],[-275,1040],[275,1040]])add('lamp',x,y)
 for(let i=0;i<55;i++)add('wave',cos(i*2.4)*9650,sin(i*2.4)*7450,1.6)
}
populate()
const solids=scenery.filter(obj=>obj.r)
let yaw=0,goal=null,focus=-1,lookDrag=null
const mini=$('#mini'),route=$('#route')
function navigate(index){
 if(park)return
 if(screen)hide()
 const [,x,y]=places[index]
 goal={x,y:y+([145,326,0,280,272,0,0,0,365][index]||0),index}
 const dx=goal.x-p.x,dy=goal.y-p.y
 if(hypot(dx,dy)>120)yaw=Math.atan2(dx,-dy)
 else arrive()
}
function arrive(){
 let dest=goal?.index
 goal=null
 if(dest===0)openPark()
 if(dest===1)shop();if(dest===8)visitHome()
}
function openPark(){
 if(screen||park)return
 goal=null
 show('rides','彩虹乐园','<button class="cta" id="poolPlay">水上乐园 · 六条滑梯</button><button class="cta blue" id="cityPlay">元素城 · 无限闯关 · 第 '+cityLevel()+' 关</button><p>每通关 4 次送 10 枚星星币，可重复挑战。当前进度 '+account.rounds+' / 4</p><div class="rides">'+courses.map((a,i)=>'<button class="cta" data-id="'+i+'">'+(i+1)+'　'+a.name+'</button>').join('')+'</div>')
 $('#poolPlay').onclick=waterMenu
 $('#cityPlay').onclick=enterCity
 document.querySelectorAll('.rides button').forEach((b,i)=>b.onclick=()=>{hide();choose(i);change(true)})
}
function mapDialog(){
 if(!zone.main||afloat)return sailingMap()
 show('map','星湾岛地图','<canvas id="largeMap" width="740" height="452"></canvas><div class="destinations">'+places.map(([name],i)=>'<button data-to="'+i+'">'+name+'</button>').join('')+'</div><p>选择地点自动走过去，手动移动可随时接管。</p><button class="cta blue" id="sail">六岛地图</button>')
 $('#sail').onclick=sailingMap
 const atlas=$('#largeMap')
 drawMap(atlas,true)
 atlas.onclick=event=>{
  const r=atlas.getBoundingClientRect(),unit=min(r.width/18800,r.height/14800)
  const x=(event.clientX-r.left-r.width/2)/unit,y=(event.clientY-r.top-r.height/2)/unit
  let index=-1,nearest=530
  places.forEach(([,a,b],i)=>{
   const [lx,ly]=labelPoint(i,a,b,452/14800)
   let d=min(hypot(x-a,y-b),hypot((x-lx)*.48,y-ly+180))
   if(d<nearest){index=i;nearest=d}
  })
  if(index>=0)navigate(index)
  else if(shore(x,y)<.98){hide();goal={x,y,index:-1};yaw=Math.atan2(x-p.x,p.y-y)}
 }
 document.querySelectorAll('[data-to]').forEach((b,i)=>b.onclick=()=>navigate(i))
}
function labelPoint(i,x,y,scale){
 return [x+([0,66,10,-45,54,0,-15,0,-54][i]||0)/scale,y+([-20,18,34,-19,-17,-17,-17,24,29][i]||0)/scale]
}
function drawMap(canvas,large=false){
 c=canvas.getContext('2d')
 const w=canvas.width,h=canvas.height
 c.clearRect(0,0,w,h);push(w/2,h/2)
 if(!zone.main||afloat||screen==='map'&&$('[data-island]')){seaMap(c,large);pop();c=main;return}
 const scale=min(w/18800,h/14800)
 for(let k of [2,4]){
  c.beginPath();for(let [x,y] of banks[k])c.lineTo(x*scale,y*scale)
  c.closePath();paint(k===2?'#ffe693':'#8edd5a',k===2?'white':null,large?4:2)
 }
 for(let [i,[name,x,y,col]] of places.entries()){
  x*=scale;y*=scale;dot(x,y,large?10:7,col,'white',3)
  if(large){
   c.font='bold 18px Microsoft YaHei';c.textAlign='center';c.lineWidth=5;c.strokeStyle='white';const [labelX,labelY]=labelPoint(i,x,y,1);c.strokeText(name,labelX,labelY);c.fillStyle='#204776';c.fillText(name,labelX,labelY)
  }
 }
 islandStars.forEach(([x,y],i)=>{if(!collected.has(i))gold(x*scale,y*scale,large?10:7)})
 if(goal)line(p.x*scale,p.y*scale,goal.x*scale,goal.y*scale,'#1c569eaa',4)
 push(p.x*scale,p.y*scale,large?1.1:.92,yaw)
 path('M0 -17L13 11L0 6L-13 11Z','#2547b2','white',3);pop();pop();c=main
}
function walkIsland(dt){
 if(keys.has('KeyQ'))yaw-=dt*1.95
 if(keys.has('KeyE'))yaw+=dt*1.95
 let [x,y]=moveVector()
 if(x||y)goal=null
 if(goal){
  const dx=goal.x-p.x,dy=goal.y-p.y,d=hypot(dx,dy)
  if(d<16){arrive();return [0,0]}
  x=(dx*cos(yaw)+dy*sin(yaw))/d;y=(dy*cos(yaw)-dx*sin(yaw))/d
 }
 return [x,y]
}
function islandStep(x,y,dt){
 const dx=x*cos(yaw)-y*sin(yaw),dy=y*cos(yaw)+x*sin(yaw)
 if(x||y)heading=Math.atan2(dx,dy)
 p.x+=dx*dt;p.y+=dy*dt
 seaUpdate()
 for(let obj of altitude>360?[]:solids){
  if(!obj.r)continue
  let u=p.x-obj.x,v=p.y-obj.y,l=hypot(u,v)
  if(l<obj.r){
   p.x=obj.x+u*obj.r/(l||1);p.y=obj.y+v*obj.r/(l||1)
   if(goal&&hypot(goal.x-obj.x,goal.y-obj.y)<obj.r)goal=null
   if(goal&&l>0){
    let side=Math.sign(u*dy-v*dx)||1
    p.x-=side*v/l*dt;p.y+=side*u/l*dt
   }
  }
 }
 let prev=focus
 focus=places.findIndex(([,a,b],i)=>hypot(a-p.x,b-p.y)<(i===1?460:i===0?390:580))
 if(focus!==prev&&focus>2&&focus!==8)toast(places[focus][0],1.3)
 if(altitude<200&&!goal&&!screen&&focus===0&&hypot(p.x,p.y+1840)<112){
   p.y=-1590;openPark()
 }
 if(altitude<200&&!goal&&focus===1&&prev!==1&&!screen)shop()
 if(altitude<200&&!goal&&focus===8&&prev!==8&&!screen)visitHome()
}
function worldInput(){
 mini.onclick=mapDialog;$('#islands').onclick=sailingMap;$('#formula').onclick=gravityMenu
 enter.onclick=openPark
 route.onclick=()=>{goal=null}
 world.onpointerdown=e=>{
  if((park&&!water)||screen||lookDrag)return
  lookDrag={x:e.clientX,y:e.clientY,angle:yaw,id:e.pointerId,moved:false}
  world.setPointerCapture(e.pointerId)
 }
 world.onpointermove=e=>{
  if(lookDrag?.id!==e.pointerId)return
  let d=e.clientX-lookDrag.x
  if(abs(d)>5||abs(e.clientY-lookDrag.y)>5)lookDrag.moved=true
  if(lookDrag.moved)yaw=lookDrag.angle-d*4.1/innerWidth
 }
 world.onpointerup=e=>{
  if(lookDrag?.id!==e.pointerId)return
  if(!lookDrag.moved&&!park&&!screen){
   if(click3D(e)){lookDrag=null;return}
   let x=(e.clientX-innerWidth/2)/zoom,y=e.clientY/zoom
   let mark=targets.find(t=>abs(t.x-x)<t.w&&y<t.base&&y>t.top)
   if(mark){if(mark.i===1&&focus===1)shop();else if(mark.i===0&&focus===0)openPark();else navigate(mark.i)}
   else if(y>horizon+28){
    let d=heightCam*focal/(y-horizon),u=x*d/focal,v=distanceCam-d
    let a=p.x+u*cos(yaw)-v*sin(yaw),b=p.y+u*sin(yaw)+v*cos(yaw)
    goal={x:clamp(a,-limits[0],limits[0]),y:clamp(b,-limits[1],limits[1]),index:-1}
   }
  }
  lookDrag=null
 }
 world.onlostpointercapture=()=>{lookDrag=null}
}
const distanceCam=860,heightCam=389
let horizon,focal,targets=[]
// 透视投影。仅绘制镜头前的地面，避免过岸或旋转时多边形翻转。
function cameraPoint(x,y){
 let a=x-p.x,b=y-p.y
 return [a*cos(yaw)+b*sin(yaw),distanceCam+a*sin(yaw)-b*cos(yaw)]
}
function ground(poly,fill){
 c.beginPath()
 let [u,d]=cameraPoint(...poly[poly.length-1])
 for(let point of poly){
  let [x,z]=cameraPoint(...point)
  if((d<100)!==(z<100))c.lineTo((u+(x-u)*(100-d)/(z-d))*focal/100,horizon+heightCam*focal/100)
  if(z>=100)c.lineTo(x*focal/z,horizon+heightCam*focal/z)
  u=x;d=z
 }
 c.closePath();paint(fill)
}
function road(x,y,X,Y,r,color){
 let d=hypot(X-x,Y-y),a=(Y-y)*r/d,b=(x-X)*r/d
 ground([[x+a,y+b],[X+a,Y+b],[X-a,Y-b],[x-a,y-b]],color)
}
function floorArt(){
 const visible=seaFloor()
 if(visible.some(z=>z.main)){
 const roads=[[0,-1900,0,5100],[-4750,0,2520,0],[0,0,-1640,1530],[0,0,1350,-920],[0,0,-1650,-1260],[1650,0,2670,-1540],[1680,0,3250,2500]]
 for(let [x,y,u,w] of roads){
  road(x,y,u,w,227,'#fff3bf');road(x,y,u,w,206,'#fcd088')
  road(x,y,u,w,194,'#ffe7ac')
  let n=Math.floor(hypot(x-u,y-w)/155)
  for(let i=0;i<n;i++)road(x+(u-x)*i/n,y+(w-y)*i/n,x+(u-x)*(i+.029)/n,y+(w-y)*(i+.029)/n,194,'#facd8a')
 }
 for(let [r,col] of [[620,'#ffbd65'],[592,'#fff7db'],[545,'#ffd279'],[514,'#fff0bd'],[434,'#ffe79d'],[410,'#fff0c5']]){
  ground(Array.from({length:72},(_,i)=>[r*cos(i*TAU/72),r*sin(i*TAU/72)]),col)
 }
 ground(Array.from({length:10},(_,i)=>{let r=i%2?183:366;return [r*sin(i*PI/5),-r*cos(i*PI/5)]}),'#ffd470')
 const rand=randomSequence(749)
 for(let i=0;i<1350;i++){
   let x=rand()*8900-4450,y=rand()*7000-3500
   let [u,d]=cameraPoint(x,y)
   if(d<280||d>4200||abs(u*focal/d)>vw*.55)continue
   let k=shore(x,y),s=focal/d
   if(k>1||k<.81&&(abs(x)<250||abs(y)<250||hypot(x,y)<620))continue
   oval(u*s,horizon+heightCam*s,(rand()*17+5)*s,4*s,k>.81?'#ffae4b80':'#5cbf453d')
 }
 }
 if(goal){
  const n=Math.ceil(hypot(goal.x-p.x,goal.y-p.y)/124)
  for(let j=1;j<=min(n,70);j++){
   let [u,d]=cameraPoint(p.x+(goal.x-p.x)*j/n,p.y+(goal.y-p.y)*j/n)
   if(d>220)oval(u*focal/d,horizon+heightCam*focal/d,20*focal/d,10*focal/d,'#4bd5ff','white',3)
  }
 }
}
function shopHouse(){
 oval(0,0,264,51,'#4b663641')
 box(-200,-244,400,244,25,'#ffe6a5','#bd7057',9)
 box(-65,-145,130,146,15,'#854277','#fff7d1',9)
 for(let m of [-1,1]){
  box(m*135-42,-154,84,100,12,'#6ddafe','white',8)
  line(m*135,-151,m*135,-62,'white',5);line(m*135-41,-103,m*135+41,-103,'white',5)
  dot(m*20,-67,7,'#ffbf41')
 }
 for(let i=0;i<9;i++){
  let x=i*50-225
  box(x,-255,50,89,[10,10,25,25],i%2?'#fffddb':'#ff5d80')
 }
 box(-153,-335,306,86,35,'#f65482','white',9)
 c.font='900 52px Microsoft YaHei';c.fillStyle='white';c.textAlign='center';c.fillText('活动商城',0,-272)
 gold(0,-368,49)
}
function sceneryArt(o){
 const {kind,x,y,s}=o
 switch(kind){
 case 'cottage':cottage();break
 case 'gate':push(-800,-363);gate();pop();break
 case 'wheel':push(-471,-414);wheel(time);pop();break
 case 'house':push(-1115,-364);house();pop();break
 case 'shop':shopHouse();break
 case 'tree':palm(0,0,1,x<0?-1:1);break
 case 'shade':push(-1333,-568);umbrella();pop();break
 case 'flowers':for(let i=0;i<9;i++)flower(i*13-55,9*sin(i*8+x),.62+.18*cos(i*7),i%3);break
 case 'bush':bush(0,0);break
 case 'shell':star(0,0,23,'#ff9978','#ff7250',3,.4);break
 case 'wave':oval(0,0,110,6,'#fff9');shine(0,0,18+sin(time+x)*8);break
 case 'lamp':line(0,0,0,-152,'#995a48',17);line(0,0,0,-152,'#ffce71',10);gold(0,-171,41);break
 case 'prize':prize(0,0,time,o.idx,1.45);break
 default:seasonArt(o)
 }
}
function explore(){
 seaUpdate()
 horizon=vh*.211;focal=min(vh*1.15,vw*1.15)
 if(vh>vw)horizon=vh*.585-focal*heightCam/distanceCam
 push(vw/2,0)
 push(-800-110*sin(yaw),horizon-270);ocean(time);pop()
 floorArt()
 const sprites=[],marks=[]
 function enqueue(o){
  let [u,d]=cameraPoint(o.x,o.y)
  if(d<215||d>8500)return
  let s=focal/d,X=u*s,Y=horizon+heightCam*s
  if(abs(X)>vw*.5+o.s*s*570)return
  sprites.push({o,d,X,Y,s:s*o.s})
 }
 for(let z of islands)if(hypot(p.x-z.x,p.y-z.y)<16400)z.objects.forEach(enqueue)
 islandStars.forEach(([x,y],idx)=>{if(!collected.has(idx))enqueue({kind:'prize',x,y,idx,s:1})})
 enqueue({kind:'player',x:p.x,y:p.y,s:1})
 targets=[]
 for(let {o,d,X,Y,s} of sprites.sort((a,b)=>b.d-a.d)){
  if(o.kind==='player'){
   for(let a of particles){
    let [u,z]=cameraPoint(a.x,a.y)
    if(z<200)continue
    c.globalAlpha=min(1,a.life*3)
    if(a.col)star(u*focal/z,horizon+(heightCam-a.h)*focal/z,12,a.col,null,0,a.life*10)
    else dot(u*focal/z,horizon+(heightCam-a.h)*focal/z,6+a.life*11,'#fffbe0cc')
   }
   c.globalAlpha=1;push(0,Y,s)
   if(surfing())flatBoard();else if(afloat)lifeRing();else oval(0,0,76-p.h*.16,20,'#91552044')
   push(0,-69-p.h-(p.moving?abs(sin(p.walk))*6:sin(time*3)*2),1,p.dive?p.dx*.78:0)
   let active=p.moving||p.roll||p.dive
   egg(skin,time,p.h?1.35:p.walk,p.angle,p.dive?1:0,active&&p.dy<-.45,active?p.dx*15:0,outfit())
   pop();pop();continue
  }
  push(X,Y,s)
  if(d<distanceCam&&abs(X)<s*220+125&&o.kind!=='prize'&&o.kind!=='flowers'){pop();continue}
  sceneryArt(o);pop()
  let i=o.kind==='cottage'?8:['gate','shop','none','wheel','house'].indexOf(o.kind)
  if(i>=0&&zone.main&&d>850&&abs(X)<vw*.5&&hypot(o.x,o.y)<7600){
    let top=Y-[245,400,0,280,259,0,0,0,345][i]*s
    targets.push({i,x:X,top:top-38,base:Y,w:220*s})
    if(i===0||i===1&&s<.38)marks.push({i,X,top})
  }
 }
 for(let {i,X,top} of marks){
  if(top<95||top>vh-80)continue
  push(X,top-22);box(-70,-24,140,45,23,places[i][3],'white',4)
  c.textAlign='center';c.font='900 25px Microsoft YaHei';c.fillStyle='white';c.fillText(places[i][0],0,8);pop()
 }
 weather();pop()
 drawMap(mini.querySelector('canvas'))
 $('#place').textContent=focus>=0?places[focus][0]:afloat?'海上漫游':zone.name
 mini.querySelector('span').textContent=zone.main&&!afloat?'星湾岛地图':'当前位置'
 enter.lastChild.textContent='乐园'

 route.hidden=!goal
 if(goal)route.textContent=(places[goal.index]?.[0]||'前往目标')+'　'+Math.ceil(hypot(p.x-goal.x,p.y-goal.y)/100)+' 米　×'
}
