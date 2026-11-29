import numpy as np, trimesh as tm, math, random, json
from scipy.interpolate import PchipInterpolator
from pathlib import Path
D=Path(__file__).resolve().parents[1]/'assets/models';D.mkdir(parents=True,exist_ok=True); rng=np.random.default_rng(114)
S=tm.creation.uv_sphere(count=[12,10]); R=math.pi

def rgb(c):
 if isinstance(c,int):return np.array([(c>>16)&255,(c>>8)&255,c&255],float)
 return np.array(c,float)
def color(m,c,noise=0):
 v=m.vertices; a=np.tile(rgb(c),(len(v),1)) if not callable(c) else np.array(c(v)); a=a*(1+noise*(np.sin(v[:,0]*97+v[:,2]*31)*.5+np.cos(v[:,1]*113)*.5))[:,None];m.visual.vertex_colors=np.column_stack([np.clip(a,0,255).astype('uint8'),np.full(len(v),255,dtype='uint8')]);return m
def ell(p,s,c,rot=None):
 m=S.copy();m.vertices*=s
 if rot is not None:m.apply_transform(tm.transformations.euler_matrix(*rot))
 m.apply_translation(p);return color(m,c,.035)
def bx(p,s,c,rot=None):
 m=tm.creation.box(s)
 if rot is not None:m.apply_transform(tm.transformations.euler_matrix(*rot))
 m.apply_translation(p);return color(m,c,.025)
def loft(rings,c,vertical=False,n=32):
 a=np.array(rings);z=np.linspace(a[0,0],a[-1,0],len(a)*(2 if n<=8 else 4));vals=PchipInterpolator(a[:,0],a[:,1:],axis=0)(z);ang=np.arange(n)*2*R/n;v=[]
 for t,(center,w,h) in zip(z,vals):
  for theta in ang:
   x=w*np.cos(theta);y=center+h*np.sin(theta);v.append([x,t,y] if vertical else [x,y,t])
 faces=[]
 for i in range(len(z)-1):
  for j in range(n):
   a=i*n+j;b=i*n+(j+1)%n;faces.extend([[a,b,b+n],[a,b+n,a+n]])
 for j in range(1,n-1):faces.extend([[0,j+1,j],[(len(z)-1)*n,(len(z)-1)*n+j,(len(z)-1)*n+j+1]])
 m=tm.Trimesh(v,faces,process=False);m.fix_normals();return color(m,c,.045)
def strand(p,q,width,col):
 # tapered, swept tuft, not a spherical hair bead
 p,q=np.array(p),np.array(q);d=q-p;length=np.linalg.norm(d);m=loft([(0,0,width*.75,width*.43),(.20*length,0,width,width*.48),(.60*length,0,width*.65,width*.32),(length,0,.0007,.0007)],col,n=6);m.apply_transform(tm.geometry.align_vectors([0,0,1],d/length));m.apply_translation(p);return m
class Asset:
 def __init__(self):self.scene=tm.Scene()
 def add(self,name,meshes,p=(0,0,0),rot=None,parent=None,scale=None):
  m=tm.util.concatenate(meshes); M=tm.transformations.euler_matrix(*(rot or (0,0,0)));M[:3,3]=p
  if scale is not None:M[:3,:3]=M[:3,:3]@np.diag(scale)
  self.scene.add_geometry(m,node_name=name,geom_name=name,transform=M,parent_node_name=parent)
 def export(self,name):
  path=D/(name+'.glb');
  for mesh in self.scene.geometry.values():
   vc=mesh.visual.vertex_colors.copy(); v=vc[:,:3].astype(float)/255; vc[:,:3]=np.round(np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)*255).astype(np.uint8);mesh.visual.vertex_colors=vc
  path.write_bytes(self.scene.export(file_type='glb',include_normals=True));print(name,path.stat().st_size,sum(len(m.faces) for m in self.scene.geometry.values()),self.scene.bounds)

