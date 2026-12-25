"""Draws every picture of the author's page. python3 build.py [name ...]; needs shot.mjs for the pixels."""
import sys,os,subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import cave as C,hand as H,door as D
from ink import *
from shapely import affinity
HERE=os.path.dirname(os.path.abspath(__file__));SHOT=os.environ.get('SHOT',os.path.join(HERE,'shot.mjs'))
OUT=os.path.join(HERE,'../../public/img/authors/');os.makedirs(OUT,exist_ok=True)
A,B,E='the-first-cave-with-no-solitude','hands','nobody-locks-that-door'
def left(x0,x1):return lambda x,y:np.clip((x-x0)/(x1-x0),0,1)**1.3
row=lambda x,s,n,k,p=0:[(x+i*s*k,s,i+1+p) for i in range(n)]
JOBS={
 # name: (width, height, pixels per unit, draw)
 A:(1440,700,2,lambda f:C.cave(1440,700,(720,300),C.arch(720,700,1150,560,1440),74,7,bg=1,out=f)),
 A+'-tall':(390,680,3,lambda f:C.cave(390,680,(195,255),C.arch(195,680,366,500,390),40,5,bg=1,out=f,gap=3)),
 A+'-woven':(1440,900,2,lambda f:C.cave(1440,900,(720,255),C.woven_void(),70,9,bg=1,out=f,keep=C.woven_words())),
 A+'-woven-tall':(390,800,3,lambda f:C.cave(390,800,(195,466),C.phone_void(),38,4,bg=1,out=f,gap=3,keep=C.phone_words())),
 A+'-s':(720,405,1.67,lambda f:C.cave(720,405,(350,260),C.arch(360,405,330,262,720),52,8,bg=1,out=f,gap=3.6,figure=(352,372,170))),
 'crowd':(720,440,2,lambda f:C.cave(720,440,(400,330),C.arch(400,440,330,250,720),54,11,bg=1,out=f,gap=4,figure=(400,440,150),paper=CORAL,coral=0,dots=.5)),
 B:(1440,760,2,lambda f:H.page(1440,760,1010,372,170,5,4,f,void=left(600,940),arm=(-10,700),far=1.6)),
 B+'-tall':(390,470,3,lambda f:H.page(780,940,392,420,192,5,4,f,arm=(0,900))),
 B+'-s':(720,405,1.67,lambda f:H.page(1440,810,720,400,170,5,6,f,arm=(0,800))),
 E:(1440,470,2,lambda f:D.page(1440,470,150,176,404,row(500,190,5,1.02),f,low=222)),
 E+'-tall':(390,400,3,lambda f:D.page(390,400,62,100,330,row(214,112,2,.98),f,low=134)),
 E+'-s':(720,405,1.67,lambda f:D.page(720,405,92,112,340,row(282,140,3,1.03),f,low=164)),
}
def save(im,p,limit,**k):
    for q in range(90,40,-4):
        im.save(p,quality=q,**k)
        if os.path.getsize(p)<limit:break
    print(p,im.size,os.path.getsize(p)//1000,'KB q',q)
def run(n):
    w,h,z,f=JOBS[n];s=f'{n}.svg';f(s);subprocess.run(['node',SHOT,s,n+'.png',str(w),str(h),str(z)],check=True)
    im=Image.open(n+'.png').convert('RGB')
    if n.endswith('-s'):
        save(im.resize((720,405),Image.LANCZOS),OUT+n+'.webp',66000,method=6);save(im.resize((1200,675),Image.LANCZOS),OUT+n[:-2]+'.jpg',250000,optimize=True,subsampling=0)
    else:save(im,OUT+n+'.webp',310000 if 'tall' in n else 400000,method=6)
if __name__=='__main__':
    from multiprocessing import Pool
    open(OUT+'sitter.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 580"><path d="{d(sitter(),550,285,576,tol=.1)}" fill="{INK}" fill-rule="evenodd"/></svg>')
    with Pool(4) as p:p.map(run,sys.argv[1:] or list(JOBS),1)
