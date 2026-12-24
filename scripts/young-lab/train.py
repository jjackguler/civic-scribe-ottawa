import numpy as np,jax,jax.numpy as jnp,optax,time,json,sys
C="cat,fish,house,tree,flower,star,bicycle,umbrella,sailboat,apple,cloud,eyeglasses,ladder,pizza,snowman,butterfly,key,mushroom,car,moon".split(",")
def load(c):
    b=open(f"data/{c}.npy","rb").read(); h=int.from_bytes(b[8:10],'little')+10
    a=np.frombuffer(b[h:],np.uint8); return a[:len(a)//784*784].reshape(-1,28,28)
X=[];Y=[];XT=[];YT=[]
for i,c in enumerate(C):
    a=load(c); n=min(len(a),13900)
    X.append(a[:n-1000]);Y.append(np.full(n-1000,i)); XT.append(a[n-1000:n]);YT.append(np.full(1000,i))
X=np.concatenate(X);Y=np.concatenate(Y);XT=np.concatenate(XT);YT=np.concatenate(YT)
print(X.shape,XT.shape,flush=True)
F=[1,16,32,48]; key=jax.random.PRNGKey(0)
p={}
for i in range(3):
    key,k=jax.random.split(key); p[f"w{i}"]=jax.random.normal(k,(3,3,F[i],F[i+1]))*np.sqrt(2/(9*F[i])); p[f"b{i}"]=jnp.zeros(F[i+1])
key,k=jax.random.split(key); p["w3"]=jax.random.normal(k,(4*4*48,20))*0.02; p["b3"]=jnp.zeros(20)
def fwd(p,x,dk=None):
    x=x[...,None]
    for i in range(3):
        x=jax.lax.conv_general_dilated(x,p[f"w{i}"],(2,2),((1,1),(1,1)),dimension_numbers=("NHWC","HWIO","NHWC"))+p[f"b{i}"]
        x=jax.nn.relu(x)
    x=x.reshape(x.shape[0],-1)
    if dk is not None: x=x*jax.random.bernoulli(dk,0.75,x.shape)/0.75
    return x@p["w3"]+p["b3"]
def aug(k,x):
    ks=jax.random.split(k,3); n=x.shape[0]
    # affine: scale .8-1.1, rot +-15deg, shift +-2, flip
    s=jax.random.uniform(ks[0],(n,4),minval=jnp.array([.82,-.26,-2.,-2.]),maxval=jnp.array([1.12,.26,2.,2.]))
    fl=jnp.where(jax.random.bernoulli(ks[1],.5,(n,)),1.,-1.)
    g=jnp.stack(jnp.meshgrid(jnp.arange(28)-13.5,jnp.arange(28)-13.5,indexing="ij"))
    def one(im,s,f):
        c,sn=jnp.cos(s[1])/s[0],jnp.sin(s[1])/s[0]
        yy=c*g[0]-sn*g[1]+13.5+s[2]; xx=f*(sn*g[0]+c*g[1])+13.5+s[3]
        return jax.scipy.ndimage.map_coordinates(im,[yy,xx],order=1)
    x=jax.vmap(one)(x,s,fl)
    gain=jax.random.uniform(ks[2],(n,1,1),minval=.8,maxval=1.5)
    return jnp.clip(x*gain,0,1)
EP=int(sys.argv[1]);BS=256;ST=len(X)//BS*EP
opt=optax.adamw(optax.warmup_cosine_decay_schedule(1e-4,4e-3,300,ST,1e-5),weight_decay=1e-3)
@jax.jit
def step(p,o,x,y,k):
    k1,k2=jax.random.split(k); x=aug(k1,x/255.)
    def L(p):
        lg=fwd(p,x,k2); yy=jax.nn.one_hot(y,20)*.95+.0025
        return optax.softmax_cross_entropy(lg,yy).mean()
    l,g=jax.value_and_grad(L)(p); u,o=opt.update(g,o,p); return optax.apply_updates(p,u),o,l
o=opt.init(p);r=np.random.default_rng(0);t=time.time();it=0
ev=jax.jit(lambda p,x:fwd(p,x/255.).argmax(-1))
for e in range(EP):
    pm=r.permutation(len(X))
    for j in range(len(X)//BS):
        ix=np.sort(pm[j*BS:(j+1)*BS]); key,k=jax.random.split(key); p,o,l=step(p,o,X[ix].astype(np.float32),Y[ix],k)
    pr=np.concatenate([np.asarray(ev(p,XT[i:i+2000].astype(np.float32))) for i in range(0,len(XT),2000)])
    print(e,float(l),(pr==YT).mean(),round(time.time()-t),flush=True)
np.savez("model.npz",**{k:np.asarray(v) for k,v in p.items()})
print({c:round(float((pr[YT==i]==i).mean()),3) for i,c in enumerate(C)})
