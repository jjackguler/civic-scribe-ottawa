"""The invitation: people from many fields carry one large sheet, and the sheet carries the reader's name.
Only the people are drawn here. The sheet is live paper on the page, so whatever is typed is printed on it, and it may grow.
They hold it the way movers carry a pane of glass: one grips each side edge and leans back, the others walk behind it with their
fingers curled over the top (owner, 27 Dec 2026: the first version, arms straight up, read as "hands up"). One is too short for
the job: only hair and fingers show, and the feet hang. Two pictures: the heads and fingers sit on the sheet's top edge, the legs
and the two at the sides hang from its foot. python3 -B carriers.py; needs CHROMIUM, numpy, Pillow."""
import os,sys,subprocess
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from shapes import F,S,sp
INK='#26303f'
def legs(C):
    """Units: feet on y=0, up is negative, a grown person is 400 high, facing right."""
    leg,legd,shoe=C['leg'],C['legd'],C['shoe']
    if C['pose']==0:
        o=F([(-16,-206),(12,-206),(-2,-150),(-22,-100),(-48,-40),(-61,-46),(-46,-102),(-32,-152)],legd)+F([(-63,-49,1),(-47,-41),(-38,-20),(-22,-6),(-20,0,1),(-36,-2),(-50,-14)],shoe)
        return o+F([(-8,-206),(26,-206),(30,-150),(40,-96),(56,-26),(42,-22),(18,-90),(4,-150)],leg)+F([(41,-28,1),(57,-31),(64,-16),(84,-9),(88,-3),(85,0,1),(46,0,1)],shoe)
    if C['pose']==2:   # both feet off the ground, toes down
        o=F([(-4,-206),(24,-206),(30,-150),(34,-100),(36,-44),(23,-42),(16,-100),(2,-150)],legd)+F([(22,-46,1),(37,-46),(43,-28),(56,-12),(55,-4,1),(40,-10),(27,-26)],shoe)
        return o+F([(-22,-206),(8,-206),(4,-150),(-4,-104),(-20,-54),(-33,-59),(-22,-108),(-24,-152)],leg)+F([(-35,-62,1),(-19,-55),(-16,-36),(-7,-18),(-10,-11,1),(-24,-22),(-33,-42)],shoe)
    if C['pose']==3:   # stepping backwards, knees soft, weight on the heels
        o=F([(-20,-206),(10,-206),(0,-154),(-24,-112),(-44,-30),(-57,-32),(-46,-112),(-34,-154)],legd)+F([(-59,-35,1),(-43,-33),(-36,-18),(-18,-9),(-15,-3),(-17,0,1),(-57,0,1)],shoe)
        return o+F([(-10,-206),(24,-206),(38,-152),(46,-102),(42,-26),(28,-25),(26,-94),(4,-150)],leg)+F([(27,-30,1),(43,-31),(50,-16),(69,-9),(73,-3),(70,0,1),(28,0,1)],shoe)
    o=F([(-4,-206),(24,-206),(24,-152),(4,-108),(-22,-62),(-34,-68),(-20,-116),(-6,-156)],legd)+F([(-37,-70,1),(-21,-63),(-18,-44),(-8,-30),(-10,-24,1),(-24,-34),(-34,-52)],shoe)
    return o+F([(-20,-206),(12,-206),(14,-150),(14,-90),(14,-22),(0,-20),(-8,-90),(-16,-150)],leg)+F([(-2,-26,1),(15,-28),(22,-14),(40,-8),(44,-3),(41,0,1),(-2,0,1)],shoe)
def torso(C,tag=''):
    hem=C.get('len',-196);top,topd=C['top'],C['topd'];g=C['id']+tag
    b=sp([(-10,-338),(12,-338),(26,-322),(30,-280),(27,-230),(30+(196+hem)*.16,hem-4,1),(0,hem+5),(-30-(196+hem)*.22,hem-2,1),(-28,-230),(-31,-290),(-26,-322)])
    return f'<path d="{b}" fill="{top}"/><clipPath id="{g}b"><path d="{b}"/></clipPath><g clip-path="url(#{g}b)">'+F([(-70,-345),(-10,-340),(-14,-270),(-10,-200),(-16,hem+20),(-90,hem+20)],topd)+C.get('trim','')+'</g>'
