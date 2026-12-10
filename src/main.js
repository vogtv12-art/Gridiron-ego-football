import * as THREE from 'three';

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7da8d6);
scene.fog = new THREE.Fog(0x7da8d6, 80, 190);
const camera = new THREE.PerspectiveCamera(66, innerWidth/innerHeight, .1, 400);

scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x31451e, 2.2));
const sun = new THREE.DirectionalLight(0xfff1cf, 3.2);
sun.position.set(-30,55,20); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-70;sun.shadow.camera.right=70;sun.shadow.camera.top=70;sun.shadow.camera.bottom=-70;
scene.add(sun);

const field = new THREE.Group(); scene.add(field);
const grassTexture = makeFieldTexture();
const grass = new THREE.Mesh(new THREE.PlaneGeometry(53.3,120), new THREE.MeshStandardMaterial({ map:grassTexture, roughness:.82 }));
grass.rotation.x=-Math.PI/2; grass.receiveShadow=true; field.add(grass);

function makeFieldTexture(){
  const c=document.createElement('canvas'); c.width=2048;c.height=4608;
  const x=c.getContext('2d'); x.fillStyle='#3c7b38';x.fillRect(0,0,c.width,c.height);
  for(let i=0;i<20;i++){ x.fillStyle=i%2?'#397136':'#477f42';x.fillRect(0,i*230,2048,230); }
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=9;
  for(let y=230;y<4380;y+=230){x.beginPath();x.moveTo(0,y);x.lineTo(2048,y);x.stroke();}
  x.font='bold 90px Arial';x.fillStyle='rgba(255,255,255,.86)';x.textAlign='center';
  for(let z=10;z<110;z+=10){let y=230*(z/10);let label= z<=50?z:100-z;x.save();x.translate(170,y);x.rotate(-Math.PI/2);x.fillText(String(label),0,0);x.restore();x.save();x.translate(1878,y);x.rotate(Math.PI/2);x.fillText(String(label),0,0);x.restore();}
  x.fillStyle='#17418c';x.fillRect(0,0,2048,230);x.fillRect(0,4378,2048,230);x.fillStyle='#9e1b32';x.fillRect(0,230,2048,115);x.fillRect(0,4263,2048,115);
  x.fillStyle='white';x.font='bold 150px Arial';x.textAlign='center';x.fillText('GRIDIRON',1024,130);x.fillText('GRIDIRON',1024,4510);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return tx;
}

// Stadium, stands and floodlights
for(const side of [-1,1]){
  const stand=new THREE.Mesh(new THREE.BoxGeometry(18,8,120),new THREE.MeshStandardMaterial({color:0x252b35,roughness:.7}));
  stand.position.set(side*38,4,0); stand.rotation.z=side*-0.12;scene.add(stand);
  for(let r=0;r<5;r++) for(let i=0;i<52;i++){
    if((i+r)%4===0)continue;const seat=new THREE.Mesh(new THREE.BoxGeometry(.7,.55,.7),new THREE.MeshStandardMaterial({color:((i+r)%7===0)?0xc91f35:0x1d55a4,roughness:.7}));seat.position.set(side*(29+r*.8),5+r*.5,-55+i*2.1);scene.add(seat);
  }
}
for(const x of [-27,27])for(const z of [-48,48]){
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,26,10),new THREE.MeshStandardMaterial({color:0x5d6672,metalness:.5}));pole.position.set(x,13,z);scene.add(pole);
  const lamps=new THREE.Mesh(new THREE.BoxGeometry(7,.8,3),new THREE.MeshStandardMaterial({color:0xdce7ef,emissive:0xbfdcff,emissiveIntensity:.8}));lamps.position.set(x,26,z);scene.add(lamps);
}

function goalpost(z){
  const g=new THREE.Group(); const mat=new THREE.MeshStandardMaterial({color:0xe5b94c,metalness:.65,roughness:.25});
  for(const x of [-2.45,2.45]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,6,12),mat);p.position.set(x,3,z);g.add(p);}
  const cross=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,5,12),mat);cross.position.set(0,6,z);cross.rotation.z=Math.PI/2;g.add(cross);
  scene.add(g);
}
goalpost(-57.5); goalpost(57.5);

