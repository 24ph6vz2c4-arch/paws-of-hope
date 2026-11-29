# Original dog models based on our own mesh construction helpers.
from pathlib import Path
import numpy as np, trimesh as tm
src=Path(__file__).with_name('generate_assets.py').read_text(); exec(src.rsplit('dog();human();shelter()',1)[0])
specs=[('yorkshire',.91,.88,.78,.69,'prick',0x524f50,0xc19c71,True),('mixed_fado',1,.97,1,1,'half',0xb87943,0xf2d0a0,False),('labrador',1.07,1.14,1.08,1.08,'drop',0xd5b176,0xf4dfb2,False),('terrier',.94,.88,.86,.88,'half',0x817a72,0xddd2bb,True),('mixed_milo',1.09,.98,1.02,1.14,'drop',0x955b43,0xe8c099,False),('spaniel',1.04,1.02,.78,.92,'long',0x694934,0xd9b090,True),('husky',1.09,.98,1.14,1.15,'prick',0x55585c,0xe4dfd3,True)]
for name,B,W,L,SN,ear,dark,light,fur in specs:
 a=Asset(); base=.59+(L-1)*.39; rng=np.random.default_rng(sum(map(ord,name)))
 def coat(v):
  f=np.clip((-v[:,1]+.025+.015*np.sin(v[:,2]*19))/.20,0,1)
  if name=='husky':f=np.maximum(f,np.clip((.09-v[:,1]+abs(v[:,0])*.25)/.17,0,1))
  return rgb(dark)*(1-f[:,None])+rgb(light)*f[:,None]
 body=[loft([(-.65*B,0,.01,.015),(-.58*B,-.015,.16*W,.18),(-.39*B,.018,.231*W,.225),(-.12*B,.036,.205*W,.187),(.18*B,.032,.255*W,.277),(.39*B,.05,.205*W,.255),(.52*B,.09,.08,.15),(.56*B,.10,.01,.015)],coat,n=24)]
 if fur:
  for q in [-1,1]:
   for i in range(24):
    z=(-.46+(i%8)*.12)*B;y=.13-(i//8)*.095;x=q*(.175*W+.038*np.sin((z+.55)*3.1));body.append(strand((x,y,z),(x+q*.015,y-(.16 if name=='yorkshire' else .08),z-.045),.024+rng.random()*.010,int([dark,light,dark][i%3])))
 for i in range(20):
  t=i*2*R/20;body.append(ell((.163*W*np.cos(t),.20+.15*np.sin(t),.43*B-.045*np.sin(t)),(.027,.027,.035),0x557c70 if name=='yorkshire' else 0x9a5945))
 body.append(ell((0,.09,.58*B),(.035,.045,.013),0xcda85d));a.add('body',body,(0,base,0))
 a.add('neck',[loft([(-.16,-.02,.13,.14),(0,.055,.22*W,.22),(.13,.19,.18*W,.23),(.25,.32,.13*W,.14),(.30,.35,.025,.04)],coat,n=24)],(0,.08,.32*B),parent='body')
 nz=.34*SN+.08; face=[loft([(-.22,0,.01,.01),(-.15,.016,.16,.16),(-.035,.035,.205,.20),(.10,.01,.18,.17),(.17,-.045,.123,.107),(.21,-.055,.035,.04)],light if name=='yorkshire' else coat,n=24),loft([(.09,-.058,.10,.09),(.16,-.065,.13,.10),(.26*SN+.08,-.085,.10,.07),(.33*SN+.08,-.085,.075,.055),(.36*SN+.08,-.083,.015,.015)],light,n=24),ell((0,-.062,nz),(.077,.046,.043),0x242323),ell((-.022,-.042,nz+.028),(.020,.007,.008),0x706960)]
 for q in [-1,1]:
  face.append(ell((q*.037,-.069,nz+.033),(.015,.009,.006),0x171513))
  if fur:
   for j in range(12):
    x=q*(.13+.024*rng.random());y=.12-(j//6)*.07;z=-.06+(j%6)*.05;face.append(strand((x,y,z),(x+q*.021,y-(.12 if name=='yorkshire' else .065),z+.025),.018+rng.random()*.007,light if j%3 else dark))
 a.add('skull',face,(0,.32,.49*B),parent='body');a.add('jaw',[ell((0,-.028,.105*SN),(.082,.039,.12*SN),light),ell((0,-.008,.105*SN),(.073,.021,.12*SN),0x513a30)],(0,-.10,.14),parent='skull')
 for i,q in enumerate([-1,1]):
  a.add('eye'+str(i),[ell((0,0,0),(.044,.032,.030),0x3e3024),ell((0,0,.024),(.028,.026,.014),0x8db6ce if name=='husky' else 0x80552f),ell((0,0,.036),(.018,.021,.006),0x141211),ell((-.008,.01,.041),(.007,.006,.003),0xfaf2d8)],(q*.137,.060,.122),(0,q*.5,0),parent='skull')
  h={'prick':.29,'half':.19,'drop':.26,'long':.36}[ear];sg=1 if ear=='prick' else -1;ew=.073 if ear=='prick' else .096;em=loft([(0,0,ew,.035),(.25*h,.012,ew*1.1,.035),(.60*h,.025,ew*.8,.028),(h,.035,.004,.008)],light if name=='yorkshire' else dark,vertical=True,n=20);em.vertices[:,1]*=sg;em.fix_normals();a.add('ear'+str(i),[em,ell((0,sg*h*.45,.036),(ew*.50,h*.29,.011),0x9c7364)],(q*.155,.125,-.045),(0,0,q*(-.20 if ear=='prick' else .35 if ear in ['drop','long'] else -.72)),parent='skull')
 for j,z in enumerate([-1,1]):
  for k,q in enumerate([-1,1]):
   i=j*2+k;x=q*.175*W;zp=(-.40 if z<0 else .30)*B;hip=base-.035;floor=.051;mid=(hip+floor)*.5
   a.add('upper'+str(i),[loft([(-.5,0,.051,.056),(-.25,0,.067,.067),(.10,0,.12 if z<0 else .095,.09),(.5,0,.07,.07)],dark,vertical=True,n=18)],(x,(hip+mid)*.5,zp),scale=(1,(hip-floor)*.5,1))
   a.add('lower'+str(i),[loft([(-.5,0,.043,.047),(-.20,0,.054,.054),(.32,0,.063,.062),(.5,0,.047,.045)],light,vertical=True,n=18)],(x,(mid+floor)*.5,zp),scale=(1,(hip-floor)*.5,1))
   a.add('paw'+str(i),[ell((0,0,.017),(.076,.047,.101),light)]+[ell((n*.035,-.007,.086),(.025,.028,.034),light) for n in [-1,0,1]],(x,.051,zp+.025))
 for j,(ln,rad) in enumerate([(.20,.096 if name=='husky' else .055),(.20,.074 if name=='husky' else .044),(.16,.049 if name=='husky' else .033)]):
  m=loft([(-ln,.075,.002,.003),(-ln*.82,.065,rad*.58,rad*.66),(-ln*.4,.04,rad,rad),(0,0,rad*.78,rad*.78)],light if name=='husky' and j==2 else dark,n=16);a.add(['tail','tailB','tailC'][j],[m],[(0,.15,-.55*B),(0,.08,-.18),(0,.09,-.17)][j],(.60 if j==0 else .12,0,0),parent=['body','tail','tailB'][j])
 a.export(name)
