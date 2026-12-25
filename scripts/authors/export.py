import sys,subprocess
from PIL import Image
D='../../public/img/authors/'
def save(im,p,limit,**k):
    q=86
    while True:
        im.save(p,quality=q,**k)
        import os
        if os.path.getsize(p)<limit or q<50:print(p.split('/')[-1],os.path.getsize(p)//1000,q);return
        q-=4
n,slug=sys.argv[1:3]
subprocess.run(['python3','post.py',f'f{n}.png',f'f{n}p.png']);subprocess.run(['python3','post.py',f'f{n}t.png',f'f{n}tp.png'])
a=Image.open(f'f{n}p.png');t=Image.open(f'f{n}tp.png')
save(a,D+slug+'.webp',400000,method=6);save(t,D+slug+'-tall.webp',310000,method=6);save(a.resize((720,405),Image.LANCZOS),D+slug+'-s.webp',66000,method=6)
save(a.resize((1200,675),Image.LANCZOS),D+slug+'.jpg',250000,optimize=True)
