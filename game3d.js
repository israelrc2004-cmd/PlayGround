import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const host=document.getElementById('game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0xbaddeb);scene.fog=new THREE.Fog(0xbaddeb,75,155);
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,500);camera.position.set(38,34,38);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;host.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.07;controls.target.set(0,0,0);controls.minDistance=18;controls.maxDistance=95;controls.maxPolarAngle=Math.PI*.48;controls.enablePan=true;
scene.add(new THREE.HemisphereLight(0xe6f7ff,0x6a8050,2.4));const sun=new THREE.DirectionalLight(0xfff1d2,3.5);sun.position.set(-25,55,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-50;sun.shadow.camera.right=50;sun.shadow.camera.top=50;sun.shadow.camera.bottom=-50;scene.add(sun);

const rand=(x,z)=>{let n=Math.sin(x*12.9898+z*78.233)*43758.5453;return n-Math.floor(n)};const ground=new THREE.Group();scene.add(ground);
function heightAt(x,z){return (Math.sin(x*.18)*.35+Math.cos(z*.21)*.28+(rand(Math.floor(x),Math.floor(z))-.5)*.18)}
const terrain=new THREE.PlaneGeometry(70,70,35,35);terrain.rotateX(-Math.PI/2);const pos=terrain.attributes.position;
for(let i=0;i<pos.count;i++)pos.setY(i,heightAt(pos.getX(i),pos.getZ(i)));
terrain.computeVertexNormals();const terrainMesh=new THREE.Mesh(terrain,new THREE.MeshStandardMaterial({color:0x79b86d,roughness:.92}));terrainMesh.receiveShadow=true;terrainMesh.castShadow=true;scene.add(terrainMesh);
const water=new THREE.Mesh(new THREE.PlaneGeometry(90,25),new THREE.MeshPhysicalMaterial({color:0x58b5d2,transparent:true,opacity:.78,roughness:.18,metalness:.05}));water.rotation.x=-Math.PI/2;water.position.set(0,-.12,43);scene.add(water);

function mat(c,rough=.7){return new THREE.MeshStandardMaterial({color:c,roughness:rough})}
function box(w,h,d,c,x,y,z,parent=ground){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function addRoad(x,z,w=2,d=2){const road=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),mat(0x56666d));road.position.set(x,.22,z);road.receiveShadow=true;road.castShadow=true;ground.add(road);const lineMat=mat(0xe5c86c);if(w>d){for(let i=-.7;i<=.7;i+=.35){box(.06,.025,.35,0xe5c86c,x+i,.27,z)}}else{for(let i=-.7;i<=.7;i+=.35){box(.35,.025,.06,0xe5c86c,x,.27,z+i)}}}
function tree(x,z,s=1){const g=new THREE.Group();const trunk=box(.18*s,1.4*s,.18*s,0x715840,x,0,z,g);const crown1=new THREE.Mesh(new THREE.IcosahedronGeometry(.75*s,1),mat(0x4e9650));crown1.position.set(x,1.65*s,z);crown1.castShadow=true;g.add(crown1);ground.add(g)}
for(let x=-30;x<=30;x+=5)for(let z=-27;z<=24;z+=5){if(rand(x,z)>.68&&Math.abs(x)>8)tree(x+(rand(z,x)-.5)*2,z+(rand(x,z)-.5)*2,.7+rand(x+z,z)*.5)}
for(let x=-24;x<=24;x+=4)addRoad(x,-2,3.2,.7);for(let z=-22;z<=22;z+=5)addRoad(-3,z,.7,3.8);

const buildings=[];
function makeBuilding(type,x,z,w=2,d=2){const g=new THREE.Group();g.position.set(x,0,z);ground.add(g);let h=1.8,c=0xded0aa;
 if(type==='tower'){h=8;c=0xc5d3d5}else if(type==='block'){h=5;c=0xd8c69f}else if(type==='office'){h=6;c=0x86aeba}else if(type==='villa'){h=2.8;c=0xe8ddd0}else if(type==='hospital'){h=4;c=0xe9ece5}else if(type==='cafe'){h=2;c=0xc8a66f}else if(type==='park'){for(let i=-.7;i<=.7;i+=.7)tree(x+i,z+(i%2)*.5,.65);return null}else if(type==='fire'){h=3;c=0xb85248}
 const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,.55));body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.12,.12,d+.12),mat(type==='tower'?0x7e9fa6:0x7c8c86));roof.position.y=h+.06;roof.castShadow=true;g.add(roof);
 if(type==='tower'||type==='block'||type==='office'||type==='hospital'){const winMat=new THREE.MeshStandardMaterial({color:0x55a5c7,emissive:0x183849,emissiveIntensity:.15,roughness:.25});for(let yy=1.1;yy<h-.3;yy+=1.05){for(let xx=-w/2+.35;xx<w/2;xx+=.75){const win=new THREE.Mesh(new THREE.PlaneGeometry(.42,.38),winMat);win.position.set(xx,yy,d/2+.011);g.add(win)}}}
 g.userData.progress=0;g.scale.y=.02;buildings.push({group:g,type,x,z,w,d,target:h});return g}
