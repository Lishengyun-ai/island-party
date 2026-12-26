'use strict';
const rainbow=['#ff617e','#ffad40','#ffeb4f','#64e995','#50caff','#9977f9'];
function randomSequence(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function cloud(x,y,s){
 push(x,y,s);
 path('M-110 0C-120 -27 -90 -45 -61 -41C-54 -105 32 -112 51 -55C91 -66 120 -32 117 -7Q153 -6 155 12H-136Q-133 -1 -110 0Z',v(-75,16,'#fff','#f5ffff','#d6f6ff'));
 pop()
}
function balloon(x,y,s){
 push(x,y,s)
 for(let i of [-1,1])line(i*24,18,i*10,55,'#ab7190',3)
 box(-13,50,26,19,6,'#c87444');box(-15,47,30,7,3,'#ffb846')
 path('M-12 33C-97 -62 -21 -80 0 -80S97 -62 12 33Z',v(-80,33,'#ffacca','#ff517c'))
 path('M-7 33C-52 -55 -19 -80 0 -80S52 -55 7 33Z','#fffbce')
 path('M-2 33C-21 -55 -8 -80 0 -80S21 -55 2 33Z','#ff9a37')
 box(-15,27,30,8,4,'#de5b55')
 oval(-30,-54,12,5,'#fffd',null,0,-.9)
 pop()
}
function ocean(t){
 c.fillStyle=v(0,315,'#48bdf9','#80e0ff','#dcfaff');c.fillRect(-1500,-1000,4600,1300)
 for(let i=-3;i<10;i++)cloud(i*272+sin(t*.07+i)*18,242,1.2+.5*cos(i*8))
 cloud(48+sin(t*.1)*12,136,.7);cloud(552,88,.46);cloud(1364,155,.93)
 for(let i=-4;i<15;i++){
   let x=i*176+60,h=30+29*sin(i*13.6);
   oval(x,280,126,h+28,'#7cd8ee');oval(x+30,283,98,h,'#86e3d9')
 }
 c.fillStyle=v(270,970,'#27bfee','#43e3ec','#24d7ea','#14b6ed');c.fillRect(-1500,270,4600,2000)
 line(-1200,270,2700,270,'#fff9',4)
 let rand=randomSequence(27)
 for(let i=0;i<420;i++){
  let x=rand()*2600-500,y=275+rand()*850
  oval(x+sin(t+i)*8,y,rand()*39+4,1+rand()*3,i%3?'#eeffff57':'#018cd926')
  if(i%9===0)shine(x,y,6+4*sin(t*2+i))
 }
 for(let [x,y,s] of [[105,328,.86],[1488,306,.59]]){
   push(x,y+sin(t*1.6)*3,s)
   oval(0,15,70,6,'#fff9')
   path('M-51 -4H51L30 13H-29Z','#fd7556')
   path('M-5 -88L-5 -9H-46Z','#fff');path('M3 -67L3 -9H42Z','#ffdc4e')
   pop()
 }
 balloon(334,139+sin(t)*7,.85);balloon(1011,92+cos(t)*6,.54)
 for(let [x,y] of [[637,126],[670,108],[1390,84],[1425,100],[1459,78]]){
  push(x,y+sin(t+x)*2);path('M-11 -3Q-5 -4 0 3Q5 -4 11 -3',null,'#318dc1',3);pop()
 }
}
function wheel(t){
 push(471,270,1,.0,.97)
 for(let a of [-1,1]){line(0,-2,77*a,144,'#5688c9',18);line(0,-2,77*a,144,'#fff',9)}
 push(0,0,1,t*.075)
 dot(0,0,121,null,'#fff8e6',15);dot(0,0,121,null,'#ff807b',8)
 dot(0,0,96,null,'#fff',7)
 for(let j=0;j<12;j++){
   let a=j*PI/6;
   line(0,0,121*cos(a),121*sin(a),'#fff',5)
   line(94*cos(a),94*sin(a),120*cos(a+.52),120*sin(a+.52),'#ffcf66',4)
   push(122*cos(a),122*sin(a),1,-t*.075)
   let col=['#ff557a','#ffc12a','#26caba','#9a7ffc'][j%4]
   line(0,0,0,17,'#6273bb',4)
   box(-18,8,36,34,12,col,'#ffffff',3);box(-13,12,26,13,5,'#e7faff')
   box(-22,7,44,7,4,col);dot(0,33,3,'white');pop()
 }
 pop()
 dot(0,0,33,'#ff6584','white',6);gold(0,0,25);pop()
}
function flags(x,y,X,Y,n){
 let pt=a=>[x+(X-x)*a,y+(Y-y)*a+sin(PI*a)*50]
 for(let i=0;i<n;i++){
  let [u,h]=pt(i/n),[p,q]=pt((i+1)/n)
  line(u,h,p,q,'#b47355',3)
  path('M'+u+' '+h+'L'+p+' '+q+'L'+((u+p)/2+4)+' '+((h+q)/2+26)+'Z',rainbow[i%6],'#fff7',1.6)
 }
}
function house(){
 push(1115,364);
 path('M-50 0L-32 -178H32L50 0Z',v(-170,0,'#fff','#ffedda'))
 path('M-46 -33L-40 -88H40L46 -33ZM-36 -120L-31 -169H31L36 -120Z','#ff6465')
 path('M16 -165L30 -165L50 0H28Z','#88494824')
 box(-44,-218,88,56,7,'#fffae6');box(-33,-210,66,42,6,'#4eb8e2')
 for(let j of [-13,13])line(j,-218,j,-166,'#fff5df',6)
 line(0,-227,0,-265,'#9c6954',5);path('M0 -265L38 -253L0 -241Z','#ff5268')
 path('M-53 -215Q0 -281 53 -215Z',v(-250,-215,'#ff8b6a','#ed3b56'))
 box(-55,-220,110,10,5,'#d94251')
 box(-54,-174,108,16,8,'#5363a2')
 dot(0,-105,13,'#355884','#fff',6)
 box(-17,-47,34,58,16,'#914c4f','#ffe5a3',6);pop()
 push(1230,380)
 box(-76,-82,152,84,6,'#ffda81')
 path('M-91 -81L-58 -133H53L93 -81Z','#369bdd')
 box(-94,-89,188,14,7,'#69d7ff')
 for(let j of [-45,45])box(j-16,-60,32,35,6,'#5fbdea','white',5)
 box(-18,-55,36,62,15,'#d77a41')
 pop()
}
function palm(x,y,s,flip=1){
 push(x,y,s*flip,0,s)
 oval(0,0,85,17,'#35825247')
 path('M-21 0Q-43 -81 17 -161L32 -152Q-14 -66 20 0Z',v(-144,0,'#ad632d','#fcb85e'),'#bf7839',4)
 for(let i=0;i<5;i++){let u=i*28;line(-21+u*u*.002,-14-u,8+u*u*.001,-19-u,'#ba6b32',5)}
 push(21,-151);
 for(let [a,m] of [[-1.05,1],[-.68,-1],[.2,1],[.22,-1],[.96,-1],[.88,1]]){
   push(0,0,m,a*m,1)
   path('M0 3Q42 -86 145 -7Q93 -16 80 0L73 -12L71 2Q43 -7 0 3',v(-53,4,'#b5f74c','#69d736','#14ab76'),'#22a864',3)
   path('M4 0Q62 -50 136 -12',null,'#d7ff67',3)
   pop()
 }
 dot(-14,12,16,'#944623');dot(10,18,18,'#aa5528');dot(1,0,16,'#d78039');pop();pop()
}
function bush(x,y,s=1){
 push(x,y,s)
 for(let [u,h,r] of [[0,-32,44],[-44,-15,32],[40,-20,36],[12,-10,35]]){
 dot(u,h,r,glow(u-8,h-r,r*2,'#d2f85b','#67d939','#12af6d'))
 }
 pop()
}
function flower(x,y,s,k=0){
 push(x,y,s);oval(0,4,14,5,'#28925257')
 for(let j=0;j<5;j++)dot(cos(j*1.257)*8,sin(j*1.257)*8,6,['white','#ff79ac','#fff583'][k])
 dot(0,0,5,'#ffaf28');pop()
}
function gate(){
 flags(283,247,657,260,11);flags(944,254,1331,247,12)
 for(let x of [283,1331]){line(x,245,x,425,'#da8144',9);gold(x,238,20)}
 push(800,363)
 oval(0,12,215,29,'#489f6477')
 c.beginPath();c.arc(0,-6,130,PI,TAU);paint(v(-136,2,'#32bcff','#83f7f9','#fffdac'))
 box(-125,-10,250,27,2,'#fffdac')
 for(let j=-2;j<=2;j++)shine(j*38,-46-22*cos(j*3),10)
 for(let j=-1;j<=6;j++){
   c.beginPath();c.arc(0,-6,202-j*13,PI,TAU);paint(null,rainbow[j]||'white',15)
 }
 for(let m of [-1,1]){
  push(167*m,-2,1)
  box(-54,-18,108,55,14,'#fa844b','#fff',5)
  box(-61,-13,122,21,8,'#ffc72e','#fff4bf',4)
  cloud(-6,-22,.52);gold(0,-36,26,m*.15)
  pop()
 }
 for(let j=0;j<=12;j++)dot(215*cos(j*PI/12),-6-215*sin(j*PI/12),4.6,'#ffda44')
 for(let s of [-1,1]){push(s*49,-203,s,0,1);path('M-24 -12L31 -31Q46 -34 35 -16Q58 -20 43 -2Q52 4 23 12L-24 14Z','white','#ffe1b2',3);pop()}
 gold(0,-209,53);pop()
}
function umbrella(){
 push(1333,568)
 oval(-10,15,105,23,'#96623342')
 line(0,10,-15,-122,'#b06841',10);line(2,10,-13,-122,'#ffe6a7',5)
 push(-14,-111,1,-.17)
 dot(0,-62,9,'#ffd354')
 for(let i=0;i<5;i++){
   let x=-115+i*46;
   path('M0 -60Q'+(x*.86)+' -57 '+x+' 0q23 37 46 0Q'+((x+46)*.86)+' -57 0 -60',i%2?'#fff5df':v(-60,10,'#ff988b','#ff4b73'))
 }
 pop();pop()
 push(1240,606,1,.26,.63)
 box(-65,-45,130,90,6,'#fff3e7')
 for(let i=-2;i<=2;i++)box(i*26-7,-45,14,90,2,'#ff6784')
 pop()
 push(1364,619)
 oval(0,3,36,10,'#b875393b')
 dot(0,-24,31,'#fff')
 path('M-31 -25Q0 -35 7 -54Q30 -49 30 -27Q17 -36 -3 -26Q-8 -10 -3 7Q-25 5 -31 -25','#ff5e71')
 path('M-2 -26Q8 -10 30 -25Q28 -3 10 5Z','#ffc220')
 path('M-30 -34Q-20 -54 0 -55L-5 -29Z','#31bfff')
 dot(-5,-26,6,'white');pop()
}
function prize(x,y,t,idx,scale=1){
 let h=sin(t*3+idx)*6;
 push(x,y,scale)
 oval(0,1,26,8,'#a26b2e44')
 dot(0,-39+h,55,glow(0,-39+h,55,'#fffdd0','#ffff9300'))
 gold(0,-38+h,32,sin(t*1.9+idx)*.18)
 shine(-37,-50+h,9+sin(t*4)*5);shine(33,-24+h,7-cos(t*5)*5)
 pop()
}


