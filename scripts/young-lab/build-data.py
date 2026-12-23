"""Builds the data files in src/lib/young/data/ (Doodle guesser, Picture from static, Word mixer).

The site never runs this; it is here so that anyone can check or repeat how the small machines were made.
Run it from an empty scratch folder outside the repository (it downloads about 430 MB):

    python3 -m pip install jax optax scikit-learn pillow
    python3 <repo>/scripts/young-lab/get.py         # Quick, Draw! drawings (Google, CC BY 4.0)
    curl -Lo data/glove100.gz https://github.com/piskvorky/gensim-data/releases/download/glove-wiki-gigaword-100/glove-wiki-gigaword-100.gz
    python3 <repo>/scripts/young-lab/train.py 6     # trains the drawing network (CPU, minutes) -> model.npz
    python3 <repo>/scripts/young-lab/words.py       # keeps the child-friendly words -> words.npz
    python3 <repo>/scripts/young-lab/build-data.py  # writes the three .ts files
    node <repo>/scripts/young-lab-test.ts           # checks that they still do what the pages say

The drawings shown to children were looked at one by one on contact sheets (drawings.py) and picked by number.
"""
import numpy as np,base64,json,subprocess
from drawings import load,ok
C="cat,fish,house,tree,flower,star,bicycle,umbrella,sailboat,apple,cloud,eyeglasses,ladder,pizza,snowman,butterfly,key,mushroom,car,moon".split(",")
b64=lambda a:base64.b64encode(bytes(a)).decode()
import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../src/lib/young/data/")
os.makedirs(OUT,exist_ok=True)
# --- model
z=np.load("model.npz");T=[]
for i in range(4):
    for k in "wb":
        a=z[f"{k}{i}"].astype(np.float32); 
        s=float(np.abs(a).max()/127); q=np.clip(np.round(a/s),-127,127).astype(np.int8)
        T.append((a.shape,s,q))
blob=b"".join(q.tobytes() for _,_,q in T)
scales=[float(f"{s:.6g}") for _,s,_ in T]
open(OUT+"doodle-model.ts","w").write(f'''/**
 * The Doodle guesser's whole "brain": {len(blob):,} numbers, one byte each. A small convolutional network we
 * trained ourselves on 258,000 drawings from Google's Quick, Draw! dataset (CC BY 4.0). On 20,000
 * drawings it had never seen it is right about 91 times in 100. Made by scripts/young-lab/build-data.py.
 * Layers: three 3x3 convolutions (stride 2; 16, 32, 48 channels), then one full layer to 20 words.
 */
export const MODEL_SCALES = {json.dumps(scales)};
export const MODEL_B64 = "{base64.b64encode(blob).decode()}";
''')
# --- drawings
S={"cat":[207,201,212],"fish":[206,203,200],"house":[210,200,213],"tree":[212,201,213],"flower":[201,205,211],"star":[201,204,213],"bicycle":[208,211,204],"umbrella":[207,201,200],"sailboat":[206,208,211],"apple":[200,203,211],"cloud":[213,202,210],"eyeglasses":[202,208,212],"ladder":[206,212,213],"pizza":[202,207,201],"snowman":[201,210,212],"butterfly":[201,211,205],"key":[209,206,210],"mushroom":[201,203,200],"car":[207,202,208],"moon":[201,204,213]}
D={"cat":[2,5,6,11,19,20,23,28,30,31,34,36,39,40,42,47,50,51,52,53,58,61,63,68],
"fish":[2,3,5,7,8,9,11,12,17,23,24,25,30,33,35,36,45,46,51,53,56,60,72,86],
"house":[2,4,6,8,9,12,13,14,16,19,22,23,28,31,34,37,39,44,53,58,64,75,92,94],
"tree":[2,7,11,12,13,14,16,19,21,23,25,28,30,35,42,43,45,47,50,51,55,67,75,82],
"sailboat":[0,4,5,8,11,12,13,15,17,20,21,24,25,28,31,37,39,41,43,52,55,59,62,82],
"butterfly":[0,8,13,17,20,21,24,29,31,36,38,39,52,56,58,61,65,69,74,75,83,89,92,93]}
def enc(ds):
    o=bytearray()
    for d in ds:
        o.append(len(d["drawing"]))
        for xs,ys in d["drawing"]: o.append(len(xs)); o+=bytes(xs); o+=bytes(ys)
    return base64.b64encode(bytes(o)).decode()
