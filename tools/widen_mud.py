"""Extend the painted mud to the woods: reads source-art/map-before-wide-mud.jpg, writes art/map.jpg."""
import numpy as np
from pathlib import Path
from PIL import Image
from scipy.ndimage import gaussian_filter
here=Path(__file__).parent.parent/'art'; C=120
a=np.asarray(Image.open(here.parent/'source-art/map-before-wide-mud.jpg').convert('RGB')).astype(float); H,W,_=a.shape
rng=np.random.default_rng(7)
noise=gaussian_filter(rng.normal(size=(H,W)),(5,16)); noise/=noise.std()
noise2=gaussian_filter(rng.normal(size=(H,W)),(2,7)); noise2/=noise2.std()
new=[(3,3,1),(3,8,-1),(4,2,1),(5,2,1),(4,9,-1),(5,9,-1),(6,3,1),(7,3,1),(6,8,-1),(7,8,-1)]   # row, col, direction toward the old mud
cells=np.zeros((H,W)); src=np.zeros_like(a); 
for r,c,d in new:
    x0,x1=c*C-30,(c+1)*C+30
    if d>0: x1+=40
    else: x0-=40
    cells[r*C:(r+1)*C,x0+30:x1-30]=1
# distance-like field: blurred cell mask with a ragged edge
f=gaussian_filter(cells,13)+noise*.07+noise2*.06; m=np.clip((f-.42)/.16,0,1)
for side,sh in((slice(0,W//2),2*C),(slice(W//2,W),-2*C)):
    t=np.roll(a,-sh,axis=1); src[:,side]=t[:,side]
# keep tree crowns that lean into the new squares: dark or orange/green saturated pixels near the wood edge
out=a*(1-m[...,None])+src*m[...,None]
Image.fromarray(out.clip(0,255).astype('uint8')).save(here/'map.jpg',quality=90)
