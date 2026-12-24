import { photoMaps } from './data/photo-maps.mjs';
import { natureData } from './data/nature-data.mjs';
import { furnitureData, furnitureLayout } from './data/furniture-data.mjs';
import { environmentData } from './data/environment-data.mjs';
import {quietVisitPose} from './bruno-visit.mjs';
import {activityLabel,priorityActivity,decideDog,homeBounds,homeIdentity,safeStep,clampPoint} from './dog-behavior.mjs';
import {gaitProfile,advanceGait,pawCycle,reactionTarget,blendReaction,BALL_RADIUS,chooseFetchTarget,beginFetch,advanceFetch,fetchBallPose,throwGesture} from './dog-motion.mjs';

try{const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');const {createArtPass}=await import('./art-pass.mjs');const host=E('world'), scene=new T.Scene();scene.background=new T.Color(0xcfd7c9);scene.fog=new T.Fog(0xb4b8a8,30,124);const cam=new T.OrthographicCamera(-12,12,8,-8,.1,120),r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.15));r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.92;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;host.prepend(r.domElement);scene.add(new T.HemisphereLight(0xf7f0e2,0x59674f,1.20));let sun=new T.DirectionalLight(0xffe6c8,1.95);sun.position.set(-10,15,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:40});sun.shadow.normalBias=.025;scene.add(sun);const art119=createArtPass(T,r,scene);const skyCanvas=document.createElement('canvas');skyCanvas.width=64;skyCanvas.height=512;const skyCtx=skyCanvas.getContext('2d');const paintSky=(top,b1,b2,bottom,cloudAlpha=.06)=>{const g=skyCtx.createLinearGradient(0,0,0,512);g.addColorStop(0,top);g.addColorStop(.20,b1);g.addColorStop(.58,b2);g.addColorStop(1,bottom);skyCtx.fillStyle=g;skyCtx.fillRect(0,0,64,512);let seed=119;const skyRand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);for(let i=0;i<24;i++){skyCtx.fillStyle=`rgba(255,255,255,${cloudAlpha*(.35+skyRand())})`;skyCtx.beginPath();skyCtx.ellipse(skyRand()*64,40+skyRand()*180,8+skyRand()*18,5+skyRand()*10,skyRand()*Math.PI,0,Math.PI*2);skyCtx.fill();}};paintSky('#f6e7c7','#dfe8d1','#a3bcad','#88a08f');const skyTex=new T.CanvasTexture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;const skyDome=new T.Mesh(new T.SphereGeometry(58,28,18),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,depthWrite:false,fog:false}));skyDome.position.y=6;scene.add(skyDome);const cache=new Map();const mat=c=>{if(!cache.has(c))cache.set(c,new T.MeshStandardMaterial({color:c,roughness:.9}));return cache.get(c)};
function tex(kind){let canvas=document.createElement('canvas');canvas.width=canvas.height=256;let ctx=canvas.getContext('2d');let seed=31;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);ctx.fillStyle=kind==='grass'?'#637649':kind==='wood'?'#bd946b':'#cdbb99';ctx.fillRect(0,0,256,256);for(let i=0;i<3500;i++){let x=rand()*256,y=rand()*256;ctx.fillStyle=kind==='grass'?(i%3?'#9bb77355':'#466b3c44'):kind==='wood'?(i%3?'#8e644633':'#f3d0a144'):(i%3?'#9d896a25':'#ffffff35');ctx.fillRect(x,y,kind==='wood'?1:1+rand()*4,kind==='wood'?12+rand()*42:1+rand()*4)}if(kind==='wood')for(let x=0;x<256;x+=32){ctx.fillStyle='#60472c66';ctx.fillRect(x,0,2,256)}let tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());return tx}const grass=tex('grass');grass.repeat.set(14,12);const dirt=tex('dirt');dirt.repeat.set(5,2);const wood=tex('wood');
function textured(m,t,c=0xffffff){m.material=new T.MeshStandardMaterial({map:t,color:c,roughness:.95});return m}
function mesh(geo,c,x,y,z,p=scene){let m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.castShadow=y>.16;m.receiveShadow=true;p.add(m);return m}const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);function ball(rad,c,x,y,z,p=scene,sx=1,sy=1,sz=1){let m=mesh(new T.SphereGeometry(rad,16,12),c,x,y,z,p);m.scale.set(sx,sy,sz);return m}
function atlasGround(){const cv=document.createElement('canvas');cv.width=2048;cv.height=1792;const c=cv.getContext('2d');let seed=9871;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const W=cv.width,H=cv.height;
 const X=x=>(x+15)/30*W,Y=z=>(z+13)/26*H; c.fillStyle='#566b40';c.fillRect(0,0,W,H);
 for(let i=0;i<850;i++){let x=R()*W,y=R()*H,rad=30+R()*180;let g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,['#293e2675','#a2985f65','#7c8b5260','#485d3670','#8c784d55'][i%5]);g.addColorStop(1,'#566b4000');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)}
 for(let i=0;i<78000;i++){let x=R()*W,y=R()*H;c.strokeStyle=['#35472d77','#9c9b6455','#71815188','#b1ab7650','#465f3c88'][i%5];c.lineWidth=.65+R()*1.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-2,y-2,x+(R()-.5)*7,y-2-R()*6);c.stroke()}
 function path(points,width){c.lineCap='round';c.lineJoin='round';for(let [extra,col] of [[20,'#4e5034'],[9,'#81704b'],[0,'#a39470'],[-17,'#b3a17e']]){c.strokeStyle=col;c.lineWidth=width+extra;c.beginPath();points.forEach(([x,z],i)=>i?c.lineTo(X(x),Y(z)):c.moveTo(X(x),Y(z)));c.stroke()}}
 path([[-10,5],[-5,4.92],[0,5],[5,5.08],[10,5]],135);path([[0,5],[.05,1],[-.12,-3],[0,-7]],146);for(let x of [-6,6])path([[0,-5],[x,-4.1]],76);
 for(let i=0;i<38000;i++){let x=R()*W,y=R()*H,wx=x/W*30-15,wz=y/H*26-13;if(!((Math.abs(wx)<10.3&&Math.abs(wz-5)<.97)||(Math.abs(wx)<1.02&&wz>-7&&wz<5)||(Math.abs(wz+5-Math.abs(wx)*.15)<.55&&Math.abs(wx)<6)))continue;c.fillStyle=['#665a414a','#d7c7a250','#85735255','#c0b39255'][i%4];c.fillRect(x,y,1+R()*5,1+R()*3)}
 // Baked contact shadows under buildings, kennels and boundary vegetation.
 for(let [x,z,rx,rz] of [[-6,-6,3,2.4],[6,-6,3,2.4],[-6,-.8,1.35,1],[0,-.8,1.35,1],[6,-.8,1.35,1],[-12,-8,2,2],[12,-8,2,2],[-12,3,1.8,1.8],[12,3,1.8,1.8]]){c.save();c.translate(X(x),Y(z));c.scale(rx*W/30,rz*H/26);let g=c.createRadialGradient(0,0,.1,0,0,1);g.addColorStop(0,'#252b205f');g.addColorStop(1,'#252b2000');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());return tx;
}
const terrain119=textured(box(30,.4,26,0xffffff,0,-.22,0),grass);art119.terrain(terrain119,atlasGround);
// CC0 assets: Poly Haven (raw_plank_wall, wooden_planks, wood_planks); Kenney Nature Kit 2.1.
/* data: photo-maps.mjs */
async function photoTexture(uri){const im=new Image();im.src=uri;try{await im.decode();const tx=new T.Texture(im);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());tx.needsUpdate=true;return tx}catch(e){return null}}
const [wallPhoto,plankPhoto,floorPhoto]=await Promise.all([photoTexture(photoMaps.raw_plank_wall),photoTexture(photoMaps.wooden_planks),photoTexture(photoMaps.wood_planks)]);
/* data: nature-data.mjs */
function bytes64(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer}
const naturePalette={leafsGreen:0x71974d,leafsDark:0x486b4c,woodBark:0x896b50,woodBarkDark:0x64503f,grass:0x68954b,dirt:0x958d79,colorRed:0xe58b80,colorYellow:0xe8bd62,colorPurple:0x9e8cbb,_defaultMat:0x73965a};
const natureQueue=new Map();function nature(name,x,z,scale=1,y=0,rot=0){if(name.startsWith('tree'))return;if(!natureQueue.has(name))natureQueue.set(name,[]);natureQueue.get(name).push({x,y,z,scale,rot})}
function addNature(){let obj=new T.Object3D();for(const [name,placements] of natureQueue){for(const [label,p,n,f] of natureData[name]){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(bytes64(p)),3));geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(bytes64(n)),3));geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes64(f)),1));geo.computeBoundingSphere();let color=naturePalette[label]??0xa28a69;if(name==='pot_large'&&label!=='grass')color=0xb37c5c;const mesh=new T.InstancedMesh(geo,mat(color),placements.length);placements.forEach((a,i)=>{obj.position.set(a.x,a.y,a.z);obj.scale.setScalar(a.scale);obj.rotation.set(0,a.rot,0);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix)});mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=name.startsWith('tree');mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh)}}}

// Original cottage shapes with CC0 photo textures and vegetation.
if(plankPhoto){wood.image=plankPhoto.image;wood.needsUpdate=true;}
const obstacles=[];
function painted(kind){const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');let seed=1237;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 if(kind==='siding'){for(let y=0;y<512;y+=64){let v=210+rand()*30; c.fillStyle=`rgb(${v},${v-12},${v-26})`;c.fillRect(0,y,512,64);let g=c.createLinearGradient(0,y,0,y+64);g.addColorStop(0,'#ffffff60');g.addColorStop(.65,'#ffffff00');g.addColorStop(1,'#42301c50');c.fillStyle=g;c.fillRect(0,y,512,64);for(let j=0;j<40;j++){let yy=y+rand()*61,x=rand()*512;c.strokeStyle=j%2?'#60442b16':'#fff9df38';c.lineWidth=.6+rand()*1.6;c.beginPath();c.moveTo(x,yy);c.bezierCurveTo(x+40,yy-2,x+90,yy+3,x+170,yy);c.stroke()}c.fillStyle='#4d382650';c.fillRect(0,y+61,512,2);for(let x of [30,482]){c.fillStyle='#51473955';c.beginPath();c.arc(x,y+16,1.4,0,7);c.fill()}}}
 else if(kind==='roof'){c.fillStyle='#b0a99a';c.fillRect(0,0,512,512);for(let y=0;y<512;y+=64)for(let x=-64;x<512;x+=64){let xx=x+(y/64%2)*32,v=165+rand()*48;let g=c.createLinearGradient(0,y,0,y+64);g.addColorStop(0,`rgb(${v-22},${v-22},${v-22})`);g.addColorStop(.45,`rgb(${v},${v},${v})`);g.addColorStop(1,`rgb(${v+17},${v+17},${v+17})`);c.fillStyle=g;c.beginPath();c.roundRect(xx+1,y+1,62,61,[2,2,9,9]);c.fill();c.strokeStyle='#342e2840';c.lineWidth=2;c.stroke();}}
 else if(kind==='stone'){c.fillStyle='#a49b87';c.fillRect(0,0,512,512);for(let y=0;y<512;y+=64)for(let x=-128;x<512;x+=128){let xx=x+(y/64%2)*64,v=164+rand()*47;c.fillStyle=`rgb(${v},${v-5},${v-15})`;c.beginPath();c.roundRect(xx+3,y+3,122,58,10);c.fill();c.strokeStyle='#f1e4c755';c.lineWidth=3;c.stroke()}}
 else {let g=c.createLinearGradient(0,0,512,512);g.addColorStop(0,'#b0c1ba');g.addColorStop(.45,'#607e7c');g.addColorStop(1,'#293f43');c.fillStyle=g;c.fillRect(0,0,512,512);c.fillStyle='#ffffff40';c.beginPath();c.moveTo(25,0);c.lineTo(185,0);c.lineTo(512,340);c.lineTo(512,450);c.closePath();c.fill()}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());return t}
