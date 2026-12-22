const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,DPR,cam={x:0,y:0,zoom:1,rot:-.05},selected=null,tab='residential',placing=false,buildCount=0,money=48200,pop=1284;
const buildings=[],particles=[],cars=[];const tile=42;
const catalog={
 residential:[['Casa jardín','⌂',2400,'house',1,1],['Villa moderna','⌂',5200,'villa',2,2],['Bloque urbano','▥',7800,'block',2,2],['Torres','♜',14500,'tower',2,3]],
 commercial:[['Cafetería','☕',3100,'cafe',1,1],['Oficinas','▦',8900,'office',2,2],['Centro comercial','▧',18000,'mall',3,2]],
 services:[['Parque','♧',2200,'park',2,2],['Bomberos','✚',6500,'fire',2,1],['Hospital','✚',16000,'hospital',3,2]],
 roads:[['Calle recta','═',300,'road',1,1],['Cruce','╬',900,'cross',1,1],['Avenida','≡',1200,'avenue',1,2]]
};
function size(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}addEventListener('resize',size);size();
function noise(x,y){let n=Math.sin(x*12.9898+y*78.233)*43758.5453;return n-Math.floor(n)}
function project(x,y,z=0){let rx=(x-y)*tile*.84,ry=(x+y)*tile*.42-z;return {x:W/2+(rx+cam.x)*cam.zoom,y:H*.43+(ry+cam.y)*cam.zoom}}
function poly(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function box(x,y,w,d,h,color){let p0=project(x,y,h),p1=project(x+w,y,h),p2=project(x+w,y+d,h),p3=project(x,y+d,h);let b0=project(x,y,0),b1=project(x+w,y,0),b2=project(x+w,y+d,0),b3=project(x,y+d,0);poly([b1,p1,p2,b2],shade(color,-12));poly([b3,p3,p2,b2],shade(color,-22));poly([p0,p1,p2,p3],shade(color,10));return [p0,p1,p2,p3]}
function shade(hex,a){let n=parseInt(hex.slice(1),16),r=Math.max(0,Math.min(255,(n>>16)+a)),g=Math.max(0,Math.min(255,(n>>8&255)+a)),b=Math.max(0,Math.min(255,(n&255)+a));return `rgb(${r},${g},${b})`}
function drawGround(){for(let y=-12;y<13;y++)for(let x=-13;x<14;x++){let v=noise(x,y),h=v>.88?.16:v>.81?.1:0;let p=project(x,y,h*10);let pts=[project(x,y,h*10),project(x+1,y,h*10),project(x+1,y+1,h*10),project(x,y+1,h*10)];let col=h>.1?'#91b978':(v>.72?'#70bd78':'#79c984');poly(pts,col,'rgba(64,137,91,.09)')}}
function drawWater(){let pts=[project(-13,9,0),project(-13,13,0),project(14,13,0),project(14,9,0)];poly(pts,'#72bdd1','#62aec3');ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;for(let i=0;i<5;i++){let y=9.5+i*.7,a=project(-12,y,1),b=project(13,y,1);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(W/2,b.y-8,b.x,b.y);ctx.stroke()}}
function drawRoad(x,y,w=1,d=1,kind='road'){let z=.35;let pts=[project(x,y,z),project(x+w,y,z),project(x+w,y+d,z),project(x,y+d,z)];poly(pts,kind==='avenue'?'#52646c':'#657780','#9baeb5');if(kind==='cross'||kind==='avenue'){let c=project(x+.5,y+.5,z+.1);ctx.fillStyle='#f1cf77';for(let k=-2;k<=2;k++){ctx.fillRect(c.x+k*5-1,c.y-2,2,4)}}else{ctx.strokeStyle='rgba(255,225,140,.75)';ctx.lineWidth=1;let a=project(x+.5,y+.05,z+.2),b=project(x+.5,y+.95,z+.2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
function drawTree(x,y,s=.8){let z=.45;let tr=project(x,y,z);ctx.fillStyle='#5d7e50';ctx.fillRect(tr.x-s*3,tr.y, s*5,s*8);ctx.fillStyle='#4d9b55';ctx.beginPath();ctx.arc(tr.x,tr.y-s*7,s*9,0,7);ctx.fill();ctx.fillStyle='#67ad61';ctx.beginPath();ctx.arc(tr.x-s*4,tr.y-s*10,s*6,0,7);ctx.fill()}
function drawBuilding(b){
 let progress=b.progress===undefined?1:b.progress,scale=Math.max(.02,progress);
 let cx=b.x+b.w/2,cy=b.y+b.d/2;
 if(b.kind==='road'||b.kind==='cross'||b.kind==='avenue'){drawRoad(b.x,b.y,b.w,b.d,b.kind);return}
 let h={house:1.6,villa:2.1,block:3.8,tower:6.2,cafe:1.5,office:4.2,mall:2.5,park:.5,fire:2.1,hospital:3}[b.kind]||2;h*=scale;
 if(b.kind==='park'){for(let i=0;i<4;i++)drawTree(b.x+.25+i*.5,b.y+.4+(i%2)*.7,.8);poly([project(b.x+.2,b.y+.2,.5),project(b.x+1.8,b.y+.2,.5),project(b.x+1.8,b.y+1.8,.5),project(b.x+.2,b.y+1.8,.5)],'#7bbc72');return}
 let base=b.kind==='tower'?'#d9e3e5':b.kind==='office'?'#91bac3':b.kind==='hospital'?'#edf0e8':b.kind==='fire'?'#bd4e43':'#e6cda3';box(b.x,b.y,b.w,b.d,h,base);
 ctx.save();ctx.globalAlpha=Math.max(.15,scale);
 ctx.fillStyle='#77a8c3';
 for(let yy=0;yy<b.d;yy+=.55){
  for(let xx=.25;xx<b.w;xx+=.55){
   let q=project(b.x+xx,b.y+yy,h-.15);
   if(noise(xx+yy,b.seed)>.25){ctx.fillRect(q.x,q.y,Math.min(7,cam.zoom*5),Math.min(5,cam.zoom*4))}
  }
 }
 ctx.restore();
 if(b.kind==='tower'||b.kind==='block'||b.kind==='office'){
  for(let i=0;i<Math.floor(h);i++){let q=project(b.x+b.w*.5,b.y+b.d*.5,(i+.7)*.75);ctx.fillStyle=i%2?'#b9d1d4':'#cbd9d8';ctx.fillRect(q.x-1,q.y-1,2,2)}
 }
 if(progress<1){
  for(let i=0;i<8;i++){let q=project(cx+(noise(i,b.seed)-.5)*b.w,cy+(noise(i+20,b.seed)-.5)*b.d,h*(.3+noise(i+40,b.seed)*.7));ctx.fillStyle=i%2?'#f1a936':'#e8ded0';ctx.fillRect(q.x-2,q.y-2,4,4)}
 }
}
function drawParticle(p){ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,7);ctx.fill();ctx.globalAlpha=1}
function seedWorld(){for(let i=0;i<35;i++){let x=Math.floor(noise(i,2)*21-10),y=Math.floor(noise(i,9)*18-9);if(noise(i,17)>.2&&!buildings.some(b=>b.x===x&&b.y===y)){buildings.push({x,y,w:1,d:1,kind:'park',seed:i,progress:1})}}drawExisting()
 cars.push({x:-10,y:-2,t:0}, {x:-7,y:-3,t:.4});
}
function drawExisting(){buildings.filter(b=>b.kind==='road'||b.kind==='cross'||b.kind==='avenue').forEach(drawBuilding)}
// central roads and seeded buildings
for(let x=-7;x<=7;x+=2)buildings.push({x,y:-2,w:1,d:1,kind:'road',seed:100+x,progress:1});
for(let y=-7;y<=6;y+=2)buildings.push({x:-1,y,w:1,d:1,kind:'road',seed:200+y,progress:1});
seedWorld();
[{x:-6,y:-5,w:2,d:2,k:'block',s:1},{x:-3,y:-5,w:2,d:2,k:'office',s:2},{x:2,y:-5,w:2,d:3,k:'tower',s:3},{x:5,y:-5,w:2,d:2,k:'mall',s:4},{x:3,y:-1,w:2,d:2,k:'villa',s:5},{x:-7,y:1,w:1,d:1,k:'house',s:6},{x:-5,y:2,w:2,d:2,k:'block',s:7},{x:-8,y:-8,w:1,d:1,k:'park',s:8},{x:6,y:2,w:2,d:2,k:'cafe',s:9},{x:7,y:5,w:2,d:2,k:'hospital',s:10},{x:1,y:4,w:1,d:1,k:'house',s:11}].forEach(v=>buildings.push({x:v.x,y:v.y,w:v.w,d:v.d,kind:v.k,seed:v.s,progress:1}));
function render(){ctx.clearRect(0,0,W,H);let sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#bfe4f1');sky.addColorStop(.55,'#c8e1ce');sky.addColorStop(1,'#79b66e');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);drawGround();drawWater();let sorted=[...buildings].sort((a,b)=>(a.x+a.y)-(b.x+b.y));sorted.forEach(drawBuilding);for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vy-=.015;p.life-=.018;drawParticle(p);if(p.life<=0)particles.splice(i,i,1)};if(placing&&hover)drawGhost();cars.forEach(c=>{c.t=(c.t+.002)%1;let x=-10+c.t*20,y=-2+noise(Math.floor(c.t*20),5)*.3;let q=project(x,y,.8);ctx.fillStyle='#f1d35b';ctx.fillRect(q.x-7,q.y-3,14,6);ctx.fillStyle='#3e5561';ctx.fillRect(q.x-4,q.y-5,8,3)});requestAnimationFrame(render)}
let hover=null;
// pointer interactions
let drag=false,last={x:0,y:0};canvas.addEventListener('pointerdown',e=>{drag=true;last={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(drag){cam.x+= (e.clientX-last.x)/cam.zoom*.5;cam.y+=(e.clientY-last.y)/cam.zoom*.5;last={x:e.clientX,y:e.clientY}}else hover=screenToTile(e.clientX,e.clientY)});canvas.addEventListener('pointerup',e=>{if(drag){drag=false;if(Math.abs(e.clientX-last.x)+Math.abs(e.clientY-last.y)<8)placeAt(e.clientX,e.clientY)}else placeAt(e.clientX,e.clientY)});
function screenToTile(sx,sy){let dx=(sx-W/2-cam.x*cam.zoom)/cam.zoom,dy=(sy-H*.43-cam.y*cam.zoom)/cam.zoom;let x=(dx/(tile*.84)+dy/(tile*.42))/2,y=(dy/(tile*.42)-dx/(tile*.84))/2;return {x:Math.floor(x),y:Math.floor(y)}}
function drawGhost(){let item=catalog[tab].find(i=>i[3]===selected);if(!item)return;let w=item[4],d=item[5];let valid=!buildings.some(b=>hover.x<b.x+b.w&&hover.x+w>b.x&&hover.y<b.y+b.d&&hover.y+d>b.y);let pts=[project(hover.x,hover.y,.45),project(hover.x+w,hover.y,.45),project(hover.x+w,hover.y+d,.45),project(hover.x,hover.y+d,.45)];poly(pts,valid?'rgba(91,190,176,.45)':'rgba(226,92,74,.45)',valid?'#73d6c3':'#dc745e')}
function placeAt(sx,sy){if(!selected||!placing)return;let t=screenToTile(sx,sy),item=catalog[tab].find(i=>i[3]===selected);if(!item)return;let occupied=buildings.some(b=>t.x<b.x+b.w&&t.x+item[4]>b.x&&t.y<b.y+b.d&&t.y+item[5]>b.y);if(t.x<-11||t.x>12||t.y<-11||t.y>11||occupied){showToast('No se puede construir aquí');return}if(money<item[2]){showToast('Fondos insuficientes');return}money-=item[2];let b={x:t.x,y:t.y,w:item[4],d:item[5],kind:item[3],seed:Math.random()*100,progress:0};buildings.push(b);for(let i=0;i<28;i++){let q=project(t.x+item[4]/2,t.y+item[5]/2,2);particles.push({x:q.x+(Math.random()-.5)*70,y:q.y+(Math.random()-.5)*35,vx:(Math.random()-.5)*1.8,vy:Math.random()*2.5+1,size:2+Math.random()*3,life:1,color:['#f2b63a','#e8dfd1','#66bca5'][i%3]})}let start=performance.now();function build(now){b.progress=Math.min(1,(now-start)/900);if(b.progress<1)requestAnimationFrame(build)}requestAnimationFrame(build);buildCount++;document.getElementById('questCount').textContent=`${Math.min(buildCount,3)}/3`;document.getElementById('questProgress').style.width=Math.min(100,buildCount/3*100)+'%';updateStats();showToast(`${item[0]} construido`)}
function updateStats(){document.getElementById('money').textContent=(money/1000).toFixed(1)+'k';pop+=selected==='house'?10:selected==='tower'?80:18;document.getElementById('population').textContent=pop.toLocaleString('en-US')}
function showToast(t){let el=document.getElementById('toast');el.textContent=t;el.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove('show'),1400)}
function renderCatalog(){let el=document.getElementById('catalog');el.innerHTML='';catalog[tab].forEach(item=>{let div=document.createElement('button');div.className='item'+(selected===item[3]?' selected':'');div.innerHTML=`<div class="item-icon">${item[1]}</div><div><b>${item[0]}</b><small>${item[4]}×${item[5]} parcelas</small><strong>$${item[2].toLocaleString()}</strong></div>`;div.onclick=()=>{selected=item[3];placing=true;renderCatalog();showToast('Toca el terreno para construir')};el.appendChild(div)})}renderCatalog();
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');tab=t.dataset.tab;selected=null;placing=false;renderCatalog()});
document.getElementById('zoomIn').onclick=()=>cam.zoom=Math.min(1.8,cam.zoom+.15);document.getElementById('zoomOut').onclick=()=>cam.zoom=Math.max(.55,cam.zoom-.15);document.getElementById('resetView').onclick=()=>cam={x:0,y:0,zoom:1,rot:-.05};document.getElementById('closeQuest').onclick=()=>document.getElementById('quest').style.opacity='0';
let pinch=null;canvas.addEventListener('touchstart',e=>{if(e.touches.length===2)pinch=dist(e.touches[0],e.touches[1])},{passive:true});canvas.addEventListener('touchmove',e=>{if(e.touches.length===2&&pinch){let d=dist(e.touches[0],e.touches[1]);cam.zoom=Math.max(.55,Math.min(1.8,cam.zoom*d/pinch));pinch=d}},{passive:true});function dist(a,b){return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
render();
