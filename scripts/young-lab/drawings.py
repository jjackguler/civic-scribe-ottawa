import json,sys
from PIL import Image,ImageDraw
def load(c):
    o=[]
    for l in open(f"data/{c}.ndjson"):
        try: d=json.loads(l)
        except: break
        if d["recognized"]: o.append(d)
    return o
def ok(d):
    s=d["drawing"]; n=sum(len(a[0]) for a in s)
    return 1<=len(s)<=14 and 12<=n<=110
def sheet(cs,per,cols,cell,fn,start=0):
    rows=[]
    for c in cs:
        L=[d for d in load(c) if ok(d)][start:start+per]; rows.append((c,L))
    R=sum((len(L)+cols-1)//cols for _,L in rows)
    im=Image.new("L",(cols*cell,R*cell),255);dr=ImageDraw.Draw(im);y=0
    for c,L in rows:
        for i,d in enumerate(L):
            ox=(i%cols)*cell;oy=(y+i//cols)*cell;k=(cell-14)/256
            for xs,ys in d["drawing"]:
                P=[(ox+7+a*k,oy+7+b*k) for a,b in zip(xs,ys)]
                dr.line(P if len(P)>1 else P*2,fill=0,width=2)
            dr.text((ox+2,oy+1),str(start+i),fill=120)
        y+=(len(L)+cols-1)//cols
    im.save(fn)
if __name__=="__main__":
    for c in ["cat","fish","house","tree","sailboat","butterfly"]: sheet([c],96,16,84,f"sh_{c}.png")
    C="cat,fish,house,tree,flower,star,bicycle,umbrella,sailboat,apple,cloud,eyeglasses,ladder,pizza,snowman,butterfly,key,mushroom,car,moon".split(",")
    sheet(C[:10],14,14,90,"sh_all1.png",200);sheet(C[10:],14,14,90,"sh_all2.png",200)