const sidingArt=wallPhoto||painted('siding'),roofArt=painted('roof'),stoneArt=painted('stone'),glassArt=painted('glass');const artCache=new Map();function art(t,c){let k=t.uuid+':'+c;if(!artCache.has(k))artCache.set(k,new T.MeshStandardMaterial({map:t,color:c,roughness:.9,side:T.DoubleSide}));return artCache.get(k)}
function paintMesh(m,t,c){m.material=art(t,c);return m}
function facade(shape,x,y,z,w,h,material){let g=new T.ShapeGeometry(shape,16);let uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h);let m=new T.Mesh(g,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function arch(w,h){let r=w/2,sh=new T.Shape();sh.moveTo(-r,0);sh.lineTo(r,0);sh.lineTo(r,h-r);sh.absarc(0,h-r,r,0,Math.PI,false);sh.lineTo(-r,0);return sh}
function cottageRoof(x,z,w,d,h,color){const half=w/2+.22, rise=half*.65, depth=d+.55, N=18;let pos=[],uv=[],idx=[];function Y(a){return h+rise*(1-Math.pow(Math.abs(a),1.18))+.09*Math.sin(Math.PI*Math.abs(a))}for(let i=0;i<=N;i++){let a=-1+2*i/N;for(let j=0;j<2;j++){pos.push(x+a*half,Y(a),z+(j-.5)*depth);uv.push(i/N,j)}}for(let i=0;i<N;i++){let n=2*i;idx.push(n,n+1,n+2,n+1,n+3,n+2)}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();let m=new T.Mesh(geo,art(roofArt,color));m.castShadow=true;m.receiveShadow=true;scene.add(m);for(let k of [-1,1]){let points=[];for(let i=0;i<=N;i++){let a=-1+2*i/N;points.push(new T.Vector3(x+a*half,Y(a)-.035,z+k*depth/2))}let line=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),N,.048,5,false),mat(0xf3ddba));line.castShadow=true;scene.add(line);let sh=new T.Shape();sh.moveTo(-w/2,0);for(let j=0;j<=N;j++){let a=-1+2*j/N;sh.lineTo(a*w/2,Y(a*w/(2*half))-h)}sh.lineTo(w/2,0);sh.closePath();facade(sh,x,h,z+k*(d/2-.002),w,rise,art(sidingArt,0xe9d3b0));}let ridge=mesh(new T.CylinderGeometry(.075,.075,depth,10),color,x,Y(0)+.015,z);ridge.rotation.x=Math.PI/2;return rise}
function windowArt(x,y,z,w,h){box(w+.14,h+.14,.10,0xf5e2c0,x,y,z);paintMesh(box(w,h,.11,0xffffff,x,y,z+.04),glassArt,0xffffff);box(.045,h,.04,0xf8e7c8,x,y,z+.11);box(w,.045,.04,0xf8e7c8,x,y,z+.11);for(let q of [-1,1]){let xx=x+q*(w/2+.14);paintMesh(box(.19,h+.03,.09,0x577a70,xx,y,z),sidingArt,0x719587);for(let j=0;j<4;j++)box(.18,.018,.04,0x465f55,xx,y-h*.35+j*h*.23,z+.06)}box(w+.20,.10,.22,0xd6b48b,x,y-h/2-.08,z+.08)}
function house(x,z,w,d,h,c){
 obstacles.push([x-w/2-.25,x+w/2+.25,z-d/2-.25,z+d/2+.25]);let small=w<3, f=z+d/2, wall=small?([0xe8c3a2,0xd3e2c8,0xc9d9e3][Math.round((x+6)/6)]||0xe1d3b7):c,roof=small?([0x9d5343,0x587f71,0x536b88][Math.round((x+6)/6)]||0x70856e):0x775349,trim=0xd6c6a6;
 let floor=.12;paintMesh(box(w+.09,.18,d+.08,0xffffff,x,.09,z),stoneArt,0xe6dfcb);
 if(small){ // True open-front hollow kennel, not a painted-on dark rectangle.
 for(let q of [-1,1])paintMesh(box(.10,h,d,wall,x+q*(w/2-.05),h/2+floor,z),sidingArt,wall);paintMesh(box(w,h,.10,wall,x,h/2+floor,z-d/2),sidingArt,wall);
 let a=arch(w*.49,h*.75),sh=new T.Shape(),ar=w*.49/2,ah=h*.75;sh.moveTo(-w/2,0);sh.lineTo(-ar,0);sh.lineTo(-ar,ah-ar);sh.absarc(0,ah-ar,ar,Math.PI,0,true);sh.lineTo(ar,0);sh.lineTo(w/2,0);sh.lineTo(w/2,h);sh.lineTo(-w/2,h);sh.closePath();facade(sh,x,floor,f,w,h,art(sidingArt,wall));
 let pts=a.getPoints(20).slice(0,-1).map(p=>new T.Vector3(x+p.x,floor+p.y,f+.045));let outline=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.045,6,false),mat(trim));scene.add(outline);paintMesh(box(w*.55,.07,d*.64,0xffffff,x,.20,z),floorPhoto||wood,0xdcc6ae);ball(.29,0xefd9b7,x,.27,z,scene,1.3,.23,1.35);paintMesh(box(w*.60,.075,.35,0xffffff,x,.06,f+.14),stoneArt,0xd3c3a5);box(w*.26,.11,.055,trim,x,h*.92,f+.04);
 }else{paintMesh(box(w,h,d,wall,x,h/2+floor,z),sidingArt,wall);let dw=w*.24,dh=h*.73;box(dw+.16,dh+.13,.10,trim,x,dh/2+floor,f+.05);paintMesh(box(dw,dh,.10,0x57776b,x,dh/2+floor,f+.11),sidingArt,0x75998c);windowArt(x,dh*.77+floor,f+.17,dw*.64,dh*.25);ball(.04,0xe9c478,x+dw*.36,dh*.40+floor,f+.22);for(let q of [-1,1]){windowArt(x+q*w*.32,h*.60+floor,f+.03,w*.16,h*.31);let xx=x+q*w*.32;paintMesh(box(w*.22,.20,.24,0xffffff,xx,h*.40,f+.19),sidingArt,0x967856);for(let j=0;j<5;j++){ball(.10,0x527748,xx+(j-2)*w*.035,h*.40+.13,f+.22);ball(.065,[0xf4c56e,0xdd8e8f,0xf8e1ba][j%3],xx+(j-2)*w*.035,h*.40+.23,f+.24)}}paintMesh(box(dw+.38,.10,.43,0xffffff,x,.06,f+.16),stoneArt,0xd9d1bb);}
 for(let q of [-1,1])for(let t of [-1,1])box(.085,h,.085,trim,x+q*(w/2-.02),h/2+floor,z+t*(d/2+.02));cottageRoof(x,z,w,d,h+floor,roof);
 if(!small){for(let q of [-1,1]){let xx=x+q*(w/2-.22);for(let yy=.25;yy<h;yy+=.25)paintMesh(box(.27,.20,.12,0xffffff,xx,yy,f+.08),stoneArt,0xc0ad8e);for(let zz of [-1,1]){let g=box(.13,.14,d+.08,0x65503a,x+q*(w/2-.07),.38+((zz+1)/2)*(h-.6),z);}}for(let yy of [.27,.52])paintMesh(box(w+.07,.20,.14,0xffffff,x,yy,f+.07),stoneArt,0xc2b295);for(let q of [-1,1]){let side=x+q*(w/2+.065);for(let zz of [-.24,.24]){let zp=z+d*zz;box(.10,.82,.86,0x87785d,side,h*.64,zp);paintMesh(box(.12,.66,.70,0xffffff,side+q*.055,h*.64,zp),glassArt,0xc1ccbf);box(.14,.66,.045,0xd9c8a9,side+q*.075,h*.64,zp);box(.14,.045,.70,0xd9c8a9,side+q*.075,h*.64,zp);box(.22,.08,.92,0x8c7657,side+q*.08,h*.64-.44,zp);}}let chimneyX=x+w*.29,chimneyZ=z-d*.22,chimneyY=h+floor+w*.30;paintMesh(box(.48,1.30,.52,0xffffff,chimneyX,chimneyY,chimneyZ),stoneArt,0xa58b70);box(.64,.13,.68,0x564738,chimneyX,chimneyY+.69,chimneyZ);for(let q of [-1,1]){let xx=x+q*w*.32;box(.05,.52,.06,0x624b34,xx,h*.60+floor,f+.19);}}

}
const gates=[];function fence(x,z,w,d){let front=z+d/2,back=z-d/2,lo=x-w/2,hi=x+w/2;for(let i=0;i<=w+.01;i+=1.35){box(.14,.95,.14,0x8c7052,lo+i,.475,back);if(Math.abs(lo+i-x)> .85)box(.14,.95,.14,0x8c7052,lo+i,.475,front)}for(let i=0;i<=d;i+=1.1)for(let k of [-1,1])box(.14,.95,.14,0x8c7052,x+k*w/2,.475,back+i);for(let y of [.32,.72]){box(w,.1,.1,0xc0a77e,x,y,back);for(let k of [-1,1]){box(.1,.10,d,0xc0a77e,x+k*w/2,y,z);box((w-1.6)/2,.1,.1,0xc0a77e,x+k*(w+1.6)/4,y,front)}}let g=new T.Group();g.position.set(x-.8,0,front);scene.add(g);for(let y of [.32,.72])box(1.6,.1,.1,0xb58e60,.8,y,0,g);for(let u of [.05,.8,1.55])box(.1,.85,.1,0x9d805e,u,.425,0,g);gates.push({g,x,z:front});obstacles.push([lo-.25,lo+.25,back-.25,front+.25],[hi-.25,hi+.25,back-.25,front+.25],[lo,hi,back-.25,back+.25],[lo,x-.65,front-.25,front+.25],[x+.65,hi,front-.25,front+.25])}
const kennelFallbacks=[];for(let i=0;i<3;i++){let x=-6+i*6;fence(x,.8,5.4,5.5);const from=scene.children.length;house(x,-.8,2,1.6,1.25,0xd7b082);kennelFallbacks.push({x,objects:scene.children.slice(from)});box(.55,.06,.55,0x9fb4b5,x+1.7,.05,2.2)}const heroBuildingStart=scene.children.length;house(-6,-6,4.8,3.6,2.5,0xc5ac88);const heroBuildingFallback=scene.children.slice(heroBuildingStart);const clinicStart=scene.children.length;house(6,-6,4.8,3.6,2.5,0xbcc4ad);const clinicFallback=scene.children.slice(clinicStart);box(.16,.6,.1,0xb34c47,6,1.9,-4.15);box(.6,.16,.1,0xb34c47,6,1.9,-4.14);
// Real Kenney CC0 vegetation, recolored and scaled for Paws of Hope.
for(let [i,[x,z]] of [[-11,-7],[11,-7],[-11,4],[11,4],[-7,9],[12,10],[-3,-10],[3,-10]].entries()){nature(['tree_oak','tree_detailed','tree_pineRoundA'][i%3],x,z,2.4+(i%3)*.22,0,i*1.7);}
box(1.8,.15,.5,0xb09266,-4,.6,6.8);for(let x of [-4.7,-3.3])box(.12,.65,.12,0x80664e,x,.32,6.8);// Low-poly scenery and player, procedural assets.
for(let i=0;i<65;i++){let x=Math.sin(i*17.23)*13,z=Math.cos(i*9.67)*11;if(Math.abs(x)<9&&z>-8&&z<7)continue;for(let j=0;j<3;j++){let blade=box(.045,.22+.04*j,.045,0x6d984c,x+j*.09,.12,z);blade.rotation.z=(j-1)*.35}if(i%4===0)ball(.08,i%8===0?0xffd36d:0xfff5df,x,.24,z)}
// Garden paths and border flowers, using real model geometry.
for(let i=0;i<15;i++){let x=-9+i*1.28;box(.62,.055,.54,0xdad1b8,x,.035,5.05);for(let j=0;j<2;j++){let z=6.65+j*.30;nature(['flower_yellowA','flower_redA','flower_purpleA'][(i+j)%3],x,z,1.15,0,i*.63);}}
for(let i=0;i<24;i++){let x=-12+(i%12)*2.15,z=i<12?-11.6:12.1;nature('plant_bushDetailed',x,z,.95+(i%3)*.25,0,i*1.2);if(i%3===0)nature('rock_smallA',x+.4,z-.2,1.2,0,i);}
function spot(d){return PawsShelter.home(s,d)}
const bowls=new Map();function kennelStation(x,dz=0,key=x){let bed=box(1.15,.16,.72,0xab8267,x-1.55,.09,.1+dz);ball(.37,0xe5bca0,x-1.55,.22,.1+dz,scene,1.3,.38,.8);for(let k of [0,1]){let b=mesh(new T.CylinderGeometry(.25,.19,.12,20),k?0xa8b9b8:0x8d7151,x+1.45+k*.55,.075,2.18+dz);let content=mesh(new T.CylinderGeometry(.20,.20,.012,20),k?0x6baec5:0xb98548,b.position.x,.14,b.position.z);content.visible=false;let group=new T.Group();group.position.copy(content.position);scene.add(group);if(!k){for(let j=0;j<14;j++)ball(.045,0x91623b,Math.cos(j*2.4)*(.05+j*.007),.025,Math.sin(j*2.4)*(.05+j*.007),group,1,.65,1)}group.visible=false;bowls.set(key+':'+k,{content,group})}}for(let x of [-6,0,6])kennelStation(x);
// Small garden details, instanced grass and flowers (low draw-call cost).
const dummy=new T.Object3D();let blades=new T.InstancedMesh(new T.ConeGeometry(.032,.16,3),mat(0x526d42),600);let count=0;for(let i=0;i<1100&&count<600;i++){let x=Math.sin(i*91.7)*14,z=Math.cos(i*27.1)*12;if(Math.abs(x)<10&&z>3.7&&z<6.4||Math.abs(x)<1.6&&z<3.7&&z>-7||obstacles.some(o=>x>o[0]&&x<o[1]&&z>o[2]&&z<o[3]))continue;dummy.position.set(x,.095,z);dummy.rotation.set(.12*Math.sin(i),i,.15*Math.cos(i));dummy.scale.set(1,.55+(i%7)*.12,1);dummy.updateMatrix();blades.setMatrixAt(count++,dummy.matrix)}blades.count=count;blades.receiveShadow=true;scene.add(blades);
function sign(text,x,z,y=1.65){let c=document.createElement('canvas');c.width=512;c.height=128;let p=c.getContext('2d');p.fillStyle='#f4e4c5';p.fillRect(0,0,512,128);p.strokeStyle='#916b4a';p.lineWidth=12;p.strokeRect(6,6,500,116);p.fillStyle='#345644';p.font='bold 42px system-ui';p.textAlign='center';p.textBaseline='middle';p.fillText(tr(text),256,64,480);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(2.7,.675),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.position.set(x,y,z);scene.add(m);return m}
const heroSign=sign('PAWS OF HOPE',-6,-4.16,2.12);const clinicSign=sign('WETERYNARZ',6,-4.12,2.12);sign('OGRÓD OPIEKI',6.5,6.4,1.45);for(let x of [5.15,7.85])box(.10,1.4,.10,0x805e43,x,.7,6.4);sign('DOM NA ZAWSZE',6.5,10.85,2.02);
// Forever Home: open-front covered cottages, accessible paved garden and individual care stations.
textured(box(10.3,.045,4.6,0xd6c29a,6.5,.022,8.8),dirt);for(let x of [3.2,6.5,9.8]){let z=10.85;textured(box(2.65,1.45,.13,0xbc986f,x,.73,z+.44),wood,0xd9c2a0);for(let yy=.18;yy<1.45;yy+=.18)box(2.65,.025,.035,0x947755,x,yy,z+.36);box(.68,.54,.065,0xe5d5b7,x,.96,z+.33);box(.57,.43,.07,0x85adb5,x,.96,z+.29);box(.045,.43,.04,0xe5d5b7,x,.96,z+.24);box(.57,.045,.04,0xe5d5b7,x,.96,z+.24);for(let a of [-1,1]){box(.12,1.45,.9,0xd2ae80,x+a*1.26,.73,z); }cottageRoof(x,z,2.65,.90,1.48,0x658977);box(2.60,.09,.84,0xc2a580,x,.05,z);for(let q of [-1,1]){box(.10,1.49,.10,0xf0e1c4,x+q*1.25,.75,z-.46);}box(2.7,.08,.12,0x789574,x,1.42,z-.49);}
function gardenStation(i,x,z){box(1.18,.12,.64,0x719880,x-.69,.10,z+.51);ball(.34,0xe6d5b8,x-.69,.20,z+.51,scene,1.5,.33,.8);let ramp=box(.45,.065,.50,0xc5ab85,x-.69,.07,z+.03);ramp.rotation.x=-.10;for(let k of [0,1]){let bx=x+.72+k*.40,bz=z-.35;let bowl=mesh(new T.CylinderGeometry(.21,.17,.10,12),k?0x80a9b0:0xa48a65,bx,.07,bz);let content=mesh(new T.CylinderGeometry(.17,.17,.012,12),k?0x6baec5:0xb98548,bx,.125,bz);content.visible=false;let group=new T.Group();group.position.copy(content.position);scene.add(group);group.visible=false;bowls.set('garden'+i+':'+k,{content,group});}}for(let i=0;i<6;i++)gardenStation(i,3.2+(i%3)*3.3,7.8+Math.floor(i/3)*1.9);
for(let i=0;i<7;i++){let x=2+i*1.5;box(.11,.55,.11,0xa58a63,x,.29,11.4);if(i<6)box(1.5,.08,.07,0xc5ad82,x+.75,.32,11.4)}
// Previous rest corner retained.
box(1.5,.14,.95,0x8eaa89,7.45,.08,.25);ball(.47,0xe8d9c2,7.45,.24,.25,scene,1.25,.35,.78);let ramp=box(.72,.09,.62,0xc5ab85,7.45,.09,.99);ramp.rotation.x=.14;for(let x of [6.9,8])for(let z of [-.12,.65])box(.08,1.12,.08,0xa17e5c,x,.56,z);box(1.38,.09,1.02,0x8eaa89,7.45,1.12,.26);
// Flower pots made from Kenney meshes, outside the gate opening.
for(let x of [-6,0,6])for(let q of [-1,1]){let bx=x+q*2.35,bz=3.0;nature('pot_large',bx,bz,1.1);for(let j=0;j<3;j++)nature(['flower_yellowA','flower_redA','flower_purpleA'][j],bx+(j-1)*.12,bz,.95,.20,j*1.8)}
for(let i=0;i<15;i++){let x=-12+(i%5)*.37,z=-3+Math.floor(i/5)*.48;nature('grass_leafsLarge',x,z,.65+(i%3)*.15,0,i*2.1);}
// Layered woodland canopy, batched by shade for mobile GPUs.
// Original painted leaves on intersecting 3D foliage cards; tapered branching trunks.
const windLeaves=[];function woodland(){
 let seed=839;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const bark=painted('siding');bark.wrapS=bark.wrapT=T.RepeatWrapping;
 const barkMat=new T.MeshStandardMaterial({color:0x79614b,map:bark,roughness:1});
 const palettes=[['#263a26','#3e5532','#617749','#8f9b58','#b3ac70'],['#253e32','#3b5943','#587957','#7f9870','#a3ac75'],['#3d4028','#5e6035','#84864a','#a7a45e','#c1b375']];
 function leafTexture(p){const cv=document.createElement('canvas');cv.width=cv.height=384;const ctx=cv.getContext('2d');
  // Irregular cluster, hundreds of individually shaded and veined leaves.
  for(let i=0;i<1100;i++){let a=R()*Math.PI*2,rr=Math.sqrt(R()),rad=(.84+.10*Math.sin(5*a)+.06*Math.cos(9*a))*rr;let x=192+Math.cos(a)*rad*180,y=193+Math.sin(a)*rad*173;let len=7+R()*15,w=len*(.25+R()*.23);let angle=a+(R()-.5)*2;ctx.save();ctx.translate(x,y);ctx.rotate(angle);let c=p[Math.max(0,Math.min(4,Math.floor(R()*4+(y<150?.8:0))))];ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-len/2,0);ctx.quadraticCurveTo(-len*.08,-w,len/2,0);ctx.quadraticCurveTo(0,w,-len/2,0);ctx.fill();ctx.strokeStyle='#e3dcb326';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(-len*.36,0);ctx.lineTo(len*.35,0);ctx.stroke();ctx.restore();}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());return t;
 }
 const leaves=palettes.map(p=>({mat:new T.MeshStandardMaterial({map:leafTexture(p),alphaTest:.47,side:T.DoubleSide,roughness:1,envMapIntensity:.12}),items:[]}));
 const branches=[],trunks=[],axis=new T.Vector3(0,1,0),o=new T.Object3D();
 function limb(a,b,radius){branches.push({a,b,radius});}
 function tree(x,z,h,k){const base=new T.Vector3(x,0,z),tip=new T.Vector3(x+(R()-.5)*.45,h*.83,z+(R()-.5)*.45);trunks.push({a:base,b:tip,radius:h*.063});
  for(let j=0;j<7;j++){const a=j*2.399+R()*.6,rad=h*(.16+R()*.12),y=h*(.47+R()*.31),center=new T.Vector3(x+Math.cos(a)*rad,y,z+Math.sin(a)*rad);limb(new T.Vector3(x,h*(.35+j*.037),z),center,h*.022);for(let n=0;n<4;n++){let aa=a+n*1.72;let end=center.clone().add(new T.Vector3(Math.cos(aa)*h*.11,h*(.06+R()*.08),Math.sin(aa)*h*.11));limb(center,end,h*.009);for(let v=0;v<2;v++){leaves[k].items.push({x:end.x+(R()-.5)*.25,y:end.y,z:end.z+(R()-.5)*.25,s:h*(.24+R()*.11),rx:(R()-.5)*1.6,ry:a+n+v*Math.PI/2,rz:(R()-.5)*.75});}}}
  for(let n=0;n<9;n++){let a=n*2.4;leaves[k].items.push({x:tip.x+Math.cos(a)*h*.095,y:tip.y+R()*h*.12,z:tip.z+Math.sin(a)*h*.095,s:h*(.28+R()*.08),rx:(R()-.5)*1.7,ry:a,rz:(R()-.5)*.7});}
 }
 for(let [x,z] of [[-12,-8],[12,-8],[-12,3],[12,3],[-9.5,10.5],[12.5,10.5],[-3,-11],[3,-11]])tree(x,z,3.8+R()*1.0,Math.floor(R()*3));
 for(let i=0;i<64;i++){let a=i*2.399,rad=17+R()*14,x=Math.cos(a)*rad*1.15,z=Math.sin(a)*rad;if(Math.abs(x)<15.8&&Math.abs(z)<14)continue;tree(x,z,3.9+R()*3.2,Math.floor(R()*3));}
 function woodBatch(list,ratio,shadow){let m=new T.InstancedMesh(new T.CylinderGeometry(ratio,1,1,9,2),barkMat,list.length);list.forEach(({a,b,radius},i)=>{let v=b.clone().sub(a);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(axis,v.clone().normalize());o.scale.set(radius,v.length(),radius);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m)}
 woodBatch(trunks,.32,true);woodBatch(branches,.16,false);
 for(let {mat,items} of leaves){let m=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,items.length);items.forEach((v,i)=>{o.position.set(v.x,v.y,v.z);o.rotation.set(v.rx,v.ry,v.rz);o.scale.set(v.s,v.s*.85,1);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(Math.abs(v.x)<15&&Math.abs(v.z)<14)windLeaves.push({m,i,base:o.matrix.clone(),phase:v.x*.8+v.z*.6});m.setColorAt(i,new T.Color().setRGB(.78+R()*.20,.79+R()*.19,.75+R()*.22));});m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);}
}
woodland();
addNature();
// Original stone edging, timber lamp posts, climbing plants and flower beds.
function gardenArt(){let seed=3103;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),o=new T.Object3D();
 const stones=[],leaf=[],blooms=[];
 for(let x=-10;x<10;x+=.31)for(let q of [-1,1])stones.push([x+(R()-.5)*.12,.025,5+q*(1.08+R()*.10),.12+R()*.07,.04+R()*.03,.10+R()*.05]);
 for(let i=0;i<240;i++){let x=-10+R()*20,z=6.6+R()*.55;if(x>1.5)continue;for(let j=0;j<4;j++)leaf.push([x+(R()-.5)*.18,.08+R()*.12,z+(R()-.5)*.18,.04+R()*.045,.08+R()*.09,.03+R()*.04]);if(i%3===0)blooms.push([x,.18+R()*.12,z,.045,.045,.045]);}
 function batch(list,geo,colors,shadow=false){let m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.92}),list.length);list.forEach(([x,y,z,sx,sy,sz],i)=>{o.position.set(x,y,z);o.rotation.set((R()-.5)*.5,R()*6.28,(R()-.5)*.5);o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(colors[i%colors.length]));});m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m)}
 batch(stones,new T.IcosahedronGeometry(1,1),[0x8e8977,0xaaa18a,0x746e60,0xb4aa96]);batch(leaf,new T.SphereGeometry(1,7,5),[0x435f37,0x637b45,0x81915a]);batch(blooms,new T.SphereGeometry(1,8,6),[0xc7a569,0xbe817a,0xd3c2a0,0x8e829b]);
 for(let [x,z] of [[-10.7,5.8],[-1.45,5.9],[1.45,-4],[10.9,5.8]]){let post=mesh(new T.CylinderGeometry(.055,.085,1.55,9),0x554b3b,x,.775,z);box(.22,.11,.22,0x62584a,x,.065,z);box(.31,.075,.31,0x443d32,x,1.48,z);box(.24,.32,.24,0xc3b087,x,1.67,z);for(let q of [-1,1])for(let t of [-1,1])box(.035,.37,.035,0x4c4233,x+q*.12,1.67,z+t*.12);mesh(new T.ConeGeometry(.25,.19,4),0x51483c,x,1.92,z).rotation.y=Math.PI/4;}
}
gardenArt();

