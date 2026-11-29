# Generates the original v119 building and garden GLBs. No external assets.
from pathlib import Path
src=Path(__file__).with_name('generate_assets.py').read_text();exec(src.rsplit('dog();human();shelter()',1)[0])
code=src[src.index('def shelter():'):src.rindex('dog();human();shelter()')]
extra='''
 # Sculpted timber shutters, lintels and iron hinges; inset joinery on every window.
 for q in [-1,1]:
  for x in [-1.56,1.56]:
   z=q*(f+.18)
   for side in [-1,1]:
    xx=x+side*.54
    M.append(bx((xx,1.53,z),(.25,.79,.07),0x637b69))
    for k in range(5):M.append(bx((xx,1.25+k*.14,z+q*.044),(.22,.036,.025),0x82917a))
    for yy in [1.25,1.80]:M.append(bx((xx,yy,z+q*.058),(.25,.045,.025),0x524c40))
   M.append(bx((x,2.025,z),(1.15,.095,.17),wood))
  # Copper rain gutter below the eaves; stone and timber return around corners.
  M.append(bx((0,2.54,q*2.045),(5.16,.11,.14),0x6a7265))
  for xx in [-2.46,2.46]:
   M.append(bx((xx,1.31,q*2.01),(.075,2.38,.075),0x6a7265))
   for yy in [.55,1.45,2.2]:M.append(bx((xx,yy,q*2.01),(.11,.048,.12),0x514b40))
 for q in [-1,1]:
  # Side masonry foundation, small attic vent, and roof-edge trim.
  for row in range(3):
   for j in range(9):
    z=-1.60+j*.37+(row%2)*.08
    M.append(bx((q*2.45,.24+row*.145,z),(.095,.12,.33),[0xa49a89,0xb6a68d,0x8e8879,0xc0ad94][(j+row)%4]))
  M.append(bx((q*2.465,3.04,0),(.075,.48,.54),wood))
  M.append(bx((q*2.51,3.04,0),(.035,.36,.41),0x45473c))
  for j in range(5):M.append(bx((q*2.535,2.90+j*.072,0),(.04,.035,.43),trim))
  # Side corner braces, visible from all camera angles.
  for zz in [-1.52,1.52]:M.append(bx((q*2.47,2.12,zz),(.10,.51,.10),wood,(.62 if zz>0 else -.62,0,0)))
 # Three stone entrance treads, bevel-like layered edges, door planks and latch.
 for j in range(3):M.append(bx((0,.045+j*.035,f+.50-j*.12),(1.67-j*.08,.075+j*.035,.32),[0x989181,0xb2a58e,0xc4b49a][j]))
 M.extend([bx((0,1.03,f+.255),(1.10,.055,.033),0x41594e),bx((0,.18,f+.255),(1.10,.09,.033),0x41594e)])
 for j in range(4):M.append(bx((-.36+j*.24,1.05,f+.225),(.018,1.84,.025),0x728a75))
'''
code=code.replace(" a.add('shelter',M);a.export('shelter')",extra+" a.add('shelter',M);a.export('shelter')")
exec(code);shelter()
clinic=code.replace('def shelter():','def clinic():').replace('wall=0xc2ae8a;wood=0x76513a;trim=0xdec7a0;stone=0x9e9380;roof=0x775044;glass=0x577d80','wall=0xb9c0ab;wood=0x5c6551;trim=0xe0d5b9;stone=0x9e9380;roof=0x566d68;glass=0x577d80').replace('[0x83584a,0x754b40,0x986955,0x885d4f,0x6f493e]','[0x5d756c,0x64776b,0x708476,0x526962,0x4c635b]').replace('0x745044','0x4d6359').replace("a.export('shelter')","a.export('clinic')")
exec(clinic);clinic()
# Rainwater barrel, individual staves, hoops, lid and tap. Low enough not to obstruct walking.
a=Asset();M=[]
for j in range(18):
 t=j*2*math.pi/18;M.append(bx((math.sin(t)*.28,.37,math.cos(t)*.28),(.097,.69,.083),[0x856548,0x997552,0xa8835c,0x775b42][j%4],(0,t,0)))
for yy in [.13,.38,.63]:
 for j in range(18):
  t=j*2*math.pi/18;M.append(bx((math.sin(t)*.325,yy,math.cos(t)*.325),(.118,.05,.035),0x50564f,(0,t,0)))
M.append(ell((0,.73,0),(.33,.035,.33),0x927453));M.append(bx((0,.77,0),(.24,.03,.075),0x5c4c39));M.extend([bx((0,.20,.35),(.075,.06,.15),0xb29958),bx((0,.16,.42),(.07,.08,.07),0xb29958)])
a.add('barrel',M);a.export('rain_barrel')
# A timber flower trough, with planted lavender and leaf clusters.
S=tm.creation.uv_sphere(count=[7,5]);a=Asset();M=[bx((0,.12,0),(1.0,.22,.46),0x88694a),bx((0,.24,0),(.87,.026,.34),0x514535)]
for q in [-1,1]:
 M.extend([bx((q*.49,.16,0),(.09,.30,.49),0xb39569),bx((0,.26,q*.23),(1.02,.08,.07),0xa1825c)])
 for xx in [-.35,.35]:M.append(bx((xx,.09,q*.24),(.08,.18,.07),0x6f5540))
for j in range(7):
 x=-.38+j*.125
 for k in range(5):
  t=k*math.pi*2/5+j;M.append(ell((x+math.cos(t)*.065,.32+(.025*(k%2)),math.sin(t)*.11),(.035,.078,.025),[0x637e4c,0x819257,0x4e7048][k%3],(0,t,.55)))
 for k in range(2):
  xx=x+(k-.5)*.045;z=(k-.5)*.13;h=.50+.065*((j+k)%3);M.append(strand((xx,.26,z),(xx,h,z),.014,0x596c45));M.append(ell((xx,h,z),(.032,.068,.034),[0x9a8ab0,0xb3a1c6,0x80779e][j%3]))
a.add('trough',M);a.export('flower_trough')