def head(C,turn=0,flip=False):
    h=F([(-8,-354),(10,-354),(13,-330),(-10,-328)],C['skind'])
    h+=F([(0,-396),(17,-397),(29,-385),(32,-372),(39,-362),(34,-358),(35,-347),(27,-339),(12,-341),(0,-354),(-6,-374)],C['skin'])
    if C.get('eye',1):h+=f'<ellipse cx="25" cy="-371" rx="1.9" ry="2.6" fill="{INK}"/>'
    h+=C['hairdo'](C['hair'])
    return f'<g transform="rotate({turn} 0 -334) translate(0 -334) scale({-.92 if flip else .92} .92) translate(0 334)">{h}</g>'
def fingers(C,x,y,way):
    """Four fingers curled over an edge at (x,y): way 'top' folds them down over it, 'side' folds them to the right."""
    o='';L=(12.5,16,15.5,11.5)
    if way=='top':
        o+=F([(x-15,y+3),(x-14,y-6),(x-5,y-10),(x+6,y-10),(x+14,y-6),(x+15,y+3)],C['skin'])
        for i,l in enumerate(L):o+=S([(x-11+i*7.3,y-1),(x-11+i*7.3,y+l)],C['skin'],7)
        for i in range(3):o+=S([(x-7.35+i*7.3,y+1),(x-7.35+i*7.3,y+11)],C['skind'],1.3)
    else:
        o+=F([(x-20,y-9),(x-8,y-15),(x+2,y-14),(x+4,y),(x+2,y+14),(x-8,y+13),(x-20,y+8)],C['skin'])
        for i,l in enumerate(L):o+=S([(x-2,y-11+i*7.3),(x+l,y-11+i*7.3)],C['skin'],7)
        for i in range(3):o+=S([(x-1,y-7.35+i*7.3),(x+11,y-7.35+i*7.3)],C['skind'],1.3)
    return o
def side(C,edge=66,lean=-8):
    """Stands beside the sheet facing right, leans back and pulls: elbows bent, both hands wrapped round the side edge."""
    sl,sd=C['top'],C['topd']
    far=S([(4,-306),(32,-268),(edge-16,-292)],sd,19)+fingers({**C,'skin':C['skind'],'skind':C['hair'] if C['id']=='x' else C['skd2']},edge,-294,'side')
    near=S([(-18,-303),(-6,-246),(14,-226),(edge-16,-216)],sl,22)+S([(-10,-252),(2,-232),(20,-222)],sd,2.2)+fingers(C,edge,-214,'side')
    return far+legs(C)+f'<g transform="rotate({lean} 0 -206)">{torso(C,"s")}{head(C,3)}</g>'+near
def above(C,edge,hands,turn=0,flip=False):
    """What shows over the sheet's top edge: head, a line of shoulder, sleeves, and the fingers on our side of the paper."""
    e=edge;arms=''.join(S([(a*14,-318),((a*14+h)/2,e-3),(h,e+4)],C['top'] if a<0 else C['topd'],19) for a,h in((1,hands[1]),(-1,hands[0])))
    return f'<clipPath id="{C["id"]}e"><rect x="-200" y="-500" width="400" height="{500+e}"/></clipPath><g clip-path="url(#{C["id"]}e)">{arms}{torso(C,"a")}{head(C,turn,flip)}</g>'+''.join(fingers(C,h,e,'top') for h in hands)
