'use strict'
// 水世界是星湾岛的独立场景。轨道和乘坐位置共用同一条曲线。
let water=null
const slides=[
 ['蜜桃浪花','#ff5186',0,0,550,3650,1,8],
 ['薄荷双弯','#00b99b',-3200,0,820,4850,2,10],
 ['芒果飞瀑','#ff941a',3200,0,1130,5100,1,9],
 ['星空长河','#8455ee',0,-8200,1470,6800,3,14],
 ['珊瑚旋风','#fa5460',-7200,-6000,1090,5500,2,11],
 ['蓝鲸大滑梯','#1986ed',7200,-6000,1640,7350,3,15]
].map(([name,color,x,z,h,length,turns,duration])=>({name,color,x,z,h,length,turns,duration}))
function chute(s,t){
 return [s.x+sin(t*TAU*s.turns)*sin(PI*t)*min(1100,s.length*.19),s.h*(1-t)*(1-t)+12,s.z+t*s.length]
}
function waterMenu(){
 show('water','水上乐园','<p>选一条滑梯直接登顶，或自由冲浪。靠近彩色圆台也能上滑梯。</p><div class="rides">'+slides.map((s,i)=>'<button class="cta" data-slide="'+i+'">'+s.name+' · '+s.duration+' 秒</button>').join('')+'</div><button class="cta blue" id="floatFree">自由冲浪</button>')
 document.querySelectorAll('[data-slide]').forEach((b,i)=>b.onclick=()=>startWater(slides[i]))
 $('#floatFree').onclick=()=>startWater()
}
function startWater(s){
 hide()
 if(!water){water={};change(true);document.body.classList.add('inWater')}
 water={s,t:0};goal=null;yaw=0;heading=0;clearInputs()
 p=player(0,4870);heading=PI
 if(s){slideStep(0);beep(330,870,.25)}
 else toast('靠近圆台上滑梯，或点「选滑梯」',3)
}
function slideStep(dt){
 const s=water.s
 water.t=min(1,water.t+dt/s.duration)
 const t=water.t===1?1:water.t*water.t*(1.65-.65*water.t)
 ;[p.x,p.h,p.y]=chute(s,t)
 const [x,,z]=chute(s,t+.001)
 heading=Math.atan2(x-p.x,z-p.y)
 yaw=PI-heading
 if(water.t>=1){
  water.s=null;p.h=0;yaw=PI;heading=0;burst(36,true);beep(800,225,.38)
  toast('扑通！继续冲浪，或点「选滑梯」再滑一次')
 }
}
function waterStep(dt){
 if(water.s){slideStep(dt);return}
 const [x,y]=walkIsland(dt),dx=x*cos(yaw)-y*sin(yaw),dz=y*cos(yaw)+x*sin(yaw)
 p.moving=!!(x||y)
 if(p.moving)heading=Math.atan2(dx,dz)
 p.x+=dx*780*dt;p.y+=dz*780*dt
 const edge=max(1,hypot(p.x/11900,p.y/9700))
 p.x/=edge;p.y/=edge
 const s=slides.find(s=>hypot(p.x-s.x,p.y-s.z)<235)
 if(s)startWater(s)
}
function waterStatus(){
 document.body.classList.toggle('surfing',surfing())
 $('#waterPick').hidden=!water
 if(!water)return
 const s=water.s
 $('#stats').textContent=s?s.name+' · '+Math.floor(water.t*100)+'%':'水上乐园 · 自由冲浪'
}
$('#waterPick').onclick=waterMenu
$('#waterGate').onclick=waterMenu
function flatWater(){
 const w=world.width=innerWidth,h=world.height=innerHeight
 c=main;c.fillStyle='#36cbdc';c.fillRect(0,0,w,h)
 const k=min(w/4000,h/4400)
 push(w/2,h*.56,k,-yaw)
 for(const s of slides){
  for(let i=0;i<90;i++){
   const [x,,z]=chute(s,i/90),[u,,v]=chute(s,(i+1)/90)
   line(x-p.x,z-p.y,u-p.x,v-p.y,s.color,330)
   line(x-p.x,z-p.y,u-p.x,v-p.y,'#aafaff',175)
  }
  dot(s.x-p.x,s.z-p.y,220,s.color,'white',23)
 }
 pop();push(w/2,h*.56,.62);flatBoard();egg(skin,time,0,0,0,true,0,outfit());pop()
}
function flatBoard(){
 oval(0,6,125,31,'#f3486b','white',6);oval(0,2,103,17,'#ffc248')
 oval(93,-24,23,29,'#ff93b3');oval(108,-34,24,19,'white');dot(107,-40,4,'#422540')
}