// Batch static cuboids and spheres by material and shadow behavior; do not batch gates,
// bowls, interactive characters, or other animated objects.
function batchScenery(){const groups=new Map(),replaceable=new Set([...heroBuildingFallback,...clinicFallback,...kennelFallbacks.flatMap(k=>k.objects)]);for(const m of [...scene.children]){if(replaceable.has(m)||!m.isMesh||!['BoxGeometry','SphereGeometry'].includes(m.geometry.type)||Array.isArray(m.material))continue;const k=m.material.uuid+'|'+m.castShadow+'|'+m.receiveShadow; if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m)}for(const list of groups.values()){if(list.length<4)continue;const ps=[],ns=[],uv=[],ix=[];let off=0;for(const m of list){m.updateMatrix();const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,normal=new T.Matrix3().getNormalMatrix(m.matrix),v=new T.Vector3(),vn=new T.Vector3();for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(m.matrix);vn.fromBufferAttribute(n,j).applyMatrix3(normal).normalize();ps.push(v.x,v.y,v.z);ns.push(vn.x,vn.y,vn.z);uv.push(u.getX(j),u.getY(j))}if(g.index){for(let j=0;j<g.index.count;j++)ix.push(g.index.getX(j)+off)}else for(let j=0;j<p.count;j++)ix.push(j+off);off+=p.count;}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('normal',new T.Float32BufferAttribute(ns,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingSphere();const m=new T.Mesh(g,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;scene.add(m);for(const old of list){scene.remove(old);old.geometry.dispose()}}}batchScenery();

// 1.0.3: CC0 furniture meshes and real meadow HDR lighting. Gameplay unchanged.
/* data: furniture-data.mjs */
let daylightPanorama=null;
function applyNaturalLight(){try{
 const tex=new T.DataTexture(new Uint16Array(bytes64(environmentData)),512,256,T.RGBAFormat,T.HalfFloatType);
 tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.LinearSRGBColorSpace;tex.flipY=true;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 const pmrem=new T.PMREMGenerator(r); const env=pmrem.fromEquirectangular(tex);pmrem.dispose();
 daylightPanorama=tex;scene.environment=env.texture;scene.traverse(o=>{if(o.isHemisphereLight)o.intensity=1.05});scene.background=new T.Color(0xb7bca9);scene.backgroundIntensity=.90;
 scene.traverse(o=>{if(o.isMesh)for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m.isMeshStandardMaterial)m.envMapIntensity=.15});
 // Large landscape skirt around the existing playable area; no changes to collisions.
 const skirt=new T.Mesh(new T.CircleGeometry(63,48),new T.MeshStandardMaterial({color:0x687953,map:grass,roughness:1,envMapIntensity:.08}));skirt.rotation.x=-Math.PI/2;skirt.position.y=-.44;scene.add(skirt);
 }catch(e){console.warn('Natural light fallback:',e);scene.background=new T.Color(0xbcd8e4);}}
async function loadFurniture(){try{const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js');const loader=new GLTFLoader();
 await Promise.allSettled(Object.entries(furnitureData).map(async ([name,data])=>{const gltf=await loader.parseAsync(bytes64(data),'');const source=gltf.scene;source.updateMatrixWorld(true);const b=new T.Box3().setFromObject(source,true),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());const span=Math.max(size.x,size.z,size.y);if(!Number.isFinite(span)||span<.00001)return;
 for(const [x,z,width,y,rot] of furnitureLayout[name]){const obj=source.clone(true),holder=new T.Group(),scale=width/span;obj.scale.multiplyScalar(scale);obj.position.set(-center.x*scale,-b.min.y*scale,-center.z*scale);holder.position.set(x,y,z);holder.rotation.y=rot;holder.add(obj);scene.add(holder);obj.traverse(o=>{if(o.isMesh){o.castShadow=!name.startsWith('rug');o.receiveShadow=true;for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m.isMeshStandardMaterial)m.envMapIntensity=.15}});if(['benchCushion','sideTable','cardboardBoxClosed'].includes(name)){holder.updateMatrixWorld(true);const q=new T.Box3().setFromObject(holder);obstacles.push([q.min.x-.12,q.max.x+.12,q.min.z-.12,q.max.z+.12])}}
 }));r.shadowMap.needsUpdate=true;
 }catch(e){console.warn('Furniture unavailable, original scene retained:',e)}}
applyNaturalLight();loadFurniture();

// Paws of Hope 1.09: original procedural character meshes, no downloaded character assets.
// A smooth elliptical loft with individually colored vertices, instead of intersecting primitive balls.
const characterMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.86});
function loft(parent,rings,shade,segments=24){
 const pos=[],col=[],idx=[];const color=new T.Color();
 const sample=(a,b,c,d,u)=>.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);
 const rs=[];for(let i=0;i<rings.length-1;i++){for(let j=0;j<4;j++){let u=j/4;rs.push(rings[i].map((_,k)=>sample(rings[Math.max(0,i-1)][k],rings[i][k],rings[i+1][k],rings[Math.min(rings.length-1,i+2)][k],u)))}}rs.push(rings[rings.length-1]);
 for(let i=0;i<rs.length;i++){const [z,y,rx,ry]=rs[i];for(let j=0;j<=segments;j++){let a=j/segments*Math.PI*2,x=Math.cos(a)*Math.max(.001,rx),yy=y+Math.sin(a)*Math.max(.001,ry);pos.push(x,yy,z);let base=shade(x,yy,z,a,i/(rs.length-1));color.set(base);let grain=.98+.024*Math.sin(i*2.83+j*3.71)+.011*Math.sin(i*8.1+j*11.8);color.multiplyScalar(grain*(.81+.19*(Math.sin(a)+1)/2));col.push(color.r,color.g,color.b);if(i<rs.length-1&&j<segments){let v=i*(segments+1)+j,w=v+segments+1;idx.push(v,v+1,w,v+1,w+1,w)}}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals(); // weld normals along seam for smooth fur/cloth
 const n=geo.attributes.normal;for(let i=0;i<rs.length;i++){let a=i*(segments+1),b=a+segments,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
 const m=new T.Mesh(geo,characterMaterial);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function part(parent,x,y,z){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function shapeBall(p,c,x,y,z,sx,sy,sz){let g=new T.SphereGeometry(1,24,16),m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
function linkMesh(p,c,top,bottom){let m=new T.Mesh(new T.LatheGeometry([new T.Vector2(bottom*.78,-.5),new T.Vector2(bottom,-.38),new T.Vector2((top+bottom)*.51,0),new T.Vector2(top,.32),new T.Vector2(top*.82,.5)],18),mat(c));m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
const jointAxis=new T.Vector3(0,1,0),jointVector=new T.Vector3();
function linkPose(m,a,b){jointVector.subVectors(a,b);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(jointAxis,jointVector.clone().normalize());m.scale.y=Math.max(.001,jointVector.length())}
function taperedVertical(p,rings,shade){let m=loft(p,rings,shade);m.rotation.x=-Math.PI/2;return m}
// Shelter keeper: jacket with lapels, face, hair, hands, boots and separate elbows/knees.
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;{let c=shadowCanvas.getContext('2d'),g=c.createRadialGradient(64,64,3,64,64,63);g.addColorStop(0,'#191a1490');g.addColorStop(.5,'#191a1455');g.addColorStop(1,'#191a1400');c.fillStyle=g;c.fillRect(0,0,128,128);}const shadowTexture=new T.CanvasTexture(shadowCanvas);const contactMaterial=new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,opacity:.6});function contactShadow(p,w,d){let m=new T.Mesh(new T.PlaneGeometry(w,d),contactMaterial);m.rotation.x=-Math.PI/2;m.position.y=.008;m.raycast=()=>{};p.add(m);return m;}
const player=new T.Group();scene.add(player);contactShadow(player,.75,.70);player.position.set(0,0,6.4);const limbs=[],humanLegs=[],humanArms=[];
const keeper=part(player,0,0,0),torso=part(keeper,0,.91,0),jacket=0x536e54,trouser=0x4b5360,skin=0xc99772,leather=0x584536;
taperedVertical(torso,[[-.06,0,.01,.01],[0,0,.19,.115],[.12,0,.19,.12],[.30,0,.235,.145],[.43,0,.24,.13],[.49,0,.13,.09],[.51,0,.01,.01]],(x,y,z)=>Math.abs(x)<.036&&y<0?0x9d8b63:jacket);
shapeBall(torso,0x354735,0,.44,.07,.126,.055,.10);shapeBall(torso,skin,0,.51,0,.075,.09,.075);
for(let q of [-1,1]){let collar=box(.075,.19,.026,0x80916a,q*.068,.38,.123,torso);collar.rotation.z=q*.28;box(.10,.095,.023,0x405a48,q*.14,.16,.135,torso);box(.10,.016,.027,0x9ca47b,q*.14,.21,.15,torso);}
box(.34,.055,.23,leather,0,-.015,0,torso);box(.065,.04,.025,0xba9d65,0,-.015,.13,torso);for(let y of [.08,.17,.26])shapeBall(torso,0xc0ad78,0,y,.145,.013,.013,.008);
const head=part(torso,0,.56,0);head.scale.set(.90,.95,.94);taperedVertical(head,[[0,0,.035,.04],[.035,-.015,.091,.077],[.10,-.005,.117,.103],[.19,0,.126,.108],[.25,.007,.106,.096],[.285,.012,.012,.012]],()=>skin);
shapeBall(head,0x493a2e,0,.225,-.022,.134,.093,.117);shapeBall(head,0x5c4936,0,.26,.026,.13,.046,.09);
for(let q of [-1,1]){shapeBall(head,skin,q*.123,.124,-.006,.026,.048,.025);shapeBall(head,0x754f3e,q*.13,.125,.006,.009,.023,.012);shapeBall(head,0xd3c4b0,q*.047,.158,.095,.019,.009,.007);shapeBall(head,0x3c4436,q*.047,.158,.103,.007,.008,.005);shapeBall(head,0x514031,q*.047,.185,.097,.034,.009,.006);}
shapeBall(head,0xd4a17b,0,.127,.106,.026,.046,.034);shapeBall(head,0x885d4e,0,.077,.086,.041,.009,.011);shapeBall(head,0x936b52,0,.045,.045,.069,.027,.059);for(let q of [-1,1]){shapeBall(head,0xc18a69,q*.073,.102,.069,.037,.030,.024);shapeBall(head,0x795442,q*.048,.153,.104,.021,.006,.003);}shapeBall(head,0xb88564,0,.061,.092,.032,.009,.011);
for(let q of [-1,1]){for(let i=0;i<5;i++){let stitch=box(.012,.012,.008,0x8c9975,q*.187,.10+i*.05,.14,torso);stitch.rotation.z=q*.2;}for(let i=0;i<4;i++){let lock=shapeBall(head,0x534332,q*(.025+i*.023),.257-i*.007,.045,.028,.022,.063);lock.rotation.z=q*.25;}}
const pack=part(torso,0,.22,-.15);shapeBall(pack,0x82714f,0,0,0,.19,.22,.102);shapeBall(pack,0x9d8a61,0,.12,-.055,.18,.09,.064);for(let q of [-1,1]){box(.045,.38,.036,0x887452,q*.17,.25,.135,torso);box(.035,.22,.04,0x66573d,q*.105,-.02,-.10,pack)}
for(let q of [-1,1]){let hip=part(keeper,q*.105,.91,0),knee=part(hip,0,-.43,0);limbs.push(hip);taperedVertical(hip,[[-.46,0,.08,.08],[-.34,0,.092,.10],[-.10,0,.112,.115],[.02,0,.10,.10]],()=>trouser);taperedVertical(knee,[[-.36,0,.055,.07],[-.24,0,.073,.075],[-.03,0,.09,.085],[.03,0,.07,.075]],()=>trouser);let foot=part(knee,0,-.36,0);shapeBall(foot,leather,0,-.015,.055,.085,.075,.145);shapeBall(foot,0x342e29,0,-.062,.062,.087,.024,.15);for(let j=0;j<3;j++)box(.085,.012,.014,0xb5a98b,0,.025,.025+j*.032,foot);humanLegs.push({hip,knee,foot});
 let shoulder=part(torso,q*.245,.385,0),elbow=part(shoulder,q*.013,-.27,0);limbs.push(shoulder);taperedVertical(shoulder,[[-.29,0,.059,.067],[-.19,0,.079,.081],[-.03,0,.093,.092],[.04,0,.05,.06]],()=>jacket);taperedVertical(elbow,[[-.24,0,.049,.054],[-.15,0,.062,.065],[0,0,.065,.067]],()=>jacket);shapeBall(elbow,0x40533e,0,-.23,0,.058,.035,.058);shapeBall(elbow,skin,0,-.302,.008,.047,.077,.036);shapeBall(elbow,skin,-q*.038,-.276,.025,.019,.045,.021);humanArms.push({shoulder,elbow,q});}
for(let q of [-1,1]){for(let k=0;k<5;k++){let fold=shapeBall(torso,0x61795b,q*(.13+k*.011),.095+k*.025,.116,.026,.008,.012);fold.rotation.z=q*.5;}let arm=humanArms[q===-1?0:1].elbow;for(let k=0;k<4;k++)shapeBall(arm,skin,(k-1.5)*.017,-.341,.021,.010,.030,.013);}let humanLast=new T.Vector3(0,0,6.4),humanSpeed=0,humanPhase=0,careBlend=0;
function humanPose(dt,ms,walking){let v=dt>0?Math.hypot(player.position.x-humanLast.x,player.position.z-humanLast.z)/dt:0;humanLast.copy(player.position);humanSpeed+=(Math.min(3.2,v)-humanSpeed)*(1-Math.exp(-dt*12));let power=Math.min(1,humanSpeed/3.15);humanPhase+=humanSpeed*4.05*dt;let t=ms/1000;let seated=!!visit,care=playerAction&&playerAction.until>ms,crouchTarget=care?1:0;careBlend+=(crouchTarget-careBlend)*(1-Math.exp(-dt*(care?8:5)));let crouch=careBlend*(playerAction?.k==='vet'?.55:1);keeper.position.y=seated?.02:-.16*crouch+.025*power*Math.sin(humanPhase*2);torso.rotation.z=.035*power*Math.sin(humanPhase);torso.rotation.y=.065*power*Math.cos(humanPhase);head.rotation.y=.10*Math.sin(t*.8);head.rotation.x=.025*Math.sin(t*1.7)+(care?.17:0);head.rotation.z=.014*Math.sin(t*1.4);torso.scale.y=1+.008*Math.sin(t*2.4);for(let i=0;i<2;i++){let {hip,knee,foot}=humanLegs[i],p=humanPhase+i*Math.PI;let flex=Math.sin(p);hip.rotation.x=seated?-1.35:power*.54*flex-.48*crouch;knee.rotation.x=seated?1.38:power*.70*Math.max(0,-Math.cos(p))+.83*crouch;foot.rotation.x=seated?-.15:-knee.rotation.x*.56-hip.rotation.x*.28;let {shoulder,elbow,q}=humanArms[i];shoulder.rotation.z=q*(.10+.035*Math.sin(t*1.4));shoulder.rotation.x=seated?-.56:crouch>.02?(-.24-.67*crouch+(i===0?.07:.15)*crouch*Math.sin(t*9+i)):-power*.42*flex;elbow.rotation.x=seated?-.6:crouch>.02?(-.16-.58*crouch-.11*crouch*Math.sin(t*9+i)):-.16-.38*power*Math.max(0,flex);}if(fetchSession?.phase==='throw'){const pose=throwGesture(fetchSession.elapsed),arm=humanArms[1];arm.shoulder.rotation.x=pose.shoulder;arm.elbow.rotation.x=pose.elbow;torso.rotation.y=pose.twist;}}

let angle=-Math.PI/4,targetAngle=-Math.PI/4,dist=15,targetDist=15;let follow=new T.Vector3().copy(player.position);function view(){const h=dist*.48,aspect=host.clientWidth/Math.max(1,host.clientHeight);cam.left=-h*aspect;cam.right=h*aspect;cam.top=h;cam.bottom=-h;cam.updateProjectionMatrix();cam.position.set(follow.x+Math.sin(angle)*28,25,follow.z+Math.cos(angle)*28);cam.lookAt(follow.x,dist<6?.85:.4,follow.z)}view();
const joy=E('joystick'),stick=E('stick');let joyId=null,jx=0,jy=0,originX=0,originY=0,joyRadius=40,mx=0,my=0;const keys=new Set();
function analog(x,y,r){const l=Math.hypot(x,y),m=Math.min(1,l/r),dead=.10;const power=m<=dead?0:(m-dead)/(1-dead);return l?{x:x/l*power,y:y/l*power,visualX:x/l*Math.min(l,r),visualY:y/l*Math.min(l,r)}:{x:0,y:0,visualX:0,visualY:0}}
function joyMove(e){const v=analog(e.clientX-originX,e.clientY-originY,joyRadius);jx=v.x;jy=v.y;stick.style.transform='translate3d('+v.visualX+'px,'+v.visualY+'px,0)'}
function resetJoy(){const id=joyId;joyId=null;jx=jy=mx=my=0;stick.style.transform='translate3d(0,0,0)';if(id!==null&&joy.hasPointerCapture(id))try{joy.releasePointerCapture(id)}catch{}}
joy.addEventListener('pointerdown',e=>{if(joyId!==null||!E('panel').hidden)return;e.preventDefault();joyId=e.pointerId;originX=e.clientX;originY=e.clientY;joyRadius=Math.max(26,joy.clientWidth*.34);try{joy.setPointerCapture(joyId)}catch{}joyMove(e)},{passive:false});
window.addEventListener('pointermove',e=>{if(e.pointerId===joyId){e.preventDefault();joyMove(e)}},{passive:false});function joyEnd(e){if(e.pointerId===joyId)resetJoy()}for(const k of ['pointerup','pointercancel'])window.addEventListener(k,joyEnd);joy.addEventListener('lostpointercapture',joyEnd);
for(const el of [joy,E('world')])el.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('selectstart',e=>{if(E('world').contains(e.target))e.preventDefault()});
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(e.key)){e.preventDefault();keys.add(e.key)}});addEventListener('keyup',e=>keys.delete(e.key));function resetInput(){keys.clear();resetJoy();start=null}addEventListener('blur',resetInput);document.addEventListener('paws-menu',resetInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput()});new MutationObserver(()=>{if(!E('panel').hidden)resetInput()}).observe(E('panel'),{attributes:true,attributeFilter:['hidden']});
function blocked(x,z){return x< -13.5||x>13.5||z< -11.5||z>11.5||obstacles.some(o=>x>o[0]&&x<o[1]&&z>o[2]&&z<o[3])}
let sizeDirty=true,lastW=0,lastH=0,contextLost=false;
function resize(){let w=host.clientWidth,h=host.clientHeight;if(w<2||h<2)return false;if(sizeDirty||w!==lastW||h!==lastH){sizeDirty=false;if(w!==lastW||h!==lastH){r.setSize(w,h,false);r.domElement.style.width="100%";r.domElement.style.height="100%";cam.aspect=w/h;cam.updateProjectionMatrix();lastW=w;lastH=h}}return true}
new ResizeObserver(()=>{sizeDirty=true}).observe(host);addEventListener('resize',()=>{sizeDirty=true});window.visualViewport?.addEventListener('resize',()=>{sizeDirty=true});resize();
r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;E('hint').textContent=tr('Przywracanie grafiki…');resetInput()});
r.domElement.addEventListener('webglcontextrestored',()=>{contextLost=false;sizeDirty=true;E('hint').textContent=tr('Joystick: chodzenie · przeciągnij świat: obrót kamery')});
const models=new Map();
// Seven breed-specific body/head silhouettes and original coat patterns.
const breedArt=[
 {size:.65,body:.91,width:.88,leg:.78,head:1.04,snout:.69,ear:'prick',hair:'long',tail:'high'},
 {size:1,body:1,width:.97,leg:1,head:1,snout:1,ear:'half',hair:'short',tail:'curve'},
 {size:1.17,body:1.07,width:1.14,leg:1.08,head:1.04,snout:1.08,ear:'drop',hair:'short',tail:'straight'},
 {size:.82,body:.94,width:.88,leg:.86,head:.98,snout:.88,ear:'half',hair:'rough',tail:'high'},
 {size:1.05,body:1.09,width:.98,leg:1.02,head:.94,snout:1.14,ear:'drop',hair:'short',tail:'straight'},
 {size:.91,body:1.04,width:1.02,leg:.78,head:1.03,snout:.92,ear:'long',hair:'rough',tail:'curve'},
 {size:1.2,body:1.09,width:.98,leg:1.14,head:1.07,snout:1.15,ear:'prick',hair:'thick',tail:'curve'}];