bun=lambda c:F([(30,-392),(17,-404),(-2,-402),(-15,-388),(-15,-366),(-6,-350),(4,-354),(6,-370),(18,-381),(31,-384)],c)+F([(-14,-404),(-6,-396),(-9,-383),(-20,-379),(-29,-387),(-26,-400)],c)+f'<circle cx="24" cy="-370" r="7.5" fill="none" stroke="#26303f" stroke-width="2.4"/>'+S([(16,-370),(2,-368)],'#26303f',2.2)
beard=lambda c:F([(-12,-368),(2,-372),(6,-350),(2,-336),(-9,-338)],'#83533a')+F([(31,-391),(18,-405),(-4,-403),(-16,-388),(-14,-368),(-8,-354),(-4,-364),(1,-376),(8,-384),(20,-386),(31,-384)],c)+F([(2,-362),(8,-352),(17,-350),(23,-355),(35,-353),(35,-342),(28,-330),(14,-332),(3,-344)],c)+S([(25,-348),(32,-348)],'#a06a4a',2)+'<ellipse cx="-1" cy="-366" rx="5" ry="7" fill="#a06a4a"/>'+S([(0,-369),(1,-364)],'#83533a',1.6)
scarf=lambda c:F([(22,-398),(4,-406),(-14,-396),(-22,-372),(-20,-346),(-26,-326),(-10,-312),(14,-318),(24,-330),(10,-340),(3,-356),(6,-378)],c)
bald=lambda c:'<ellipse cx="3" cy="-365" rx="5" ry="7" fill="#d8a585"/>'+F([(6,-372),(0,-384),(-12,-388),(-17,-372),(-12,-354),(0,-350),(2,-362)],c)+F([(18,-352),(27,-354),(36,-351),(30,-346),(19,-346)],c)+S([(20,-379),(29,-378)],c,3)
curl=lambda c:''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' for x,y,r in((22,-398,10),(8,-404,12),(-8,-400,13),(-18,-386,12),(-20,-370,12),(-14,-354,11),(2,-386,14),(-4,-366,14),(6,-372,9)))
P=[dict(id='a',pose=0,skin='#e0ae8a',skind='#c98f6c',hair='#5b2f22',hairdo=bun,top='#fbf8ef',topd='#dcd8ca',len=-120,leg='#5d7396',legd='#475a79',shoe='#c8452f',trim=S([(29,-330),(24,-250),(34,-110)],'#c9c4b3',2.4)+F([(4,-214,1),(24,-212,1),(25,-186,1),(5,-188,1)],'#e7e3d6')),
 dict(id='b',pose=1,skin='#a06a4a',skind='#83533a',hair='#2a1d1c',hairdo=beard,top='#2f7a62',topd='#225b49',leg='#8a5f45',legd='#6e4a35',shoe='#26303f',trim=S([(-40,-204),(0,-198),(40,-205)],'#1d4f40',7,cap='butt')),
 dict(id='c',pose=0,skin='#c98d6b',skind='#a87151',hair='#f3e4cf',hairdo=scarf,top='#7c3a63',topd='#5d294a',len=-92,leg='#4a5570',legd='#3a445c',shoe='#f6f1e4'),
 dict(id='d',pose=1,skin='#efc3a4',skind='#d8a585',hair='#c9c6c0',hairdo=bald,top='#d9593f',topd='#b34531',len=-184,leg='#6a7a8c',legd='#526070',shoe='#4a2f25',trim=S([(29,-330),(18,-262),(26,-190)],'#8f3526',2.4)),
 dict(id='e',pose=0,skin='#7b4a33',skind='#613825',hair='#1d1719',hairdo=curl,top='#3565a8',topd='#274c82',len=-190,leg='#efe6d0',legd='#d3c8ad',shoe='#d9593f',trim=''.join(S([(-40,y),(0,y+5),(40,y-1)],'#f0ede0',5,cap='butt') for y in(-300,-278,-256,-234,-212)))]
