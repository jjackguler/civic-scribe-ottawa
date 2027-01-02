# The back-page cat: our own drawing (2 Jan 2027), made from nothing but the curves below. Needs Pillow.
# python3 scripts/assets/cat.py public/img/editions/cat.webp
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
K=4; N=300*K
INK=(20,23,26); CORAL=(255,111,82); SUN=(251,203,53); PAPER=(252,250,243)
def bez(p,n=26):
    """Closed or open run of cubic pieces: [start, (c1, c2, end), ...]."""
    out=[p[0]]
    for c1,c2,e in p[1:]:
        s=out[-1]
        for i in range(1,n+1):
            t=i/n; u=1-t
            out.append(tuple(u**3*s[k]+3*u*u*t*c1[k]+3*u*t*t*c2[k]+t**3*e[k] for k in (0,1)))
    return [(x*K,y*K) for x,y in out]
def layer(): im=Image.new('L',(N,N)); return im, ImageDraw.Draw(im)
def stroke(d,pts,w,fill=255):
    w*=K
    for x,y in pts: d.ellipse((x-w/2,y-w/2,x+w/2,y+w/2),fill=fill)
    d.line(pts,fill=fill,width=int(w),joint='curve')
body=bez([(62,176),((70,128),(112,116),(150,124)),((176,130),(196,128),(206,140)),((222,160),(216,196),(196,206)),((160,220),(104,222),(80,210)),((64,202),(58,194),(62,176))])
head=bez([(176,118),((174,96),(178,70),(184,46)),((198,54),(210,62),(218,72)),((230,70),(240,70),(250,73)),((258,62),(268,52),(282,44)),((286,70),(290,96),(284,120)),((280,146),(256,158),(230,157)),((204,157),(180,146),(176,118))])
tail=bez([(74,190),((36,182),(20,150),(30,118)),((36,98),(58,92),(64,108)),((68,120),(54,126),(50,116))])
legs=[bez([(92,200),((88,222),(80,236),(70,252))]),bez([(118,206),((120,226),(122,240),(128,252))]),bez([(172,204),((170,224),(168,238),(164,252))]),bez([(194,198),((204,218),(214,232),(226,246))])]
back=(0,2); m,d=layer(); d.polygon(body,fill=255); d.polygon(head,fill=255); stroke(d,tail,17)
for l in legs: stroke(d,l,19)
edge=m.filter(ImageFilter.GaussianBlur(5*K)).point(lambda v:255 if v>44 else 0).filter(ImageFilter.GaussianBlur(K*.6))
im=Image.new('RGBA',(N,N),(0,0,0,0))
sh=Image.new('RGBA',(N,N),(8,8,14,0)); sh.putalpha(ImageChops.offset(edge,2*K,6*K).filter(ImageFilter.GaussianBlur(5*K)).point(lambda v:int(v*.3))); im.alpha_composite(sh)
def paint(mask,c): im.paste(Image.new('RGBA',(N,N),c+(255,)),(0,0),mask)
paint(edge,PAPER)
# far legs in ink, the rest in coral
f,d=layer(); stroke(d,legs[1],19); stroke(d,legs[2],19); paint(f,INK)
f,d=layer(); stroke(d,tail,17); stroke(d,legs[0],19); stroke(d,legs[3],19); d.polygon(body,fill=255); paint(f,CORAL); bodymask=f
# stripes stay inside the body
s,d=layer()
for x in (88,112,136,160): stroke(d,bez([(x+8,112),((x+2,134),(x+2,148),(x+6,166))]),8)
for a in (26,44): stroke(d,tail[a:a+4],20)
paint(ImageChops.multiply(s,bodymask),INK)
# the head lies on the body with its own thin edge of paper
h,d=layer(); d.polygon(head,fill=255); rim=h.filter(ImageFilter.GaussianBlur(2.5*K)).point(lambda v:255 if v>40 else 0).filter(ImageFilter.GaussianBlur(K*.5)); paint(ImageChops.multiply(rim,edge),PAPER); paint(h,CORAL)
e,d=layer(); d.polygon([(190*K,62*K),(207*K,74*K),(191*K,86*K)],fill=255); d.polygon([(275*K,60*K),(260*K,74*K),(276*K,86*K)],fill=255); paint(e,INK)
e,d=layer()
for x in (210,252): d.ellipse(((x-13)*K,91*K,(x+13)*K,119*K),fill=255)
paint(e,SUN)
e,d=layer()
for x in (213,255): d.ellipse(((x-4)*K,93*K,(x+4)*K,117*K),fill=255)
d.polygon([(226*K,124*K),(238*K,124*K),(232*K,131*K)],fill=255)
stroke(d,bez([(232,130),((231,140),(222,142),(217,137))]),3.4); stroke(d,bez([(232,130),((233,140),(242,142),(247,137))]),3.4)
for a,b in (((203,128),(183,124)),((203,134),(184,137)),((261,128),(280,124)),((261,134),(279,137))): stroke(d,[(a[0]*K,a[1]*K),(b[0]*K,b[1]*K)],2.6)
for x in (221,232,243): stroke(d,[(x*K,74*K),(x*K,84*K)],5)
paint(e,INK)
g=Image.new('RGBA',(N,N),(0,0,0,0)); gm,d=layer(); d.ellipse((50*K,254*K,250*K,268*K),fill=46); g.putalpha(gm.filter(ImageFilter.GaussianBlur(K))); g.alpha_composite(im)
g.resize((300,300),Image.LANCZOS).save(sys.argv[1],quality=90,method=6)
