"""Cut three-pose green-screen sheets: python tools/poses.py <id> ...
Reads source-art/<id>.jpg. Writes <id>-a.webp (three poses in a strip, for fights), <id>-b.png (board), <id>-p.png (portrait)
and prints the POSE entry for index.html. Needs pillow, numpy, scipy.
SHEET: ground line y, head top y, foot-centre x of each pose, portrait box (centre x, top y, size), mirror for French, height in board units."""
import sys, json, numpy as np
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
from scipy import ndimage
here=Path(__file__).parent.parent/'art'
SHEET={
 'henry':dict(g=1008,t=243,x=[385,957,1500],p=(400,215,400),flip=0,k=122),
 'will': dict(g=1072,t=240,x=[336,916,1549],p=(340,215,430),flip=0,k=122),
 'alb':  dict(g=1008,t=198,x=[330,875,1458],p=(350,170,420),flip=1,k=122),
 'gam':  dict(g=1033,t=262,x=[335,981,1513],p=(360,235,420),flip=0,k=122),
 'col':  dict(g=1032,t=138,x=[343,940,1590],p=(370,110,470),flip=1,k=122),
 'mors': dict(g=1022,t=114,x=[406,955,1540],p=(410,88,470),flip=0,k=122),
 'sav':  dict(g=1018,t=328,x=[345,925,1620],p=(350,300,330),flip=1,k=128),
 'blue': dict(src='sav',g=1018,t=328,x=[345,925,1620],p=(350,300,330),flip=1,k=128,blue=1),   # stand-in for the other French riders
}
BODY=460
def key(a):
    r,g,b=a[...,0],a[...,1],a[...,2]; m=np.maximum(r,b); al=np.clip(1-(g-m-25)/110,0,1)
    a[...,1]=np.minimum(g,m*1.02); return al
for i in sys.argv[1:]:
    S=SHEET[i]; a=np.asarray(Image.open(here.parent/'source-art'/(S.get('src',i)+'.jpg')).convert('RGB')).astype(float).copy(); al=key(a)
    if S.get('blue'):
        r,g,b=a[...,0].copy(),a[...,1].copy(),a[...,2].copy(); red=np.clip((r-np.maximum(g,b)-38)/25,0,1)*(np.abs(g-b)<22)*(np.minimum(g,b)<r*.52)
        for c,v in((0,g*.95),(1,g*.6+r*.25),(2,r*.86)): a[...,c]=a[...,c]*(1-red)+v*red
    lab,n=ndimage.label(al>.08,np.ones((3,3))); cen=ndimage.center_of_mass(al>.08,lab,range(1,n+1)); size=ndimage.sum(al>.08,lab,range(1,n+1))
    who=np.full(n+1,-1)
    for j,(c,s) in enumerate(zip(cen,size)):
        if s>=25: who[j+1]=int(np.argmin([abs(c[1]-x) for x in S['x']]))
    own=who[lab]; z=BODY/(S['g']-S['t']); fr=[]
    for p in range(3):
        m=own==p; ys,xs=np.where(m); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        im=Image.fromarray(np.dstack([a,al*m*255]).astype('uint8'),'RGBA').crop((x0,y0,x1,y1)); ax,ay=S['x'][p]-x0,S['g']-y0
        if p==0:
            cx,ty,sz=S['p']; port=im.crop((cx-sz//2-x0,ty-y0,cx+sz//2-x0,ty-y0+sz)).resize((336,336),Image.LANCZOS)
        if S['flip']: im=im.transpose(Image.FLIP_LEFT_RIGHT); ax=im.width-ax
        fr.append((im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS),round(ax*z),round(ay*z)))
    if S['flip']: port=port.transpose(Image.FLIP_LEFT_RIGHT)
    port.save(here/(i+'-p.png'),optimize=True)
    W=sum(f[0].width for f in fr)+8; st=Image.new('RGBA',(W,max(f[0].height for f in fr))); x=0; out=[]
    for im,ax,ay in fr: st.paste(im,(x,0)); out.append([x,im.width,im.height,ax,ay]); x+=im.width+4
    st.save(here/(i+'-a.webp'),quality=88,method=6)
    im,ax,ay=fr[0]; q=200/BODY; p=6; sm=im.resize((round(im.width*q),round(im.height*q)),Image.LANCZOS); c=Image.new('RGBA',(sm.width+2*p,sm.height+2*p)); c.paste(sm,(p,p)); A=c.getchannel('A')
    rgb=ImageEnhance.Brightness(c.convert('RGB')).enhance(1.1); rgb.putalpha(A)
    e=Image.new('RGBA',c.size,(24,18,10,0)); e.putalpha(A.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8)).point(lambda v:int(v*.7)))
    Image.alpha_composite(e,rgb).save(here/(i+'-b.png'),optimize=True)
    print(i+':'+json.dumps(dict(k=S['k'],f=out,s=[c.width,c.height,round(ax*q)+p,round(ay*q)+p]),separators=(',',':')).replace('"','')+',')
