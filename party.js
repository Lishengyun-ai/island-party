'use strict';
function drawLobby(){
 const w=innerWidth,h=innerHeight,r=min(2,devicePixelRatio)
 const wpx=Math.round(w*r),hpx=Math.round(h*r)
 if(world.width!==wpx||world.height!==hpx){world.width=wpx;world.height=hpx}
 const scale=min(w/1020,h/910),W=w/scale,H=h/scale
 c.setTransform(scale*r,0,0,scale*r,wpx/2,hpx/2)
 const t=time
 c.fillStyle=v(-H/2,120,'#1aabff','#5ddaff','#b6f8ff');c.fillRect(-W/2,-H/2,W,H)
 for(let i=0;i<28;i++){
  push(0,36,1,i*TAU/28+t*.012)
  path('M0 0L-72 -1700L72 -1700Z','#ffffff14');pop()
 }
 for(let j=0;j<6;j++){
  c.beginPath();c.arc(0,170,588-j*25,PI,TAU)
  paint(null,rainbow[j],26)
 }
 for(let i=-6;i<=6;i++){
  cloud(215*i+sin(t*.28+i)*24,-20+sin(i*14)*57,1.6+.42*cos(i))
  cloud(290*i+cos(t*.19)*36,-H*.4+64*sin(i*31),.82)
 }
 c.fillStyle=v(55,H/2,'#17c6dc','#4af0f4','#158df1');c.fillRect(-W/2,55,W,H/2)
 const rnd=randomSequence(9417)
 for(let i=0;i<225;i++){
  let x=(rnd()-.5)*W,y=60+rnd()*(H/2-60)
  oval(x+sin(t+i)*12,y,12+rnd()*52,1+rnd()*6,i%2?'#fff7':'#1298e73b')
  if(i%6===0)shine(x,y,7+4*cos(i+t*3))
 }
 for(let m of [-1,1]){
  push(m*min(W*.49,836),88,m,0,1)
  oval(10,0,245,37,'#fff9cd');oval(10,-19,210,32,'#94e844')
  palm(-19,-10,1.62,-1);bush(-133,-12,.81);pop()
  balloon(m*min(W*.39,630),-H*.32+sin(t+m)*13,.98)
 }
 for(let i=0;i<90;i++){
  let x=(rnd()-.5)*W,y=((rnd()*H+t*32)%H)-H/2
  if(abs(x)<358&&y<300)continue
  push(x+12*sin(t+i),y,1,i+t*.68)
  if(i%4===0)gold(0,0,11+rnd()*13)
  else box(-6,-13,12,24,4,rainbow[i%6])
  pop()
 }
 // 标题和角色分层，竖屏时保留上下的海天留白。
 push(0,-min(180,H*.19)-max(0,H-910)*.13+sin(t*2)*5,1,-.045)
 function letters(text,y,size,colors){
  c.textAlign='center';c.font='1000 '+size+'px Microsoft YaHei, sans-serif';c.lineJoin='round'
  for(let k=0;k<text.length;k++){
   push((k-(text.length-1)/2)*size*1.04,y,1,(k%2-.5)*.09)
   const fill=v(-size*.92,4,...colors)
   for(let [color,l,dy] of [['#0b6ebc',size*.31,10],['#fff',size*.28,0],['#ed8021',size*.037,3],[fill,size*.012,0]]){
    c.lineWidth=l;c.strokeStyle=color;c.strokeText(text[k],0,dy)
   }
   c.fillStyle=fill;c.fillText(text[k],0,0);pop()
  }
 }
 letters('团团星球',-34,142,['#ffff94','#ffdf21','#ffae23'])
 box(-317,6,634,106,54,'#d9417a','#fff',11)
 box(-313,6,626,94,50,'#ff6087')
 for(let m of [-1,1])gold(271*m,54,22,.18*m)
 c.textAlign='center';c.fillStyle='white';c.font='1000 38px Microsoft YaHei, sans-serif';c.fillText('一起来星球，快乐滚不停！',0,67)
 pop()
 for(let j of [-1,1,0]){
  const y=(j?116:161)+sin(t*2.4+j)*11+max(0,H-910)*.09
  push(j*292,y,j?1.35:1.86,j*.21+sin(t*2+j)*.05)
  for(let k=-5;k<=5;k++)dot(k*23,64+cos(t*3+k)*6,22-k%3*3,'#eeffff')
  oval(0,76,125,22,'#1796b8')
  oval(0,63,128,28,j?j===1?'#a76aff':'#ffbd3c':'#ff5d70','#fff',5)
  for(let m of [-1,1])oval(100*m,63,8,14,'#fff8ce')
  push(0,-18-sin(t*3+j)*4,1,j*.09)
  egg(j===0?skin:j===1?2:1,t,2,0,0,false,0,j?{face:j===1?1:4,wear:[]}:outfit())
  pop();pop()
 }
}
function enterIsland(){
 if(screen!=='lobby')return
 document.body.classList.remove('lobby');screen='';clearInputs();initSound();beep(350,840,.24);render()
}
function startLobby(){
 $('#stage').hidden=true
 goal=null;clearInputs();screen='lobby';document.body.classList.add('lobby')
 $('#start span').textContent=readLocal(keyFor('place'))?'点击任意空白处继续游玩':'点击任意空白处进入星湾岛'
 $('#start').onclick=enterIsland;drawLobby()
}
function headerIcons(){
 for(let id of ['mall','events','residence']){
  c=$('#'+id+' canvas').getContext('2d');push(95,88,1.06,-.07)
  const edge='#5c365c'
  if(id==='mall'){
   box(-60,-20,120,82,16,'#ffcf66','white',15)
   box(-60,-20,120,82,16,'#ffcf66',edge,6)
   box(-17,10,34,51,7,'#b25a52',edge,5)
   for(let x of [-39,39])box(x-11,10,22,27,5,'#71ddff','#fff',5)
   path('M-71 -26L-52 -61H52L71 -26V-2H-71Z','#ff5b82','white',14)
   for(let k=-2;k<=2;k++)box(28*k-14,-55,28,57,[5,5,14,14],k%2?'#fff8c9':'#ff6185',edge,4)
   gold(0,-46,26)
  }else if(id==='events'){
   for(let m of [-1,1])oval(m*23,-40,30,19,'#ffad35','white',9,m*-.55)
   box(-59,-19,118,83,13,'#f46356','white',15)
   box(-59,-19,118,83,13,'#f46356',edge,6)
   box(-69,-32,138,34,9,'#ff9762',edge,6)
   box(-12,-30,24,90,4,'#ffea47')
   gold(0,6,29)
  }else{
   box(-53,-18,106,81,13,'#fff1af','white',15)
   box(-53,-18,106,81,13,'#ffe6a0',edge,6)
   path('M-69 -6L0 -64L69 -6',null,'white',34)
   path('M-69 -6L0 -64L69 -6',null,edge,26)
   path('M-69 -6L0 -64L69 -6',null,'#5edbca',16)
   box(-19,11,38,51,[19,19,0,0],'#c57050',edge,5);gold(0,-15,17)
  }
  pop()
 }
 c=main
 $('#mall').onclick=shop;$('#residence').onclick=visitHome;$('#events').onclick=eventsPanel
 $('#brand').onclick=()=>{rememberPlace();startLobby()}
}
function homeLevel(){return min(10,1+Math.floor(account.xp/20))}
function grantLevels(){
 let reward=0
 while(account.claimed<homeLevel())reward+=10*(++account.claimed)
 account.coins+=reward
 return reward
}
function eventsPanel(){
 goal=null
 const level=homeLevel()
 show('events','活动中心',`<div class="task"><h2>乐园冲刺</h2>每通关 4 次获得 10 枚星星币，奖励自动到账。
 <progress value="${account.rounds}" max="4"></progress>已通关 ${account.rounds} / 4 次
 <button class="cta" id="goPlay">去乐园</button></div>
 <div class="task"><h2>我的家园</h2>睡觉、吃饭、玩耍都能获得经验，每级奖励等级 × 10 枚星星币，10 级封顶。
 <progress value="${account.xp}" max="180"></progress>${level} 级 · ${'累计等级奖励 '+(account.claimed*(account.claimed+1)*5)+' 枚星星币'}
 <button class="cta blue" id="goHouse">回家</button></div>`)
 $('#goHouse').onclick=()=>{hide();visitHome()}
 $('#goPlay').onclick=()=>{hide();openPark()}
}
function cottage(){
 oval(0,0,216,39,'#59863567')
 box(-168,-198,336,206,12,'#ffe8a0','#ae7148',7)
 box(91,-294,46,121,6,'#eb8860','#fff0c7',9)
 path('M-224 -168L0 -332L224 -168Z','#30bbbd','#fffdec',12)
 path('M-220 -174L0 -334L220 -174',null,'#108e9e',27)
 path('M-220 -187L0 -347L220 -187',null,'#76f4ca',18)
 box(-45,-118,90,122,[42,42,7,7],'#b86842','#fff7da',11)
 dot(22,-57,7,'#ffde5e')
 for(let m of [-1,1]){
  let x=m*109
  box(x-31,-126,62,70,10,'#77d7ff','white',8);line(x,-120,x,-60,'white',5);line(x-26,-92,x+26,-92,'white',5)
  for(let j=-2;j<=2;j++)flower(x+j*13,-45,.72,(j+2)%3)
 }
 gold(0,-245,40)
 box(-99,-194,198,57,24,'#158b9d','white',6)
 c.fillStyle='white';c.font='bold 37px Microsoft YaHei';c.textAlign='center';c.fillText('我的家园',0,-153)
}
function roomArt(t,action){
 const room=$('#room')
 c=room.getContext('2d');push(0,0,1.5)
 box(0,0,800,352,0,v(0,224,'#ffebc6','#ffe2bf'))
 for(let i=0;i<18;i++)box(i*48,0,24,232,0,'#fff4df70')
 box(0,224,800,128,0,'#eaae7c')
 for(let j=0;j<4;j++)line(0,236+j*34,800,236+j*34,'#d99b73',3)
 box(0,209,800,18,0,'#fffbec')
 box(268,20,264,168,21,v(20,183,'#5bc4ff','#defcfe'),'#bc875d',10)
 cloud(333,96,.42);cloud(445,67,.32)
 box(274,139,252,43,9,'#59ddec')
 line(400,26,400,182,'white',8);line(275,111,526,111,'white',8)
 for(let m of [-1,1]){
  push(400,0,m,0,1)
  path('M73 0Q77 76 121 105Q94 155 100 197H160V0Z','#ff8a95')
  box(119,98,44,13,5,'#ffc848')
  pop()
 }
 flags(5,15,242,24,8)
 box(613,29,136,98,9,'#96deed','white',9)
 push(678,106,.43);cottageMini();pop()
 oval(417,292,188,44,'#fbe9ba','#fff6d8',7)
 oval(417,292,149,33,null,'#ffbb86',4)
 // 小床
 box(28,135,53,158,22,'#c4825c');box(31,203,226,74,18,'#ab694a')
 box(38,179,218,74,24,'#fff6e8');box(54,164,82,46,18,'#fbdae5')
 if(action===0){
  push(131,179+4*sin(t*4),.72,-1.26)
  egg(skin,t,0,0,0,false,0,{...outfit(),face:1});pop()
  c.fillStyle='#50599f';c.font='bold 24px Arial';c.fillText('Z  z',139,110+8*sin(t*3))
 }
 box(114,179,146,76,19,'#769efa');gold(194,214,22)
 if(action!==0){
  let bounce=action===2?abs(sin(t*5))*81:sin(t*3)*4
  push(action===1?661:400,action===1?191+bounce:226-bounce,.83,action===2?.18*sin(t*6):0)
  egg(skin,t,action===2?t*9:0,0,0,false,0,outfit());pop()
 }
 // 餐桌与饭碗
 for(let x of [589,744])box(x,238,21,74,7,'#975433')
 box(554,219,231,47,14,'#bd7146');box(546,211,247,37,12,'#ffcb82')
 oval(669,217,46,10,'#bc7756');oval(669,198,31,19,'#fff')
 path('M632 196H704Q695 240 646 217Z','#51a4e2','white',4)
 if(action===1){
  let a=(sin(t*6)+1)*.5
  line(701,204-a*28,742,187-a*28,'#94553b',6)
  dot(689,201-a*28,10,'#fff')
 }
 let y=action===2?246-abs(sin(t*5+1))*129:268
 dot(511,y,34,'#fd7494','white',4);gold(511,y,19,t)
 for(let j=1;j<homeLevel();j++)gold(51+j*36,88,15)
 pop();c=main
}
function cottageMini(){
 oval(0,0,128,29,'#fce780');palm(0,0,.87)
}
let homeAction=-1,homeStart=0
function visitHome(){
 resetTrip()
 if(park)return
 clearInputs();goal=null;particles.length=0
 const [,x,y]=places[8]
 p=player(x,y+380);yaw=0;focus=8;homeAction=-1
 render()
 show('room','我的家园',`<div id="level"></div><canvas id="room" width="1200" height="528" aria-label="卧室、游戏区和餐厅"></canvas>
 <div class="roomButtons"><button class="cta blue">睡觉</button><button class="cta">玩耍</button><button class="cta">吃饭</button></div>
 <div id="life" role="status"></div><button id="out" class="cta blue">出门</button>`)
 $('#out').onclick=hide
 document.querySelectorAll('.roomButtons button').forEach((b,i)=>b.onclick=()=>life([0,2,1][i]))
 $('#room').onclick=e=>{
  const r=e.currentTarget.getBoundingClientRect(),u=(e.clientX-r.x)/r.width
  life(u<.33?0:u>.69?1:2)
 }
 homeStatus();roomArt(time,-1)
}
function homeStatus(message){
 const level=homeLevel(),value=level===10?20:account.xp%20
 $('#level').innerHTML='<b>家园 '+level+' 级</b><progress max="20" value="'+value+'"></progress>'+(level===10?'已满级':value+' / 20 经验')
 $('#life').textContent=message||(level===10?'10 级奖励 100 枚星星币已到账':'每次互动 +5 经验，下一级奖励 ' + ((level+1)*10) + ' 枚星星币')
}
function life(action){
 if(homeAction!==-1&&performance.now()-homeStart<900)return
 homeStart=performance.now();homeAction=action
 const old=homeLevel()
 let msg=['睡个好觉','饱餐一顿','快乐玩球'][action]
 if(old<10){
  account.xp=min(180,account.xp+5)
  msg+='　经验 +5'
  if(homeLevel()>old)msg+='　升级啦！'
  const reward=grantLevels()
  if(reward)msg='恭喜升到 '+homeLevel()+' 级！'+reward+' 枚星星币已到账'
  syncAccount()
 }else msg+='　家园已满级'
 homeStatus(msg);beep(330,homeLevel()>old?1500:720,.25)
}