function makePlayer(team='home',number=1){
  const g=new THREE.Group(); const main=team==='home'?0x10254d:0x9f1728; const silver=0xbac2c8;
  const mat=new THREE.MeshStandardMaterial({color:main,roughness:.48});const mat2=new THREE.MeshStandardMaterial({color:silver,roughness:.48});
  const legs=[];
  for(const sx of [-1,1]){
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.65,4,8),mat);leg.position.set(sx*.23,.75,0);leg.castShadow=true;g.add(leg);legs.push(leg);
    const shoe=new THREE.Mesh(new THREE.BoxGeometry(.38,.18,.55),new THREE.MeshStandardMaterial({color:0xf1f1ed,roughness:.7}));shoe.position.set(sx*.23,.22,.12);g.add(shoe);
  }
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.72,6,10),mat);torso.position.y=1.75;torso.castShadow=true;g.add(torso);
  for(const sx of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.62,4,8),mat);arm.position.set(sx*.62,1.65,-.05);arm.rotation.z=sx*.25;arm.castShadow=true;g.add(arm);}
  const pads=new THREE.Mesh(new THREE.BoxGeometry(1.18,.55,.48),mat2);pads.position.set(0,1.95,-.05);pads.castShadow=true;g.add(pads);
  const helmetMat=new THREE.MeshStandardMaterial({color:team==='home'?0x09182f:0x7a1020,roughness:.28,metalness:.15});
  const helmet=new THREE.Mesh(new THREE.SphereGeometry(.42,16,10),helmetMat);helmet.position.set(0,2.45,.02);helmet.scale.z=.9;helmet.castShadow=true;g.add(helmet);
  const mask=new THREE.Mesh(new THREE.TorusGeometry(.34,.035,6,14,Math.PI*1.35),new THREE.MeshStandardMaterial({color:0xbfc7cc,metalness:.75,roughness:.25}));mask.position.set(0,2.38,.35);mask.rotation.z=.87;g.add(mask);
  g.userData.legs=legs; g.scale.setScalar(.78); return g;
}

const offense=[]; const defense=[];
const positions=[[-6,-49],[-2.5,-49],[2.5,-49],[6,-49],[0,-51],[-8,-48],[8,-48]];
positions.forEach((p,i)=>{const pl=makePlayer('home',i+10);pl.position.set(p[0],0,p[1]+0.45);field.add(pl);offense.push(pl);});
for(let i=0;i<7;i++){const pl=makePlayer('away',i+20);pl.position.set((i-3)*2.2,0,-38+i%2*.2);field.add(pl);defense.push(pl);}

const ball=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.34,5,8),new THREE.MeshStandardMaterial({color:0x7a3d20,roughness:.45}));ball.rotation.z=Math.PI/2;scene.add(ball);

const state={hiked:false,phase:'pre',ballPos:-49,down:1,yds:10,clock:300,selectedPlay:0,receiver:0,hasBall:true,running:false,stamina:1,passSpeed:0};
const plays=[
 {name:'Four Verticals',routes:['straight','straight','straight','curl']},
 {name:'Quick Slants',routes:['slant','slant','flat','straight']},
 {name:'Mesh Concept',routes:['cross','cross','flat','straight']},
 {name:'HB Inside Dive',routes:['inside','inside','block','block']},
 {name:'PA Crossers',routes:['cross','cross','slant','curl']},
 {name:'HB Toss Sweep',routes:['sweep','sweep','flat','block']},
 {name:'QB Draw',routes:['draw','block','block','block']},
 {name:'Curl Flat',routes:['curl','curl','flat','straight']}
];

const playRoot=document.querySelector('#plays');
function routeSvg(route){return `<svg viewBox="0 0 100 76"><path d="M18 70 L18 43 L82 43" fill="none" stroke="#4a607c"/><circle cx="18" cy="70" r="3" fill="#ffc928"/><path d="M18 70 L18 45 L18 22 L18 8" fill="none" stroke="#58a4ff" stroke-width="3"/><path d="M18 70 L35 42 L82 42" fill="none" stroke="#58a4ff" stroke-width="3" stroke-dasharray="5 3"/></svg>`}
plays.forEach((p,i)=>{const b=document.createElement('button');b.className='play'+(i===0?' selected':'');b.innerHTML=`<strong>${p.name}</strong>${routeSvg(p.routes[0])}`;b.onclick=()=>selectPlay(i);playRoot.appendChild(b);});
function selectPlay(i){document.querySelectorAll('.play').forEach((x,n)=>x.classList.toggle('selected',n===i));state.selectedPlay=i;}

function setBallToQB(){ball.position.set(0,1.15,-50.7);}
setBallToQB();

const keys={};addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space')hike();if(e.key>= '1'&&e.key<= '4')throwTo(Number(e.key)-1);});
addEventListener('keyup',e=>keys[e.code]=false);

function hike(){if(state.phase!=='pre')return;state.phase='play';state.hiked=true;document.querySelector('#playbook').classList.remove('open');document.query('#callout')?.setAttribute?.('');const co=document.querySelector('#callout');co.textContent='SET  ·  HUT';setTimeout(()=>co.textContent='',900);}
function selectSnap(){hike();}

document.querySelector('#closePlaybook').onclick=()=>document.querySelector('#playbook').classList.remove('open');
document.querySelector('#menuButton').onclick=()=>document.querySelector('#playbook').classList.add('open');
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{if(b.dataset.action==='hike')hike();if(b.dataset.action==='sprint')state.running=true;});

