import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
i,o=sys.argv[1:3];a=np.asarray(Image.open(i).convert('RGB')).astype('f4')/255;h,w=a.shape[:2];k=max(w,h)/1600
L=a.max(-1,keepdims=True);hi=a*np.clip((L-.72)/.28,0,1)
for s,g in((6,.16),(28,.22),(110,.30)):a=1-(1-a)*(1-np.stack([G(hi[...,c],s*k) for c in range(3)],-1)*g)
y,x=np.mgrid[0:h,0:w];v=1-.42*np.clip(np.hypot((x/w-.5)*1.25,(y/h-.45)*1.1)-.25,0,1)**1.3;a=a*v[...,None]
r=np.random.default_rng(1).normal(0,.012,(h,w,1));a=np.clip(a+r,0,1);Image.fromarray((a*255).astype('u1')).save(o,quality=88,method=6) if o.endswith('webp') else Image.fromarray((a*255).astype('u1')).save(o)
