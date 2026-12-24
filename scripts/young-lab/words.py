import gzip,numpy as np,sys
# curated, child-safe vocabulary: concrete, everyday
V="""water fire earth air wind rain snow ice cloud storm thunder lightning fog sun moon star planet sky sea ocean river lake island beach sand mountain volcano lava rock stone desert forest tree leaf flower grass garden seed root wood jungle valley cave waterfall wave tide earthquake flood
winter summer spring autumn night day morning evening light dark shadow heat cold steam smoke dust mud metal gold silver iron steel glass paper plastic
cat dog wolf lion tiger bear fox rabbit horse cow sheep goat pig chicken duck eagle owl bird fish shark whale dolphin turtle frog snake spider bee butterfly ant elephant monkey mouse dinosaur dragon egg nest wing feather fur
bread cheese milk butter honey sugar salt cake chocolate cookie pizza soup rice pasta apple banana orange lemon strawberry grape tomato potato carrot onion corn wheat fruit vegetable juice tea coffee ice_cream pancake sandwich salad breakfast dinner lunch
house castle tower bridge road city village school library museum hospital farm kitchen window door roof wall tent market factory church mosque temple palace room bed chair table lamp clock mirror candle
car bus train airplane ship boat bicycle truck rocket helicopter submarine spacecraft satellite telescope robot computer phone camera television radio internet engine wheel battery magnet laser map compass
king queen prince princess knight teacher student doctor nurse farmer chef pilot sailor scientist artist painter dancer singer actor writer poet engineer astronaut detective pirate wizard firefighter police judge
man woman boy girl baby child mother father friend family
music song piano guitar violin drum dance painting drawing book story poem movie theatre game football hockey basketball soccer chess toy puzzle ball bat
sword shield crown ring treasure coin key rope hammer knife pencil brush needle thread shoe hat coat dress umbrella blanket glove scarf boot
heart brain eye ear hand foot bone blood sleep dream smile laugh memory
canada france japan egypt italy china india mexico england ottawa paris tokyo cairo rome beijing delhi london toronto
hot fast slow big small old new young happy sad loud quiet
skate ski skating skiing swimming sailing flying cooking reading writing painting camping fishing hiking
electricity energy solar oil coal gravity orbit ant colony microscope medicine plant bacteria virus cell
tooth juice frost glacier penguin igloo sled snowman rainbow puddle pond stream harbour lighthouse anchor
bakery baker fisherman gardener carpenter hunter shepherd miner merchant soldier""".split()
drop={"soldier","hunter","police","blood","virus","knife","church","mosque","temple","bat","ant","colony"}
V=[w for w in dict.fromkeys(V) if w not in drop and "_" not in w]
if __name__=="__main__":
    W=set(V);d={}
    f=gzip.open("data/glove100.gz","rt",encoding="utf8");next(f)
    for n,l in enumerate(f):
        s=l.split(" ",1)
        if s[0] in W: d[s[0]]=(n,np.array(s[1].split(),np.float32))
        if n>120000: break
    miss=[w for w in V if w not in d]; print(len(V),"missing",miss)
    k=[w for w in V if w in d]; np.savez("words.npz",w=np.array(k),v=np.stack([d[w][1] for w in k]),r=np.array([d[w][0] for w in k]))
