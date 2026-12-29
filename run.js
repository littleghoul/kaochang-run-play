const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),T=THREE,world=new T.Scene(),cam=new T.OrthographicCamera(-10,10,18,-18,.1,200),pt=new T.Vector3()
game.prepend(canvas)
let H,scale,camZ,images=[]
function size(){scale=Math.min(1200,Math.round(game.clientWidth*Math.min(3,devicePixelRatio*1.5)))/1000;H=1000*game.clientHeight/game.clientWidth;canvas.width=scale*1000;canvas.height=scale*H;cam.top=H/100;cam.bottom=-cam.top;cam.updateProjectionMatrix();window.drawn=null}
onresize=size;size()
function project(x,y,z){pt.set(x,y,z).project(cam);return [(pt.x+1)*500,(1-pt.y)*H/2]}
function ellipse(x,y,w,h,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()}
let p,gang,state,time,hit,boost,cd,tc,immune,freeze,notice,joy,keys={},finger,dx,dz,phase=0,ac
function sound(f){try{ac??=new AudioContext();let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*1.6,ac.currentTime+.14);g.gain.value=.055;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.2);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.21)}catch{}}
function reset(){phase=0;p={x:0,z:100,a:Math.PI};gang=[];for(let i=0;i<77;i++){let z=108-i*1.38,x=((i*7%13)-6)*1.02;if(z>98)x=[-4,3,-1,5.8,-5.9,3.1,-3.1,5.8][i];else if(z>95&&Math.abs(x)<3)x+=x<0?-3:3;gang.push({x,z,a:Math.atan2(-x,100-z),id:i,stop:0,alert:0})}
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
reset()
let clamp=(x,m)=>Math.max(-m,Math.min(m,x))
function step(dt){
time=Math.max(0,time-dt);cd-=dt;tc-=dt;boost-=dt;freeze-=dt;immune-=dt;notice-=dt;if(notice<=0)msg.hidden=true
let x=dx+ +(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),z=dz+ +(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),l=Math.hypot(x,z)
if(l>.1)p.a=Math.atan2(x,z)
p.walk=(l>.1||boost>0)&&freeze<=0
if(p.walk){let speed=dt*(boost>0?17:5.7-hit*.25);p.x=clamp(p.x+Math.sin(p.a)*speed,6.52);p.z=Math.min(102,p.z+Math.cos(p.a)*speed);if(p.z<1&&Math.abs(p.x)>3.2)p.z=1}
if(p.z<=0){end('win');return}if(!time){end('lose');return}
for(let e of gang){let u=p.x-e.x,v=p.z-e.z,d=Math.hypot(u,v);e.stop-=dt;e.alert-=dt;e.walk=false;if(d>13||e.stop>0)continue
if(d<6.2+(100-p.z)*.022&&!e.seen){e.seen=true;e.alert=.55}
if(!e.seen)continue
e.a=Math.atan2(u,v)
if(e.alert<=0){e.walk=true;let speed=dt*(2.05+(e.id%4)*.33+(100-p.z)*.008);e.x+=Math.sin(e.a)*speed;e.z+=Math.cos(e.a)*speed}
for(let b of gang){if(b===e||Math.abs(b.z-e.z)>1.6)continue;let h=e.x-b.x,k=e.z-b.z,n=Math.hypot(h,k);if(n<1.58&&n>.001){e.x+=h/n*(1.58-n)*.28;e.z+=k/n*(1.58-n)*.28}}
e.x=clamp(e.x,6.7)
if(d<1.04&&immune<=0&&e.alert<=0){hit++;freeze=.45;immune=3.25;e.stop=3;hp.style.width=(100-hit*20)+'%';say('被扫码了！礼品 +1');sound(100);if(hit===5){end('lose');return}}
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
function paint(e,x,y,hero,h){
let face=e.face??e.a,s=Math.sin(face),c=Math.cos(face),r=e.run||0,t=e.stride||0
let dir=Math.round(Math.acos(clamp(-c,1))*4/Math.PI),k=Math.floor(t*2/Math.PI)%4
let row=hero?0:1+e.id%3
if(hero&&dir===4)dir=3;let im=dir===4?images[1+row*4+(hero?3:k>>1)]:images[17]
let w=dir===4?h*im.width/im.height:h
ctx.save()
ctx.translate(x+Math.sin(t)*2.4*r,y-((1-Math.cos(2*t))*.5)*7*r)
ctx.rotate((e.lean||0)+s*r*(hero&&boost>0?.20:.078)+Math.sin(t)*.024*r)
if(dir!==4&&dir!==0&&s<0)ctx.scale(-1,1)
if(hero&&immune>0)ctx.globalAlpha=.83+.16*Math.sin(phase*26)
if(dir===4)ctx.drawImage(im,-w/2,-h,w,h);else ctx.drawImage(im,152*k,152*(4*row+dir),152,152,-h*.53,-h*1.03,h*1.06,h*1.06);ctx.restore()
}

function actor(e){
let hero=e===p,[x,y]=project(e.x*.77,0,e.z),s=Math.sin(e.a),c=Math.cos(e.a),id=e.id||0,move=e.walk&&state==='run'
if(state!=="ready"&&(y<0||y>H+160))return
if(state==="ready"){y+=(H*.53-project(0,0,100)[1]);if(y<H*.24)return;if(!hero&&id<8){y=H*(.815-id*.038);x=[305,700,565,830,256,615,322,755][id]}}
let h=hero?132:105+id%5*3,w=h*.78
ellipse(x+10,y-3,w*.49,15,'#1a223d46')
if(hero){ctx.save();ctx.shadowColor='#2affec';ctx.shadowBlur=18;ellipse(x,y-6,50,21,'#3ffff74d');ctx.strokeStyle='#85fff1';ctx.lineWidth=5;ctx.stroke();ctx.restore()
if(move)for(let j=0;j<6;j++){let r=(phase*2+j/6)%1;ellipse(x-s*r*87+Math.sin(j*7)*9,y-c*r*76,4+10*r,4+8*r,'rgba(255,255,255,'+(.86-r*.8)+')')}}
paint(e,x,y,hero,h)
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
for(let e of [...gang,p].sort((a,b)=>a.z-b.z))actor(e)
if(state==='ready'){
let x=440,y=H*.69
ctx.fillStyle='white';ctx.strokeStyle='#182132';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(x-104,y-49,208,65,32);ctx.fill();ctx.stroke();ctx.fillStyle='#152031';ctx.font='900 27px system-ui';ctx.textAlign='center';ctx.fillText('同学，扫码！',x,y-6)}
let n=Math.ceil(time);clock.textContent='0'+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');dist.textContent='↑ '+Math.max(0,Math.ceil(p.z))+'米'
for(let [el,t,s] of [[dash,cd,'👟'],[talk,tc,'💬']]){el.firstChild.textContent=t>0?Math.ceil(t):s;el.style.filter=t>0?'grayscale(.8)':''}
flash.style.boxShadow=freeze>0?'inset 0 0 50px red':immune>0?'inset 0 0 28px aqua':'none'
}
let last=0
function frame(ms){let dt=Math.min(.08,(ms-last)/1000);last=ms;if(state==='run'){phase+=dt;step(dt);animate(p,dt);for(let e of gang)animate(e,dt)}if(state==='run'||window.drawn!==state){draw();window.drawn=state}requestAnimationFrame(frame)}
tip.innerHTML='正在布置考点…'
Promise.all(['street',...Array.from({length:16},(_,i)=>'p'+i),'stride-v2'].map(async name=>{let im=new Image();im.src=name+'.webp';await im.decode();return im})).then(a=>{images=a;tip.innerHTML='拖动摇杆或按 WASD 开跑';requestAnimationFrame(frame)}).catch(()=>tip.innerText='加载失败，点击刷新重试')
