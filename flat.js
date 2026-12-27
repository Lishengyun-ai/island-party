'use strict'
const view3=null
function renderRoom(){return false}
function render3D(){return false}
let flatHits=[]
function click3D(e){
 const x=(e.clientX-innerWidth/2)/zoom,y=e.clientY/zoom-vh*.57
 const hit=flatHits.find(a=>hypot(a.x-x,a.y-y)<85)
 if(hit)socialUI.open(hit.a)
 else if(!riding&&!water)goal={x:clamp(p.x+x,-limits[0],limits[0]),y:clamp(p.y+y,-limits[1],limits[1]),index:-1}
 return true
}
function flatIsland(){
 seaUpdate();yaw=0;flatHits=[]
 c.fillStyle='#42d5ed';c.fillRect(0,0,vw,vh)
 push(vw/2,vh*.57)
 const lift=riding===1?430*cos(seatAngle(1,rideTime,localId)):0;push(-p.x,-p.y+lift)
 for(let i=Math.floor((p.x-vw)/260);i<(p.x+vw)/260;i++)
 for(let j=Math.floor((p.y-vh)/175);j<(p.y+vh)/175;j++)
 oval(i*260+sin(j)*87,j*175+8*sin(time+i),44,5,'#affaff88')
 for(const z of islands){
  if(abs(z.x-p.x)>8400+vw||abs(z.y-p.y)>7000+vh)continue
  z.banks.forEach((poly,i)=>{
   c.beginPath();for(const [x,y] of poly)c.lineTo(x,y)
   c.closePath();paint(['#80f7ec','#fffbea','#ffcb75','#ffe9ae','#70d691',z.grass][i]||z.grass)
  })
 }
 for(const [,x,y] of places)if(hypot(x,y)<5200){
  line(0,0,x,y,'#fff6ce',243);line(0,0,x,y,'#ffda93',210)
 }
 dot(0,0,435,'#fff0be','#ffce76',27);star(0,0,275,'#ffd06b')
 if(goal)for(let j=1,n=Math.ceil(hypot(goal.x-p.x,goal.y-p.y)/90);j<=min(n,36);j++)
 dot(p.x+(goal.x-p.x)*j/n,p.y+(goal.y-p.y)*j/n,12,'#28beec','white',4)
 for(const z of islands)for(const o of z.objects){
  if(abs(o.x-p.x)>vw*.5+450||abs(o.y-p.y)>vh+550)continue
  push(o.x,o.y,o.s*.78);if(hypot(o.x-p.x,o.y-p.y)<210)c.globalAlpha=.45
  sceneryArt(o);pop()
 }
 islandStars.forEach(([x,y],i)=>{if(!collected.has(i))prize(x,y,time,i)})
 if(zone.id===5){
  for(let i=1;i<=3;i++){
   const [x,y]=stations[i];push(x,fairZ+y)
   if(i===1){
    dot(0,0,430,'#f4fcff','#994edf',35)
    for(let j=0;j<12;j++){let a=seatAngle(1,rideClock(),j),u=430*sin(a),v=-430*cos(a)
     line(0,0,u,v,'#ae84f8',15);dot(u,v,61,j%2?'#ff728e':'#ffb92c','white',9)}
    star(0,0,105,'#ffc428')
   }else if(i===2){
    dot(0,0,332,'#ffcadb','#fff',19)
    for(let j=0;j<8;j++){let a=seatAngle(2,rideClock(),j);c.font='96px sans-serif';c.fillText('🐴',247*sin(a)-48,247*cos(a)+36)}
   }else dot(0,0,180,'#735be6','#fd79ae',38)
   pop()
  }
 }
 pop()
 function actor(x,y,h,k,v,angle,look,label){
  push(x,y);oval(0,0,70,22,'#33486544')
  push(0,-h)
  if(v){c.font='150px sans-serif';c.textAlign='center';c.fillText(['','🛸','🚙','✈️'][v],0,36)}
  else if(!label&&surfing())flatBoard()
  push(0,-74);egg(k,time,p.walk,angle,0,false,0,look);pop()
  if(label){c.textAlign='center';c.font='bold 28px sans-serif';c.fillStyle='#213b67';c.fillText(label,0,-171)}
  pop();pop()
 }
 if(linked&&zone.id===activeRoom)for(const a of remote){
  const x=a[1]-p.x,y=a[2]-p.y,h=min(a[3]*.28,155)
  actor(x,y,h,a[5],a[8],a[10],{face:a[6],wear:[-1,-1,-1,-1,-1]},socialUI.bubble(a[13])||a[14]||'岛友')
  flatHits.push({x,y:y-h-74,a})
 }
 const h=riding===1?0:min(175,p.h*.6+altitude*.16)
 actor(0,0,h,skin,vehicle,p.angle,outfit())
 pop()
 drawMap(mini.querySelector('canvas'))
 $('#place').textContent=focus>=0?places[focus][0]:afloat?'海上漫游':zone.name
 route.hidden=!goal
 if(goal)route.textContent='目标 '+Math.ceil(hypot(goal.x-p.x,goal.y-p.y)/100)+' 米 ×'
}
