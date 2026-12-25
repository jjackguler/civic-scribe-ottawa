"""Page 2. A hand nobody drew: the paper's own letters, blown around it."""
import os
from ink import *
from PIL import Image,ImageFont,ImageDraw
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
RED='#c4381a'
FONT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/fonts/ink.woff2')
if not os.path.exists('head.ttf'):   # the paper's headline cut, as a plain file for the packer
    from fontTools.varLib.instancer import instantiateVariableFont
    f=instantiateVariableFont(TTFont(FONT),{'wght':780,'wdth':86});f.flavor=None;f.save('head.ttf')
F=TTFont('head.ttf');GS=F.getGlyphSet();CM=F.getBestCmap();UPM=F['head'].unitsPerEm
LET='abdehilmnoprstvwyABDEGHLMNOPRSTVWZ'   # no letters that could fall into an ugly word
def page(W,H,cx,cy,size,rot,seed,out,reach=1.0,arm=(0,900),far=1.9,void=None,sizes=(104,72,50,35,25,18,12.5,9),tries=(50,150,450,1200,3000,6500,12000,18000),bg=1):
    g=np.random.default_rng(seed)
    n=1400;D=Image.fromarray(hand(n,3,True).astype('f4'));k=size*5.2/n   # px per sdf pixel
    D=D.rotate(rot,resample=Image.BICUBIC,fillcolor=3)
    y,x=np.mgrid[0:H,0:W].astype('f4');sx=(x-cx)/k+n/2;sy=(y-cy)/k+.54*n
    from scipy.ndimage import map_coordinates,gaussian_filter
    d0=map_coordinates(np.array(D),[sy,sx],order=1,cval=3.)
    # outside its window the field goes on as plain distance
    r=np.hypot(x-cx,y-cy)/size;d0=np.where(d0>2.4,np.maximum(d0,r-.9),d0)
    d0=np.minimum(d0,cap(x,y,(cx+size*.0,cy+size*.75),(cx+arm[0],cy+arm[1]),size*.275,size*.33)/size)
    inside=d0<0
    lob=gaussian_filter(g.random((H,W)).astype('f4'),min(W,H)*.09);lob=(lob-lob.min())/(lob.max()-lob.min())
    lobe=np.clip(.12+1.25*lob,0,1)
    if void is not None:lobe*=void(x,y)
    taken=inside.copy();items=[]
    for s,t in zip(sizes,tries):
        # breath carries pigment out from the hand: fine grains at its edge, whole letters further off
        q0=np.log(s/sizes[-1])/np.log(sizes[0]/sizes[-1]);want=.02+q0**1.7*far
        w=(np.exp(-((d0-want)/(.10+.62*q0*reach))**2)*lobe*(~inside)).ravel();w=np.cumsum(w);p=np.searchsorted(w,g.random(t)*w[-1])
        fonts=ImageFont.truetype('head.ttf',int(round(s*1.35)))
        for q in p:
            py,px=divmod(int(q),W);ch=LET[g.integers(len(LET))];a=float(-np.degrees(np.arctan2(py-(cy+.1*size),px-cx))+g.normal(0,16))
            im=Image.new('L',(int(s*2.1),)*2);dr=ImageDraw.Draw(im);bb=dr.textbbox((0,0),ch,font=fonts);m=im.size[0]/2;dr.text((m-(bb[0]+bb[2])/2,m-(bb[1]+bb[3])/2),ch,255,font=fonts)
            im=np.array(im.rotate(a,resample=Image.BILINEAR))>70
            pad=1 if s<25 else 2 if s<60 else 3
            from scipy.ndimage import binary_dilation
            im2=binary_dilation(im,iterations=pad)
            h=im.shape[0];x0,y0=px-h//2,py-h//2;xa,xb,ya,yb=max(0,x0),min(W,x0+h),max(0,y0),min(H,y0+h)
            sub=im2[ya-y0:yb-y0,xa-x0:xb-x0];tk=taken[ya:yb,xa:xb];ins=inside[ya:yb,xa:xb]
            if (tk&~ins&sub).any():continue
            f=(ins&sub).sum()/max(1,sub.sum())
            if f>.5:continue
            taken[ya:yb,xa:xb]|=im[ya-y0:yb-y0,xa-x0:xb-x0];items.append((ch,px,py,s*1.35,a,(bb[0]+bb[2])/2/round(s*1.35),(bb[1]+bb[3])/2/round(s*1.35),s))
    asc=ImageFont.truetype('head.ttf',1000).getmetrics()[0]/1000
    used=sorted({i[0] for i in items});ids={c:f'g{i}' for i,c in enumerate(used)};defs=''
    for c in used:
        p=SVGPathPen(GS,ntos=lambda v:f'{v:.0f}');GS[CM[ord(c)]].draw(p);defs+=f'<path id="{ids[c]}" d="{p.getCommands()}"/>'
    q=np.pad(np.array(d0[::2,::2],dtype=float),1,constant_values=1.);sil=poly(q,np.r_[-2,np.arange(0,W,2),W+2],-np.r_[-2.,np.arange(0,H,2.),H+2]) # closed at the paper's edge
    body=[]
    for ch,px,py,fs,a,ox,oy,s in items:
        col=INK if g.random()<.16 else RED;e=fs/UPM
        body.append(f'<use href="#{ids[ch]}" fill="{col}" transform="translate({px} {py})rotate({-a:.0f})scale({e:.4f} {-e:.4f})translate({-ox*UPM:.0f} {-(asc-oy)*UPM:.0f})"/>')
    b=f'<rect width="{W}" height="{H}" fill="{PAPER}"/>' if bg else ''
    open(out,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><defs>{defs}<clipPath id="c"><path clip-rule="evenodd" d="M0 0H{W}V{H}H0Z{d(sil,1,0,0)}"/></clipPath></defs>{b}<g clip-path="url(#c)">{"".join(body)}</g></svg>');print(out,len(items))
