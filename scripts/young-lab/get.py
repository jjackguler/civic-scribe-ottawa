import subprocess,sys,concurrent.futures as cf,urllib.parse
C="cat,fish,house,tree,flower,star,bicycle,umbrella,sailboat,apple,cloud,eyeglasses,ladder,pizza,snowman,butterfly,key,mushroom,car,moon".split(",")
import os
os.makedirs("data",exist_ok=True)
N=14000
def g(c):
    q=urllib.parse.quote(c)
    subprocess.run(["curl","-s","-m","100","-r",f"0-{80+N*784-1}","-o",f"data/{c}.npy",f"https://storage.googleapis.com/quickdraw_dataset/full/numpy_bitmap/{q}.npy"],check=True)
    subprocess.run(["curl","-s","-m","100","-r","0-900000","-o",f"data/{c}.ndjson",f"https://storage.googleapis.com/quickdraw_dataset/full/simplified/{q}.ndjson"],check=True)
    return c
with cf.ThreadPoolExecutor(6) as ex: print(list(ex.map(g,C)))
# three things that are not among the twenty words, for "Fool it"
for c in ("guitar","banana","octopus"):
    subprocess.run(["curl","-s","-m","100","-r","0-300000","-o",f"data/{c}.ndjson",f"https://storage.googleapis.com/quickdraw_dataset/full/simplified/{c}.ndjson"],check=True)
