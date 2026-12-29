const canvas=document.createElement('canvas'),mainCtx=canvas.getContext('2d'),T=THREE,world=new T.Scene(),cam=new T.OrthographicCamera(-10,10,18,-18,.1,200),pt=new T.Vector3()
let ctx=mainCtx; const cached=new Map();game.prepend(canvas)
let H,scale,camZ,images=[]
function size(){scale=Math.min(950,Math.round(game.clientWidth*Math.min(3,devicePixelRatio*1.5)))/1000;H=1000*game.clientHeight/game.clientWidth;canvas.width=scale*1000;canvas.height=scale*H;cam.top=H/100;cam.bottom=-cam.top;cam.updateProjectionMatrix();window.drawn=null}
onresize=size;size()
function project(x,y,z){pt.set(x,y,z).project(cam);return [(pt.x+1)*500,(1-pt.y)*H/2]}
function ellipse(x,y,w,h,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()}
let p,gang,state,time,hit,boost,cd,tc,immune,freeze,notice,joy,keys={},finger,dx,dz,phase=0,ac
function sound(f){try{ac??=new AudioContext();let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*1.6,ac.currentTime+.14);g.gain.value=.055;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.2);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.21)}catch{}}
function reset(){phase=0;p={x:0,z:100,a:Math.PI};populate()
state='ready';time=90;hit=boost=cd=tc=immune=freeze=notice=0;clear();panel.hidden=true;tip.hidden=false;msg.hidden=true;hp.style.width='100%';flash.style.boxShadow='none'}
function clear(){keys={};dx=dz=0;finger=null;knob.style.transform=''}
function say(s){notice=1.15;msg.textContent=s;msg.hidden=false}
function start(){if(state==='ready'){state='run';tip.hidden=true;sound(420)}}
function end(s){state=s;clear();panel.hidden=false;title.textContent=s==='pause'?'暂时休息':s==='win'?'成功进场！':time<=0?'考试迟到了':'心态崩了！';score.innerHTML='用时 '+(90-time).toFixed(1)+' 秒 · 扫码 '+hit+' 次<br>'+(s==='win'?['零扫码通关','久经沙场','人情世故','来都来了','礼品收藏家'][hit]:'还剩 '+Math.ceil(p.z)+' 米');again.textContent=s==='pause'?'继续奔跑':'再来一局';sound(s==='win'?880:160)}
function toggle(){if(state==='pause'){state='run';panel.hidden=true}else if(state==='run')end('pause')}
again.onclick=()=>state==='pause'?toggle():reset();pause.onclick=toggle;document.onvisibilitychange=()=>{if(document.hidden&&state==='run')toggle()}
function use(i){start();if(state!=='run'||freeze>0)return;if(i===1&&cd<=0){cd=3.5;boost=.47;immune=Math.max(immune,.65);sound(620)}if(i===2&&tc<=0){tc=7;say('我报过班了！');sound(320);for(let e of gang)if(Math.hypot(e.x-p.x,e.z-p.z)<8)e.stop=3.1}}
dash.onpointerdown=()=>use(1);talk.onpointerdown=()=>use(2)
onkeydown=e=>{let k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(e.repeat)return;keys[k]=1;if(/^(w|a|s|d|arrow.*)$/.test(k))start();if(k===' ')use(1);if(k==='e')use(2);if(k==='escape')toggle();if(k==='r')reset()};onkeyup=e=>keys[e.key.toLowerCase()]=0;onblur=clear
stick.onpointerdown=e=>{finger=e.pointerId;stick.setPointerCapture(finger);start();stick.onpointermove(e)}
stick.onpointermove=e=>{if(e.pointerId!==finger)return;let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(r.width*.23,Math.hypot(x,y));dx=x/l;dz=y/l;knob.style.transform='translate('+dx*r.width*.25+'px,'+dz*r.width*.25+'px)'}
stick.onlostpointercapture=clear
let clamp=(x,m)=>Math.max(-m,Math.min(m,x))
function step(dt){
time=Math.max(0,time-dt);cd-=dt;tc-=dt;boost-=dt;freeze-=dt;immune-=dt;notice-=dt;if(notice<=0)msg.hidden=true
let x=dx+ +(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),z=dz+ +(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),l=Math.hypot(x,z)
if(l>.1)p.a=Math.atan2(x,z)
p.walk=(l>.1||boost>0)&&freeze<=0
if(p.walk){let speed=dt*(boost>0?17:5.7-hit*.25);p.x=clamp(p.x+Math.sin(p.a)*speed,6.52);p.z=Math.min(102,p.z+Math.cos(p.a)*speed);if(p.z<1&&Math.abs(p.x)>3.2)p.z=1}
if(p.z<=0){end('win');return}if(!time){end('lose');return}
for(let e of gang){let u=p.x-e.x,v=p.z-e.z,d=Math.hypot(u,v);e.stop-=dt;e.alert-=dt;e.walk=false;if(d>24||e.stop>0)continue
if(d<6.2+(100-p.z)*.022&&!e.seen){e.seen=true;e.alert=rand(.42,.78)}
if(!e.seen){
 e.change-=dt
 if(e.change<=0){e.change=rand(1.3,4.6);e.mood=Math.floor(rand(0,4))}
 if(e.mood===0){let dest=e.home+Math.sin(phase*e.pace+e.offset)*1.45,m=clamp(dest-e.x,dt*1.25);e.x=clamp(e.x+m,6.2);if(Math.abs(m)>.003)e.a=Math.sign(m)*1.57}
 else e.a=Math.atan2(-e.x,4)+.45*Math.sin(phase+e.offset)
 continue
}
e.a=Math.atan2(u,v)
if(e.alert<=0){e.walk=true;let speed=dt*(2.54*e.pace+(100-p.z)*.008);e.x+=Math.sin(e.a)*speed;e.z+=Math.cos(e.a)*speed}
for(let b of gang){if(b===e||Math.abs(b.z-e.z)>1.6)continue;let h=e.x-b.x,k=e.z-b.z,n=Math.hypot(h,k);if(n<1.58&&n>.001){e.x+=h/n*(1.58-n)*.28;e.z+=k/n*(1.58-n)*.28}}
e.x=clamp(e.x,6.7)
if(d<1.04&&immune<=0&&e.alert<=0){hit++;freeze=.45;immune=3.25;e.stop=3;hp.style.width=(100-hit*20)+'%';say('被扫码了！'+gifts[e.gift]+' +1');sound(100);if(hit===5){end('lose');return}}
}}
function animate(e,dt){
const hero=e===p
if(e.face==null){e.face=e.a;e.stride=(e.id||0)*1.71;e.run=0;e.lean=0;e.lastX=e.x;e.lastZ=e.z}
dt=Math.max(.001,dt);let travel=Math.hypot(e.x-e.lastX,e.z-e.lastZ),speed=travel/dt
e.lastX=e.x;e.lastZ=e.z
let delta=Math.atan2(Math.sin(e.a-e.face),Math.cos(e.a-e.face))
let turn=clamp(delta*(1-Math.exp(-dt*(hero?24:17))),dt*(hero?21:15))
e.face+=turn
e.lean+=(clamp(turn/dt*.009,.125)-e.lean)*(1-Math.exp(-dt*16))
e.run+=(Math.min(1,speed/1.8)-e.run)*(1-Math.exp(-dt*(speed>1?23:13)))
e.stride+=dt*Math.min(22,Math.sqrt(speed)*5.65)
}
// Articulated 3D rigs. Project rigid parts from joint world matrices so
// browsers without WebGL run the same skeleton and gait as other devices.
const rand=(a,b)=>a+Math.random()*(b-a),choice=a=>a[Math.floor(Math.random()*a.length)]
const vests=['#e52c38','#8642cd','#11955f','#f5ad18','#e84924']
const gifts=['毛毡包','宣传单','小熊周边','矿泉水','文具袋','应援扇']
let extras=[]
function populate(){
 extras=[];gang=[]
 for(let i=0;i<77;i++){
 let z=107-i*1.36+rand(-.54,.54),x
 for(let j=0;j<40;j++){
 x=rand(-5.45,5.45);if(Math.abs(z-98-Math.round((z-98)/9.9)*9.9)<2.5&&Math.abs(x)>3.5&&j<20)continue
 if(Math.hypot(x,z-100)>4.4&&gang.every(b=>Math.hypot(b.x-x,b.z-z)>2.65))break
 }
 if(Math.abs(z-100)<4&&Math.abs(x)<3)x=4.8*Math.sign(x||1)
 gang.push(person({x,z,id:i,a:Math.atan2(-x,100-z),stop:0,alert:0,home:x,base:z}))
 }
 for(let i=0;i<10;i++){
 let sign=(i%2?1:-1),z=98-i*9.9+rand(-1.6,1.6),x=6.89*sign
 extras.push(person({x,z,a:-sign*1.25,id:80+2*i,busy:true}),person({x:x-sign*1.94,z:z+1.2,a:sign*1.93,id:81+2*i,npc:true}))
 }
}
function person(e){
 Object.assign(e,{offset:rand(0,6.28),vest:choice(vests),hat:Math.random()<.36,gift:Math.floor(rand(0,6)),mood:Math.floor(rand(0,4)),change:rand(1,4),pace:rand(.86,1.14),height:rand(.94,1.05)})
 return e
}
function rig(){
 let all=[]
 function joint(parent,x=0,y=0,z=0){let b=new T.Bone();b.position.set(x,y,z);if(parent)parent.add(b);all.push(b);return b}
 let root=joint(),hip=joint(root,0,42),chest=joint(hip,0,4),head=joint(chest,0,62,1)
 let limbs=[-1,1].map(f=>{
 let thigh=joint(hip,f*11),shin=joint(thigh,0,-20),shoe=joint(shin,0,-18)
 let arm=joint(chest,f*23,29),elbow=joint(arm,0,-19),hand=joint(elbow,0,-18),prop=joint(hand)
 return {f,thigh,shin,shoe,arm,elbow,hand,prop}
 })
 root.updateMatrixWorld(true)
 return {root,hip,chest,head,limbs,skeleton:new T.Skeleton(all)}
}
function pose(e){
 let b=e.body??=rig(),{root,hip,chest,head,limbs}=b,r=e.run||0,t=e.stride||0,q=phase*(e.pace||1)*3+(e.offset||0),hero=e===p,npc=e.npc,stand=1-r,fast=hero&&boost>0,stun=e.stop>0
 root.rotation.y=e.face??e.a
 hip.position.y=43+3.6*r*Math.cos(2*t)+stand*Math.sin(q)*1.1
 hip.rotation.y=.15*r*Math.cos(t)
 chest.rotation.set(.04+r*(fast?.52:.22)+(npc?.22:0),-.32*r*Math.cos(t)+stand*.13*Math.sin(q),-(e.lean||0)+.065*r*Math.sin(t)+.04*stand*Math.sin(q))
 head.rotation.set(-.31-(fast?.14:0)+(npc?.47:0)+.05*Math.cos(2*t)*r,-chest.rotation.y*.65+stand*Math.sin(q*.55)*.28,stun?.28:.03*Math.cos(q))
 for(let {f,thigh,shin,shoe,arm,elbow,hand,prop} of limbs){
 let a=t+(f===1?0:Math.PI),s=Math.sin(a),c=Math.cos(a)
 thigh.rotation.x=r*(-.28-.87*s)+stand*f*.1
 shin.rotation.x=.12+r*(.12+1.18*Math.max(0,c))
 shoe.rotation.x=-.66*(shin.rotation.x+thigh.rotation.x)+r*.2*c
 let offer=e.busy||e.mood===1,wave=e.mood===2,hold=npc||offer||wave
 arm.rotation.set(r*(.84*s+.14)-stand*(stun?.08:hold?.78:.15),0,f*(.21+(wave&&f>0?.55*stand:0)))
 elbow.rotation.x=-.37-.92*r-stand*(npc?1.25:wave?1.35+.52*Math.sin(q*2):offer?.52+.35*Math.sin(q):.15*Math.sin(q))
 hand.rotation.x=-(arm.rotation.x+elbow.rotation.x)*.91
 prop.rotation.z=.12*f*Math.sin(q)+.2*s*r
 }
 root.updateMatrixWorld(true);b.skeleton.update();return b
}
const skin='#ffbc87',ink='#30202b',ivory='#fffaf1',pants='#32334a'
const shades=new Map()
function tint(c,k){let key=c+k;if(!shades.has(key)){let n=parseInt(c.slice(1),16);shades.set(key,'rgb('+[16,8,0].map(j=>Math.round(k>0?(n>>j&255)*(1-k)+255*k:(n>>j&255)*(1+k))).join(',')+')')}return shades.get(key)}
function layer(key,size,fn){
 let image=cached.get(key)
 if(!image){image=document.createElement('canvas');image.width=image.height=size*2
 let prior=ctx;ctx=image.getContext('2d');ctx.scale(2,2);ctx.translate(size/2,size/2);fn();ctx=prior;cached.set(key,image)}
 ctx.drawImage(image,-size/2,-size/2,size,size)
}
function puff(x,y,w,h,c){
 let g=ctx.createRadialGradient(x-w*.36,y-h*.51,0,x,y,Math.max(w,h)*1.08)
 g.addColorStop(0,tint(c,.29));g.addColorStop(.48,c);g.addColorStop(1,tint(c,-.39));ellipse(x,y,w,h,g)
}
function rect(x,y,w,h,c,r=3){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function stroke(x,y,u,v,w,c){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=w;ctx.lineCap='round';ctx.strokeStyle=c;ctx.stroke()}
function item(kind){
 if(kind===-2){rect(-9,-15,18,30,ink);rect(-7,-12,14,23,'#70deff');rect(-5,-9,10,7,ivory);return}
 if(kind===-1){rect(-14,-2,28,34,'#d9f5ffcc');rect(-11,3,22,25,ivory);rect(-14,-2,28,4,'#459fca');rect(-9,6,8,9,'#6998cb');stroke(-8,19,7,19,2,'#718bac');return}
 if(kind===6){rect(-15,-23,30,33,ivory);for(let i=0;i<7;i++)for(let j=0;j<7;j++)if((i*j+i+2*j)%5<2)rect(i*3.5-12,j*3.5-19,3.6,3.6,ink,0);for(let [i,j] of [[-12,-19],[3,-19],[-12,-4]]){rect(i,j,9,9,ink,0);rect(i+2,j+2,5,5,ivory,0);rect(i+3,j+3,3,3,ink,0)}return}
 if(kind===0){stroke(-10,13,0,-2,4,'#633621');stroke(0,-2,10,13,4,'#633621');rect(-20,9,40,33,'#ad5334',5);rect(-18,9,36,28,'#e79056');rect(-9,15,18,13,ivory);stroke(-4,21,4,21,3,'#d44b2a')}
 if(kind===1)for(let i=-1;i<=1;i++){ctx.save();ctx.rotate(i*.33);rect(-11,-33,22,35,ivory);rect(-11,-32,22,10,'#f53639');for(let j=0;j<3;j++)stroke(-7,-17+j*5,6,-17+j*5,2,'#475882');ctx.restore()}
 if(kind===2){stroke(0,0,0,14,3,ink);for(let f of [-1,1])puff(f*10,10,6,6,'#bc6b35');puff(0,32,10,13,'#bf7039');puff(0,19,15,13,'#f29d4c');for(let f of [-1,1])ellipse(f*6,17,2,2,ink);ellipse(0,24,6,4,ivory);ellipse(0,22,3,2,ink)}
 if(kind===3){rect(-5,-23,10,6,'#1556cd');rect(-8,-17,16,36,'#b8f3ff',6);rect(-8,-9,16,15,'#178aff');rect(-5,-7,3,11,ivory)}
 if(kind===4){rect(-20,-4,40,24,'#8946d6',6);rect(-18,0,36,3,'#ffda30');ellipse(0,10,7,6,ivory)}
 if(kind===5){stroke(0,1,0,-23,4,ivory);puff(0,-23,17,17,'#ff7586');ellipse(0,-23,10,10,ivory);ellipse(0,-23,5,5,'#ff9b26')}
}
function paint(e,x,y,hero,h){
 let {root,hip,chest,head,limbs}=pose(e),young=hero||e.npc,shirt=hero?'#0875ed':e.npc?'#57aab6':e.vest,hair=young?'#242039':'#512e2a',parts=[]
 const loc=(b,i=0,j=0,k=0)=>{let v=pt.set(i,j,k).applyMatrix4(b.matrixWorld);return [v.x,v.z*.72-v.y*.71,v.z*.71+v.y*.72]}
 function at(b,i,j,k,fn,bias=0){let [u,v,d]=loc(b,i,j,k);parts.push([d+bias,()=>{ctx.save();ctx.translate(u,v);fn();ctx.restore()}])}
 function link(a,b,w,c){let [u,v,d]=loc(a),[m,n,l]=loc(b);parts.push([(d+l)*.5,()=>{stroke(u,v,m,n,w,tint(c,-.26));stroke(u-1,v-2,m-1,n-2,w*.86,c);stroke(u-w*.18,v-3,m-w*.18,n-3,w*.27,tint(c,.14))}])}
 ctx.save();ctx.translate(x,y);let scale=(hero?1.16:e.height*1.02);ctx.scale(scale,scale)
 for(let {f,thigh,shin,shoe,arm,elbow,hand,prop} of limbs){
 link(thigh,shin,young?16:20,pants);link(shin,shoe,13,pants)
 at(shoe,0,0,5,()=>{puff(0,2,11,8,'#cdcdd9');puff(0,-1,10,7,ivory);rect(-5,-4,10,3,shirt)})
 link(arm,elbow,18,young?shirt:ivory);link(elbow,hand,13,young?shirt:skin)
 at(hand,0,0,0,()=>puff(0,0,8,8,skin),5)
 let kind=hero?f<0?-1:null:e.npc?f>0?-2:null:f>0?6:e.gift
 if(kind!==null)at(prop,6*f,0,5,()=>{ctx.rotate(prop.rotation.z);layer("item"+kind,100,()=>item(kind))},8)
 }
 at(hip,0,0,0,()=>puff(0,0,young?20:25,14,pants))
 at(chest,0,14,0,()=>layer("shirt"+shirt,66,()=>{puff(0,0,young?24:29,28,shirt);if(!young){ctx.fillStyle=ivory;ctx.font='900 13px sans-serif';ctx.textAlign='center';ctx.fillText('公考',0,8)}}))
 if(young)at(chest,0,16,-18,()=>{let c=hero?'#ff941e':'#303d64';puff(0,0,20,21,c);rect(-16,0,32,16,tint(c,-.15),5);rect(-14,1,28,11,c,4);rect(-6,-8,12,5,ivory);stroke(-13,1,13,1,2,'#67422b')},2)
 at(head,0,0,0,()=>{
 let [fx,fy,fz]=loc(head,0,0,31),[cx,cy,cz]=loc(head),u=fx-cx,v=fy-cy,d=fz-cz
 ctx.rotate(head.rotation.z);ctx.scale(.84,.84);layer("head"+(young?"y":e.hat?"h":"c")+Math.round(Math.atan2(u,d)*6)+":"+Math.round(v/8),108,()=>{
 puff(0,0,34,33,hair)
 if(d> -6){
 ctx.save();ctx.beginPath();ctx.ellipse(0,0,34,33,0,0,7);ctx.clip()
 let a=u*.66,b=v*.62+6
 puff(a,b,28,25,skin)
 for(let f of [-1,1]){let xx=a+f*11
 ellipse(xx,b,4,6,ink);ellipse(xx-1,b-2,1.6,1.8,ivory);stroke(xx-4,b-9-f,xx+4,b-9+f,2.4,ink);ellipse(a+f*18,b+7,5,2.5,'#ef8568')}
 ellipse(a,b+11,6,4,'#952f39');ellipse(a,b+13,4,1.5,'#ff7071')
 ctx.restore()
 }
 if(young){for(let i=-2;i<=2;i++){ctx.save();ctx.translate(i*12,-19+Math.abs(i)*2);ctx.rotate(.55-i*.21);puff(0,0,10,16,hair);ctx.restore()}if(d<0)puff(0,-1,31,28,hair)}
 else if(e.hat){puff(0,-18,43,19,'#ffcc6a');puff(0,-24,30,15,'#b96735');puff(0,-30,29,17,'#ffdd98')}
 else{for(let i=0;i<10;i++){let a=i*.628;if(d>0&&Math.sin(a)>.28)continue;puff(Math.cos(a)*27,Math.sin(a)*23-4,12,12,hair)}for(let i=-1;i<=1;i++)puff(i*15,-21,13,13,hair);if(d<0)for(let i=-1;i<=1;i++)puff(i*15,3,13,14,hair)}
 })},12)
 parts.sort((a,b)=>a[0]-b[0]);for(let part of parts)part[1]();ctx.restore()
}
function actor(e){
let hero=e===p,[x,y]=project(e.x*.77,0,e.z),s=Math.sin(e.a),c=Math.cos(e.a),id=e.id||0,move=e.walk&&state==='run'
if(y<0||y>H+200)return
if(state==="ready"){y+=(H*.53-project(0,0,100)[1]);if(y<H*.24)return;if(y>H*.86)return}
let h=hero?132:105+id%5*3,w=h*.78
ellipse(x+10,y-3,w*.49,15,'#1a223d46')
if(hero){ctx.save();ctx.shadowColor='#2affec';ctx.shadowBlur=18;ellipse(x,y-6,50,21,'#3ffff74d');ctx.strokeStyle='#85fff1';ctx.lineWidth=5;ctx.stroke();ctx.restore()
if(move)for(let j=0;j<6;j++){let r=(phase*2+j/6)%1;ellipse(x-s*r*87+Math.sin(j*7)*9,y-c*r*76,4+10*r,4+8*r,'rgba(255,255,255,'+(.86-r*.8)+')')}}
paint(e,x,y,hero,h)
if(e.npc&&Math.abs(e.z-p.z)<7){ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(x-62,y-161,124,36,15);ctx.fill();ctx.fillStyle='#24375c';ctx.font='bold 22px system-ui';ctx.textAlign='center';ctx.fillText('扫码中…',x,y-135)}
if(hero||e.stop>0||e.alert>0||state==='ready'&&[1,4,8].includes(id)){
ctx.font='900 44px system-ui';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle='white';ctx.fillStyle=hero?'#00d38c':e.stop>0?'#039aeb':'#ff2025';let t=hero?'▼':e.stop>0?'…':'！';ctx.strokeText(t,x,y-h-10);ctx.fillText(t,x,y-h-10)}
}
function draw(){
ctx.setTransform(scale,0,0,scale,0,0)
let im=images[0],dy=40.75,top=Math.max(0,Math.min(5176-H,p.z*dy+305-H*.57))
camZ=(top+H/2-305)/dy;cam.position.set(0,81.5,camZ+Math.sqrt(10000-81.5**2));cam.lookAt(0,0,camZ);cam.updateMatrixWorld()
function tile(a,b,y){ctx.drawImage(im,0,a*.941,941,(b-a)*.941,0,y-top,1000,b-a+1)}
if(state==='ready'){
ctx.drawImage(im,0,0,1000,H)
}else{
for(let i=0;i<2;i++){
ctx.save();ctx.beginPath();ctx.rect(i*500,0,500,H);ctx.clip()
let a=i?668:605,b=a+3400/7
tile(0,b,0)
for(let j=0;j<7;j++)tile(a,b,b+j*3400/7)
tile(b,1776,3400+b);ctx.restore()
}}
for(let z=10;z<99;z+=17){
let y=project(0,0,z)[1];if(state==="ready"){if(z!==85)continue;y=H*.205};ctx.fillStyle='#ffda60';ctx.beginPath();ctx.moveTo(520,y-40);ctx.lineTo(552,y);ctx.lineTo(530,y);ctx.lineTo(530,y+31);ctx.lineTo(510,y+31);ctx.lineTo(510,y);ctx.lineTo(488,y);ctx.fill()}
for(let e of [...gang,...extras].sort((a,b)=>a.z-b.z))actor(e);actor(p)
if(state==='ready'){
let x=486,y=H*.69
ctx.fillStyle='white';ctx.strokeStyle='#182132';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(x-104,y-49,208,65,32);ctx.fill();ctx.stroke();ctx.fillStyle='#152031';ctx.font='900 27px system-ui';ctx.textAlign='center';ctx.fillText('同学，扫码！',x,y-6)}
let n=Math.ceil(time);clock.textContent='0'+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');dist.textContent='↑ '+Math.max(0,Math.ceil(p.z))+'米'
for(let [el,t,s] of [[dash,cd,'👟'],[talk,tc,'💬']]){el.firstChild.textContent=t>0?Math.ceil(t):s;el.style.filter=t>0?'grayscale(.8)':''}
flash.style.boxShadow=freeze>0?'inset 0 0 50px red':immune>0?'inset 0 0 28px aqua':'none'
}
reset();let last=0
function frame(ms){let dt=Math.min(.18,(ms-last)/1000);last=ms;if(state==="ready")phase+=dt;if(state==='run'){phase+=dt;for(let left=dt;left>0&&state==="run";left-=1/60)step(Math.min(left,1/60));animate(p,dt);for(let e of gang)animate(e,dt)}if(state==='run'||state==='ready'||window.drawn!==state){draw();window.drawn=state}requestAnimationFrame(frame)}
tip.innerHTML='正在布置考点…'
Promise.all(['street'].map(async name=>{let im=new Image();im.src=name+'.webp';await im.decode();return im})).then(a=>{images=a;tip.innerHTML='拖动摇杆或按 WASD 开跑';requestAnimationFrame(frame)}).catch(()=>tip.innerText='加载失败，点击刷新重试')