function build(d){const spec=breedArt[d.p]||breedArt[1],isScooby=d.id===-1,york=d.p===0,husky=d.p===6,p=profiles[d.p]||profiles[1],g=new T.Group();scene.add(g);g.scale.setScalar(isScooby?.64:spec.size);contactShadow(g,.85,1.42);let dark=isScooby?0x444650:york?0x524f50:p[2],light=isScooby?0xbf905c:p[3],chest=husky?0xf0e9d8:light,baseH=.59+(spec.leg-1)*.39,B=spec.body,W=spec.width;
 const coat=(x,y,z,a,u)=>{let c=new T.Color(dark),l=new T.Color(chest);let f=Math.max(0,Math.min(1,(-y-.015+.016*Math.sin(z*16+x*18))/.14));if(husky)f=Math.max(f,Math.max(0,Math.min(1,(.11-y+Math.abs(x)*.20)/.20)));if(d.p===1&&z<-.20)c.lerp(new T.Color(0x9f653d),Math.min(1,(-z-.20)*3));return c.lerp(l,f);};
 const body=part(g,0,baseH,0);loft(body,[[-.65*B,0,.015,.025],[-.58*B,-.015,.16*W,.18],[-.39*B,.018,.231*W,.225],[-.12*B,.036,.205*W,.187],[.18*B,.032,.255*W,.277],[.39*B,.05,.205*W,.255],[.52*B,.09,.08,.13],[.56*B,.10,.01,.015]],coat,32);
 const neck=part(body,0,.08,.32*B);let nm=loft(neck,[[-.16,-.02,.16,.14],[0,.06,.22*W,.22],[.12,.19,.18*W,.23],[.25,.32,.13*W,.14],[.30,.35,.035,.05]],(x,y,z)=>y<.12&&z>.04?chest:dark);nm.rotation.x=-.04;
 const skull=part(body,0,.32,.49*B);skull.scale.setScalar(spec.head);const face=(x,y,z)=>husky?(y<.045||Math.abs(x)<.065&&z>.03?chest:dark):york?light:(d.p===5&&Math.abs(x)<.038?light:dark);
 loft(skull,[[-.22,0,.01,.01],[-.15,.016,.16,.16],[-.035,.035,.205,.20],[.10,.01,.18,.17],[.17,-.045,.123,.107],[.21,-.055,.045,.05]],face,28);
 const sn=spec.snout;loft(skull,[[.09,-.058,.10,.09],[.16,-.065,.13,.10],[.26*sn+.08,-.085,.10,.07],[.33*sn+.08,-.085,.075,.055],[.36*sn+.08,-.083,.015,.015]],(x,y,z)=>d.senior?0xd3c6b7:husky||york?light:chest,24);
 const noseZ=.34*sn+.08;shapeBall(skull,0x282522,0,-.062,noseZ,.078,.047,.045);shapeBall(skull,0x514b44,-.022,-.04,noseZ+.028,.021,.007,.008);for(let q of [-1,1]){shapeBall(skull,0x141312,q*.037,-.068,noseZ+.035,.018,.011,.008);shapeBall(skull,york?light:chest,q*.069,-.092,.17+.075*sn,.068,.052,.11*sn);}
 const jaw=part(skull,0,-.10,.14);shapeBall(jaw,0x554036,0,-.018,.11*sn,.09,.039,.14*sn);shapeBall(jaw,d.senior?0xc7bba9:light,0,-.039,.105*sn,.087,.038,.12*sn);
 const tongue=shapeBall(jaw,0xc97579,0,-.013,.19*sn,.039,.012,.07);tongue.visible=false;
 const eyes=[],ears=[];for(let q of [-1,1]){let eye=part(skull,q*.137,.060,.122);eye.rotation.y=q*.68;eye.scale.setScalar(.91);shapeBall(eye,0x362a23,0,0,0,.045,.035,.031);let iris=shapeBall(eye,husky?0x8db6ce:0x80552f,0,-.002,.027,.023,.024,.010);shapeBall(eye,0x171719,0,-.002,.037,.013,.019,.006);shapeBall(eye,0xf5ebd7,-.009,.013,.041,.005,.005,.003);eyes.push(eye);let brow=shapeBall(skull,light,q*.13,.117,.135,.062,.022,.04);brow.rotation.z=q*.18;
 let e=part(skull,q*.155,.125,-.045);let upright=spec.ear==='prick',long=spec.ear==='long',drop=spec.ear==='drop'||long,hh=upright?.29:long?.35:drop?.24:.21;
 let ear=loft(e,[[0,0,.074,.046],[hh*.24,.012,.097,.038],[hh*.55,.025,upright?.061:.090,.025],[hh*.83,.038,upright?.028:.062,.016],[hh,.047,.004,.004]],(x,y,z)=>new T.Color(york?light:dark).multiplyScalar(.87+.16*z/hh),22);ear.rotation.x=upright?-Math.PI/2:Math.PI/2;let inside=shapeBall(e,york?0x8c6151:0x87635b,0,(upright?1:-1)*hh*.46,.036,.045,hh*.27,.009);e.rotation.z=q*(upright?-.20:drop?.35:-.72);ears.push({e,z:e.rotation.z});}
 // Fur clumps: sculpted tapered strokes, attached to the head/body and moving with them.
 if(spec.hair!=='short'||isScooby){let seed=21;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);function fur(parent,count,headF){let geo=new T.SphereGeometry(1,8,6),m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:1}),count),o=new T.Object3D();for(let i=0;i<count;i++){let q=i%2?1:-1,z=headF?-.04+rand()*.28:-.52*B+rand()*.94*B,y=headF?.13-rand()*.25:.12-rand()*.31,x=q*(headF?.12+rand()*.055:.17*W+rand()*.065);o.position.set(x,y,z);let long=york||isScooby;o.scale.set(.012+rand()*.015,(long?.105:.046)+rand()*.055,.017+rand()*.025);o.rotation.set(-.35+rand()*.35,0,q*(.28+rand()*.5));o.updateMatrix();m.setMatrixAt(i,o.matrix);let c=new T.Color(headF?light:dark);c.multiplyScalar(.72+rand()*.53);m.setColorAt(i,c);}m.instanceMatrix.needsUpdate=true;m.castShadow=false;parent.add(m)}fur(body,york?330:145,false);fur(skull,york?160:90,true);if(york||isScooby){const beard=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({roughness:.95}),100),o=new T.Object3D();for(let i=0;i<100;i++){let q=i%2?1:-1;let z=.10+rand()*.16;o.position.set(q*(.074+rand()*.048),-.095-rand()*.052,z);o.scale.set(.012+rand()*.009,.046+rand()*.048,.013+rand()*.012);o.rotation.set(-.35-rand()*.25,0,q*(.10+rand()*.25));o.updateMatrix();beard.setMatrixAt(i,o.matrix);beard.setColorAt(i,new T.Color(light).multiplyScalar(.78+rand()*.32));}skull.add(beard);}}
 const legs=[],legRigs=[];for(let z of [-1,1])for(let q of [-1,1]){let hip=part(g,q*.175*W,baseH-.03,z<0?-.40*B:.30*B),upper=linkMesh(hip,dark,z<0?.132:.101,.063),lower=linkMesh(hip,light,.065,.044),paw=shapeBall(hip,light,0,-.50,.02,.086,.049,.112),kn=shapeBall(hip,light,0,-.25,0,.063,.071,.061);for(let a of [-1,0,1]){shapeBall(paw,light,a*.31,-.13,.68,.27,.54,.32);shapeBall(paw,0x54463b,a*.31,-.24,.94,.085,.12,.12);}legs.push(hip);legRigs.push({hip,upper,lower,paw,kn,z,q});}
 const tail=part(body,0,.15,-.55*B),tailB=part(tail,0,.08,-.18),tailC=part(tailB,0,.09,-.17);let thick=husky?.096:york?.06:.058;for(let [obj,len,rad] of [[tail,.20,thick],[tailB,.20,thick*.78],[tailC,.16,thick*.55]])loft(obj,[[-len,.075,.002,.003],[-len*.82,.065,rad*.58,rad*.66],[-len*.4,.04,rad,rad],[0,0,rad*.78,rad*.78]],()=>dark,14);tail.rotation.x=spec.tail==='straight'?.10:.65;
 const collar=new T.Mesh(new T.TorusGeometry(.164*W,.024,10,28),mat(isScooby?0x338c82:0xa65740));collar.rotation.x=Math.PI/2-.38;collar.position.set(0,.20,.43*B);body.add(collar);shapeBall(body,0xcba85e,0,.105,.58*B,.040,.053,.013);
 g.traverse(o=>o.userData.id=d.id);return {g,body,neck,skull,jaw,tongue,eyes,ears,legs,legRigs,tail,tailB,tailC,spec,dark,light,breed:d.p,senior:!!d.senior,phase:d.id*1.8,bounce:0,action:null,until:0,rig:null,baseH,pace:0,velocity:0,previous:null,visualRest:0,poseReady:false};
}
const lerpBreath=rest=>.006+.006*rest;
// Actual movement drives a diagonal quadruped gait; resting/feeding are continuous blended poses.
function animateRig(m,d,dt,ms,rest=0){
 let t=ms*.001,g=m.g,active=m.action&&m.until>ms,eat=active&&['feed','water'].includes(m.action)&&m.bowl&&m.atBowl,
     pet=!!(active&&m.action==='pet'||d.id===-1&&m.bounce>ms),near=Math.hypot(player.position.x-g.position.x,player.position.z-g.position.z)<2.2;
 let measured=0;if(m.previous&&dt>0)measured=Math.hypot(g.position.x-m.previous.x,g.position.z-m.previous.z)/dt;
 if(!m.previous)m.previous=g.position.clone();m.previous.copy(g.position);
 m.velocity+=(Math.min(4,measured)-m.velocity)*(1-Math.exp(-dt*12));
 const speed=m.velocity/g.scale.x,baseGait=gaitProfile(speed),profile={...baseGait,power:baseGait.power*((eat||pet)?.18:1)};
 const gait=profile.power,run=profile.trot;
 m.pace=advanceGait(m.pace,Math.min(4,measured)*dt,g.scale.x,profile);
 const emotion=m.expression=blendReaction(m.expression,reactionTarget({activity:m.activity,trust:pet?(m.careTrust??d.trust):d.trust,pet,quiet:!!m.quietPose,
   fetchPhase:d.id===-1?(fetchSession?.phase||'idle'):'idle',resting:m.visualRest,moving:speed}),dt);
 let goalRest=m.quietPose?.rest ?? rest;if(d.id===-1&&!active&&speed<.08){m.idleTime=(m.idleTime||0)+dt;if(m.idleTime>4)goalRest=.66;}else m.idleTime=0;if(speed>.35)goalRest=0;m.visualRest+=(goalRest-m.visualRest)*(1-Math.exp(-dt*3.4));let sleep=m.visualRest>.75&&!active,stretch=!active&&gait<.15&&rest<.5?Math.pow(Math.max(0,Math.sin(t*.20+m.phase)),18):0;let lie=Math.max(0,Math.min(1,(m.visualRest-.7)/.3)),sit=Math.max(0,Math.min(1,m.visualRest/.7))*(1-lie),down=sit*.13+lie*.30+stretch*.09;down=Math.max(down,eat?.13:0);down+=.045*emotion.caution+.045*emotion.bow;let br=lerpBreath(m.visualRest)*Math.sin(t*(m.visualRest>.75?1.4:2.8)+m.phase);m.body.position.y=m.baseH-down+br+(.014+.014*run)*gait*Math.sin(m.pace*2);m.body.rotation.z=.022*gait*Math.sin(m.pace);m.body.rotation.x=.025*gait*Math.cos(m.pace)-sit*.12+stretch*.12+.14*emotion.bow;
 // Face follows the keeper during care, noses lower to bowls, irregular blinking and ear twitches.
 let look=Math.atan2(player.position.x-g.position.x,player.position.z-g.position.z)-g.rotation.y;look=Math.atan2(Math.sin(look),Math.cos(look));let wantYaw=near&&!eat&&gait<.45?Math.max(-.65,Math.min(.65,look)):.11*Math.sin(t*.75+m.phase);m.skull.rotation.y+=(wantYaw-m.skull.rotation.y)*(1-Math.exp(-dt*5));let sniff=!active&&gait<.25&&rest<.5?(m.activity==='sniff'?.36+.13*Math.sin(t*5+m.phase):!near?Math.pow(Math.max(0,Math.sin(t*.51+m.phase)),8)*.48:0):0;let wantPitch=eat?.96:rest>.5?.24:pet?-.17:sniff+.035*Math.sin(t*2.7+m.phase)+.045*gait*Math.sin(m.pace);if(m.quietPose){
   wantPitch=.28-.56*m.quietPose.watch;
   m.skull.rotation.y+=(Math.max(-.75,Math.min(.75,look))-m.skull.rotation.y)*(1-Math.exp(-dt*9))*m.quietPose.watch;
 }
 wantPitch += .18*emotion.caution-.18*emotion.joy-.32*(m.greeting||0);m.skull.rotation.x+=(wantPitch-m.skull.rotation.x)*(1-Math.exp(-dt*7));m.skull.rotation.z=(.065*emotion.joy-.035*emotion.caution)*Math.sin(t*2.1+m.phase);m.neck.rotation.x+=( (eat?.34:0)-m.neck.rotation.x)*(1-Math.exp(-dt*6));m.skull.position.y+=(.32-(eat?.17:0)-m.skull.position.y)*(1-Math.exp(-dt*7));m.jaw.rotation.x=eat?.12+.11*Math.sin(t*12):gait>.65?.12+.025*Math.sin(t*5):.015;m.tongue.visible=!eat&&gait>.65;
 let blink=sleep?.98:Math.pow(Math.max(0,Math.cos(t*1.35+m.phase)),85);for(let e of m.eyes)e.scale.y=1-.93*blink;for(let {e,z} of m.ears){e.rotation.z=z+.045*Math.sin(t*3+m.phase+z)+.045*gait*Math.sin(m.pace+z);e.rotation.x=.035*Math.sin(t*5+m.phase)-.24*emotion.caution+.07*emotion.joy;e.rotation.z+=Math.sign(z||1)*(-.09*emotion.caution+.055*emotion.joy);if(m.quietPose){e.rotation.z+=Math.sign(z||1)*.18*m.quietPose.relax;e.rotation.x-=.20*m.quietPose.watch*(1-m.quietPose.relax);}}
 for(let j=0;j<m.legRigs.length;j++){let l=m.legRigs[j];
   const paw=pawCycle(m.pace,profile,l.z>0,l.q);
   let stepZ=paw.step,lift=paw.lift,tilt=paw.tilt;let hipY=m.body.position.y-.035;l.hip.position.y=hipY;l.hip.rotation.set(0,0,0);let floor=.058-hipY+lift;let back=l.z<0,extend=back?-.10*sit-.14*lie:.05*sit+.25*lie+.22*stretch;let bend=(back?-.11:.07)+(back?-.10:.08)*lift/.175+(back?-.17:.12)*sit+(back?-.12:.12)*lie;let a=new T.Vector3(),b=new T.Vector3(0,floor*(back?.47:.54),bend+stepZ*.35+extend*.35),c=new T.Vector3(0,floor,stepZ+.025+extend);linkPose(l.upper,a,b);linkPose(l.lower,b,c);l.kn.position.copy(b);l.paw.position.copy(c);l.paw.rotation.x=tilt;poseSkin(l,a,b,c,tilt);}

 let happy=pet?1:m.social?.83:near?(d.trust===undefined?.75:Math.max(.18,d.trust/100)):.25;if((d.personality===2&&d.trust<50)||m.activity==='retreat')happy*=.4;if(m.activity==='play')happy=Math.max(happy,.72);happy=Math.max(0,Math.min(1,happy+.25*emotion.joy-.35*emotion.caution));if(sleep)happy*=.13;let wag=(.12+.40*happy)*Math.sin(t*(5+happy*5)+m.phase);wag *= 1 + .55*(m.greeting || 0);m.tail.rotation.y=wag;m.tail.rotation.x=(m.spec.tail==='straight'?.08:.60)+.12*Math.sin(t*2)-.58*emotion.caution+.14*emotion.joy;m.tailB.rotation.y=wag*.65;m.tailB.rotation.x=m.spec.tail==='curve'?.35:.11;m.tailC.rotation.y=wag*.4;m.tailC.rotation.x=.12;g.rotation.x=0;g.position.y=pet&&m.bounce>ms?.025*emotion.joy*Math.max(0,Math.sin(t*10)):0;
}

