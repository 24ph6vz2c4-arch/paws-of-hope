import json, struct, math
from pathlib import Path
import numpy as np

def create(path):
    blob=bytearray(); views=[]; accessors=[]
    def acc(a, typ, ctype, target=None, bounds=False, normalized=False):
        a=np.ascontiguousarray(a)
        while len(blob)%4: blob.append(0)
        offset=len(blob); blob.extend(a.tobytes()); v={'buffer':0,'byteOffset':offset,'byteLength':a.nbytes}
        if target: v['target']=target
        views.append(v); d={'bufferView':len(views)-1,'componentType':ctype,'count':len(a),'type':typ}
        if bounds: d.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
        if normalized:d['normalized']=True
        accessors.append(d);return len(accessors)-1
    meshes=[]
    for name,wide in [('front',1.),('hind',1.22)]:
        # y, transverse radius, sagittal radius, fore-aft offset; rounded hip, tapered ankle, grounded toes.
        keys=[(.075,.018,.024,0),(.035,.087,.10,0),(-.035,.10,.112,0),(-.13,.082,.092,0),(-.23,.062,.072,0),(-.29,.058,.065,0),(-.39,.047,.052,0),(-.47,.043,.05,.008),(-.515,.061,.095,.032),(-.552,.067,.105,.04),(-.574,.052,.088,.04),(-.581,.002,.003,.04)]
        N=24; pos=[]; normal=[]; colors=[]; weights=[]; joints=[]; ind=[]
        def smooth(x):x=max(0,min(1,x));return x*x*(3-2*x)
        for k,(y,rx,rz,zc) in enumerate(keys):
            for i in range(N):
                theta=i*2*math.pi/N; x=math.cos(theta)*rx*wide;z=zc+math.sin(theta)*rz*wide
                pos.append([x,y,z]);normal.append([math.cos(theta),0,math.sin(theta)]);f=smooth((-y-.12)/.40); colors.append([int(255*f)]*3+[255]); w1=smooth((-y-.18)/.16); w2=smooth((-y-.45)/.09);weights.append([1-w1,w1*(1-w2),w1*w2,0]);joints.append([0,1,2,0]);
        for k in range(len(keys)-1):
            for i in range(N):
                a=k*N+i;b=k*N+(i+1)%N;c=a+N;d=b+N;ind.extend([a,b,c,b,d,c])
        # Area-weighted vertex normals with correct winding.
        P=np.array(pos,dtype='<f4'); I=np.array(ind,dtype='<u2'); tris=I.reshape(-1,3); cross=np.cross(P[tris[:,1]]-P[tris[:,0]],P[tris[:,2]]-P[tris[:,0]])
        # Ring sequence goes down; triangles face outward.
        norm=np.zeros_like(P)
        for k in range(3):np.add.at(norm,tris[:,k],cross)
        norm/=np.maximum(1e-8,np.linalg.norm(norm,axis=1,keepdims=True))
        attrs={'POSITION':acc(P,'VEC3',5126,34962,True),'NORMAL':acc(norm,'VEC3',5126,34962),'COLOR_0':acc(np.array(colors,dtype='u1'),'VEC4',5121,34962,normalized=True),'JOINTS_0':acc(np.array(joints,dtype='<u2'),'VEC4',5123,34962),'WEIGHTS_0':acc(np.array(weights,dtype='<f4'),'VEC4',5126,34962)}
        meshes.append({'name':name,'primitives':[{'attributes':attrs,'indices':acc(I,'SCALAR',5123,34963),'material':0}]})
    # Separate sibling joints allow independent segment length correction; bind coordinates in local space.
    inverse=[]
    for y in [0,.26,.52]:
        m=np.eye(4,dtype='<f4');m[1,3]=y;inverse.append(m.T.flatten())
    ib=acc(np.array(inverse,dtype='<f4'),'MAT4',5126)
    j={'asset':{'version':'2.0','generator':'Paws of Hope original limb rig v117'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'LegRig','children':[1,2,3,4,5]},{'name':'front','mesh':0,'skin':0},{'name':'hind','mesh':1,'skin':0},{'name':'hip'},{'name':'knee','translation':[0,-.26,0]},{'name':'ankle','translation':[0,-.52,0]}],'skins':[{'name':'Leg skin','joints':[3,4,5],'inverseBindMatrices':ib,'skeleton':0}],'meshes':meshes,'materials':[{'name':'Coat','pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'roughnessFactor':.9,'metallicFactor':0}}],'accessors':accessors,'bufferViews':views,'buffers':[{'byteLength':len(blob)}]}
    data=json.dumps(j,separators=(',',':')).encode();data+=b' '*((-len(data))%4);blob.extend(b'\0'*((-len(blob))%4));out=struct.pack('<III',0x46546c67,2,12+8+len(data)+8+len(blob))+struct.pack('<II',len(data),0x4e4f534a)+data+struct.pack('<II',len(blob),0x004e4942)+blob
    Path(path).write_bytes(out)
if __name__=='__main__':create(Path(__file__).resolve().parents[1]/'assets/models/dog_limb_rig.glb')