def dog():
 a=Asset(); dark=0x57534f; gold=0xb99464; tan=0xc4a16f; cream=0xd4b68c; black=0x27221e; B=.91;W=.88;base=.5042
 def coat(v):
  f=np.clip((-v[:,1]+.025)/.23,0,1)[:,None];return rgb(dark)*(1-f)+rgb(gold)*f
 body=[loft([(-.60,0,.01,.015),(-.52,-.015,.15,.16),(-.34,.005,.195,.211),(-.10,.018,.185,.186),(.16,.025,.225,.245),(.35,.05,.18,.218),(.47,.08,.08,.12),(.51,.09,.01,.02)],coat)]
 for q in [-1,1]:
  for i in range(48):
   z=-.49+i%12*.074+rng.uniform(-.017,.017);y=.125-(i//12)*.075;x=q*(.153+.037*np.sin((z+.55)*3.1)+.012*rng.random());p=(x,y,z);end=(x+q*.015,y-.15-rng.random()*.045,z-.045);body.append(strand(p,end,.027+rng.random()*.012,int([0x635d55,0x514f50,0x797065,0x877b69][(i//12+i)%4])))
 # collar band and brass tag fitted to chest
 for i in range(26):
  t=i*2*R/26;body.append(ell((.151*np.cos(t),.19+.151*np.sin(t),.392-.045*np.sin(t)),(.027,.027,.039),0x357a75))
 body.append(ell((0,.083,.50),(.045,.054,.014),0xcda85d));a.add('body',body,(0,base,0))
 neck=[loft([(-.14,-.02,.12,.13),(0,.055,.18,.205),(.13,.19,.155,.20),(.24,.30,.105,.13),(.29,.33,.02,.035)],gold)];a.add('neck',neck,(0,.08,.32*B),parent='body')
 face=[loft([(-.22,0,.01,.01),(-.15,.016,.145,.145),(-.035,.035,.194,.188),(.09,.01,.17,.159),(.17,-.045,.113,.098),(.21,-.055,.03,.04)],tan),loft([(.09,-.058,.09,.075),(.16,-.065,.118,.087),(.23,-.078,.102,.069),(.30,-.084,.068,.052),(.334,-.081,.013,.012)],gold),ell((0,-.061,.312),(.074,.042,.044),black),ell((-.022,-.043,.343),(.020,.006,.008),0x756b61)]
 for q in [-1,1]:
  face.extend([ell((q*.035,-.069,.346),(.015,.009,.006),0x151210),ell((q*.062,-.094,.222),(.066,.045,.089),cream)])
  for i in range(36):
   t=i/35;z=-.06+(i%9)*.033;y=.125-(i//9)*.057;x=q*(.13+.035*np.sin(t*R));face.append(strand((x,y,z),(x+q*.025,y-.113-rng.random()*.055,z+.028),.018+rng.random()*.009,[gold,tan,cream,0xa98353][i%4]))
  for i in range(10):
   x=q*(.021+i%5*.023);face.append(strand((x,.185,-.025+i//5*.05),(x+q*.026,.104,.09+i//5*.04),.022,[tan,cream,gold][i%3]))
 a.add('skull',face,(0,.32,.49*B),parent='body')
 a.add('jaw',[ell((0,-.028,.076),(.082,.039,.096),0x94754e),ell((0,-.008,.082),(.073,.021,.088),0x513a30)],(0,-.10,.14),parent='skull')
 for i,q in enumerate([-1,1]):
  a.add('eye'+str(i),[ell((0,0,0),(.044,.032,.030),0x3e3024),ell((0,0,.024),(.028,.026,.014),0x654123),ell((0,0,.036),(.018,.021,.006),0x141211),ell((-.008,.01,.041),(.007,.006,.003),0xfaf2d8)],(q*.137,.060,.122),(0,q*.68,0),parent='skull')
  ear=[loft([(0,0,.072,.036),(.065,.015,.079,.031),(.14,.025,.052,.025),(.23,.034,.027,.013),(.29,.044,.002,.003)],gold,vertical=True),ell((0,.136,.047),(.044,.094,.010),0x9d6754)]
  for j in range(6):ear.append(strand((q*(.01+j*.01),.05,.014),(q*(.015+j*.01),-.024,.04),.012,tan))
  a.add('ear'+str(i),ear,(q*.155,.125,-.045),(0,0,-q*.20),parent='skull')
 for j,z in enumerate([-1,1]):
  for k,q in enumerate([-1,1]):
   i=j*2+k; x=q*.175*W;zp=(-.40 if z<0 else .30)*B
   a.add('upper'+str(i),[loft([(-.5,0,.051,.056),(-.25,0,.067,.067),(.10,0,.103 if z<0 else .083,.092),(.5,0,.07,.07)],gold,vertical=True)],(x,base-.115,zp),scale=(1,.23,1))
   a.add('lower'+str(i),[loft([(-.5,0,.045,.047),(-.20,0,.054,.054),(.32,0,.063,.062),(.5,0,.047,.045)],tan,vertical=True)],(x,.17,zp),scale=(1,.24,1))
   a.add('paw'+str(i),[ell((0,0,.017),(.076,.047,.101),tan)]+[ell((n*.035,-.007,.086),(.025,.028,.034),cream) for n in [-1,0,1]],(x,.05,zp+.025))
 for j,(ln,rad) in enumerate([(.20,.055),(.20,.044),(.16,.033)]):
  tail=[loft([(-ln,.075,.002,.003),(-ln*.82,.065,rad*.58,rad*.66),(-ln*.4,.04,rad,rad),(0,0,rad*.78,rad*.78)],dark)]
  for k in range(7):tail.append(strand(((-1)**k*rad*.4,.04,-ln*k/7),(((-1)**k)*rad*.65,.015,-ln*k/7-.08),rad*.34,0x6e6254))
  a.add(['tail','tailB','tailC'][j],tail,[(0,.15,-.55*B),(0,.08,-.18),(0,.09,-.17)][j],(.65 if j==0 else .15,0,0),parent=['body','tail','tailB'][j])
 a.export('scooby')

def human():
 a=Asset();jacket=0x536d54;seam=0x83916d;skin=0xc99a76;trouser=0x48515b;boot=0x594536
 torso=[loft([(-.06,0,.035,.035),(0,0,.175,.11),(.14,0,.18,.12),(.29,0,.216,.135),(.43,0,.229,.126),(.50,0,.11,.08),(.52,0,.02,.02)],jacket,True),ell((0,.51,0),(.073,.081,.072),skin),bx((0,-.017,0),(.34,.055,.226),boot),bx((0,-.018,.125),(.063,.043,.023),0xbda16b)]
 for q in [-1,1]:
  torso.extend([bx((q*.075,.39,.128),(.076,.18,.027),seam,(0,0,q*.27)),bx((q*.135,.17,.139),(.113,.087,.018),0x415948),bx((q*.135,.217,.151),(.12,.019,.023),seam),bx((q*.166,.255,.133),(.034,.37,.025),0x9a8256,(0,0,q*.045))])
  for k in range(6):torso.append(strand((q*.17,.08+k*.039,.11),(q*.103,.06+k*.039,.137),.009,0x6c805f))
 for y in [.075,.16,.245,.33]:torso.append(ell((0,y,.145),(.013,.013,.008),0xc8b381))
 a.add('torso',torso,(0,.91,0))
 head=[loft([(0,0,.025,.03),(.033,-.015,.083,.072),(.105,-.006,.111,.099),(.18,0,.121,.106),(.235,-.005,.111,.101),(.278,-.003,.06,.065),(.29,0,.006,.009)],skin,True),ell((0,.228,-.028),(.126,.072,.111),0x4c3b2d),ell((0,.125,.11),(.023,.043,.032),0xd2a581),ell((0,.078,.092),(.04,.007,.008),0x895b4c)]
 for q in [-1,1]:
  head.extend([ell((q*.12,.125,-.005),(.023,.045,.021),skin),ell((q*.13,.126,.007),(.009,.025,.009),0x946749),ell((q*.047,.161,.099),(.021,.009,.009),0xe2d6c3),ell((q*.047,.16,.108),(.007,.008,.004),0x4c5a45),ell((q*.047,.16,.112),(.004,.006,.003),0x211d19),ell((q*.047,.183,.101),(.032,.008,.006),0x5b4836),ell((q*.072,.104,.076),(.034,.027,.025),0xc49370)])
 for j in range(28):
  t=j*2*R/28;x=.103*np.cos(t);z=.089*np.sin(t)-.02;head.append(strand((x*.65,.279,z*.6),(x,.215+.025*np.sin(t),z+.025),.018,[0x534031,0x624b38,0x453529][j%3]))
 a.add('head',head,(0,.56,0),parent='torso')
 a.add('pack',[ell((0,0,0),(.18,.218,.106),0x837252),ell((0,.12,-.055),(.177,.083,.068),0xa08a60),bx((0,-.013,-.106),(.22,.15,.018),0x6e5f42)]+[bx((q*.10,0,-.117),(.035,.22,.025),0x564935) for q in [-1,1]],(0,.22,-.15),parent='torso')
 for i,q in enumerate([-1,1]):
  a.add('hip'+str(i),[loft([(-.46,0,.071,.077),(-.30,0,.087,.088),(-.10,0,.106,.106),(.02,0,.09,.095)],trouser,True),strand((q*.087,-.07,0),(q*.073,-.38,.006),.008,0x6a7377)],(q*.105,.91,0))
  a.add('knee'+str(i),[loft([(-.36,0,.048,.066),(-.22,0,.065,.068),(-.025,0,.084,.08),(.03,0,.07,.074)],trouser,True)],(0,-.43,0),parent='hip'+str(i))
  a.add('foot'+str(i),[ell((0,-.014,.054),(.083,.071,.14),boot),ell((0,-.060,.059),(.087,.025,.144),0x332d28)]+[bx((0,.026,.022+j*.03),(.079,.009,.011),0xc1ab82) for j in range(3)],(0,-.36,0),parent='knee'+str(i))
  a.add('shoulder'+str(i),[loft([(-.29,0,.055,.061),(-.18,0,.07,.075),(-.03,0,.087,.087),(.04,0,.048,.058)],jacket,True)],(q*.245,.385,0),parent='torso')
  a.add('elbow'+str(i),[loft([(-.245,0,.045,.051),(-.15,0,.059,.062),(0,0,.063,.063)],jacket,True),ell((0,-.23,0),(.056,.026,.055),0x40543e),ell((0,-.293,.008),(.045,.059,.034),skin),ell((-q*.038,-.276,.025),(.017,.036,.018),skin)]+[ell(((k-1.5)*.018,-.336,.017),(.010,.026-k*.002,.012),skin) for k in range(4)],(q*.013,-.27,0),parent='shoulder'+str(i))
 a.export('keeper')

def shelter():
 a=Asset();wall=0xc2ae8a;wood=0x76513a;trim=0xdec7a0;stone=0x9e9380;roof=0x775044;glass=0x577d80;w=4.8;d=3.6;h=2.5;f=d/2;M=[]
 M.extend([bx((0,.11,0),(4.92,.22,3.72),stone),bx((0,1.35,0),(w,h,d),wall)])
 # planked facade and irregular stone masonry foundation
 for q in [-1,1]:
  for j in range(13):
   y=.26+j*.18;M.append(bx((0,y,q*(f+.014)),(w,.018,.035),0x9b8669));M.append(bx((q*(w/2+.014),y,0),(.035,.018,d),0x9b8669))
 for side in [-1,1]:
  for j in range(3):
   for k in range(13):
    xx=-2.27+k*.36+(j%2)*.12
    if abs(xx)<.69 and side==1:continue
    M.append(bx((xx,.23+j*.15,side*(f+.04)),(.325,.13,.09),[0xa49a89,0xb6a68d,0x8e8879,0xc0ad94][(j+k)%4]))
 for q in [-1,1]:
  for z in [-f,f]:M.append(bx((q*2.35,1.39,z),(.15,2.54,.15),wood))
  for x in [-2.32,2.32]:M.append(bx((x,2.48,0),(.13,.16,3.72),wood))
  M.append(bx((0,2.48,q*f),(4.91,.16,.16),wood))
  for x in [-1.56,1.56]:
   z=q*(f+.068);M.extend([bx((x,1.53,z),(.91,.91,.10),wood),bx((x,1.53,z+q*.06),(.76,.76,.045),glass),bx((x,1.53,z+q*.09),(.045,.76,.042),trim),bx((x,1.53,z+q*.09),(.76,.045,.042),trim),bx((x,1.03,z+q*.08),(1.04,.10,.26),wood)])
   if q==1:
    M.append(bx((x,.94,z+.12),(1.02,.23,.27),0x896548))
    for i in range(7):M.extend([ell((x+(i-3)*.125,1.12,z+.14),(.095,.12,.08),0x5d7547),ell((x+(i-3)*.125,1.20,z+.15),(.053,.045,.046),[0xe9cb85,0xc88882,0xf5e5bb][i%3])])
 for q in [-1,1]:
  for z in [-.89,.89]:
   x=q*(w/2+.065);M.extend([bx((x,1.58,z),(.11,.88,.86),wood),bx((x+q*.06,1.58,z),(.04,.72,.72),glass),bx((x+q*.09,1.58,z),(.035,.72,.045),trim),bx((x+q*.09,1.58,z),(.035,.045,.72),trim)])
 M.extend([bx((0,1.06,f+.09),(1.36,2.10,.12),wood),bx((0,1.05,f+.17),(1.16,1.93,.085),0x557366),bx((0,1.56,f+.23),(.66,.62,.045),glass),bx((0,1.56,f+.26),(.045,.62,.035),trim),bx((0,1.56,f+.26),(.66,.045,.035),trim),ell((.45,.88,f+.25),(.045,.045,.03),0xc9a45b),bx((0,.065,f+.22),(1.6,.13,.46),stone)])
 for i in range(7):M.append(bx((-.50+i*.166,.52,f+.22),(.015,.92,.022),0x405a51))
 # gables and shingled roof with ridge along x
 rise=1.23;run=2.02;ang=math.atan2(rise,run);sl=math.hypot(rise,run);eave=2.60
 for q in [-1,1]:
  # triangular gable end geometry
  xx=q*2.4;verts=[[xx-.05,eave,-f],[xx-.05,eave,f],[xx-.05,eave+rise,0],[xx+.05,eave,-f],[xx+.05,eave,f],[xx+.05,eave+rise,0]];faces=[[0,1,2],[3,5,4],[0,3,4],[0,4,1],[1,4,5],[1,5,2],[2,5,3],[2,3,0]];g=tm.Trimesh(verts,faces,process=False);g.fix_normals();M.append(color(g,wall))
  for k in range(9):
   z=(k-4)*.35;height=rise*(1-abs(z)/f);M.append(bx((xx,eave+height*.48,z),(.11,height,.073),wood))
  for side in [-1,1]:
   # fascia across gable, follows roof pitch
   M.append(bx((q*2.52,eave+rise*.50,side*run*.50),(.13,.15,sl),wood,(side*ang,0,0)))
 for side in [-1,1]:
  M.append(bx((0,eave+rise*.5,side*run*.5),(5.15,.14,sl),roof,(side*ang,0,0)))
  for row in range(11):
   t=(row+.52)/11; z=side*run*t;y=eave+rise*(1-t)+.075
   for col in range(16):
    x=-2.42+col*.32+(row%2)*.10; M.append(bx((x,y,z),(.307,.065,sl/11+.026),[0x83584a,0x754b40,0x986955,0x885d4f,0x6f493e][(col*3+row*7)%5],(side*ang,0,0)))
 for k in range(16):M.append(bx((-2.42+k*.32,eave+rise+.09,0),(.315,.12,.24),0x745044))
 M.append(bx((1.36,3.70,-.82),(.47,1.35,.49),0xa79882));M.append(bx((1.36,4.39,-.82),(.63,.13,.64),wood));
 for j in range(6):M.append(bx((1.36,3.17+j*.19,-.565),(.47,.018,.022),0x7d7163))
 a.add('shelter',M);a.export('shelter')
dog();human();shelter()