let fetchSession=null;
const scooby=build({id:-1,p:0,senior:false});scooby.g.position.set(1,0,7.3);
petScooby=()=>{
  if(fetchSession){say(storyText('Scooby bawi się piłką.','Scooby is playing fetch.'));return;}
  if(Math.hypot(scooby.g.position.x-player.position.x,scooby.g.position.z-player.position.z)>2.5){say('Scooby jest w pobliżu. Podejdź do niego.');return;}
  const now=performance.now();scooby.bounce=now+900;scooby.action='pet';scooby.until=now+2200;scooby.careTrust=100;
  playerAction={k:'pet',id:-1,until:now+1500};say('Scooby cieszy się Twoją obecnością. ♥');document.dispatchEvent(new Event('paws-scooby'));
};
// Optional construction stays outside the baked scenery and collision set.
function construction(build){
  let active=false,objects=null,walls=[],doors=[];
  return enabled=>{
    if(enabled===active)return;
    if(enabled){
      if(!objects){
        const first=scene.children.length,obs=obstacles.length,gate=gates.length;
        build();
        objects=scene.children.slice(first);walls=obstacles.splice(obs);doors=gates.splice(gate);
      }else for(const o of objects)scene.add(o);
      obstacles.push(...walls);gates.push(...doors);
    }else{
      for(const o of objects)scene.remove(o);
      for(const wall of walls){const i=obstacles.indexOf(wall);if(i>=0)obstacles.splice(i,1);}
      for(const door of doors){const i=gates.indexOf(door);if(i>=0)gates.splice(i,1);}
    }
    active=enabled;
    r.shadowMap.needsUpdate=true;
  };
}
const expansion=construction(()=>{
  fence(0,-6,5.4,5.5);house(0,-7.6,2,1.6,1.25,0xd7b082);
  kennelStation(0,-6.8,'north');
  sign('4',0,-3.22,1.52).scale.set(.38,.75,1);
  for(let i=6;i<8;i++){
    const x=-3+(i-6)*2.75,z=9.4;
    box(2.5,.045,2.0,0xd6c29a,x,.023,z);
    gardenStation(i,x,z);
  }
});
// Upgraded cushions are placed over the existing beds without blocking dog paths.
function upgradedBed(x,z) {
  box(1.16,.13,.69,0x467c78,x,.23,z);
  ball(.34,0xb6d8d1,x,.34,z,scene,1.42,.25,.85);
  box(.24,.03,.20,0xe9d2a4,x+.39,.315,z+.20);
}
const improvedBeds=construction(()=>{
  for(const x of [-6,0,6])upgradedBed(x-1.55,.10);
  for(let i=0;i<6;i++)upgradedBed(3.2+(i%3)*3.3-.69,7.8+Math.floor(i/3)*1.9+.51);
});
const improvedExpansionBeds=construction(()=>{
  upgradedBed(-1.55,-6.7);
  for(let i=6;i<8;i++)upgradedBed(-3+(i-6)*2.75-.69,9.91);
});
// Low, visual enrichment obstacles occupy a dedicated area away from the kennels.
const enrichmentYard=construction(()=>{
  const x=-9.5,z=7.65;
  box(3.4,.045,2.4,0xdac6a0,x,.024,z);
  const ramp=box(1.08,.12,.65,0x9b7752,x-.72,.37,z);ramp.rotation.z=.27;
  box(.73,.14,.65,0x75988c,x+.15,.48,z);
  const down=box(.95,.12,.65,0x9b7752,x+.91,.37,z);down.rotation.z=-.29;
  for(const xx of [x-.1,x+.38])box(.13,.5,.5,0xa58c65,xx,.25,z);
  obstacles.push([x-1.35,x+1.45,z-.4,z+.4]);
  for(let i=0;i<3;i++){const xx=x-.95+i*.94;box(.075,.6,.075,0x547c77,xx,.3,z+.86);ball(.09,0xefbf63,xx,.61,z+.86);}
  sign('PLAY',x,z-1.05,1.08).scale.set(.65,.65,1);
});
function syncConstruction(){
  const built=PawsShelter.has(s,'expansion');
  expansion(built);
  const beds=PawsShelter.has(s,'beds'),yard=PawsShelter.has(s,'yard');
  improvedBeds(beds);improvedExpansionBeds(beds&&built);enrichmentYard(yard);
  document.documentElement.dataset.comfortBeds=beds?'built':'unbuilt';
  document.documentElement.dataset.enrichmentYard=yard?'built':'unbuilt';
  document.documentElement.dataset.kennelExpansion=built?'built':'unbuilt';
}
document.addEventListener('update',syncConstruction);
syncConstruction();
let ring=mesh(new T.RingGeometry(.56,.73,32),0xffe184,0,.06,0);ring.material.side=T.DoubleSide;ring.rotation.x=-Math.PI/2;function sync(){for(let [id,m] of models)if(!s.dogs.some(d=>d.id===id&&d.p===m.breed&&!!d.senior===m.senior)){scene.remove(m.g);if(m.rig){m.rig.mixer.stopAllAction();m.rig.mixer.uncacheRoot(m.rig.obj);m.g.remove(m.rig.holder)}m.g.traverse(o=>{if(o.isMesh){o.geometry.dispose()}});models.delete(id)}for(let d of s.dogs)if(!models.has(d.id))models.set(d.id,build(d))}document.addEventListener('update',sync);let playerAction=null;document.addEventListener('care',e=>{let m=models.get(e.detail.id);if(!m)return;let now=performance.now(),k=e.detail.k;m.action=k;m.started=now;m.careTrust=e.detail.trustBefore;m.atBowl=false;m.bowl=null;const bowlCare=k==='feed'||k==='water';m.until=now+(bowlCare?6500:2600);playerAction={k,until:now+1800,id:e.detail.id};if(k==='feed'||k==='water'){let d=s.dogs.find(d=>d.id===e.detail.id),b=d&&bowls.get(spot(d).key+':'+(k==='water'?1:0));if(b){b.content.visible=true;b.group.visible=k==='feed';m.bowl=b;const token=b.careToken=(b.careToken||0)+1;setTimeout(()=>{if(b.careToken===token){b.content.visible=false;b.group.visible=false}},6600)}}else if(visit?.id!==m.g.userData.id)m.bounce=now+700;if(soundOn)chime(k==='water'?440:570,.07)});sync();let start=null,ray=new T.Raycaster();const canvas=r.domElement;canvas.addEventListener('pointerdown',e=>{if(start)return;e.preventDefault();start={x:e.clientX,y:e.clientY,a:targetAngle,id:e.pointerId,dragged:false};try{canvas.setPointerCapture(e.pointerId)}catch{}});canvas.addEventListener('pointermove',e=>{if(start&&e.pointerId===start.id){if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>7)start.dragged=true;if(start.dragged){e.preventDefault();targetAngle=start.a-(e.clientX-start.x)*.005}}});for(let ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(start?.id===e.pointerId)start=null});canvas.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;if(!start.dragged&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<8){let b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),cam);let hit=ray.intersectObjects([...models.values()].map(m=>m.g),true).find(hit=>{let obj=hit.object;while(obj){if(!obj.visible)return false;obj=obj.parent}return true});if(hit){let id=hit.object.userData.id;select(id);if(canCare(id)){E('panel').hidden=false;E('dogCard').scrollIntoView({block:'start'})}else say('Podejdź do wybranego psa.')} }start=null});E('left').onclick=()=>{targetAngle-=.35};E('right').onclick=()=>{targetAngle+=.35};E('zoom').onclick=()=>{targetDist=targetDist===15?8:targetDist===8?4.7:targetDist===4.7?23:15};E('resetView').onclick=()=>{resetInput();angle=targetAngle=-Math.PI/4;dist=targetDist=15;follow.copy(player.position);view();say('Widok kamery przywrócony.')};E('hint').textContent=tr('Joystick: chodzenie · przeciągnij świat: obrót kamery');
canCare=id=>{let m=models.get(id);return !!m&&Math.hypot(m.g.position.x-player.position.x,m.g.position.z-player.position.z)<2.25};let nearest=null;let soundOn=false, audio=null;function chime(freq,duration){if(!audio||audio.state!=='running')return;let osc=audio.createOscillator(),g=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(freq,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(freq*1.22,audio.currentTime+duration);g.gain.setValueAtTime(.001,audio.currentTime);g.gain.exponentialRampToValueAtTime(.035,audio.currentTime+.02);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(g);g.connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration+.01)}let birds=0;E('sound').onclick=async()=>{try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(!soundOn){await audio.resume();soundOn=true;chime(1100,.15)}else{soundOn=false;await audio.suspend()}E('sound').textContent=soundOn?'🔊':'🔇'}catch{say('Dźwięk jest niedostępny.')}};let evening=false,lightMode=0;try{lightMode=Math.max(0,Math.min(2,Number(localStorage.getItem('paws-preview-1.40-light-mode'))||0));}catch{}
let weatherMode=0;try{weatherMode=Math.max(0,Math.min(2,Number(localStorage.getItem('paws-preview-1.40-weather-mode'))||0));}catch{}
const dayBg=new T.Color(0xcfd7c9),eveBg=new T.Color(0x9fa3ca),fogDay=new T.Color(0xb4b8a8),fogEve=new T.Color(0x98a0bc),sunDay=new T.Color(0xffe3c2),sunEve=new T.Color(0xffb37d);
const lampPoints=[];function warmLamp(x,y,z,power=.45,dist=5.5){const l=new T.PointLight(0xffd88a,power,dist,2);l.position.set(x,y,z);l.castShadow=false;scene.add(l);lampPoints.push(l);return l;}
[[-7.55,1.68,-4.0],[-4.45,1.68,-4.0],[4.45,1.68,-4.0],[7.55,1.68,-4.0],[-6,1.9,-4.02],[6,1.9,-4.02],[-5.2,.95,4.35],[-.2,.95,4.35],[4.8,.95,4.35]].forEach((p,i)=>warmLamp(p[0],p[1],p[2],i<6?.60:.35,i<6?6.2:4.5));
const rainCount=900,rainPos=new Float32Array(rainCount*3),rainSpeed=new Float32Array(rainCount);for(let i=0;i<rainCount;i++){rainPos[i*3]=(Math.random()-.5)*40;rainPos[i*3+1]=Math.random()*12+1;rainPos[i*3+2]=(Math.random()-.5)*34;rainSpeed[i]=8+Math.random()*6;}const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3));const rainMat=new T.PointsMaterial({color:0xcfd8ea,size:.10,transparent:true,opacity:.65,depthWrite:false});const rain=new T.Points(rainGeo,rainMat);scene.add(rain);
let skyKey="";const rainSky=new T.Color(0x8792a1),rainFog=new T.Color(0x97a1af);let lightClock=0,lightAmount=lightMode===1?1:0,weatherClock=0,weatherBlend=weatherMode===1?1:0;
function applyAtmosphere(dt){lightClock+=dt;weatherClock+=dt;const target=lightMode===0?0:lightMode===1?1:(1-Math.cos(lightClock*Math.PI/95))*.5;lightAmount+=(target-lightAmount)*(1-Math.exp(-dt*2.4));const weatherTarget=weatherMode===0?0:weatherMode===1?1:(1-Math.cos(weatherClock*Math.PI/120))*.5;weatherBlend+=(weatherTarget-weatherBlend)*(1-Math.exp(-dt*1.5));const f=lightAmount,w=weatherBlend;scene.background.copy(dayBg).lerp(eveBg,f);scene.background.lerp(rainSky,w*.18);scene.fog.color.copy(fogDay).lerp(fogEve,f).lerp(rainFog,w*.22);sun.color.copy(sunDay).lerp(sunEve,f);sun.intensity=(1.95-.74*f)*(1-.24*w);sun.position.set(-10-2*f,15-9*f,9);const nextSky=(f>.55?'eve':'day')+':'+Math.round(w*8);if(nextSky!==skyKey){skyKey=nextSky;paintSky(f>.55?'#d9a992':'#f6e7c7',f>.55?'#a1a9cf':'#dfe8d1',f>.55?'#7d8ab1':'#a3bcad',f>.55?'#56667f':'#88a08f',.06+.08*Math.round(w*8)/8);skyTex.needsUpdate=true;}art119.windowGlow(f);evening=f>.55;lampPoints.forEach((l,i)=>{const targetPower=((evening?1:0)+w*.75)*(i<6?.60:.35);l.intensity+=(targetPower-l.intensity)*(1-Math.exp(-dt*4));});rain.visible=w>.05;if(rain.visible)rain.material.opacity=.25+.45*w;}
function labelLight(){E('lightMode').textContent=['☀️','🌅','🕒'][lightMode];E('lightMode').title=['Day / Dzień','Evening / Wieczór','Auto'][lightMode];}
function labelWeather(){const el=E('weatherMode');if(!el)return;el.textContent=['🌤️','🌧️','🍃'][weatherMode];el.title=['Clear / Bezchmurnie','Rain / Deszcz','Auto / Zmienna pogoda'][weatherMode];}
E('lightMode').onclick=()=>{lightMode=(lightMode+1)%3;try{localStorage.setItem('paws-preview-1.40-light-mode',String(lightMode))}catch{}labelLight()};const weatherBtn=E('weatherMode');if(weatherBtn)weatherBtn.onclick=()=>{weatherMode=(weatherMode+1)%3;try{localStorage.setItem('paws-preview-1.40-weather-mode',String(weatherMode))}catch{}labelWeather()};labelLight();labelWeather();applyAtmosphere(0);
const strip=E('careStrip');strip.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(nearest===null)return;selected=nearest;care(b.dataset.care)});let quickState='';function updateQuick(n){let d=n,show=!!d&&E('panel').hidden;if(!show){strip.hidden=true;quickState='';return}let v=[d.id,s.time,s.money,PawsManagement.stock(s),d.food,d.water,d.clean,d.trust,d.health,d.comfort,d.vet].join(':');if(v===quickState&&!strip.hidden)return;quickState=v;strip.hidden=false;E('careTitle').textContent=name(d)+' · '+tr('Opieka');E('quickComfort').hidden=!special(d);strip.querySelectorAll('button').forEach(b=>{let k=b.dataset.care,a=acts[k];if(k==='pet')b.textContent=isBruno(d)?storyText('🪑 Posiedź obok','🪑 Sit nearby'):tr('♥ Głaskaj');if(k==='feed')b.textContent=feedLabel();b.disabled=s.time<1||!canPayCare(k)||(d[a[1]]>=(k==='vet'&&special(d)?75:100)&&(k!=='vet'||d.vet))})}E('interact').onclick=()=>{if(nearest!==null){select(nearest);E('panel').hidden=false;E('dogCard').scrollIntoView({block:'start'})}else say('Podejdź do psa. Bramki otwierają się automatycznie.')};const bubbles=new Map(),labelVec=new T.Vector3();let lastNeeds=-Infinity;function updateBubbles(ms){if(ms-lastNeeds<100)return;lastNeeds=ms;const layer=E('needLayer');for(let [id,el] of bubbles)if(!s.dogs.some(d=>d.id===id)){el.remove();bubbles.delete(id)}for(let d of s.dogs){let m=models.get(d.id),n=activeNeeds(d)[0],el=bubbles.get(d.id);if(!el){el=document.createElement('div');el.className='needBubble';layer.append(el);bubbles.set(d.id,el)}if(!n||!m||!E('panel').hidden){el.hidden=true;continue}labelVec.copy(m.g.position);labelVec.y+=1.55;labelVec.project(cam);let x=(labelVec.x+1)*lastW/2,y=(1-labelVec.y)*lastH/2;if(labelVec.z< -1||labelVec.z>1||x<40||x>lastW-40||y<150||y>lastH-45){el.hidden=true;continue}el.hidden=false;let txt=n.icon+' '+tr(n.label);if(el.textContent!==txt)el.textContent=txt;el.classList.toggle('urgent',n.level===2);el.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-100%)';}}
let visit=null, guide=null;
 const stand=E('standUp'), pin=E('gardenPin'), residentGuide=E('residentGuide');
 function stopGuide(){guide=null;pin.hidden=true;residentGuide.hidden=true;}
 E('guideCancel').onclick=stopGuide;
 function startGuide(d,pan=false){
   if(!d)return;
   leaveSeat();guide={id:d.id,start:performance.now(),pan};E('panel').hidden=true;resetInput();
   pin.textContent='🐾 '+name(d);
   E('guideCancel').setAttribute('aria-label',storyText('Zakończ wskazywanie psa','Stop locating dog'));
 }
 document.addEventListener('paws-find-resident',e=>startGuide(s.dogs.find(d=>d.id===e.detail.id)));

 function leaveSeat(){if(visit){const model=models.get(visit.id);if(model)model.quietPose=null;}visit=null;stand.hidden=true;player.position.y=0;player.rotation.x=0;}
 startQuietVisit=d=>{
   if(visit)return;
   if(!canCare(d.id)){say(storyText('Podejdź bliżej do Bruna.','Move closer to Bruno.'));return;}
   if(d.trust>=100||s.time<1)return;
   visit={id:d.id,experienced:(s.bruno.quietVisits ?? (d.trust>=45?1:0))>0,elapsed:0,earned:false};
   E('panel').hidden=true;resetInput();stand.hidden=false;
   stand.textContent=storyText('Wstań','Stand up');
 };
 stand.onclick=leaveSeat;
 document.addEventListener('paws-menu',()=>{leaveSeat();stopGuide();});
 document.addEventListener('paws-replace-save',()=>{leaveSeat();stopGuide();playerAction=null;for(const b of bowls.values()){b.careToken=(b.careToken||0)+1;b.content.visible=false;b.group.visible=false;}for(const m of models.values()){m.motion=null;m.action=null;m.until=0;m.bounce=0;m.atBowl=false;m.bowl=null;m.expression=null;m.careTrust=undefined;}});
 showBruno=d=>{startGuide(d,true);say(storyText('Bruno czeka w ogrodzie opieki.','Bruno is in the care garden.'));};
 function visitFrame(dt,ms){
   if(guide){
     const d=s.dogs.find(x=>x.id===guide.id);
     if(!d||ms-guide.start>45000||inMenu){stopGuide();}
     else {
       const loc=models.get(d.id)?.g.position||spot(d);
       if(guide.pan&&ms-guide.start<2200){follow.lerp(new T.Vector3(loc.x,0,loc.z),1-Math.exp(-dt*10));view();}
       cam.updateMatrixWorld();const v=new T.Vector3(loc.x,1.65,loc.z).project(cam);
       const showing=E('panel').hidden;
       pin.hidden=!showing||v.z>1||v.z< -1;
       pin.style.left=Math.max(6,Math.min(lastW-90,(v.x+1)*lastW/2-36))+'px';
       pin.style.top=Math.max(100,Math.min(lastH-110,(1-v.y)*lastH/2))+'px';
       residentGuide.hidden=!showing;
       const way=PawsManagement.direction(player.position,loc,angle);
       const label=name(d)+' · '+(way.near?storyText('W pobliżu','Nearby'):way.arrow+' '+Math.round(way.distance)+storyText(' m w grze',' m in game'));
       if(E('guideText').textContent!==label)E('guideText').textContent=label;
     }
   }
   if(!visit)return;
   const d=s.dogs.find(x=>x.id===visit.id),m=models.get(visit.id);
   if(!d||!m||!E('panel').hidden){leaveSeat();return;}
   visit.elapsed += dt;
   const elapsed=visit.elapsed, p=m.g.position;
   const pose=quietVisitPose(elapsed,visit.experienced);
   m.quietPose=pose;
   const dx=player.position.x-p.x,dz=player.position.z-p.z,dist=Math.hypot(dx,dz)||1;
   player.rotation.y=Math.atan2(-dx,-dz);player.position.y=-.37;limbs[0].rotation.x=limbs[2].rotation.x=-1.32;
   limbs[1].rotation.x=limbs[3].rotation.x=-.65;
   if(pose.approach && dist>.68){
     const step=Math.min(dist-.68,dt*.44*pose.approach);
     const x=p.x+dx/dist*step,z=p.z+dz/dist*step;
     if(!blocked(x,z)){p.x=x;p.z=z;}
   }
   const heading=Math.atan2(dx,dz)-m.g.rotation.y;
   m.g.rotation.y+=Math.atan2(Math.sin(heading),Math.cos(heading))*
     (1-Math.exp(-dt*(.55+2.2*pose.approach)))*pose.watch;
   if(elapsed>=3&&!visit.earned){visit.earned=true;selected=d.id;applyCare('pet');}
 }
 // The resident controller chooses an intention independently of animation.
 // Holding a decision avoids direction changes every frame; urgent needs and
 // keeper proximity preempt an idle decision. Scripted Bruno and care win.
 function moveAnimal(m,d,dt,ms){
   const g=m.g,loc=spot(d),home=homeIdentity(loc),bounds=homeBounds(loc);
   let state=m.motion;
   if(!state||state.home!==home){
     g.position.set(loc.x,0,loc.z);
     m.previous=g.position.clone();m.velocity=0;m.visualRest=0;
     state=m.motion={home,seq:0,speed:0,next:0,priority:null,intent:null};
   }
   const active=m.action&&m.until>ms,quiet=visit?.id===d.id;
   const eat=active&&['feed','water'].includes(m.action)&&m.bowl;
   const position=g.position;
   let friend=null,best=2.3;
   const neighbors=[];
   for(const other of s.dogs){
     if(other.id===d.id)continue;
     const om=models.get(other.id);if(!om||!om.motion)continue;
     const op=om.g.position,dd=Math.hypot(op.x-position.x,op.z-position.z);
     if(dd<2.8)neighbors.push({x:op.x,z:op.z,gap:(g.scale.x+om.g.scale.x)*.43});
     if(dd>=best||spot(other).key!==loc.key||other.trust<55||om.action&&om.until>ms||om.visualRest>.6||['rest','water','food','care','retreat','quiet'].includes(om.activity))continue;
     friend={x:op.x,z:op.z,trust:other.trust};best=dd;
   }
   neighbors.push({x:player.position.x,z:player.position.z,gap:.65});
   const context={home:loc,position,player:player.position,friend,bruno:isBruno(d),quiet,care:active?m.action:null};
   const priority=priorityActivity(d,context);
   const signature=[priority,d.personality,d.health,d.trust,d.comfort,d.food,d.water,d.bond].join(':');
   if(!state.intent||state.priority!==signature||ms>=state.next){
     state.intent=decideDog(d,{...context,seq:state.seq++});state.priority=signature;
     state.next=ms+state.intent.duration*1000;
   }
   let {activity,target,speed,rest,look}=state.intent;
   if(quiet){
     activity='quiet';target=position;speed=0;rest=m.quietPose?.rest??.94;look=player.position;
   }else if(active){
     activity='care';target=position;speed=0;rest=0;look=player.position;
     if(eat){
       const b=m.bowl.content.position;
       target=clampPoint({x:b.x,z:b.z-.52},bounds);speed=special(d)?.65:1.4;look=b;
     }
   }
   m.activity=activity;
   m.social=activity==='social';
   m.greeting=(m.greeting||0)+(Number(activity==='greet')-(m.greeting||0))*(1-Math.exp(-dt*5));
   const dx=target.x-position.x,dz=target.z-position.z,dist=Math.hypot(dx,dz);
   const want=dist>.035?Math.min(speed,dist*2.8):0;
   state.speed+=(want-state.speed)*(1-Math.exp(-dt*5));
   const beforeX=position.x,beforeZ=position.z;
   if(!quiet&&speed>0&&dist>.015){
     const step=safeStep(position,target,bounds,state.speed*dt,blocked,neighbors);
     position.x=step.x;position.z=step.z;
   }
   const moved=Math.hypot(position.x-beforeX,position.z-beforeZ);
   let face=moved>.001?Math.atan2(position.x-beforeX,position.z-beforeZ):g.rotation.y;
   if(moved<.015&&look&&activity!=='quiet')face=Math.atan2(look.x-position.x,look.z-position.z);
   if(!quiet){
     const turn=Math.atan2(Math.sin(face-g.rotation.y),Math.cos(face-g.rotation.y));
     g.rotation.y+=turn*(1-Math.exp(-dt*6));
   }
   m.atBowl=!!(eat&&Math.hypot(target.x-position.x,target.z-position.z)<.19);
   if(!active)m.action=null;
   animateRig(m,d,dt,ms,Math.hypot(target.x-position.x,target.z-position.z)<.16?rest:0);
 }
 function updateSelectedActivity(){
   const el=E('dogActivity');if(!el)return;
   const activity=models.get(selected)?.activity,label=activityLabel(activity,lang);
   el.hidden=!label;
   const text=label?storyText('Teraz: ','Now: ')+label:'';
   if(el.textContent!==text)el.textContent=text;
 }
const companionProfile = {id:-1, p:0, trust:100};
let companionStillTime = 0;
const lastKeeperPosition = player.position.clone();
const fetchButton=E('playBall'),toy=new T.Group();
toy.name='scoobyFetchBall';scene.add(toy);
const ballBody=new T.Mesh(new T.SphereGeometry(BALL_RADIUS,18,14),mat(0xe88739));
ballBody.castShadow=true;ballBody.receiveShadow=true;toy.add(ballBody);
const stripe=new T.Mesh(new T.TorusGeometry(BALL_RADIUS*.96,.006,8,24),mat(0xffedc4));stripe.rotation.x=.72;toy.add(stripe);
toy.visible=false;
const muzzlePoint=new T.Vector3();
function labelFetch(){
 const running=!!fetchSession;
 fetchButton.textContent=running?storyText('■ Stop','■ Stop'):storyText('🟠 Piłka','🟠 Fetch');
 fetchButton.setAttribute('aria-label',running?storyText('Przerwij zabawę','Cancel fetch'):storyText('Rzuć Scooby’emu piłkę','Throw a ball for Scooby'));
 fetchButton.title=fetchButton.getAttribute('aria-label');
}
function stopFetch(message=''){
 fetchSession=null;toy.visible=false;scooby.travelSpeed=0;labelFetch();
 if(message)say(message);
}
fetchButton.disabled=false;labelFetch();
fetchButton.onclick=()=>{
 if(fetchSession){stopFetch(storyText('Zabawa zakończona.','Play ended.'));return;}
 if(inMenu||!E('panel').hidden||visit){say(storyText('Zakończ opiekę przed zabawą.','Finish care before playing.'));return;}
 const keeper=player.position,dog=scooby.g.position;
 if(Math.hypot(keeper.x-dog.x,keeper.z-dog.z)>2.5){say(storyText('Poczekaj, aż Scooby podejdzie.','Wait for Scooby to come closer.'));return;}
 const target=chooseFetchTarget(keeper,dog,player.rotation.y,blocked);
 if(!target){say(storyText('Wybierz otwarte miejsce na zabawę.','Choose an open area to play.'));return;}
 fetchSession=beginFetch(keeper,target);player.rotation.y=fetchSession.heading;resetInput();
 playerAction=null;scooby.action=null;scooby.until=0;scooby.bounce=0;scooby.travelSpeed=0;
 toy.rotation.set(0,0,0);toy.position.set(fetchSession.origin.x,fetchSession.origin.y,fetchSession.origin.z);toy.visible=true;
 labelFetch();say(storyText('Scooby, aport!','Scooby, fetch!'));
};
document.addEventListener('paws-menu',()=>{if(fetchSession)stopFetch();});
document.addEventListener('paws-replace-save',()=>{if(fetchSession)stopFetch();scooby.action=null;scooby.until=0;scooby.bounce=0;scooby.expression=null;});
function moveCompanionToward(target,gap,maxSpeed,dt){
 const dog=scooby.g,dx=target.x-dog.position.x,dz=target.z-dog.position.z,distance=Math.hypot(dx,dz),heading=Math.atan2(dx,dz);
 const want=distance>gap+.025?Math.min(maxSpeed,.42+(distance-gap)*2.8):0;
 scooby.travelSpeed=(scooby.travelSpeed||0)+(want-(scooby.travelSpeed||0))*(1-Math.exp(-dt*7));
 if(distance>gap+.025){
   const travel=Math.min(distance-gap,dt*scooby.travelSpeed);
   for(const offset of [0,.45,-.45,.9,-.9,1.35,-1.35,1.7,-1.7]){
     const aim=heading+offset,turn=Math.atan2(Math.sin(aim-dog.rotation.y),Math.cos(aim-dog.rotation.y));
     const facing=dog.rotation.y+Math.max(-8*dt,Math.min(8*dt,turn));
     const step=travel*Math.max(0,Math.cos(aim-facing)),x=dog.position.x+Math.sin(facing)*step,z=dog.position.z+Math.cos(facing)*step;
     if(blocked(x,z))continue;
     // Keep the toy game from pushing through resident dogs.
     if([...models.values()].some(m=>{const p=m.g.position,before=Math.hypot(p.x-dog.position.x,p.z-dog.position.z),after=Math.hypot(p.x-x,p.z-z);return after<.60&&after<before-.001;}))continue;
     dog.rotation.y=facing;dog.position.set(x,dog.position.y,z);break;
   }
 }else if(distance>.1){
   const turn=Math.atan2(Math.sin(heading-dog.rotation.y),Math.cos(heading-dog.rotation.y));
   dog.rotation.y+=turn*(1-Math.exp(-dt*4));
 }
}
function faceCompanion(target,dt){
 const dog=scooby.g,heading=Math.atan2(target.x-dog.position.x,target.z-dog.position.z),turn=Math.atan2(Math.sin(heading-dog.rotation.y),Math.cos(heading-dog.rotation.y));
 dog.rotation.y+=turn*(1-Math.exp(-dt*6));
}
function updateFetch(dt,ms){
 if(!fetchSession)return false;
 if(visit||!E('panel').hidden){stopFetch();return false;}
 const dog=scooby.g,keeper=player.position,phase=fetchSession.phase;
 if(phase==='throw')faceCompanion(fetchSession.target,dt);
 if(phase==='chase')moveCompanionToward(fetchSession.target,.16,3.2,dt);
 if(phase==='return')moveCompanionToward(keeper,.86,2.7,dt);
 if(phase==='celebrate')faceCompanion(keeper,dt);
 fetchSession=advanceFetch(fetchSession,dt,{dog:dog.position,keeper});
 if(fetchSession.phase==='cancelled'){stopFetch(storyText('Scooby nie może dotrzeć do piłki. Spróbuj w innym miejscu.','Scooby cannot reach the ball. Try another spot.'));return false;}
 if(fetchSession.phase==='done'){stopFetch(storyText('Scooby przyniósł piłkę! ♥','Scooby brought the ball! ♥'));scooby.bounce=ms+700;return false;}
 const ballPose=fetchBallPose(fetchSession);toy.visible=!!ballPose;
 scooby.activity='play';scooby.greeting=(scooby.greeting||0)+(1-(scooby.greeting||0))*(1-Math.exp(-dt*5));
 animateRig(scooby,companionProfile,dt,ms,0);
 if(ballPose?.carried){
   // Anchor to the animated muzzle, not the dog's world origin.
   muzzlePoint.set(0,-.085,.36*scooby.spec.snout+.087);
   toy.position.copy(scooby.skull.localToWorld(muzzlePoint));toy.rotation.y=dog.rotation.y;
 }else if(ballPose){
   toy.position.set(ballPose.x,ballPose.y,ballPose.z);
   if(fetchSession.phase==='throw')toy.rotation.x+=dt*8;
 }
 return true;
}
function followScooby(dt, ms) {
 const dog=scooby.g,keeper=player.position;
 const keeperSpeed=dt>0?keeper.distanceTo(lastKeeperPosition)/dt:0;
 lastKeeperPosition.copy(keeper);
 companionStillTime=keeperSpeed<.12?companionStillTime+dt:0;
 if(updateFetch(dt,ms))return;
 const paused=companionStillTime>.35,distance=Math.hypot(keeper.x-dog.position.x,keeper.z-dog.position.z);
 const pet=scooby.action==='pet'&&scooby.until>ms;
 if(!pet)scooby.action=null;
 if(pet&&paused&&distance<1.5){faceCompanion(keeper,dt);scooby.travelSpeed=0;}
 else moveCompanionToward(keeper,paused?.82:1.18,3.6,dt);
 const greeting=paused&&distance<1.15&&companionStillTime<4;
 scooby.activity=pet?'care':greeting?'greet':paused&&distance<1.2?(companionStillTime>4?'rest':'watch'):'explore';
 scooby.greeting=(scooby.greeting||0)+(Number(greeting)-(scooby.greeting||0))*(1-Math.exp(-dt*5));
 animateRig(scooby,companionProfile,dt,ms,0);
}

// Original landscape and architecture meshes, batched by material to reduce draw calls.
function worldArt113(){
 let seed=81275;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const o=new T.Object3D(), batches=new Map();
 const geos={stone:new T.IcosahedronGeometry(1,1),blade:new T.ConeGeometry(1,1,3),leaf:new T.SphereGeometry(1,7,5),tile:new T.BoxGeometry(1,1,1),stem:new T.CylinderGeometry(.65,1,1,5),petal:new T.SphereGeometry(1,7,5)};
 function put(kind,x,y,z,sx,sy,sz,color,rx=0,ry=0,rz=0){if(!batches.has(kind))batches.set(kind,[]);batches.get(kind).push({x,y,z,sx,sy,sz,color,rx,ry,rz});}
 function flush(){for(const [kind,items] of batches){if(!items.length)continue;const m=new T.InstancedMesh(geos[kind],new T.MeshStandardMaterial({roughness:.92}),items.length);for(let i=0;i<items.length;i++){const a=items[i];o.position.set(a.x,a.y,a.z);o.rotation.set(a.rx,a.ry,a.rz);o.scale.set(a.sx,a.sy,a.sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(a.color));}m.castShadow=kind==='tile'||kind==='stone';m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);}}
 // Ground outside the playable enclosure: smoothly rolling countryside, not a row of spheres.
 const land=new T.PlaneGeometry(110,110,60,60);land.rotateX(-Math.PI/2);const p=land.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),edge=Math.max(0,Math.abs(x)-15,Math.abs(z)-13),a=Math.min(1,edge/14);let y=-.48+a*(.85*Math.sin(x*.15+z*.10)+.65*Math.cos(z*.22-x*.08)+.40*Math.sin(x*.33+z*.24)+.65);p.setY(i,y);const c=new T.Color(0x687d4d).lerp(new T.Color(0x9ca16c),.25+.22*Math.sin(x*.14+z*.19));c.multiplyScalar(.92+.08*Math.sin(z*.45-x*.1));colors.push(c.r,c.g,c.b);}
 land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeVertexNormals();let l=new T.Mesh(land,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));l.receiveShadow=true;scene.add(l);
 // Individual overlapping roof shingles with varied clay/slate colour and correct roof curvature.
 function shingles(x,z,w,d,h,base){let half=w/2+.22,rise=half*.65,dep=d+.55;const Y=a=>h+rise*(1-Math.pow(Math.abs(a),1.18))+.09*Math.sin(Math.PI*Math.abs(a));let rows=Math.ceil(half/.24),cols=Math.ceil(dep/.32);for(let q of [-1,1])for(let i=0;i<rows;i++){let a=q*(i+.48)/rows,dx=half/rows,dy=(Y(a+.002)-Y(a-.002))/(.004*half);let tilt=Math.atan(dy);for(let j=0;j<cols;j++){let zz=z-dep/2+(j+.5)*dep/cols;let c=new T.Color(base).multiplyScalar(.82+R()*.33);put('tile',x+a*half,Y(a)+.045,zz,dx*Math.sqrt(1+dy*dy)*1.10,.045,dep/cols*.96,c,0,0,tilt);}}}
 // v119: redundant roof geometry removed; GLB assets have their own shingles.
 // Low plantings, clusters of clover and flowers, avoiding the walking routes and pens.
 const greens=[0x476039,0x667e48,0x819459,0x8c975e,0x536c3e];const flowers=[0xe8c071,0xf2e5c7,0xb89bc7,0xc57876];
 function patch(x,z,radius,flower=false){for(let n=0;n<12;n++){let a=R()*Math.PI*2,rr=Math.sqrt(R())*radius,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr,hh=.10+R()*.18;put('blade',px,hh*.48,pz,.035,hh,.027,greens[n%5],(R()-.5)*.8,R()*6,(R()-.5)*.8);if(flower&&n%3===0){let color=flowers[Math.floor(R()*4)];put('stem',px,hh*.62,pz,.011,hh*1.25,.011,0x587345);for(let k=0;k<5;k++)put('petal',px+Math.cos(k*1.26)*.028,hh*1.25,pz+Math.sin(k*1.26)*.028,.027,.014,.024,color,0,k*1.26);put('petal',px,hh*1.28,pz,.018,.016,.018,0xdab05c);}}}
 for(let i=0;i<135;i++){let x=(R()-.5)*28,z=(R()-.5)*24;if(Math.abs(x)<10.3&&Math.abs(z-5)<1.55||Math.abs(x)<1.65&&z>-8&&z<6.7||Math.abs(x)<9.2&&z>-8.5&&z<3.8||x>1&&z>6.1||obstacles.some(a=>x>a[0]-.2&&x<a[1]+.2&&z>a[2]-.2&&z<a[3]+.2))continue;patch(x,z,.38+R()*.35,i%3===0);}
 for(let i=0;i<22;i++){let x=-10.3+i*.98;patch(x,6.65,.24,true);if(i%2===0)patch(x,3.79,.18,false);}
 for(let i=0;i<48;i++){let q=i%2?1:-1,x=q*(11.7+R()*2.2),z=-11.2+R()*22;for(let j=0;j<10;j++){let a=j*2.399,rr=.08+R()*.37;put('leaf',x+Math.cos(a)*rr,.18+R()*.37,z+Math.sin(a)*rr,.18+R()*.19,.12+R()*.18,.15+R()*.15,greens[(i+j)%5],0,a);}}
 for(let i=0;i<65;i++){let x=(R()-.5)*28,z=(R()-.5)*24;if(Math.abs(x)<10.5&&z>3.5&&z<6.6||Math.abs(x)<1.5&&z>-8&&z<6||obstacles.some(a=>x>a[0]&&x<a[1]&&z>a[2]&&z<a[3]))continue;let r=.06+R()*.14;put('stone',x,r*.42,z,r*1.35,r*.62,r,0x9b947e,0,R()*6);}
 // Timber cross-braces on shelter fronts and raised herb planters outside the collision zones.
 // v119: braces now belong to building GLB geometry.
 for(let x of [-9.7,-2.2,2.2,9.7]){let z=6.9;put('tile',x,.13,z,.68,.26,.45,0x96714d);put('tile',x,.267,z,.62,.03,.39,0x54442d);for(let q of [-1,1])put('tile',x+q*.34,.17,z,.035,.30,.48,0xb99b6f);patch(x,z,.22,true);}
 flush();
}
worldArt113();art119.greenery();

