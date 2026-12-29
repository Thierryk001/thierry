# Builds the site's ink pictures from Thierry's 5120x2880 originals: the paper toned to the page cream, crops, sizes.
# Run: python3 website/tools/ink_pictures.py website/assets/ink
from PIL import Image
import numpy as np, os, sys
from scipy.ndimage import gaussian_filter
OUT=sys.argv[1]
D='/mnt/project-files/ink-pictures/higgsfield/'
m={'chateau':'04-chateau-frontenac.jpg','facade':'07-arched-building.jpg','stone':'06-stone-buildings.jpg','clock':'01-old-port-clock-tower.png','street':'02-snowy-quebec-city-street.png'}
PAGE=np.array([250,243,230],np.float32)
bh=5120*560/1344/2880
band={'clock':(0,0,1,bh),'street':(0,0.80-bh,1,0.80),'facade':(0,0.80-bh,1,0.80),'stone':(0,0.80-bh,1,0.80)}
phone={k:(0.075,0,0.925,0.85) for k in m}; phone['stone']=(0.1,0,0.9,0.8)
def tone(im):
    a=np.asarray(im).astype(np.float32)
    s=np.asarray(im.resize((1280,720))).astype(np.float32)[:108].reshape(-1,3)
    sel=s[(s.mean(1)>225)&((s[:,0]-s[:,2])>8)]
    paper=np.median(sel,axis=0)
    return Image.fromarray(np.clip(a*(PAGE/paper),0,255).astype(np.uint8)), paper
def crop(im,b):
    W,H=im.size; return im.crop((round(b[0]*W),round(b[1]*H),round(b[2]*W),round(b[3]*H)))
def fit(im,wd,hd):
    """Resize in linear light, then bring the ink lines back to a crisp edge at the size that is shown."""
    a=(np.asarray(im).astype(np.float32)/255)**2.2
    ch=[np.asarray(Image.fromarray(a[...,c],'F').resize((wd,hd),Image.LANCZOS)) for c in range(3)]
    o=np.clip(np.stack(ch,-1),0,1)**(1/2.2)*255
    L=o@np.array([.299,.587,.114],np.float32)
    d=.95*(L-gaussian_filter(L,.9))+.22*(L-gaussian_filter(L,7*wd/2560))
    d*=np.clip((PAGE.mean()+4-L)/14,.15,1)                      # leave the bare paper alone
    return Image.fromarray(np.clip(np.minimum(o+d[...,None],np.maximum(o,PAGE)),0,255).round().astype(np.uint8))
def save(im,name,wd,hd,q): fit(im,wd,hd).save(f'{OUT}/{name}-{wd}.webp','WEBP',quality=q,method=6,use_sharp_yuv=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT,f))
for k,f in m.items():
    im,paper=tone(Image.open(D+f).convert('RGB')); print(k,'paper',paper)
    if k=='chateau':
        for wd,q in ((1920,82),(2560,76),(3200,72),(4096,64)): save(im,'chateau-full',wd,round(wd*9/16),q)
        W,H=im.size; ch=round(0.86*H); cw=round(ch*1170/1320); cx=round(0.56*W)
        pc=im.crop((cx-cw//2,0,cx+cw//2,ch))
        for wd,q in ((960,82),(1320,78),(1760,70)): save(pc,'chateau-tall',wd,round(wd*1320/1170),q)
        continue
    c=crop(im,band[k])
    for wd,q in ((1920,80),(2560,76)): save(c,k,wd,round(wd*560/1344),q)
    p=crop(im,phone[k])
    for wd,q in ((1200,82),(1600,76)): save(p,k,wd,round(wd*9/16),q)
tot=0
for f in sorted(os.listdir(OUT)): s=os.path.getsize(os.path.join(OUT,f)); tot+=s; print(f, s//1024,'KB')
print('total',tot//1024,'KB')
