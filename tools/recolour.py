"""Make recoloured stand-ins from existing art: python tools/recolour.py  (needs pillow, numpy, scipy)"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ART=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','art')
# new id: (source, which pixels, hue 0-255 or None, saturation x, brightness x and +)
BLUE=lambda h,s,v:(h>135)&(h<185)&(s>70)
CLOTH=lambda h,s,v:(h>20)&(h<48)&(s>15)&(s<90)&(v>120)
JOBS={'bou':('alb',BLUE,28,.22,1.25,70),'orl':('alb',BLUE,140,.75,1.25,45),
      'york':('gam',CLOTH,158,2.2,.68,0),'erp':('will',CLOTH,62,1.5,.62,0)}
for new,(src,pick,hue,sx,vx,va) in JOBS.items():
    for end in('-a.webp','-b.png','-p.png'):
        im=Image.open(f'{ART}/{src}{end}').convert('RGBA');a=im.getchannel('A')
        h,s,v=[c.astype(float) for c in np.moveaxis(np.array(im.convert('RGB').convert('HSV')),2,0)]
        m=pick(h,s,v)&(np.array(a)>20)
        if pick is CLOTH:  # drop small patches, which are skin
            l,n=nd.label(m);z=nd.sum(m,l,range(1,n+1));m=np.isin(l,1+np.where(z>m.sum()*.003)[0])
        h[m]=hue;s[m]=np.clip(s[m]*sx,0,255);v[m]=np.clip(v[m]*vx+va,0,255)
        out=Image.fromarray(np.stack([h,s,v],2).astype('uint8'),'HSV').convert('RGB');out.putalpha(a)
        out.save(f'{ART}/{new}{end}',**({'quality':86} if end.endswith('webp') else {'optimize':True}))