const receiverPositions=[[-8,-30],[8,-30],[-3,-34],[3,-34]];
function updateReceiverHud(){const hud=document.querySelector('#receiverHud');hud.innerHTML='';if(!state.hiked)return;receiverPositions.forEach((p,i)=>{const v=new THREE.Vector3(p[0],2,p[1]);v.project(camera);if(v.z<1){const e=document.createElement('div');e.className='receiver '+(['','','yellow','red'][i]);e.style.left=((v.x*.5+.5)*innerWidth)+'px';e.style.top=((-.5*v.y+.5)*innerHeight)+'px';e.innerHTML=`${['Y','X','B','A'][i]}<span>${['OPEN','OPEN','TIGHT','COVER'][i]}</span>`;hud.appendChild(e);}});}

let pass=null;
function throwTo(i){if(!state.hiked||pass||!state.hasBall)return;const target=new THREE.Vector3(receiverPositions[i][0],1.4,receiverPositions[i][1]);const start=ball.position.clone();pass={start,target,t:0,duration:.8+i*.04};state.hasBall=false;document.querySelector('#callout').textContent='PASS';setTimeout(()=>document.querySelector('#callout').textContent='',500);}

let cameraYaw=0,cameraPitch=.02;
let dragging=false,lastX=0,lastY=0;
canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;});addEventListener('pointerup',()=>dragging=false);addEventListener('pointermove',e=>{if(dragging){cameraYaw-= (e.clientX-lastX)*.003;cameraPitch-= (e.clientY-lastY)*.002;cameraPitch=THREE.MathUtils.clamp(cameraPitch,-.35,.35);lastX=e.clientX;lastY=e.clientY;}});

// Touch joystick
const joy=document.querySelector('#joystick'),knob=joy.querySelector('i');let joyX=0,joyY=0,joyTouch=null;
joy.addEventListener('pointerdown',e=>{joyTouch=e.pointerId;joy.setPointerCapture(e.pointerId);updateJoy(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyTouch)updateJoy(e)});joy.addEventListener('pointerup',()=>{joyTouch=null;joyX=joyY=0;knob.style.transform=''});
function updateJoy(e){const r=joy.getBoundingRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const l=Math.hypot(dx,dy),s=40;if(l>s){dx=dx/l*s;dy=dy/l*s}knob.style.transform=`translate(${dx}px,${dy}px)`;joyX=dx/s;joyY=dy/s;}

// Gamepad
function gamepadAxes(){const gp=navigator.getGamepads?.().find(x=>x);if(!gp)return[0,0,0,0];return[gp.axes[0]||0,gp.axes[1]||0,gp.axes[2]||0,gp.axes[3]||0];}

function updateCamera(dt){
  const gp=gamepadAxes(); cameraYaw-=gp[2]*dt*.9;cameraPitch-=gp[3]*dt*.35;cameraPitch=THREE.MathUtils.clamp(cameraPitch,-.35,.35);
  let mx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+gp[0]+joyX;let my=(keys.KeyW?1:0)-(keys.KeyS?1:0)-gp[1]-joyY;
  const len=Math.hypot(mx,my);if(len>1){mx/=len;my/=len}
  if(state.hiked&&state.hasBall){offense[4].position.x+=mx*dt*5;offense[4].position.z-=my*dt*5;offense[4].position.x=THREE.MathUtils.clamp(offense[4].position.x,-10,10);}
  const q=offense[4];camera.position.lerp(new THREE.Vector3(q.position.x,2.35,q.position.z-.25),.18);
  camera.rotation.order='YXZ';camera.rotation.y=cameraYaw;camera.rotation.x=cameraPitch;
  setBallToQB();
}

const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);
 if(state.hiked&&!pass){defense.forEach((d,i)=>{d.position.z+=dt*(.15+(i%3)*.05);});}
 if(pass){pass.t+=dt/pass.duration;const p=Math.min(pass.t,1);const pos=startQuadratic(pass.start,pass.target,p);ball.position.copy(pos);if(p>=1){pass=null;state.running=true;state.receiver=0;document.querySelector('#callout').textContent='CAUGHT  +14';setTimeout(()=>document.querySelector('#callout').textContent='',1000);}}
 updateCamera(dt);updateReceiverHud();updateHUD(dt);renderer.render(scene,camera);
}
function startQuadratic(a,b,t){const p=a.clone().lerp(b,t);p.y+=Math.sin(Math.PI*t)*4;return p;}

function updateHUD(dt){if(state.hiked&&state.phase==='play'){state.clock-=dt;const m=Math.floor(state.clock/60),s=Math.floor(state.clock%60);document.querySelector('#clock').textContent=`${m}:${String(s).padStart(2,'0')}`;}document.querySelector('#stamina i').style.width=(state.stamina*100)+'%';}

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
animate();
