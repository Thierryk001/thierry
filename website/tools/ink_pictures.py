# Builds the site's ink pictures from Thierry's 5120x2880 originals: the paper toned to the page cream, crops, sizes.
# Run: python3 website/tools/ink_pictures.py website/assets/ink
from PIL import Image
import numpy as np, os, sys
from scipy.ndimage import gaussian_filter
OUT=sys.argv[1]
D='/mnt/project-files/ink-pictures/higgsfield/'
m={'chateau':'04-chateau-frontenac.jpg','facade':'07-arched-building.jpg','stone':'06-stone-buildings.jpg','clock':'01-old-port-clock-tower.png','street':'/mnt/project-files/website-mockups/front-page-snowy-street-people/snowy-street-sharp-5120.png'}
PAGE=np.array([250,243,230],np.float32)
bh=5120*560/1344/2880
band={'clock':(0,0,1,bh),'chateau':(0,.095,1,.095+bh),'street':(0,0.80-bh,1,0.80),'facade':(0,0.80-bh,1,0.80),'stone':(0,0.80-bh,1,0.80)}
phone={k:(0.075,0,0.925,0.85) for k in m}; phone['stone']=(0.1,0,0.9,0.8)
def tone(im):
    a=np.asarray(im).astype(np.float32)
    s=np.asarray(im.resize((1280,720))).astype(np.float32)[:108].reshape(-1,3)
    sel=s[(s.mean(1)>225)&((s[:,0]-s[:,2])>8)]
    paper=np.median(sel,axis=0)
    return Image.fromarray(np.clip(a*(PAGE/paper),0,255).astype(np.uint8)), paper
def crop(im,b):
    W,H=im.size; return im.crop((round(b[0]*W),round(b[1]*H),round(b[2]*W),round(b[3]*H)))
def fit(im,wd,hd,amt=.95):
    """Resize in linear light, then bring the ink lines back to a crisp edge at the size that is shown."""
    a=(np.asarray(im).astype(np.float32)/255)**2.2
    ch=[np.asarray(Image.fromarray(a[...,c],'F').resize((wd,hd),Image.LANCZOS)) for c in range(3)]
    o=np.clip(np.stack(ch,-1),0,1)**(1/2.2)*255
    L=o@np.array([.299,.587,.114],np.float32)
    d=amt*(L-gaussian_filter(L,.9))+.23*amt*(L-gaussian_filter(L,7*wd/2560))
    d*=np.clip((PAGE.mean()+4-L)/14,.15,1)                      # leave the bare paper alone
    return Image.fromarray(np.clip(np.minimum(o+d[...,None],np.maximum(o,PAGE)),0,255).round().astype(np.uint8))
# the blue of the castle, clock, arches and stone pictures, measured at each lightness; the street was drawn in a greyer navy
LUM=[0,10,20,30,40,50,60,75,90,105,120,140,160,180,200,215,225,243.6]
INK=np.array([[0,0,27],[0,9,49],[1,21,69],[3,33,87],[7,44,101],[14,54,112],[23,65,121],[39,80,134],[55,95,146],[71,110,158],[88,124,170],[111,144,185],[134,164,200],[158,183,214],[183,203,226],[202,217,234],[215,227,239],PAGE])
def blue(im,lift=28):
    """Same drawing, same light and shade, in the shared blue; the darkest lines a little lighter."""
    L=np.asarray(im).astype(np.float64)@np.array([.2126,.7152,.0722]); L=lift+L*(243.6-lift)/243.6
    return Image.fromarray(np.stack([np.interp(L,LUM,INK[:,i]) for i in range(3)],-1).round().astype(np.uint8))
def save(im,name,wd,hd,q,amt=.95):
    im=fit(im,wd,hd,amt)
    if name.startswith('street'): im=blue(im)
    im.save(f'{OUT}/{name}-{wd}.webp','WEBP',quality=q,method=6,use_sharp_yuv=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT,f))
for k,f in m.items():
    im,paper=tone(Image.open(os.path.join(D,f)).convert('RGB')); print(k,'paper',paper)
    if k=='street':                                             # the front page: the whole drawing on computers, a square around the clock tower on phones
        for wd,q in ((1920,82),(2560,76),(3200,72),(4096,64)): save(im,'street-full',wd,round(wd*9/16),q,.45)
        pc=crop(im,(.715-.28125,0,.715+.28125,1))
        for wd,q in ((960,82),(1320,80),(1760,72)): save(pc,'street-tall',wd,wd,q,.45)
    c=crop(im,band[k])
    for wd,q in ((1920,80),(2560,76)): save(c,k,wd,round(wd*560/1344),q,.45 if k=='street' else .95)
    p=crop(im,phone[k])
    for wd,q in ((1200,82),(1600,76)): save(p,k,wd,round(wd*9/16),q,.45 if k=='street' else .95)
tot=0
for f in sorted(os.listdir(OUT)): s=os.path.getsize(os.path.join(OUT,f)); tot+=s; print(f, s//1024,'KB')
print('total',tot//1024,'KB')
