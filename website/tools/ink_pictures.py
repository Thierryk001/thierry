# Builds the site's ink pictures from Thierry's 5120x2880 originals: the paper toned to the page cream, crops, sizes.
# Run: python3 website/tools/ink_pictures.py website/assets/ink
from PIL import Image
import numpy as np, os, sys
OUT=sys.argv[1]
D='/mnt/project-files/ink-pictures/higgsfield/'
m={'chateau':'04-chateau-frontenac.jpg','skyline':'03-montreal-skyline.jpg','facade':'07-arched-building.jpg','stone':'06-stone-buildings.jpg','clock':'01-old-port-clock-tower.png','street':'02-snowy-quebec-city-street.png'}
PAGE=np.array([250,243,230],np.float32)
bh=5120*560/1344/2880
band={'clock':(0,0,1,bh),'street':(0,0.80-bh,1,0.80),'facade':(0,0.80-bh,1,0.80),'stone':(0,0.80-bh,1,0.80)}
w=0.46; band['skyline']=(0.34,0.65-w*5120*560/1344/2880,0.80,0.65)
phone={k:(0.075,0,0.925,0.85) for k in m}; phone['stone']=(0.1,0,0.9,0.8); h=w*5120*9/16/2880; phone['skyline']=(0.34,0.65-h,0.80,0.65)
def tone(im):
    a=np.asarray(im).astype(np.float32)
    s=np.asarray(im.resize((1280,720))).astype(np.float32)[:108].reshape(-1,3)
    sel=s[(s.mean(1)>225)&((s[:,0]-s[:,2])>8)]
    paper=np.median(sel,axis=0)
    return Image.fromarray(np.clip(a*(PAGE/paper),0,255).astype(np.uint8)), paper
def crop(im,b):
    W,H=im.size; return im.crop((round(b[0]*W),round(b[1]*H),round(b[2]*W),round(b[3]*H)))
for f in os.listdir(OUT): os.remove(os.path.join(OUT,f))
for k,f in m.items():
    im,paper=tone(Image.open(D+f).convert('RGB')); print(k,'paper',paper)
    if k=='chateau':
        for wd,q in ((1344,72),(1920,68),(2560,62),(3200,58)): im.resize((wd,round(wd*9/16)),Image.LANCZOS).save(f'{OUT}/chateau-full-{wd}.webp','WEBP',quality=q,method=6)
        W,H=im.size; ch=round(0.86*H); cw=round(ch*1170/1320); cx=round(0.56*W)
        pc=im.crop((cx-cw//2,0,cx+cw//2,ch))
        for wd,q in ((800,70),(1200,64)): pc.resize((wd,round(wd*1320/1170)),Image.LANCZOS).save(f'{OUT}/chateau-tall-{wd}.webp','WEBP',quality=q,method=6)
        continue
    c=crop(im,band[k])
    for wd,q in ((1344,70),(2560,60)): c.resize((wd,round(wd*560/1344)),Image.LANCZOS).save(f'{OUT}/{k}-{wd}.webp','WEBP',quality=q,method=6)
    p=crop(im,phone[k])
    for wd,q in ((760,74),(1200,66)): p.resize((wd,round(wd*9/16)),Image.LANCZOS).save(f'{OUT}/{k}-{wd}.webp','WEBP',quality=q,method=6)
tot=0
for f in sorted(os.listdir(OUT)): s=os.path.getsize(os.path.join(OUT,f)); tot+=s; print(f, s//1024,'KB')
print('total',tot//1024,'KB')
