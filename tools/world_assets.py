# Original standalone world objects, in the same style as the main building.
from pathlib import Path
src=Path(__file__).with_name('generate_assets.py').read_text();exec(src.rsplit('dog();human();shelter()',1)[0])
# Clinic built from the same architectural language, with a different wall/roof palette.
code=src[src.index('def shelter():'):src.rindex('dog();human();shelter()')];code=code.replace('def shelter():','def clinic():').replace('wall=0xc2ae8a;wood=0x76513a;trim=0xdec7a0;stone=0x9e9380;roof=0x775044;glass=0x577d80','wall=0xb9c0ab;wood=0x5c6551;trim=0xe0d5b9;stone=0x9e9380;roof=0x566d68;glass=0x577d80').replace('[0x83584a,0x754b40,0x986955,0x885d4f,0x6f493e]','[0x5d756c,0x64776b,0x708476,0x526962,0x4c635b]').replace('0x745044','0x4d6359').replace("a.add('shelter',M);a.export('shelter')","a.add('shelter',M);a.export('clinic')")
exec(code);clinic()
# Open front, wooden walls and a layered tiled roof. Geometry matches the current pen footprint.
a=Asset();M=[];wall=0xcaa783;wood=0x826348;trim=0xe4cba3;roof=0x925c48
M.extend([bx((0,.09,0),(2.09,.18,1.68),0x9e9582),bx((0,.73,-.75),(2,1.1,.10),wall)])
for q in [-1,1]:
 M.extend([bx((q*.95,.73,0),(.10,1.1,1.6),wall),bx((q*.74,.73,.77),(.51,1.1,.10),wall),bx((q*.98,.73,.79),(.09,1.14,.11),wood),bx((q*.49,.72,.81),(.065,1.1,.07),trim)])
 for y in np.arange(.23,1.24,.15):M.extend([bx((q*1.004,y,0),(.015,.018,1.59),0xa28465),bx((q*.74,y,.825),(.48,.018,.015),0xa28465)])
M.extend([bx((0,1.22,.78),(2,.20,.10),wall),bx((0,.17,.19),(1.85,.04,1.14),0xc7ab85),bx((0,.19,.95),(1.08,.09,.28),0x998e78),ell((0,.235,-.32),(.62,.07,.45),0xc7b394)])
# roof ridge along x
rise=.47;run=.92;ang=math.atan2(rise,run);sl=math.hypot(rise,run)
for q in [-1,1]:
 xx=q*1.0;v=[[xx-.04,1.38,-.8],[xx-.04,1.38,.8],[xx-.04,1.85,0],[xx+.04,1.38,-.8],[xx+.04,1.38,.8],[xx+.04,1.85,0]];faces=[[0,1,2],[3,5,4],[0,3,4],[0,4,1],[1,4,5],[1,5,2],[2,5,3],[2,3,0]];m=tm.Trimesh(v,faces,process=False);m.fix_normals();M.append(color(m,wall));M.append(bx((0,1.38+rise*.5,q*run*.5),(2.18,.08,sl),roof,(q*ang,0,0)))
 for row in range(5):
  t=(row+.52)/5
  for col in range(8):M.append(bx((-.95+col*.27+(row%2)*.035,1.44+rise*(1-t),q*run*t),(.255,.043,sl/5+.02),[0x945d4b,0xa36c53,0x805242][(row+col)%3],(q*ang,0,0)))
M.append(bx((0,1.88,0),(2.18,.085,.20),roof));a.add('kennel',M);a.export('kennel')
