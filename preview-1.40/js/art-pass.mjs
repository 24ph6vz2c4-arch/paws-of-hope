/* v119: external art assets, projected material UVs, atmospheric garden detail. */
export function createArtPass(T, renderer, scene) {
  const base = new URL('../assets/textures/', import.meta.url);
  const loader = new T.TextureLoader();
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const palette = [0x526e40, 0x68834d, 0x83945d, 0x97a16b];
  const windows = [];
  function map(name, repeat=false) {
    const texture = loader.load(new URL(name+'.jpg',base).href, undefined, undefined, e=>console.warn('Optional art texture:',name,e));
    texture.colorSpace=T.SRGBColorSpace; texture.anisotropy=anisotropy;
    if(repeat) texture.wrapS=texture.wrapT=T.RepeatWrapping;
    return texture;
  }
  const materials=['masonry','timber','clay'].map((name,i)=>{
    const t=map(name,true);
    return new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,map:t,bumpMap:t,bumpScale:[.035,.018,.022][i],roughness:[.97,.91,.86][i]});
  });
  materials.push(new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.72}));
  function terrain(mesh, fallback) {
    const t=loader.load(new URL('sanctuary-ground.jpg',base).href, tex=>{
      mesh.material.map=tex;mesh.material.needsUpdate=true;
      document.documentElement.dataset.terrainArt='loaded';
    },undefined,()=>{mesh.material.map=fallback();mesh.material.needsUpdate=true;document.documentElement.dataset.terrainArt='fallback';});
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=anisotropy;
  }
  function building(geometry, kennel=false) {
    // UV projections are independent of gameplay; split by surface type for distinct PBR materials.
    const g=geometry.clone(), p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color;
    const uv=new Float32Array(p.count*2), lists=[[],[],[],[]];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
      if(ny>=nx&&ny>=nz){uv[i*2]=x*1.25;uv[i*2+1]=z*1.25;}
      else{uv[i*2]=(nx>nz?z:x)*1.25;uv[i*2+1]=y*.83;}
    }
    const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i),b=ix.getX(i+1),d=ix.getX(i+2),y=(p.getY(a)+p.getY(b)+p.getY(d))/3;let k=y<.49?0:y>(kennel?1.39:2.65)?2:1;
      if(k===1&&c&&c.getZ(a)>c.getX(a)*1.3&&c.getY(a)>c.getX(a)*1.25)k=3;
      lists[k].push(a,b,d);
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(lists.flat());g.clearGroups();let start=0;lists.forEach((list,k)=>{if(list.length)g.addGroup(start,list.length,k);start+=list.length;});
    const mesh=new T.Mesh(g,materials);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
  }
  function windowPanes(x,z){
    const mat=new T.MeshStandardMaterial({color:0x72918d,emissive:0xffbd67,emissiveIntensity:0,roughness:.36,metalness:.06,side:T.DoubleSide});
    const panes=new T.InstancedMesh(new T.PlaneGeometry(.342,.342),mat,16), o=new T.Object3D();let i=0;
    for(const side of [-1,1])for(const xx of [-1.56,1.56])for(const dx of [-.19,.19])for(const dy of [-.19,.19]){
      o.position.set(x+xx+dx,1.53+dy,z+side*1.956);o.rotation.set(0,side===1?0:Math.PI,0);o.updateMatrix();panes.setMatrixAt(i++,o.matrix);
    }
    panes.computeBoundingSphere();scene.add(panes);windows.push(mat);
  }
  function windowGlow(amount){for(const m of windows){m.emissiveIntensity=.9*Math.max(0,(amount-.25)/.75);}}
  function greenery(){
    // Fern leaves have a curved profile, not cone-shaped blades. Instanced to one draw call.
    let seed=1199;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const ps=[],cs=[],ix=[];for(let k=0;k<8;k++){const a=k*Math.PI/4+.13*(k%2),len=.26+.15*rand();let offset=ps.length/3;
      for(let j=0;j<=7;j++){const t=j/7, width=.042*Math.sin(Math.PI*t)+.002,y=.025+.26*Math.sin(t*Math.PI*.65),rad=len*t;for(const sign of [-1,1]){ps.push(Math.cos(a)*rad+Math.sin(a)*width*sign,y,Math.sin(a)*rad-Math.cos(a)*width*sign);const c=new T.Color(palette[(k+j)%palette.length]).multiplyScalar(.82+.21*t);cs.push(c.r,c.g,c.b);}}
      for(let j=0;j<7;j++){const n=offset+2*j;ix.push(n,n+1,n+2,n+1,n+3,n+2);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.setIndex(ix);geo.computeVertexNormals();
    const spots=[];for(let side of [-1,1])for(let i=0;i<36;i++){spots.push([side*(11.9+rand()*1.5),-11+rand()*22]);}for(let i=0;i<25;i++)spots.push([-11+rand()*22,-10.6-rand()*1.7]);
    const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94}),spots.length),o=new T.Object3D();spots.forEach(([x,z],i)=>{o.position.set(x,-.015,z);o.rotation.set(0,rand()*Math.PI*2,0);o.scale.setScalar(.68+rand()*.75);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);
  }
  return {terrain,building,windowPanes,windowGlow,greenery};
}
