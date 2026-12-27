'use strict';
// 动态实例批量提交，相同几何体共享顶点和材质。世界平面沿用游戏的 X、Y，竖直轴为 Three.js 的 Y。
const view3=(()=>{
 const T=window.THREE
 if(!T)return null
 const canvas=$('#stage')
 let renderer,scene,camera
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}
 catch{return null}
 scene=new T.Scene();camera=new T.PerspectiveCamera(53,1,3,16000)
 scene.background=new T.Color('#67d4ff');scene.fog=new T.Fog('#b6efff',2800,7300)
 const sky=new T.HemisphereLight(0xfff8ef,0xc4ceff,1.99),sun=new T.DirectionalLight(0xfff5dd,2.1)
 sun.position.set(-5,9,6);scene.add(sky,sun)
 const batches={},labels=new Map(),mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 function batch(key,geometry,capacity=1800){
  const b=new T.InstancedMesh(geometry,mat,capacity)
  b.instanceMatrix.setUsage(T.DynamicDrawUsage);b.frustumCulled=false;b.count=0
  b.setColorAt(0,new T.Color(0xffffff));scene.add(b);batches[key]=b
 }
 batch('ball',new T.SphereGeometry(1,16,12))
 batch('bud',new T.SphereGeometry(1,8,6),6500)
 batch('box',new T.BoxGeometry(1,1,1),3200)
 batch('cone',new T.CylinderGeometry(.02,1,1,12))
 batch('disc',new T.CylinderGeometry(1,1,1,16),2900)
 batch('tire',new T.TorusGeometry(1,.105,8,36),140)
 batch('shadow',new T.CylinderGeometry(1,1,1,24),420)
 batches.shadow.material=new T.MeshBasicMaterial({transparent:true,opacity:.18,depthWrite:false})
 const shape=new T.Shape()
 for(let j=0;j<10;j++){const a=j*PI/5,r=j%2?.53:1;shape[j?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)}
 shape.closePath()
 batch('star',new T.ExtrudeGeometry(shape,{depth:.21,bevelEnabled:true,bevelSize:.05,bevelThickness:.07,bevelSegments:2}),260)
 const base=new T.Matrix4(),matrix=new T.Matrix4(),color=new T.Color(),euler=new T.Euler(),quat=new T.Quaternion(),vec=new T.Vector3(),size=new T.Vector3(),stack=[]
 function transform(x,y,z,w,h,d,ry=0,rx=0,rz=0){
  matrix.compose(vec.set(x,y,z),quat.setFromEuler(euler.set(rx,ry,rz,'YXZ')),size.set(w,h,d))
 }
 function at(x,y,z,k=1,ry=0,rx=0,rz=0){
  const old=stackPool[stack.length]??=new T.Matrix4()
  stack.push(old.copy(base));transform(x,y,z,k,k,k,ry,rx,rz);base.multiply(matrix)
 }
 const stackPool=[]
 function end(){base.copy(stack.pop())}
 function mesh(key,col,x,y,z,w,h,d,ry=0,rx=0,rz=0){
  const b=batches[key],i=b.count
  if(i>=b.instanceMatrix.count)return
  transform(x,y,z,w,h,d,ry,rx,rz)
  b.setMatrixAt(i,matrix.premultiply(base));b.setColorAt(i,color.set(col));b.count++
 }
 const ball=(...a)=>mesh('ball',...a),bud=(...a)=>mesh('bud',...a),cube=(...a)=>mesh('box',...a),tube=(...a)=>mesh('disc',...a)
 function coin(x,y,z,r,ry=0,col='#ffc125'){mesh('star',col,x,y,z,r,r,r,ry)}
 function label(text,x,y,z,col='#2871b9',w=285,owner=''){
  const key=text+col+owner
  let entry=labels.get(key)
  if(!entry&&labels.size>55){
   for(const [key,item] of labels){
    if(!item.visible){scene.remove(item);item.material.map.dispose();item.material.dispose();labels.delete(key);break}
   }
  }
  if(!entry){
   const cv=document.createElement('canvas');cv.width=512;cv.height=136
   const a=cv.getContext('2d');a.beginPath();a.roundRect(/^\d$/.test(text)?194:6,6,/^\d$/.test(text)?124:500,124,56);a.fillStyle=col;a.fill();a.strokeStyle='#fff';a.lineWidth=9;a.stroke()
   a.textAlign='center';a.textBaseline='middle';a.fillStyle='#fff';a.font='900 72px Microsoft YaHei';a.fillText(text,256,72,452)
   const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace
   entry=new T.Sprite(new T.SpriteMaterial({map:texture,depthWrite:false}));labels.set(text+col,entry);scene.add(entry)
  }
  entry.visible=true;entry.position.set(x,y,z);entry.scale.set(w,w*.266,1)
 }
 const land=[]
 islands.forEach(z=>{
  const winter=z.id===3
  z.banks.forEach((poly,j)=>{
   const positions=[],indices=[]
   positions.push(z.x,-15+j*3,z.y)
   poly.forEach(([x,y],i)=>{positions.push(x,-15+j*3,y);indices.push(0,(i+1)%poly.length+1,i+1)})
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals()
   const m=new T.Mesh(g,new T.MeshLambertMaterial({color:[0x42eef2,0xfffdf0,0xffc171,winter?0xccecff:0xffe9a4,winter?0xa4dfff:0x72d060,z.grass][j]}))
   scene.add(m);land.push(m)
  })
 })
 function begin(w,h,inside=false){
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
  if(camera.view?.enabled)camera.clearViewOffset()
  camera.aspect=w/h;camera.fov=inside?39:w<h?65:52;camera.updateProjectionMatrix()
  for(const b of Object.values(batches))b.count=0
  labels.forEach(s=>s.visible=false)
  land.forEach(m=>m.visible=!park&&!inside)
  base.identity();stack.length=0
 }
 function finishScene(){
  for(const b of Object.values(batches)){
   if(!b.count)continue
   b.instanceMatrix.clearUpdateRanges();b.instanceMatrix.addUpdateRange(0,b.count*16);b.instanceMatrix.needsUpdate=true
   b.instanceColor.clearUpdateRanges();b.instanceColor.addUpdateRange(0,b.count*3);b.instanceColor.needsUpdate=true
  }
  renderer.render(scene,camera)
 }
 const white='#fff9ea',wood='#a15536',dark='#382537'
 function actor(i,face,walk=0,wave=false,gear=[]){
  const [,top,mid,low]=skins[i]
  const [shirt,hat,wingsId,belt,rim]=gear
  ball(mid,0,0,0,68,73,66)
  if([2,3,6,7,8,9,11,12].includes(i))ball('#fff3d8',0,-16,34,51,46,34)
  for(let m of [-1,1]){
   ball('#ff9b34',m*30,-62+sin(walk)*7*m,11+m*cos(walk)*9,23,12,25)
   ball(i===4?dark:mid,m*66,wave&&m===1?39+sin(time*13)*13:-15+m*sin(walk)*10,7,15,24,16,0,.3,m*.46)
   if(i===1||i===10)ball(mid,m*29,72,-5,15,i===1?41:28,13,0,0,-m*.27)
   if([3,5,12,13].includes(i))mesh('cone',mid,m*39,62,0,23,54,24,0,0,-m*.3)
   if(i===4||i===8)ball(i===4?dark:low,m*45,56,0,22,22,15)
   if(i===4)ball('#453845',m*24,7,57,18,21,7)
   if(face===2||face===3)coin(m*23,6,66,13,0,face===2?'#ee426b':'#ffbd17')
   else if(face===7)cube('#33284b',m*24,6,65,42,22,8)
   else if(face===1||face===4&&m===1||face===5){
    for(let s of [-1,1])ball(dark,m*24+s*5,6,63,8,3,4,0,0,-s*.46)
   }else{
    ball(dark,m*23,6,62,7,11,5);ball(white,m*23-2,10,66,2.5,3,2)
    if(face===6)ball('#62dafa',m*26,-9,63,5,9,4)
    if(face===8)mesh('tire',white,m*23,6,68,6,6,6)
   }
   ball('#ff8787',m*38,-10,54,11,6,4,m*.53)
   if(rim>=0)mesh('tire',rim===4?'#493b89':'#fb3266',m*24,5,68,18,17,18)
   if(wingsId>=0)ball(wingsId===2?white:'#b377fb',m*63,8,-52,49,20,11,0,0,m*.61)
  }
  ball(face===6?dark:'#a43c3f',0,-12,66,face===5?14:9,face===5?12:6,4)
  if(face!==6)ball('#ff7e86',0,-15,69,6,3,2)
  if(i===2)mesh('cone',low,0,66,-15,15,63,26)
  if(i===10||i===13)coin(35,48,43,14,0,i===10?'#ff5194':white)
  if(i===6||i===11)for(let m=-2;m<=2;m++)ball(low,m*12,48,36,4,14,11)
  if(hat>=0){
    tube(hat===1?'#ffc22f':'#473260',0,66,0,43,23,42);coin(0,78,42,19)
  }else if([0,7,11].includes(i)){
   tube('#429d36',0,77,0,3,25,3)
   for(let m of [-1,1])ball('#84de32',m*16,92,0,22,9,9,0,0,m*.42)
  }
  if(shirt>=0)ball(shirt===0?'#439bff':'#ff5f88',0,-38,0,64,34,63)
  if(belt>=0){tube(belt===3?'#583cb8':'#e9375c',0,-39,0,62,11,62);coin(0,-38,63,12)}
 }
 function motor(id,t){
  if(id===1){
   ball('#6d48ff',0,-78,0,96,15,153);ball('#3cf4fc',0,-89,0,86,9,145)
   for(let s of [-1,1])mesh('tire','#4fddff',s*65,-96,20,29,29,29,0,PI/2)
  }
  if(id===2){
   cube('#ef4041',0,-88,0,196,56,270);ball('#ff604f',0,-62,0,113,41,155)
   for(let s of [-1,1]){
    for(let k of [-1,1]){
     tube('#343049',s*101,-98,k*88,38,34,38,0,0,PI/2)
     tube('#c5edff',s*120,-98,k*88,20,8,20,0,0,PI/2)
    }
    ball('#fff590',s*60,-74,132,19,15,12)
    ball('#ffcc66',s*60,-79,-135,22,11,8)
   }
  }
  if(id===3){
   ball('#ff8646',0,-84,0,80,62,221)
   ball('#ffcc35',0,-76,12,267,16,63)
   ball('#4ebcfe',0,-54,-162,105,11,44)
   ball('#279cec',0,-22,-169,10,53,39)
   cube('#473d6e',0,-82,223,14,175,11,0,0,t*24);ball('#ff3e59',0,-82,232,17,17,17)
  }
 }
 function human(x,y,h,angle,i,face,ride,motorId,moving,spin,dive,wave,gear){
  const lift=[74,99,136,158][motorId]
  at(x,lift+h,y,1,angle)
  if(motorId)motor(motorId,time)
  at(0,0,0,1,0,dive?1.32:spin,0)
  actor(i,face,moving?time*13:0,wave,gear);end();end()
  if(!ride&&h<280)mesh('shadow','#412640',x,16,y,65,1,43)
 }
 function tree(o){
  at(o.x,0,o.y,o.s)
  const type=o.kind
  if(['tree','pine','maple','blossom','snowman','shade','bush'].includes(type))mesh('shadow','#175852',42,7,-15,type==='bush'?75:134,1,type==='bush'?41:81)
  if(type==='tree'){
   tube('#b86a39',0,104,0,19,209,19,0,0,.08)
   for(let k=0;k<7;k++){
    at(-9,205,0,1,k*TAU/7)
    bud(k%2?'#34bf65':'#79de33',84,k%2?7:32,0,107,22,41,0,0,k%2?-.14:.27)
    if(k%2)bud(wood,25,180-205,0,18,18,18);end()
   }
  }else if(type==='pine'){
   tube(wood,0,60,0,17,120,17)
   for(let k=0;k<3;k++){mesh('cone','#258b89',0,130+k*65,0,124-k*21,178,124-k*21);mesh('cone',white,0,155+k*65,0,111-k*21,164,111-k*21)}
  }else if(type==='snowman'){
   bud(white,0,64,0,70,70,70);bud(white,0,158,0,54,54,54);tube('#f34161',0,118,0,49,19,49)
   for(let m of [-1,1])bud(dark,m*18,167,50,6,7,5)
   mesh('cone','#ff7d2e',0,149,69,10,40,10,0,PI/2);tube('#e0476a',0,204,0,45,22,45)
  }else if(type==='shade'){
   tube(wood,0,89,0,6,177,6);mesh('cone','#ff5476',0,175,0,153,89,153)
   cube('#ffdda7',64,3,50,70,6,138);bud('#ff6161',-71,26,60,25,25,25)
  }else if(type==='blossom'||type==='maple'){
   tube(wood,0,109,0,20,219,20)
   for(let k=0;k<5;k++)bud(type==='maple'?k%2?'#fa692a':'#ffab2d':k%2?'#ff89ac':'#ffbfd9',sin(k*1.26)*81,211+37*cos(k*4),cos(k*1.26)*81,98,94,96)
  }else if(type==='lamp'){tube(wood,0,88,0,7,176,7);coin(0,181,0,43)}
  else if(type==='bush'||type==='pumpkin'){
   for(let k=-1;k<2;k++)bud(type==='pumpkin'?'#ffa535':k?'#51c659':'#a7eb37',k*39,26,0,49,54-abs(k)*12,43)
  }else if(type==='flowers'){
   for(let k=-2;k<=2;k++)bud(k%2?'#ff658e':'#fffcea',k*22,12,k%2*17,14,12,14)
  }else if(type==='shell'){coin(0,6,0,21,0,'#ff7755')}
  end()
 }

 function wheel3(x,z,t){
  const turn=t*.56
  at(x,0,z)
  for(let m of [-1,1])cube('#586faf',m*99,262,-82,41,566,51,0,0,m*.39)
  at(0,510,0,1,0,0,turn)
  mesh('tire','#fe6082',0,0,-31,427,427,206)
  mesh('tire','#ffcc49',0,0,-28,369,369,87)
  for(let k=0;k<12;k++){
   const a=k*PI/6
   at(0,0,0,1,0,0,a)
   cube(white,0,-214,-32,13,435,14)
   at(0,-430,0,1,0,0,-a-turn)
   const col=rainbow[k%6]
   cube(col,0,-6,0,161,36,145);cube(col,0,195,0,164,19,151)
   for(let m of [-1,1])tube(white,m*73,92,-32,6,194,6)
   cube(col,0,22,69,157,44,9);end();end()
  }
  ball('#ff995c',0,0,0,89,89,41);coin(0,0,46,72)
  end();end()
 }
 function fun(t){
  const u=riding===1||riding===2?rideTime:rideClock()
  tube('#ffd098',0,1,fairZ+630,530,4,530)
  for(const sign of [-1,1]){
   tube('#ffe69b',sign*900,1,fairZ-280,628,5,628)
   cube('#ffde97',sign*440,2,fairZ+268,321,4,1300,-sign*.78)
   for(let j=0;j<14;j++){
    const x=sign*(600+220*sin(j)),z=fairZ+852+j*130
    tree({kind:j%3?'flowers':'bush',s:.94,x,y:z})
    if(!riding&&j%4===0)tree({kind:'tree',s:1.4,x:sign*946,y:z})
   }
   for(let j=0;!riding&&j<19;j++){
    const x=sign*(1820+320*sin(j)),z=fairZ-1600+j*190
    tree({kind:j%3?'blossom':'tree',s:1.68,x,y:z})
   }
  }
  cube('#ffdfa1',0,1,fairZ+1520,434,5,1630)
  for(let j=0;j<9;j++)cube(white,0,5,fairZ+1160+125*j,345,2,13)
  wheel3(-930,fairZ-340,u)
  label('摩天轮',-930,1170,fairZ-340,'#cd4778',460)
  at(870,0,fairZ-270)
  tube('#e05494',0,31,0,448,63,448);tube('#ffd975',0,72,0,436,25,436)
  tube('#ff8338',0,271,0,62,402,62)
  mesh('cone','#fc5d77',0,584,0,476,245,476)
  tube('#ffdb53',0,468,0,485,47,485);coin(0,752,0,79)
  for(let k=0;k<8;k++){
   const a=u*1.14+k*PI/4
   at(0,0,0,1,a)
   tube('#ffb34a',0,272,247,7,410,7)
   at(0,124+35*sin(a*3),247,1)
   bud(k%2?white:'#99dcff',0,0,0,78,36,39)
   bud(white,54,42,0,31,57,25,0,0,-.39)
   bud(white,77,73,0,47,23,21)
   bud('#ff84b2',39,65,0,17,53,22)
   for(let m of [-1,1]){bud(dark,75,78,m*21,5,6,4);cube(white,m*41,-31,0,16,64,20,0,0,m*.3)}
   end();end()
  }
  end();label('旋转木马',870,884,fairZ-270,'#e0772c',458)
  at(0,0,fairZ+630);tube('#6d57d1',0,33,0,315,64,315);tube('#589afe',0,65,0,280,8,280)
  mesh('tire','#ffdb4b',0,75,0,298,298,226,0,PI/2)
  end();if(riding!==3)label('蹦床',0,188,fairZ+630,'#7651d4',203)
  for(let k=-4;k<=4;k++){
   tube('#7b679b',k*450,210,-1480+fairZ,9,420,9);ball(rainbow[(k+4)%6],k*450,460,fairZ-1480,91,131,91)
  }
 }
 function building(o){
  const home=o.kind==='cottage',shop=o.kind==='shop'
  at(o.x,0,o.y,o.s)
  if(home||shop){
   cube('#ffe7a0',0,128,0,398,248,281)
   mesh('cone',shop?'#f55a85':'#23bec1',0,301,0,284,166,218)
   cube(wood,0,76,143,97,152,14);ball('#ffca46',26,65,153,9,9,7)
   for(let m of [-1,1]){cube(white,m*131,119,145,88,107,14);cube('#63ccfc',m*131,119,154,72,92,9)}
   if(shop)for(let j=-4;j<=4;j++)cube(j%2?white:'#ff5082',j*45,220,178,46,30,114,0,.2)
   label(home?'我的家园':'活动商城',o.x,428*o.s,o.y,home?'#0ba795':'#ec4a7d',428)
  }else if(o.kind==='house'){
   for(let k=0;k<5;k++)tube(k%2?white:'#ed4860',0,40+k*76,0,91-k*7,76,91-k*7)
   tube('#60cdff',0,412,0,64,60,64);mesh('cone','#dd394a',0,468,0,96,72,96)
  }else if(o.kind==='gate'){
   for(let k=0;k<6;k++){
    const r=226-k*17
    for(let j=0;j<25;j++){
     const a=j*PI/24
     cube(rainbow[k],r*cos(a),r*sin(a)+41,0,19,r*.148,43,0,0,a)
    }
   }
   cube('#4ecbff',0,49,-23,246,97,22);coin(0,282,0,50)
   for(let m of [-1,1]){cube('#ffaa39',m*185,23,0,127,55,100);ball(white,m*179,54,0,78,34,60)}
   label('彩虹乐园',0,614,o.y,'#804fe6',504)
  }
  end()
 }
 function environment(x,z){
  tube('#21cadf',x,-38,z,15500,36,15500)
  for(let k=0;k<34;k++){
   const angle=k*2.4,d=4300+450*sin(k)
   const u=x+sin(angle)*d,v=z+cos(angle)*d
   bud('#fffefa',u,770+400*cos(6*k),v,461,122,277);bud(white,u-120,859+400*cos(6*k),v,187,167,240)
  }
  let a=Math.round(x/370),b=Math.round(z/370)
  for(let m=-6;m<=6;m++)for(let k=-6;k<=6;k++){
   const i=a+k,j=b+m
   cube('#b1ffff',370*i+112*sin(j),-16+sin(time+i)*2,j*370+29*sin(i),78,2,6)
  }
 }
 const heads=[]
 function islandWorld(){
  heads.length=0
  environment(p.x,p.y)
  const playerZone=zone.id
  if(playerZone===5)fun(time)
  if(zone.main){
   cube('#ffdc92',0,1,-355,396,4,3250)
   cube('#ffdf99',0,2,0,6400,3,370)
   for(const [x,z] of [[1350,-920],[-1650,-1260],[-1640,1530],[-700,5160]]){
    cube('#ffdf9b',x/2,2,z/2,329,3,hypot(x,z),Math.atan2(x,z))
   }
   tube('#ffb851',0,4,0,630,5,630);tube('#fff1b6',0,6,0,589,5,589)
   mesh('star','#ffd350',0,10,0,490,490,12,0,-PI/2)
   for(let i=-2;i<3;i++)cube(white,0,5,-963+144*i,355,3,11)
   islandStars.forEach(([u,v],k)=>{if(!collected.has(k))coin(u,92+sin(time*3)*12,v,56,time)})
  }
  for(const o of zone.objects){
   const dx=o.x-p.x,dz=o.y-p.y,d=dx*dx+dz*dz
   if(d>37000000)continue
   const depth=dx*sin(yaw)-dz*cos(yaw)
   if(depth<0&&abs(dx*cos(yaw)+dz*sin(yaw))<215*o.s&&depth>-1240)continue
   if(o.kind==='wheel'){wheel3(o.x,o.y,time);continue}
   if(['gate','house','shop','cottage'].includes(o.kind)){building(o);continue}
   if(o.kind==='souvenir'){
    if(!account.souvenirs.includes(playerZone)){
     const y=102+sin(time*3)*19
     cube('#f44a6d',o.x,y,o.y,144,131,144,time)
     cube('#ffcc38',o.x,y,o.y,41,139,151,time);coin(o.x,y+100,o.y,53,time)
    }
    continue
   }
   if(d<10400000&&depth> -1150||d<24500000&&['tree','pine','maple','blossom'].includes(o.kind))tree(o)
  }
  if(goal){
   let d=hypot(goal.x-p.x,goal.y-p.y),n=Math.ceil(d/140)
   for(let j=1;j<=min(30,n);j++)tube('#2cc4ff',p.x+(goal.x-p.x)*j/n,18,p.y+(goal.y-p.y)*j/n,19,5,19)
  }
  if(!zone.main&&playerZone<4&&!afloat)for(let k=0;k<120;k++){
   const x=p.x+1350*sin(k*42+sin(time)*.05),z=p.y+1350*sin(k*57)
   bud(['#ffaaca','#b4faff','#ff6926',white][playerZone],x,1090-((time*112+k*761)%1090),z,6,6,4)
  }
  if(afloat&&!vehicle)mesh('tire','#ff7562',p.x,7,p.y,90,90,147,0,PI/2)
  if(linked&&zone.id===activeRoom)for(let a of remote){
   let [id,x,z,h,ry,i,face,ride,car,move,spin,dive,wave]=a
   // 同位置出生时给其他玩家留出可见位置。
   if(ride===1||ride===2){[x,h,z]=rideSpot(ride,rideClock(),id)}
   if(!ride&&hypot(x-p.x,z-p.y)<102){x+=sin(id*2.4)*208;z+=cos(id*2.4)*208}
   human(x,z,h,ry,i,face,ride,car,move,spin,dive,wave,[])
   const message=socialUI.bubble(a[13])
   const top=h+(car?335:226)
   heads.push({a,x,z,h:h+(car?163:90),top})
   label(message||(wave?'你好！':a[14]||'岛友 '+id),x,top,z,message||wave?'#cf3769':'#3269ab',message?310:190,id)
  }
  const own=socialUI.bubble(socialUI.self())
  if(own||Date.now()<waveUntil)label(own||'你好！',p.x,p.h+altitude+(vehicle?355:281),p.y,'#eb557a',own?345:196,'self')
 }
 function trackWorld(){
  environment(800,-p.y)
  for(let [a,b] of sections){
   cube('#825ce2',800,-45,-(a+b)/2,805,74,b-a)
   cube(course.color,800,-7,-(a+b)/2,754,14,b-a)
   for(let y=a+40;y<b;y+=95){
    cube('#b2eaff',800,-1,-y,741,4,4)
    for(let m of [-1,1])cube(rainbow[Math.floor((y+500)/95)%6],800+m*386,1,-y,33,28,86)
   }
   if(b<finish){
    cube('#ffb43d',800,3,-b+61,736,8,120)
    for(let i=-3;i<=3;i++)for(let m of [-1,1])cube(white,800+i*97+m*12,9,-b+65,16,3,51,-m*.76)
   }
  }
  for(let [x,y] of pads){cube('#04d998',x,5,-y,176,10,148);for(let j=-1;j<=1;j++)for(let m of [-1,1])cube(white,x+20*m,12,-y+j*38,12,3,51,m*1.02)}
  for(let z of spinners){
   at(800,45,-z,1,barAngle(z));cube('#ff3e76',0,0,0,550,43,40)
   for(let k=-5;k<=5;k++)cube(white,k*47,0,0,18,45,42)
   tube('#ffb92b',0,0,0,43,80,43);end()
  }
  courseStars.forEach(([x,y],k)=>{if(!collected.has(k))coin(x,94+sin(time*3)*12,-y,45,time)})
  for(let z of [0,finish])for(let i=0;i<16;i++)for(let j=0;j<2;j++)cube((i+j)%2?white:'#495188',440+i*45+22,4,-z+45*j,45,6,45)
  label('终点',800,260,-finish,'#dc487b',353)
  $('#stats').textContent=Math.floor(clamp(p.y/finish,0,1)*100)+'%　'+raceTime.toFixed(1)+' 秒'
 }
 function cityWorld(){
  const g=city,n=g.n,u=tileSize
  const [, ,base,floor]=elementRules[g.mode]
  const w=n*u
  environment(0,0)
  if(g.mode!==5)cube(base,0,-89,0,w+108,152,w+108)
  // 城外塔楼和城墙留在可操作区域之外。
  for(let m of [-1,1])for(let j=-6;j<=6;j++){
   const x=m*(w*.73+abs(j%3)*116),z=j*244,h=99+66*(j*j%5)
   cube(base,x,h/2-30,z,184,h,188)
   cube(white,x,h-28,z,201,24,200)
   mesh('cone',g.mode%2?'#fd8191':'#ffbc4a',x,h+73,z,131,188,131)
   for(let k of [-1,1])cube('#fff3ac',x+45*k,h-83,z+95,27,58,5)
  }
  for(let m of [-1,1])for(let k of [-1,1]){
   const x=m*(w/2+126),z=k*(w/2+40)
   tube(base,x,31,z,87,300,87);tube(white,x,183,z,94,26,94)
   coin(x,282,z,71,time)
  }
  for(const i of g.cells){
   const [a,b]=cityPos(i),x=a*u,z=b*u
   const hot=cityHot(i),rock=g.rocks.includes(i),goal=g.goals.includes(i)
   const num=cityNumber(i)
   if(g.mode===5&&g.walls.has(i))continue
   cube(hot?'#ff4150':floor,x,-26,z,u-7,52,u-7)
   if(g.walls.has(i)){
    cube(base,x,64,z,u-6,128,u-6);cube('#525787',x,136,z,u-23,18,u-23)
    if(g.mode===0)bud('#3ebb6b',x,163,z,93,56,90)
    continue
   }
   if(hot){
    const t=g.elapsed/g.period
    mesh('cone','#ffb218',x,650*(1-t)+37,z,36,94,36)
    for(const s of [-1,1])cube('#fff3ac',x,5,z,136,7,19,s*PI/4)
   }
   if(goal&&g.mode!==5){
    const col=rock||g.mode===1&&!num?'#23ce8b':'#ff8329'
    tube(col,x,7,z,89,14,89)
    mesh('tire',white,x,16,z,70,70,70,0,PI/2)
    if(g.mode===0)mesh('star','#ffce12',x,76+sin(time*4+i)*12,z,70,70,70,0,-1.07,time*.45)
    if(g.mode===4){
     for(let s of [-1,1])mesh('cone','#228bff',x,91+41*s,z,59,89,59,0,s===1?0:PI)
    }
    if(num)label(String(num),x,90,z,num===g.hits+1?'#fd8239':'#654ecf',366)
   }
   if(rock){
    cube(goal?'#27b897':'#945133',x,85,z,143,143,143)
    cube(goal?'#7bedb0':'#d38d52',x,158,z,121,12,121)
    cube(white,x,167,z,54,8,54,PI/4)
   }
  }
  const [x,z]=cityPlayer()
  human(x*u,z*u,16,g.delay?g.face:0,skin,account.face,0,0,!!g.delay,g.delay?0:-.74,0,false,account.wear)
  const d=w*max(1.42,1.21/camera.aspect)/(2*Math.tan(camera.fov*PI/360))
  camera.position.set(0,d*.9,d*.436);camera.lookAt(0,0,0)
  camera.setViewOffset(canvas.width,canvas.height,0,-canvas.height*.036,canvas.width,canvas.height)
  finishScene()
 }
 function cityClick(e){
  const ray=new T.Raycaster(),v=new T.Vector3()
  ray.setFromCamera(new T.Vector2(e.clientX*2/innerWidth-1,1-e.clientY*2/innerHeight),camera)
  if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),v))return
  const n=city.n,x=Math.floor(v.x/tileSize+n/2),z=Math.floor(v.z/tileSize+n/2)
  if(x>=0&&x<n&&z>=0&&z<n)cityTap(x+z*n)
 }
 function game(){
  const density=min(1.5,devicePixelRatio,1630/max(innerWidth,innerHeight))
  begin(Math.round(innerWidth*density),Math.round(innerHeight*density))
  if(city){cityWorld();return}
  const px=p.x,pz=park?-p.y:p.y
  if(park)trackWorld();else islandWorld()
  const flight=p.h+altitude
  human(px,pz,flight,park?p.moving?Math.atan2(p.dx,p.dy):0:heading,skin,account.face,riding,vehicle,p.moving,p.angle,!!p.dive,Date.now()<waveUntil,account.wear)
  for(let a of particles)bud(a.col||white,a.x,a.h,park?-a.y:a.y,9,9,9)
  const dist=park?696:riding===3?1090:riding===2?710:riding?900:vehicle?914:732
  const dir=park?0:riding===2? -seatAngle(2,rideTime,localId)+.4:yaw
  const up=park?705:riding===3?551:riding?315:374+altitude*.32
  camera.position.set(px-sin(dir)*dist,up+altitude+(riding===3?flight*.45:riding?flight:0),pz+cos(dir)*dist)
  camera.lookAt(px+sin(dir)*169,park?-33:145+altitude+(riding===3?flight*.45:riding?flight:0),pz-cos(dir)*169)
  finishScene()
 }
 function room(t,activity){
  begin(1000,440,true)
  cube('#ffe8b5',0,175,-274,1380,622,25)
  for(let k=-10;k<=10;k++)cube(k%2?'#d7905a':'#eda96c',k*75,-14,0,74,27,1000)
  tube('#ffc0bf',0,2,90,281,4,134)
  cube('#ad7449',0,224,-241,355,252,18);cube('#62daff',0,224,-222,319,216,18)
  cube(white,0,224,-206,11,219,9);cube(white,0,224,-206,321,12,9)
  cube('#ad613c',-327,46,20,258,87,298);cube('#fff3d2',-327,101,20,258,39,298)
  cube('#748aff',-327,128,81,261,34,176);ball(white,-327,137,-78,99,22,45)
  for(let s of [-1,1])cube(wood,317+s*80,63,98,26,125,26)
  tube('#e29e55',317,133,98,147,17,98);ball('#58abdf',317,158,84,43,26,41);ball(white,317,175,84,39,18,39)
  ball('#ff5781',127,46+(activity===2?abs(sin(t*5))*142:0),95,46,46,46)
  for(let i=0;i<homeLevel();i++)coin(-410+92*i,387,-206,30,t*.5)
  if(activity===0){at(-329,184,-24,.87,0,0,1.38);actor(skin,1,0,false,account.wear);end()}
  else human(activity===1?317:0,activity===1?-59:62,activity===1?99+sin(t*6)*9:activity===2?abs(sin(t*5))*119:6,0,skin,account.face,0,0,activity===2,0,0,false,account.wear)
  camera.position.set(0,421,835);camera.lookAt(0,166,0);finishScene()
  const ctx=$('#room').getContext('2d');ctx.drawImage(canvas,0,0,1200,528)
 }
 function click(e){
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
  let hit=null,nearest=Infinity
  for(const {a,x,z,h,top} of heads){
   if(!remote.some(r=>r[0]===a[0]))continue
   for(const [y,r] of [[h,99],[h+68,83],[top,95]]){
    const point=new T.Vector3(x,y,z),d=point.distanceTo(camera.position)
    const screenPoint=point.project(camera)
    if(screenPoint.z>1||screenPoint.z< -1)continue
    const dx=(screenPoint.x+1)*innerWidth/2-e.clientX,dy=(1-screenPoint.y)*innerHeight/2-e.clientY
    const radius=max(18,r*innerHeight/(2*d*Math.tan(camera.fov*PI/360)))
    if(hypot(dx,dy*(y===top?1.7:1))<radius&&d<nearest){hit=a;nearest=d}
   }
  }
  if(hit){socialUI.open(hit);return}
  const dest=new T.Vector3()
  if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),dest))return
  if(zone.id===5){
    for(let i=1;i<4;i++)if(hypot(dest.x-stations[i][0],dest.z-fairZ-stations[i][1])<470){attractions();return}
  }
  if(!riding)goal={x:clamp(dest.x,-limits[0],limits[0]),y:clamp(dest.z,-limits[1],limits[1]),index:-1}
 }
 return {game,room,click,cityClick}
})()
function click3D(e){if(!view3)return false;view3.click(e);return true}
function renderRoom(t,a){if(!view3)return false;view3.room(t,a);return true}
function render3D(){
 if(!view3)return false
 if(!park)seaUpdate()
 $('#stage').hidden=false
 main.resetTransform();main.clearRect(0,0,world.width,world.height)
 view3.game()
 if(!park){
  drawMap(mini.querySelector('canvas'))
  $('#place').textContent=focus>=0?places[focus][0]:afloat?'海上漫游':zone.name
  mini.querySelector('span').textContent=zone.main&&!afloat?'星湾岛地图':'当前位置'
  route.hidden=!goal
  if(goal)route.textContent=(places[goal.index]?.[0]||'前往目标')+'　'+Math.ceil(hypot(p.x-goal.x,p.y-goal.y)/100)+' 米　×'
 }
 return true
}