let lastAudioFrame=0;
// Paws 1.05: responsive quality, smoother lighting, care reactions.
let visualMode=0, visualAvg=1/60, visualClock=0, visualScale=Math.min(devicePixelRatio,1.35), visualLast=0;
const visualModes=['Auto','Eco','HD'];
try{visualMode=Math.max(0,Math.min(2,Number(localStorage.getItem('paws-preview-1.40-visual-mode'))||0));}catch{}
const qualityBtn=document.createElement('button');qualityBtn.id='visualQuality';qualityBtn.type='button';qualityBtn.style.cssText='min-width:42px; font-size:11px';
E('lightMode').insertAdjacentElement('beforebegin',qualityBtn);
function visualLabel(){qualityBtn.textContent=visualModes[visualMode];qualityBtn.title='Graphics / Grafika: '+visualModes[visualMode];qualityBtn.setAttribute('aria-label',qualityBtn.title);}
function visualApply(scale,shadow){visualScale=scale;r.setPixelRatio(scale);r.setSize(Math.max(1,host.clientWidth),Math.max(1,host.clientHeight),false);if(sun.shadow.mapSize.x!==shadow){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(shadow,shadow);}r.shadowMap.needsUpdate=true;}
function visualSet(){visualLabel();const dpr=Math.max(1,devicePixelRatio);visualApply(Math.min(dpr,visualMode===1?.68:visualMode===2?1.75:1.25),visualMode===1?512:visualMode===2?2048:1024);visualAvg=1/60;visualClock=0;}
qualityBtn.onclick=()=>{visualMode=(visualMode+1)%3;try{localStorage.setItem('paws-preview-1.40-visual-mode',String(visualMode))}catch{}visualSet();};visualSet();
// Softer contact shadows and less aliasing. Day/night transition retains original panorama.
sun.shadow.normalBias=.035;sun.shadow.bias=-.00018;sun.shadow.radius=2;
const hemi=scene.children.find(o=>o.isHemisphereLight);if(hemi){hemi.intensity=1.16;hemi.groundColor.setHex(0x58674b);}
const careParticles=[];const careGeo=new T.SphereGeometry(.045,6,5);const careMats=[new T.MeshBasicMaterial({color:0xffd77d,transparent:true,depthWrite:false}),new T.MeshBasicMaterial({color:0xeaf7df,transparent:true,depthWrite:false})];
document.addEventListener('care',e=>{const m=models.get(e.detail?.id);if(!m)return;for(let j=0;j<7;j++){if(careParticles.length>=35){const old=careParticles.shift();scene.remove(old.mesh);old.mesh.material.dispose();}const a=j*Math.PI*2/7;const mesh=new T.Mesh(careGeo,careMats[j%2].clone());mesh.position.copy(m.g.position);mesh.position.y+=.9;scene.add(mesh);careParticles.push({mesh,age:0,vx:Math.cos(a)*.42,vz:Math.sin(a)*.42});}});
function visualFrame(dt,ms){if(dt>0){visualAvg+=(dt-visualAvg)*.035;visualClock+=dt;}
 if(visualMode===0&&visualClock>3){visualClock=0;let next=visualScale;if(visualAvg>.033)next=Math.max(.75,visualScale-.15);else if(visualAvg<.020)next=Math.min(devicePixelRatio,1.35,visualScale+.10);if(Math.abs(next-visualScale)>.06)visualApply(next,next<1?512:1024);}

 for(let i=careParticles.length-1;i>=0;i--){const a=careParticles[i];a.age+=dt;if(a.age>1.0){scene.remove(a.mesh);a.mesh.material.dispose();careParticles.splice(i,1);continue;}a.mesh.position.x+=a.vx*dt;a.mesh.position.z+=a.vz*dt;a.mesh.position.y+=dt*.65;a.mesh.material.opacity=1-a.age;a.mesh.scale.setScalar(1+.35*Math.sin(a.age*Math.PI));}
}