G={c:[d for d in load(c) if ok(d)] for c in C}
smp={c:enc([G[c][i] for i in S[c]]) for c in C}; st={c:enc([G[c][i] for i in D[c]]) for c in D}
open(OUT+"doodles.ts","w").write('''/**
 * Drawings by Quick, Draw! players, picked one at a time. "The Quick, Draw! Dataset", Google, CC BY 4.0.
 * Each drawing: number of strokes, then for every stroke its length, x values and y values (0 to 255), as bytes.
 * Made by scripts/young-lab/build-data.py.
 */
/** Three drawings for each word the Doodle guesser knows. */
export const SAMPLES_B64: Record<string, string> = '''+json.dumps(smp,indent=1)+''';
/** Twenty-four drawings of six things: everything the Picture from static machine has ever seen. */
export const STATIC_B64: Record<string, string> = '''+json.dumps(st,indent=1)+";\n")
X={"guitar":12,"banana":5,"octopus":9}
off={c:enc([[d for d in load(c) if ok(d)][i]]) for c,i in X.items()}
open(OUT+"doodles.ts","a").write("""/** Three things that are NOT among its twenty words, for "Fool it". */
export const OFF_LIST_B64: Record<string, string> = """+json.dumps(off,indent=1)+";\n")
# --- words
from words_fr import FR
z=np.load("words.npz");W=[str(w) for w in z["w"]];V=z["v"].astype(float)
keep=[i for i,w in enumerate(W) if w in FR]; miss=[w for w in FR if w not in W]; assert not miss,miss
W=[W[i] for i in keep];V=V[keep]
Vn=V/np.linalg.norm(V,axis=1,keepdims=True); X=Vn-Vn.mean(0); X/=np.linalg.norm(X,axis=1,keepdims=True)
from sklearn.manifold import TSNE
P=TSNE(2,perplexity=14,metric="cosine",init="pca",random_state=4,early_exaggeration=16).fit_transform(X)
P-=P.min(0);P/=P.max(0)
# push overlapping words apart a little
Q=P*np.array([1000,680])
for _ in range(300):
    d=Q[:,None]-Q[None];r=np.hypot(d[...,0]/1.5,d[...,1])+1e-6;np.fill_diagonal(r,1e9)
    m=np.clip(24-r,0,None)/r; Q+=(d*m[...,None]).sum(1)*.12
Q-=Q.min(0);Q=Q/Q.max(0)
q8=np.round(X/np.abs(X).max()*127).astype(np.int8)
raw=float(Vn[W.index("nurse")]@Vn[W.index("woman")])
# plain likeness of job words to man/woman, before centring
like={w:[round(float(Vn[W.index(w)]@Vn[W.index("woman")]),2),round(float(Vn[W.index(w)]@Vn[W.index("man")]),2)] for w in "nurse dancer teacher doctor artist pilot scientist engineer".split()}
print(like)
open(OUT+"word-map.ts","w").write(f'''/**
 * A map of {len(W)} everyday words. The positions come from GloVe (Stanford, public domain licence), which was
 * learned by counting which words appear near each other in about six billion words of English Wikipedia and
 * news text. Nobody told it what any word means. We kept child-friendly words only; the French labels are our
 * translations, the map itself was learned from English. Made by scripts/young-lab/build-data.py.
 */
export const WORDS: [en: string, fr: string, x: number, y: number][] = {json.dumps([[w,FR[w],round(float(x),3),round(float(y),3)] for w,(x,y) in zip(W,Q)],ensure_ascii=False,separators=(",",":"))};
export const DIMS = {X.shape[1]};
export const VECTORS_B64 = "{base64.b64encode(q8.tobytes()).decode()}";
/** How alike each job word is to "woman" and to "man" in the original GloVe numbers (cosine, 0 to 1). */
export const JOB_LIKENESS: Record<string, [woman: number, man: number]> = {json.dumps(like)};
''')
print(len(W));os.system(f"ls -la {OUT}")