[['tower',7,-8,3,3],['block',3,-8,3,3],['office',-8,-8,3,3],['villa',10,-3,3,3],['house',-12,-3,2,2],['block',-7,3,3,3],['hospital',12,7,4,3],['cafe',6,4,2,2],['park',-12,8,3,3],['villa',1,10,3,3]].forEach(v=>{const b=makeBuilding(v[0],v[1],v[2],v[3],v[4]);if(b)b.scale.y=1});

const catalog={residential:[['Casa jardín','⌂',2400,'house',2,2],['Villa moderna','⌂',5200,'villa',3,3],['Bloque urbano','▥',7800,'block',3,3],['Torres','♜',14500,'tower',3,3]],commercial:[['Cafetería','☕',3100,'cafe',2,2],['Oficinas','▦',8900,'office',3,3],['Centro comercial','▧',18000,'mall',4,3]],services:[['Parque','♧',2200,'park',3,3],['Bomberos','✚',6500,'fire',3,2],['Hospital','✚',16000,'hospital',4,3]],roads:[['Calle recta','═',300,'road',2,1],['Cruce','╬',900,'cross',2,2],['Avenida','≡',1200,'avenue',2,3]]};
let tab='residential',selected=null,placing=false,money=48200,population=1284,buildCount=0,ghost=null;
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
function renderCatalog(){const el=document.getElementById('catalog');el.innerHTML='';catalog[tab].forEach(item=>{const div=document.createElement('button');div.className='item'+(selected===item[3]?' selected':'');div.innerHTML=`<div class="item-icon">${item[1]}</div><div><b>${item[0]}</b><small>${item[4]}×${item[5]} parcelas</small><strong>$${item[2].toLocaleString()}</strong></div>`;div.onclick=e=>{e.stopPropagation();selected=item[3];placing=true;renderCatalog();showToast('Toca el terreno para construir')};el.appendChild(div)})}renderCatalog();
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');tab=t.dataset.tab;selected=null;placing=false;clearGhost();renderCatalog()});
function clearGhost(){if(ghost){scene.remove(ghost);ghost=null}}
renderer.domElement.addEventListener('pointermove',e=>{if(!placing||!selected)return;pointer.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObject(terrainMesh);if(hits.length){const p=hits[0].point,ix=Math.round(p.x/2)*2,iz=Math.round(p.z/2)*2;clearGhost();ghost=new THREE.Mesh(new THREE.BoxGeometry(2.5,.12,2.5),new THREE.MeshBasicMaterial({color:0x79d8bc,transparent:true,opacity:.55}));ghost.position.set(ix,.55,iz);scene.add(ghost)}});
renderer.domElement.addEventListener('click',e=>{if(!placing||!selected)return;pointer.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObject(terrainMesh);if(!hits.length)return;const p=hits[0].point,x=Math.round(p.x/2)*2,z=Math.round(p.z/2)*2,item=catalog[tab].find(i=>i[3]===selected);if(!item)return;if(money<item[2]){showToast('Fondos insuficientes');return}money-=item[2];
 if(item[3]==='road'||item[3]==='avenue'||item[3]==='cross'){addRoad(x,z,item[4]*2,item[5]*2);showToast('Carretera construida')}else{const b=makeBuilding(item[3],x,z,item[4],item[5]);if(b){let start=performance.now();function animateBuild(now){let q=Math.min(1,(now-start)/850);b.scale.y=.02+(Math.max(0,q)*.98);if(q<1)requestAnimationFrame(animateBuild)}requestAnimationFrame(animateBuild)}buildCount++;document.getElementById('questCount').textContent=`${Math.min(buildCount,3)}/3`;document.getElementById('questProgress').style.width=`${Math.min(100,buildCount/3*100)}%`;showToast(`${item[0]} construido`)}updateStats();clearGhost()});
function updateStats(){document.getElementById('money').textContent=(money/1000).toFixed(1)+'k';population+=18;document.getElementById('population').textContent=population.toLocaleString('en-US')}
function showToast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove('show'),1400)}
document.getElementById('zoomIn').onclick=()=>camera.position.multiplyScalar(.88);document.getElementById('zoomOut').onclick=()=>camera.position.multiplyScalar(1.12);document.getElementById('resetView').onclick=()=>camera.position.set(38,34,38);document.getElementById('closeQuest').onclick=()=>document.getElementById('quest').style.display='none';
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
setTimeout(()=>document.getElementById('loading').style.opacity='0',500);setTimeout(()=>document.getElementById('loading').remove(),1100);
function animate(){requestAnimationFrame(animate);controls.update();water.material.opacity=.78+Math.sin(performance.now*.001)*.04;renderer.render(scene,camera)}animate();