for c,d in zip(P,('#a9704f','#6a412c','#8b5a3e','#bd8a6c','#4b2a1c')):c['skd2']=d
BY={c['id']:c for c in P};BY['a']['eye']=0;BY['d']['pose']=3;BY['e']['pose']=2
def paint(W,H,s,inner,who,ground,file):
    """who: (x, scale, height of the feet above the ground, weight of the pool of shade)."""
    open('pp.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{inner}</svg>')
    subprocess.run(['node',os.path.dirname(os.path.abspath(__file__))+'/shot.mjs','pp.svg','pp.png',str(W),str(H),str(s)],check=True);p=np.asarray(Image.open('pp.png').convert('RGBA')).astype(float)
    rng=np.random.default_rng(3);hh,ww=p.shape[:2];Y,X=np.mgrid[0:hh,0:ww]/s
    n=rng.random((hh//2+1,ww//2+1)).repeat(2,0).repeat(2,1)[:hh,:ww]
    img=np.zeros((hh,ww,4))
    if ground:   # the sheet shades the ground: a grain pool under each person, small and faint under the one whose feet hang
        q=np.zeros((hh,ww))
        for x,k,up in who:q=np.maximum(q,np.clip(1-((X-x-4*k)/((112 if up==0 else 62)*k))**2-((Y-ground-2*k)/((13 if up==0 else 8)*k))**2,0,1)**.8*(.8 if up==0 else .5))
        img[n<q]=(196,136,14,255)
    # light from the right: grains of shade gather on the left of each person
    d=np.zeros((hh,ww))
    for x,k,up in who:
        m=np.abs(X-x)<62*k;d[m]=np.clip((x+2*k-X[m])/(46*k),0,.34 if ground else .2)
    dim=(n<d)&(p[...,3]>200);p[dim,:3]=p[dim,:3]*.76+np.array([34,22,40])*.24
    f=p[...,3:]/255;o=f+(img[...,3:]/255)*(1-f);rgb=np.where(o>0,(p[...,:3]*f+img[...,:3]*(img[...,3:]/255)*(1-f))/np.maximum(o,1e-6),0)
    Image.fromarray(np.clip(np.concatenate([rgb,o*255],2),0,255).astype('uint8')).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/img/authors/')+file,quality=82,method=6)
at=lambda x,y,k,g,flip=False:f'<g transform="translate({x} {y}) scale({-k if flip else k} {k})">{g}</g>'
def behind(W,s,k,who,over,under,name):
    """The people who walk behind the sheet: heads and fingers for its top edge (over: room above it), legs for its foot (under)."""
    E=-320
    g=''.join(at(x,over-(E if i!='e' else -361)*q,q,above(BY[i],E if i!='e' else -361,h,turn,flip)) for i,x,q,up,h,turn,flip in who)
    paint(W,over+round(24*k),s,g,[(x,q,0) for _,x,q,*_ in who],0,name)
if __name__=='__main__':
    # wide: the sheet runs from 172 to 1068 and its foot is 140 above the ground
    k=1.3;W=1240;foot=404;ground=foot+140;L,R=172,W-172
    who=[('b',402,k,0,(-46,60),2,False),('e',622,1.06,34,(-44,48),0,False),('c',842,k,0,(-54,48),-2,True)]
    behind(W,1.5,k,who,120,0,'carriers-top.webp')
    low=f'<clipPath id="low"><rect x="0" y="{foot}" width="{W}" height="400"/></clipPath><g clip-path="url(#low)">'+''.join(at(x,ground-up,q,legs(BY[i])+torso(BY[i],'l')) for i,x,q,up,*_ in who)+'</g>'
    sides=at(L-66*k,ground,k,side(BY['a']))+at(R+66*k,ground,k,side(BY['d']),True)
    paint(W,ground+26,1.5,low+sides,[(x,q,up) for _,x,q,up,*_ in who]+[(L-66*k,k,0),(R+66*k,k,0)],ground,'carriers.webp')
    # phone: the sheet takes the whole width, three walk behind it
    k=1.02;W=390;ground=100;BY['b']['pose']=0;BY['c']['pose']=1
    who=[('b',70,k,0,(-42,52),2,False),('e',196,.82,22,(-42,46),0,False),('c',318,k,0,(-52,42),-2,True)]
    behind(W,2.4,k,who,94,0,'carriers-top-tall.webp')
    paint(W,ground+18,2.4,''.join(at(x,ground-up,q,legs(BY[i])+torso(BY[i],'l')) for i,x,q,up,*_ in who),[(x,q,up) for _,x,q,up,*_ in who],ground,'carriers-tall.webp')