// Paws 1.18 — local GLB mesh reader. Only the original assets' uncompressed glTF 2.0 subset is accepted.
const heroMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.88,metalness:0});
function decodeHeroGLB(buffer){
 const d=new DataView(buffer);if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==buffer.byteLength)throw Error('Invalid GLB');
 const size=d.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size))),bin=20+size+8;if(d.getUint32(20+size+4,true)!==0x004e4942)throw Error('Missing binary data');
 const types={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},dims={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
 function accessor(i){const a=j.accessors[i],v=j.bufferViews[a.bufferView],C=types[a.componentType],n=dims[a.type];if(!C||!n||v.byteStride||a.sparse)throw Error('Unsupported accessor');return new T.BufferAttribute(new C(buffer,bin+(v.byteOffset||0)+(a.byteOffset||0),a.count*n).slice(),n,!!a.normalized);}
 const result=new Map();for(const node of j.nodes){if(node.mesh===undefined)continue;const p=j.meshes[node.mesh].primitives[0],g=new T.BufferGeometry();g.setAttribute('position',accessor(p.attributes.POSITION));g.setAttribute('normal',accessor(p.attributes.NORMAL));const rgba=accessor(p.attributes.COLOR_0),rgb=new Uint8Array(rgba.count*3);for(let i=0;i<rgba.count;i++)for(let k=0;k<3;k++)rgb[i*3+k]=rgba.array[i*4+k];g.setAttribute('color',new T.BufferAttribute(rgb,3,true));if(p.attributes.JOINTS_0!==undefined){g.setAttribute('skinIndex',accessor(p.attributes.JOINTS_0));g.setAttribute('skinWeight',accessor(p.attributes.WEIGHTS_0));}g.setIndex(accessor(p.indices));g.computeBoundingSphere();result.set(node.name,g);}
 return result;
}
const heroURLs=/*HERO_URLS*/{};
async function fetchHero(name){const url=heroURLs[name]||'assets/models/'+name+'.glb';const response=await fetch(url);if(!response.ok)throw Error('Asset '+name+' HTTP '+response.status);return decodeHeroGLB(await response.arrayBuffer());}
function heroMesh(geometry){const m=new T.Mesh(geometry,heroMaterial);m.castShadow=true;m.receiveShadow=true;return m;}
function replacePart(target,geo,keep=[]){if(!target||!geo)throw Error('Missing hero part');for(const o of target.children)if(o.isMesh&&!keep.includes(o))o.visible=false;const m=heroMesh(geo);m.userData.id=target.userData.id;target.add(m);return m;}
function requireParts(map,names){if(names.some(n=>!map.has(n)))throw Error('Incomplete model');}
function equipKeeper(a){const parts={torso,head,pack};humanLegs.forEach((v,i)=>{parts['hip'+i]=v.hip;parts['knee'+i]=v.knee;parts['foot'+i]=v.foot});humanArms.forEach((v,i)=>{parts['shoulder'+i]=v.shoulder;parts['elbow'+i]=v.elbow});requireParts(a,Object.keys(parts));for(const [n,p] of Object.entries(parts))replacePart(p,a.get(n));}
// v117: original continuous weighted limb GLB. Three independent bones drive the knee and ankle skin.
const limbDown=new T.Vector3(0,-1,0),limbTmp=new T.Vector3();
const limbPromise=fetchHero('dog_limb_rig').catch(e=>{console.warn('Limb rig fallback',e);return null});
function installSkin(m,assets){if(!assets||!m.g.parent||m.skinEquipped)return;const created=[];try{for(const l of m.legRigs){const geo=assets.get(l.z<0?'hind':'front').clone(),pos=geo.getAttribute('position'),colors=geo.getAttribute('color'),dark=new T.Color(m.dark),light=new T.Color(m.light),c=new T.Color(),rgb=new Float32Array(pos.count*3);for(let i=0;i<pos.count;i++){c.copy(dark).lerp(light,colors.getX(i));rgb.set([c.r,c.g,c.b],i*3)}geo.setAttribute('color',new T.BufferAttribute(rgb,3));const mesh=new T.SkinnedMesh(geo,heroMaterial);if(m.g.userData.id===-1)mesh.scale.set(.84,1,.90);mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.id=m.g.userData.id;const bones=[0,-.26,-.52].map(y=>{const b=new T.Bone();b.position.y=y;mesh.add(b);return b});mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));mesh.normalizeSkinWeights();created.push({l,mesh,bones});}for(const {l,mesh,bones} of created){l.hip.add(mesh);l.skin={mesh,bones};l.upper.visible=l.lower.visible=l.kn.visible=l.paw.visible=false;}m.skinEquipped=true;document.documentElement.dataset.skinnedDogs=String(1+[...models.values()].filter(x=>x.skinEquipped).length);}catch(e){for(const x of created)x.mesh.geometry.dispose();console.warn('Skin rig fallback',e)}}
function poseSkin(l,a,b,c,footTilt){if(!l.skin)return;const [upper,lower,paw]=l.skin.bones;for(const [bone,p,q] of [[upper,a,b],[lower,b,c]]){bone.position.copy(p);limbTmp.subVectors(q,p);const length=Math.max(.001,limbTmp.length());bone.quaternion.setFromUnitVectors(limbDown,limbTmp.multiplyScalar(1/length));bone.scale.y=length/.26;}paw.position.copy(c);paw.rotation.set(footTilt,0,0);}
function equipDog(m,a){if(m.assetEquipped)return;const parts={body:m.body,neck:m.neck,skull:m.skull,jaw:m.jaw,tail:m.tail,tailB:m.tailB,tailC:m.tailC};m.eyes.forEach((e,i)=>parts['eye'+i]=e);m.ears.forEach(({e},i)=>parts['ear'+i]=e);const names=[...Object.keys(parts),...m.legRigs.flatMap((_,i)=>['upper'+i,'lower'+i,'paw'+i])];requireParts(a,names);for(const [n,p] of Object.entries(parts))replacePart(p,a.get(n).clone(),n==='jaw'?[m.tongue]:[]);for(let i=0;i<m.legRigs.length;i++){const l=m.legRigs[i];for(const k of ['upper','lower','paw']){l[k].geometry=a.get(k+i).clone();l[k].material=heroMaterial;}l.paw.scale.set(1,1,1);for(const child of l.paw.children)child.visible=false;l.kn.visible=false;}m.assetEquipped=true;limbPromise.then(a=>installSkin(m,a));}
function equipShelter(a){requireParts(a,['shelter']);const m=art119.building(a.get('shelter'));art119.windowPanes(-6,-6);m.position.set(-6,0,-6);scene.add(m);for(const obj of heroBuildingFallback)obj.visible=false;heroSign.position.set(-6,2.24,-3.93);}
// Loading is non-blocking; all three earlier objects remain available if a model cannot be read.
Promise.allSettled([fetchHero('scooby').then(a=>equipDog(scooby,a)),fetchHero('keeper').then(equipKeeper),fetchHero('shelter').then(equipShelter)]).then(results=>{const loaded=results.filter(x=>x.status==='fulfilled').length;document.documentElement.dataset.heroAssets=String(loaded);if(loaded!==3)console.warn('Hero models fallback',results);r.shadowMap.needsUpdate=true;});

