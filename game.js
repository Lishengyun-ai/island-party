'use strict';
const modal=$('#modal'),content=$('#content'),enter=$('#enter'),joy=$('#joystick');
const keys=new Set(),pressed=new Set(),collected=new Set(),particles=[];

const courses=[
 {name:'彩虹冲刺',gaps:[1160,2240],finish:3610,rods:[805,1900,3050],pads:[[800,194],[610,1420],[980,2530]],color:'#55bffc'},
 {name:'薄荷跳跳桥',gaps:[940,1770,2680],finish:3490,rods:[510,1430,2340],pads:[[630,240],[920,1240],[770,2930]],color:'#28ceb2'},
 {name:'桃桃旋转道',gaps:[1520,2930],finish:4220,rods:[545,1080,2060,2510,3550,3920],pads:[[570,330],[960,1890],[800,3360]],color:'#ff8db9'},
 {name:'星夜大冒险',gaps:[1150,2320,3200,4200],finish:5000,rods:[633,1790,2810,3790,4750],pads:[[800,197],[600,1660],[920,2670],[800,3520]],color:'#9380fa'},
 {name:'汽水飞桥',gaps:[860,1650,2480,3320],finish:3950,rods:[1250,2100,2920],pads:[[800,240],[550,1910],[980,3600]],color:'#21c2de'},
 {name:'落日沙滩',gaps:[1400,3100],finish:3960,rods:[580,1020,1840,2430,3460],pads:[[600,300],[1040,2040]],color:'#ffae5b'},
 {name:'玫瑰滑道',gaps:[990,1930,3410],finish:4330,rods:[535,1500,2400,2870,3860],pads:[[750,240],[550,2080],[1020,3700]],color:'#f46e8b'},
 {name:'翡翠森林',gaps:[1200,2310,3580,4670],finish:5460,rods:[740,1760,3090,4110,5100],pads:[[810,230],[600,1790],[970,3800]],color:'#21b492'},
 {name:'极光回廊',gaps:[990,1890,2840,3690,4570],finish:5320,rods:[525,1410,2310,3230,4100,4970],pads:[[1010,260],[600,2150],[800,4790]],color:'#6d7cfd'},
 {name:'云端马拉松',gaps:[1200,2360,3370,4400,5650,6900],finish:7600,rods:[660,1700,2750,3930,5020,6170,7260],pads:[[800,210],[540,2110],[1040,4640],[630,6010]],color:'#cb82f6'}
]
let course,sections,finish,pads,spinners,courseStars
function choose(i){
 course=courses[i];finish=course.finish;pads=course.pads;spinners=course.rods
 best=account.records[i]||(i===0?Number(localStorageSafe()):0)
 sections=[...course.gaps,finish+310].map((b,j)=>[j?course.gaps[j-1]+120:-460,b])
 courseStars=Array.from({length:9},(_,j)=>{
  let y=finish*(j+1)/10
  for(let a of course.gaps)if(y>a-70&&y<a+190)y=a-133
  return [[800,615,975][(j+i)%3],y]
 })
}
function localStorageSafe(){try{return localStorage.getItem(keyFor('record'))||0}catch{return 0}}
let p,park=false,screen='',time=0,raceTime=0,started=false,best=0,checkpoint=0;
let skin=0,sound=true,ac,toastTime=0,stick={x:0,y:0},pointer=null,steps=0;
let vw,vh,zoom,camX,camY;
try{
 skin=clamp(parseInt(localStorage.getItem(keyFor('look')))||0,0,skins.length-1)
 if(skin>=10&&!account.looks.includes(skin))skin=0
 best=Number(localStorage.getItem(keyFor('record')))||0
 sound=localStorage.getItem(keyFor('audio'))!=='off'
}catch{}
function save(k,val){try{localStorage.setItem(keyFor(k),val)}catch{}}
function initSound(){
 if(sound && window.AudioContext)try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}
}
function beep(hz,end,duration=.11){
 if(!ac||!sound)return
 let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime
 o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(end,a+duration)
 g.gain.setValueAtTime(.065,a);g.gain.exponentialRampToValueAtTime(.001,a+duration)
 o.connect(g);g.connect(ac.destination);o.start();o.stop(a+duration)
}
function soundIcon(){
 $('#waves').setAttribute('d',sound?'M23 11Q28 16 23 21M27 7Q36 16 27 25':'M23 12L30 20M23 20L30 12')
 $('#sound').setAttribute('aria-label',sound?'关闭音效':'开启音效')
}
function toast(s,seconds=2){
 $('#toast').hidden=false;$('#toast').textContent=s;toastTime=seconds
}
function count(){
 $('#score span').textContent=collected.size+' / '+(park?9:5)
}
function player(x,y){return {x,y,h:0,v:0,dx:0,dy:-1,roll:0,angle:0,dive:0,cool:0,airDive:false,walk:0,moving:false,boost:0,shield:0}}
const islandLoot=new Set();account.stars.forEach(i=>collected.add(i))
function change(toPark){
 if(!toPark){water=null;document.body.classList.remove('inWater');city=null;document.body.classList.remove('inCity');$('#cityBar').hidden=true}
 resetTrip()
 if(!park){islandLoot.clear();collected.forEach(i=>islandLoot.add(i))}
 const returning=park&&!toPark;park=toPark;goal=null;yaw=0;focus=-1;clearInputs();collected.clear();particles.length=0
 if(!park)islandLoot.forEach(i=>collected.add(i))
 p=park?player(800,0):player(0,returning?-1490:350);checkpoint=0;raceTime=0;started=false
 $('#stats').hidden=$('#home').hidden=!park;$('#residence').hidden=$('#events').hidden=park
 $('#where').hidden=enter.hidden=park
 $('#brand').hidden=$('#guide').hidden=park;route.hidden=true
 $('#toast').hidden=true;toastTime=0;count()
 if(park&&!city&&!water)toast(course.name+'  ·  向前跑，跳过断桥！',2)
 beep(360,900,.26)
}
function show(type,title,html){
 clearInputs();screen=type;$('#heading').textContent=title;content.innerHTML=html
 if(!modal.open)modal.showModal()
}
function hide(){
 if(screen==='win')change(false)
 screen='';modal.close();clearInputs();document.activeElement.blur()
}
function help(){
 if(water){waterMenu();return}
 if(city){
  show('help','元素城 · 第 '+city.level+' 关','<p>'+elementRules[city.mode][1]+'</p><p>点格子移动，或使用摇杆、方向键。冰面上点击想滑行的方向。推岩石时，站在它旁边再点它。</p><p>每关自动保存通关进度，和乐园共用每四关 10 枚星星币奖励。</p>')
  return
 }
 show('help','怎么玩',`<p>点击地面让团团行走，拖动空白处或按 Q、E 转动视角。<br>点小地图选择目的地，也能自己走到彩虹门和活动商城。<br>点击六岛地图可直接登岛，点重力秘方改变跳跃高度。<br>每通关 4 次乐园获得 10 枚星星币，可重复挑战。</p>
 <p>拖动左下摇杆，或用 WASD / 方向键走路。<br>空格跳跃，可以跳过旋转杆。Shift 滚动加速。<br>按 F 向前扑，空中也能再扑一次。按 B 打开背包。</p>
 <p>踩上箭头加速，落水后从最近的存档点继续。<br>第一次移动开始计时，收集星星可挑战满星通关。</p>
 <button class="cta" id="done">继续玩</button>`)
 $('#done').onclick=hide
}
function win(){
 const record=!best||raceTime<best
 if(record){best=raceTime;account.records[courses.indexOf(course)]=best}
 const earned=++account.rounds===4
 if(earned){account.rounds=0;account.coins+=10}
 syncAccount()
 beep(480,1440,.5)
 show('win',record?'冲线成功！新纪录':'冲线成功！',`<p>${course.name}用时 ${raceTime.toFixed(2)} 秒<br>收集星星 ${collected.size} / 9　·　最佳 ${best.toFixed(2)} 秒</p><p>${earned?"恭喜！获得 10 枚星星币":"通关进度 "+account.rounds+" / 4"}　余额 ${account.coins} 星星币</p><button class="cta blue" id="next">换个乐园</button><button class="cta" id="buy">去商城</button>
 <button class="cta blue" id="leave">回星湾岛</button><button class="cta" id="retry">再玩一次</button>`)
 $('#next').onclick=()=>{hide();openPark()};$('#buy').onclick=()=>{hide();navigate(1)};$('#leave').onclick=hide;$('#retry').onclick=()=>{screen='';hide();change(true)}
}
function moveVector(){
 let x=stick.x+ +(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'))
 let y=stick.y+ +(keys.has('KeyS')||keys.has('ArrowDown'))- +(keys.has('KeyW')||keys.has('ArrowUp'))
 let d=max(1,hypot(x,y));return [x/d,y/d]
}
function act(a){
 if(water)return
 if(city)return
 if(riding){disembark();return}
 if(aircraft()&&a==='dive')return
 if(screen)return
 if(park)started=true
 if(a==='jump'&&p.h===0){p.v=710;p.h=.1;beep(280,730,.18);burst(6)}
 if(a==='roll'&&!p.roll&&!p.dive){
   p.roll=1.45;p.angle=0;beep(395,100,.26);burst(7)
 }
 if(a==='dive'&&!p.cool&&!(p.h&&p.airDive)){
   let [x,y]=moveVector();if(x||y){p.dx=x;p.dy=y}
   p.roll=0;p.angle=0;p.dive=.31;p.cool=.68
   if(p.h){p.airDive=true;p.v=max(p.v,85)}else{p.h=.1;p.v=275}
   burst(10);beep(620,130,.17)
 }
}
const map={Space:'jump',ShiftLeft:'roll',ShiftRight:'roll',KeyF:'dive'}
function clearInputs(){
 keys.clear();pressed.clear();lookDrag=null;stick={x:0,y:0};pointer=null;$('#knob').style.transform=''
 document.querySelectorAll('.pressed').forEach(n=>n.classList.remove('pressed'))
}
window.addEventListener('blur',clearInputs)
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||$('#appPanel').open)return
 initSound()
 if(screen==='lobby'){if(['Space','Enter'].includes(e.code)){e.preventDefault();enterIsland()}return}
 if(e.code==='KeyB'&&!e.repeat&&(!screen||screen==='bag')){screen?hide():bag();return}
 if(screen)return
 if(e.code==='Escape'){help();return}
 if(e.code==='Enter'&&!park){e.preventDefault();if(!e.repeat){if(focus===1)shop();else if(focus===8)visitHome();else enter.click()}return}
 if(water&&!e.repeat&&e.code==='Enter'){waterMenu();return}
 if(city&&!e.repeat){
  const d={KeyD:1,KeyA:-1,KeyW:-city.n,KeyS:city.n,ArrowUp:-city.n,ArrowDown:city.n,ArrowLeft:-1,ArrowRight:1}[e.code]
  if(d)city.queue=[d]
 }
 if(['KeyQ','KeyE','KeyR'].includes(e.code)){keys.add(e.code);return}
 if(!(e.code in map)&&!['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return
 e.preventDefault();keys.add(e.code)
 if(!e.repeat&&map[e.code])act(map[e.code])
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('pointerdown',initSound,true)
document.addEventListener('contextmenu',e=>e.preventDefault())
function drag(e){
 if(e.pointerId!==pointer)return
 let r=joy.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
 let d=hypot(x,y),size=r.width*.31
 stick=d<4?{x:0,y:0}:{x:x/max(size,d),y:y/max(size,d)}
 $('#knob').style.transform='translate('+stick.x*size+'px,'+stick.y*size+'px)'
}
joy.onpointerdown=e=>{pointer=e.pointerId;joy.setPointerCapture(pointer);drag(e)}
joy.onpointermove=drag
joy.onlostpointercapture=e=>{if(e.pointerId===pointer){pointer=null;stick={x:0,y:0};$('#knob').style.transform=''}}
for(let a of ['jump','dive','roll']){
 let b=$('#'+a)
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);pressed.add(a);act(a)}
 b.onlostpointercapture=()=>pressed.delete(a)
 b.onclick=e=>{if(!e.detail)act(a)}
}
$('#sound').onclick=()=>{sound=!sound;save('audio',sound?'on':'off');soundIcon();initSound();beep(490,820)}
$('#bag').onclick=bag;$('#help').onclick=help;$('#close').onclick=hide
modal.oncancel=e=>{e.preventDefault();hide()}
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()}}
$('#home').onclick=()=>change(false);worldInput()
function burst(n,color=false){
 for(let i=0;i<n;i++)particles.push({x:p.x,y:p.y,h:p.h+15,vx:Math.random()*260-130,vy:Math.random()*150-75,vh:Math.random()*220+80,life:.5,col:color?rainbow[i%6]:null})
}
function update(dt){
 time+=dt
 if(toastTime>0&&(toastTime-=dt)<=0)$('#toast').hidden=true
 for(let i=particles.length-1;i>=0;i--){
  let a=particles[i];a.x+=a.vx*dt;a.y+=a.vy*dt;a.h+=a.vh*dt;a.vh-=820*dt
  if((a.life-=dt)<0)particles.splice(i,1)
 }
 if(water){waterStep(dt);return}
 if(city){updateCity(dt);return}
 if(!park&&tickTravel(dt))return
 let [x,y]=park?moveVector():walkIsland(dt)
 if(screen)return
 p.moving=!!(x||y)
 if(p.moving&&!p.dive){p.dx=x;p.dy=y}
 if(p.moving||p.roll||p.dive)started=true
 if(park&&started)raceTime+=dt
 let speed=(park?412:vehicle?[0,820,1040,1420][vehicle]:afloat?780:390)*(p.boost?1.58:1)
 if(surfing()){p.dive=p.roll=p.angle=0;speed=780}
 if((p.dive||p.roll)&&!vehicle){
   x=p.dx;y=p.dy;speed=p.dive?798:634
   p.angle=p.roll?(p.angle+(p.dx<0?-1:1)*dt*12):0
   if(!p.h&&time-steps>.05){burst(2);steps=time}
 }
 for(let key of ['cool','dive','boost','roll','shield'])p[key]=max(0,p[key]-dt)
 if(!p.roll)p.angle=0
 if(goal&&vehicle)speed=min(speed,hypot(goal.x-p.x,goal.y-p.y)/dt)
 if(park){p.x+=x*dt*speed;p.y-=y*dt*speed}else islandStep(x,y,dt*speed)
 p.walk=p.moving?p.walk+dt*13:0
 const g=park?2000:[1120,2000,3070][gravity]
 p.h=max(0,p.h+p.v*dt-g*dt*dt/2);p.v-=g*dt
 if(!p.h){if(p.v< -360)burst(5);p.v=0;p.airDive=false}
 if(park){
   p.x=clamp(p.x,446,1154);p.y=max(-116,p.y)
   if(!p.h){
    if(!sections.some(([a,b])=>p.y>=a&&p.y<=b)){
      p=player(800,checkpoint);p.shield=.8;beep(380,105,.32);toast('落水啦！在断桥前按跳跃',1.8);return
    }
    for(let [a,b] of sections)if(p.y>=a&&p.y<=b)checkpoint=max(0,a+58)
    for(let [u,z] of pads)if(abs(p.x-u)<88&&abs(p.y-z)<74){if(!p.boost)beep(260,950,.22);p.boost=.63}
   }
   for(let z of spinners){
     let a=barAngle(z),dx=p.x-800,dz=p.y-z
     if(p.h<57&&!p.shield&&abs(dx*cos(a)-dz*sin(a))<292&&abs(dx*sin(a)+dz*cos(a))<57){
       p.y-=100;p.v=310;p.h=1;p.shield=1.25;p.roll=p.boost=0
       beep(195,75,.2);burst(13,true)
     }
   }
   if(p.y>=finish){win();return}
 }
 ;(park?courseStars:islandStars).forEach(([u,z],i)=>{
   if(!collected.has(i)&&hypot(u-p.x,z-p.y)<83){
    collected.add(i);if(!park){account.stars=[...collected];syncAccount()}count();burst(18,true);beep(780,1440,.16)
    if(collected.size===(park?9:5))toast('全收集！星星都找齐啦')
   }
 })
}
function barAngle(z){return time*1.52+z}
function track(){
 ocean(time)
 push(0,614,1,0,.63)
 for(let [a,b] of sections){
   let y=p.y-b,len=b-a
   if(y>950||y+len< -1350)continue
   box(399,y+54,802,len,40,'#7358c4')
   box(399,y+24,802,len,40,'#b189ff')
   box(399,y,802,len,40,'#fff5e6')
   box(440,y+9,720,len-18,20,v(y,y+len,'#7be4ff',course.color))
   for(let i=0;i<7;i++)line(500+i*100,y+10,500+i*100,y+len-10,'#fff3',4)
   for(let j=60;j<len-40;j+=100){
     line(441,y+j,1159,y+j,'#fff3',4)
     for(let x of [407,1165])box(x,y+j-36,28,68,8,rainbow[Math.floor(j/100)%6])
   }
   if(b<finish){
    box(440,y,720,130,9,'#ffbd4e')
    for(let i=0;i<9;i++){
     push(478+i*80,y+48);path('M-28 20L0 -12L28 20',null,'#fffadc',15);pop()
    }
    c.font='900 38px Microsoft YaHei';c.fillStyle='#a74922';c.textAlign='center';c.fillText('跳 跃',800,y+115)
   }
   if(a>0)box(441,y+len-34,718,33,6,'#9bf970')
 }
 for(let [x,z] of pads){
   push(x,p.y-z)
   box(-85,-86,170,172,20,'#18dfbd','#f9ffde',7)
   for(let j=-1;j<2;j++)path('M-46 '+(j*48+18)+'l46 -32l46 32',null,'#fff',16)
   pop()
 }
 for(let h of [0,finish]){
  for(let i=0;i<16;i++)for(let k=0;k<2;k++)box(440+i*45,p.y-h+k*45-45,45,45,0,(i+k)%2?'#415182':'#fff')
 }
 for(let z of spinners){
   push(800,p.y-z,1,barAngle(z))
   box(-260,-18,520,36,18,'#1f5a9855');pop();push(800,p.y-z-38,1,barAngle(z))
   box(-260,-8,520,38,19,'#d63671')
   box(-260,-19,520,38,19,'#ff6793')
   for(let j=-5;j<=5;j++)box(j*44,-19,17,38,3,'#ffe9da')
   dot(0,0,50,'#feab25','#fff',6);star(0,0,32,'#fff');pop()
 }
 pop()
 for(let z of [0,finish])for(let x of [422,1178]){
   push(x,614+(p.y-z)*.63)
   line(0,0,0,-175,'#8841a2',13);gold(0,-179,30)
   path(x===422?'M6 -156H98L74 -126L98 -98H6Z':'M-6 -156H-98L-74 -126L-98 -98H-6Z','#ff5a86');pop()
 }
 if(finish-p.y<910){
   push(800,614+(p.y-finish)*.63-140)
   box(-128,-49,256,88,32,'#f97283','white',8)
   c.fillStyle='white';c.font='900 44px Microsoft YaHei';c.textAlign='center';c.fillText('终  点',0,10);pop()
 }
 $('#stats').textContent=Math.floor(clamp(p.y/finish,0,1)*100)+'%　'+raceTime.toFixed(1)+' 秒'
}
function sy(y){return park?614+(p.y-y)*.63:y}
function render(){
 statusUI();waterStatus();if(render3D())return
 if(water){flatWater();return}
 if(city){flatCity();return}
 let w=innerWidth,h=innerHeight,dpr=min(2,devicePixelRatio)
 if(world.width!==Math.round(w*dpr)||world.height!==Math.round(h*dpr)){
   world.width=Math.round(w*dpr);world.height=Math.round(h*dpr)
 }
 zoom=min(h/920,w/(park?886:1200))
 if(w/h<1.13)zoom=min(h/1080,w/(park?850:713))
 vw=w/zoom;vh=h/zoom
 for(let a of ['jump','roll','dive'])$('#'+a).classList.toggle('pressed',pressed.has(a)||!!p[a]||(a==='jump'&&p.h>0))
 if(!park){
  zoom=min(h/920,w/790);vw=w/zoom;vh=h/zoom
  c.setTransform(dpr*zoom,0,0,dpr*zoom,0,0);flatIsland();return
 }
 camX=800;camY=482
 let left=w/2-camX*zoom,top=h/2-camY*zoom
 c.setTransform(dpr*zoom,0,0,dpr*zoom,left*dpr,top*dpr)
 track()
 courseStars.forEach(([x,y],i)=>{if(!collected.has(i))prize(x,sy(y),time,i)})
 let y=sy(p.y),s=.86
 oval(p.x,y,77*s-p.h*.15,19*s,'#9b551c2b');oval(p.x,y,51*s-p.h*.12,13*s,'#762d202a')
 for(let a of particles){
  c.globalAlpha=min(1,a.life*3)
  if(a.col)star(a.x,sy(a.y)-a.h,10,a.col,null,0,a.life*10)
  else dot(a.x,sy(a.y)-a.h,6+a.life*11,'#fffee5b0')
 }
 c.globalAlpha=p.shield&&sin(time*20)>0?.57:1
 push(p.x,y-69*s-p.h-(p.moving?abs(sin(p.walk))*6:sin(time*3)*2),s,p.dive?p.dx*.78:0)
 egg(skin,time,p.h?1.35:p.walk,p.angle,p.dive?1:0,(p.moving||p.roll||p.dive)&&p.dy<-.45,p.moving?12*p.dx:0,outfit())
 pop();c.globalAlpha=1
}
let last=performance.now()
function frame(now){
 let dt=min(.1,(now-last)/1000);last=now
 if(screen==='lobby'&&!document.hidden){time+=dt;drawLobby()}
 else if(screen==='room'&&!document.hidden){
   if(now-homeStart>1900)homeAction=-1
   if(!renderRoom(now/1000,homeAction))roomArt(now/1000,homeAction)
 }
 else if(!screen&&!document.hidden){
  while(dt>0&&!screen){let step=min(1/90,dt);update(step);dt-=step}
  render()
 }
 requestAnimationFrame(frame)
}
drawIcons();soundIcon();grantLevels();syncAccount();change(false);resumeGame();headerIcons();startLobby();requestAnimationFrame(frame)