function equipClinic(a){requireParts(a,['shelter']);const m=art119.building(a.get('shelter'));art119.windowPanes(6,-6);m.position.set(6,0,-6);scene.add(m);clinicFallback.forEach(o=>o.visible=false);clinicSign.position.set(6,2.24,-3.93);box(.10,.29,.05,0xb34c47,6.91,2.06,-4.10);box(.29,.10,.05,0xb34c47,6.91,2.06,-4.10);}
function equipKennels(a){requireParts(a,['kennel']);for(const k of kennelFallbacks){const m=art119.building(a.get('kennel'),true);m.position.set(k.x,0,-.8);scene.add(m);k.objects.forEach(o=>o.visible=false);}}
Promise.allSettled([fetchHero('clinic').then(equipClinic),fetchHero('kennel').then(equipKennels)]).then(rs=>{document.documentElement.dataset.worldAssets=String(rs.filter(x=>x.status==='fulfilled').length);r.shadowMap.needsUpdate=true;});
Promise.allSettled([fetchHero('rain_barrel').then(a=>{for(const x of [-8.7,8.7]){const m=heroMesh(a.get('barrel'));m.position.set(x,0,-7.2);m.rotation.y=x<0?.65:-.65;scene.add(m);}}),fetchHero('flower_trough').then(a=>{for(const x of [-9.15,9.15]){const m=heroMesh(a.get('trough'));m.position.set(x,0,-4.8);m.rotation.y=Math.PI/2;scene.add(m);}})]).then(rs=>{document.documentElement.dataset.gardenAssets=String(rs.filter(x=>x.status==='fulfilled').length);r.shadowMap.needsUpdate=true;});
const breedAssets=['yorkshire' ,'mixed_fado','labrador','terrier','mixed_milo','spaniel','husky'],breedCache=new Map();
function loadBreed(p){if(!breedCache.has(p)){const url=breedAssets[p]||breedAssets[1];breedCache.set(p,fetchHero(url).catch(e=>{console.warn('Breed fallback',url,e);return null}));}return breedCache.get(p);}
function equipResidents(){for(const d of s.dogs){const m=models.get(d.id);if(!m||m.assetEquipped||m.assetPending)continue;m.assetPending=true;loadBreed(d.p).then(a=>{if(a&&models.get(d.id)===m){try{equipDog(m,a);r.shadowMap.needsUpdate=true;}catch(e){console.warn('Dog asset fallback',e)}}});}}
equipResidents();document.addEventListener('update',equipResidents);
// Animated small wildlife. Shared geometry and materials keep draw calls low.
const lifeRoot=new T.Group();scene.add(lifeRoot);
const lifeBirds=[],lifeButterflies=[];const wingShape=new T.Shape();wingShape.moveTo(0,0);wingShape.quadraticCurveTo(.26,.11,.44,.03);wingShape.quadraticCurveTo(.27,-.11,0,0);const wingGeo=new T.ShapeGeometry(wingShape,8);const birdMat=new T.MeshStandardMaterial({color:0x5c5143,side:T.DoubleSide,roughness:.85});const butterflyMats=[0xd4ac57,0xd18d72,0xe6d6a8].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.8}));
function flying(mat,scale){const g=new T.Group();lifeRoot.add(g);let wings=[];for(const q of [-1,1]){let hinge=new T.Group();g.add(hinge);let w=new T.Mesh(wingGeo,mat);w.scale.x=q;hinge.add(w);wings.push({hinge,q});}g.scale.setScalar(scale);return {g,wings};}
for(let i=0;i<5;i++)lifeBirds.push(flying(birdMat,1.15));for(let i=0;i<8;i++)lifeButterflies.push(flying(butterflyMats[i%3],.22));
const smokeCanvas=document.createElement('canvas');smokeCanvas.width=smokeCanvas.height=64;const scx=smokeCanvas.getContext('2d'),sg=scx.createRadialGradient(32,32,1,32,32,31);sg.addColorStop(0,'rgba(225,219,204,.42)');sg.addColorStop(.52,'rgba(212,208,198,.20)');sg.addColorStop(1,'rgba(200,195,182,0)');scx.fillStyle=sg;scx.fillRect(0,0,64,64);const smokeTex=new T.CanvasTexture(smokeCanvas);const smoke=[];for(let i=0;i<14;i++){const m=new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:.32,depthWrite:false}));scene.add(m);smoke.push(m);}
let lastWind=0;const windMatrix=new T.Matrix4();function lifeFrame(dt,ms){const t=ms*.001,eco=visualMode===1;if(ms-lastWind>(eco?250:125)){lastWind=ms;for(const w of windLeaves){windMatrix.copy(w.base);windMatrix.elements[12]+=(eco?.012:.035)*Math.sin(t*1.35+w.phase);windMatrix.elements[14]+=(eco?.008:.022)*Math.cos(t*1.8+w.phase);w.m.setMatrixAt(w.i,windMatrix);w.m.instanceMatrix.needsUpdate=true;}}lifeBirds.forEach(({g,wings},i)=>{const a=t*.22+i*1.15;g.visible=weatherBlend<.55&&(!eco||i<2);g.position.set(-1+Math.cos(a)*15,5.1+.65*Math.sin(a*2+i),-3+Math.sin(a)*9);g.rotation.y=-a;g.rotation.x=-Math.PI/2;for(const {hinge,q} of wings)hinge.rotation.y=q*.68*Math.sin(t*7+i);});lifeButterflies.forEach(({g,wings},i)=>{const a=t*.8+i*2.7;g.visible=!evening&&weatherBlend<.35&&(!eco||i<3);g.position.set(-8+i*2.15+.46*Math.cos(a),.40+.21*Math.sin(a*1.7),6.6+.42*Math.sin(a));g.rotation.set(-Math.PI/2,0,a);for(const {hinge,q} of wings)hinge.rotation.y=q*1.02*Math.sin(t*18+i);});smoke.forEach((m,i)=>{const age=(t*.22+i/14)%1;m.visible=!eco||i<6;m.position.set(-4.64+age*.8+.13*Math.sin(age*7),4.45+age*2.5,-6.82+age*.42);m.scale.setScalar(.23+age*.83);m.material.opacity=(.28+.10*weatherBlend)*Math.sin(Math.PI*age);});if(rain.visible){for(let i=0;i<rainCount;i++){rainPos[i*3]-=dt*5.5*weatherBlend;rainPos[i*3+1]-=rainSpeed[i]*dt*(.65+.85*weatherBlend);rainPos[i*3+2]+=dt*1.8*weatherBlend;if(rainPos[i*3+1]<-.1){rainPos[i*3]=(Math.random()-.5)*40+player.position.x*.15;rainPos[i*3+1]=10+Math.random()*5;rainPos[i*3+2]=(Math.random()-.5)*34+player.position.z*.15;}}rainGeo.attributes.position.needsUpdate=true;rain.position.set(player.position.x*.82,0,player.position.z*.82);} }
let last=0,lastShadow=0,walkPhase=0; r.shadowMap.autoUpdate=false; r.shadowMap.needsUpdate=true; r.setAnimationLoop(ms=>{if(inMenu||document.hidden||contextLost||!resize()){last=0;return;}let t=ms*.001,dt=last?Math.max(0,Math.min(.075,(ms-last)*.001)):0;last=ms;angle+=(targetAngle-angle)*(1-Math.exp(-dt*16));dist+=(targetDist-dist)*(1-Math.exp(-dt*12));let ix=jx+(keys.has('d')||keys.has('ArrowRight')?1:0)-(keys.has('a')||keys.has('ArrowLeft')?1:0),iy=jy+(keys.has('s')||keys.has('ArrowDown')?1:0)-(keys.has('w')||keys.has('ArrowUp')?1:0),len=Math.hypot(ix,iy);if(len>1){ix/=len;iy/=len}if(visit||!E('panel').hidden||fetchSession?.phase==='throw'){ix=iy=mx=my=0}let blend=1-Math.exp(-dt*22);mx+=(ix-mx)*blend;my+=(iy-my)*blend;let dx=mx*Math.cos(angle)+my*Math.sin(angle),dz=-mx*Math.sin(angle)+my*Math.cos(angle);let moving=Math.hypot(dx,dz)>.025&&E('panel').hidden;if(moving){let ox=player.position.x,oz=player.position.z,steps=Math.max(1,Math.ceil(dt/.016)),step=dt/steps;for(let i=0;i<steps;i++){let nx=player.position.x+dx*3.15*step,nz=player.position.z+dz*3.15*step;if(!blocked(nx,player.position.z))player.position.x=nx;if(!blocked(player.position.x,nz))player.position.z=nz;}let moved=Math.hypot(player.position.x-ox,player.position.z-oz);let facing=Math.atan2(dx,dz),turn=Math.atan2(Math.sin(facing-player.rotation.y),Math.cos(facing-player.rotation.y));player.rotation.y+=turn*(1-Math.exp(-dt*17));walkPhase+=moved*3.8;let stride=Math.min(1,moved/Math.max(.0001,dt*3.15));limbs.forEach((l,i)=>{let goal=Math.sin(walkPhase)*(i===0||i===3?1:-1)*.48*stride;l.rotation.x+=(goal-l.rotation.x)*blend});player.rotation.x=0}else{limbs.forEach(l=>l.rotation.x*=Math.exp(-dt*18));if(playerAction&&playerAction.until>ms){let target=playerAction.id===-1?scooby:models.get(playerAction.id);if(target){let xx=target.g.position.x-player.position.x,zz=target.g.position.z-player.position.z;player.rotation.y=Math.atan2(xx,zz);limbs[1].rotation.x=-.85;limbs[3].rotation.x=-.85;player.rotation.x=.04*careBlend}}else player.rotation.x=0}for(let gate of gates){let open=Math.hypot(gate.x-player.position.x,gate.z-player.position.z)<1.9;if(gate.audioOpen!==undefined&&gate.audioOpen!==open)document.dispatchEvent(new CustomEvent('paws-gate',{detail:{pan:Math.max(-.75,Math.min(.75,(gate.x-player.position.x)*.22))}}));gate.audioOpen=open;gate.g.rotation.y+=( (open?-Math.PI/2:0)-gate.g.rotation.y)*Math.min(1,dt*8)}follow.lerp(player.position,1-Math.exp(-dt*10));view();for(let d of s.dogs){let m=models.get(d.id);if(!m)continue;moveAnimal(m,d,dt,ms);if(d.id===selected){ring.position.x=m.g.position.x;ring.position.z=m.g.position.z}}ring.visible=!!dog();let best=2.25;nearest=null;for(let d of s.dogs){let m=models.get(d.id);if(!m)continue;let dd=Math.hypot(m.g.position.x-player.position.x,m.g.position.z-player.position.z);if(dd<best){best=dd;nearest=d.id}}let n=s.dogs.find(d=>d.id===nearest);if(nearest!==null&&E('panel').hidden&&selected!==nearest)select(nearest);followScooby(dt,ms);applyAtmosphere(dt);if(ms-lastAudioFrame>=180){lastAudioFrame=ms;const px=player.position.x,pz=player.position.z,info=(m,d)=>{const x=m.g.position.x-px,z=m.g.position.z-pz;return {id:d.id,breed:d.p,trust:d.trust,health:d.health,food:d.food,water:d.water,distance:Math.hypot(x,z),pan:Math.max(-.8,Math.min(.8,(x*Math.cos(angle)-z*Math.sin(angle))*.15)),activity:m.activity||null,x:m.g.position.x,z:m.g.position.z,resting:m.visualRest>.6,busy:!!(m.action&&m.until>ms)||visit?.id===d.id}};const dogs=s.dogs.flatMap(d=>models.has(d.id)?[info(models.get(d.id),d)]:[]);dogs.push(info(scooby,{id:-1,p:0,trust:100,health:100,food:100,water:100}));document.dispatchEvent(new CustomEvent('paws-scene',{detail:{player:{x:px,z:pz},dogs,evening,moving,fetch:{phase:fetchSession?.phase||'idle',ball:{visible:toy.visible,x:toy.position.x,y:toy.position.y,z:toy.position.z}}}}));}updateQuick(n);updateSelectedActivity();if(soundOn&&ms>birds){birds=ms+5500+Math.random()*3500;chime(1300,.12)}let activity=n?activityLabel(models.get(n.id)?.activity,lang):'',nearText=tr(n?'W pobliżu: '+name(n):'Podejdź do psa przez bramkę')+(activity?' · '+activity:''),actionText=n?'🐾 '+name(n):tr('🐾 Opieka');if(E('near').textContent!==nearText)E('near').textContent=nearText;if(E('interact').textContent!==actionText)E('interact').textContent=actionText;visualFrame(dt,ms);lifeFrame(dt,ms);if(ms-lastShadow>=(visualMode===1?85:visualMode===2?32:visualAvg>.033?85:48)){r.shadowMap.needsUpdate=true;lastShadow=ms}cam.updateMatrixWorld();visitFrame(dt,ms);humanPose(dt,ms,moving);updateBubbles(ms);r.render(scene,cam)});
}catch(e){E('hint').textContent=tr('Nie udało się uruchomić grafiki 3D. Sprawdź internet i odśwież stronę. Panel opieki działa niezależnie.');E('panel').hidden=false;console.error(e)}
