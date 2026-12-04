import sys, numpy as np
from PIL import Image
U="/root/.claude/uploads/00898c6b-8875-57db-9d0d-25dc07556e19/"
grids={ # file: names in column-major? no: row-major order
 "2a9e5b39":["s01","s02","s03","s04"],"d4d5aa22":["s05","s06","s07","s08"],
 "0526e513":["s09","s10","s11","s12"],"ca19eb36":["s13","s14","s15","s16"],
 "02f98e9a":["s17","s18","s19","s20"],"87eca628":["s21","s22","s23","s24"],
 "b497d033":["p01","p02","p03","p04","p05","p06"],"89fd54a4":["p07","p08","p09","p10","p11","p12"],
 "d72d875c":["p13","p14","p15","p16","p17","p18"],"a1ee1859":["p19","p20","p21","p22","p23","p24"]}
out=sys.argv[1]
def runs(mask,mingap):
    r=[];s=None;last=-99
    for i,v in enumerate(mask):
        if v:
            if s is None: s=i
            elif i-last>mingap: r.append((s,last)); s=i
            last=i
    if s is not None: r.append((s,last))
    return r
for f,names in grids.items():
    im=Image.open(U+f+"-image.jpg").convert("RGB"); a=np.asarray(im); g=a.mean(2)
    H,W=g.shape; nw=g<215
    for ax in (0,1):
        fr=nw.mean(1-ax) if ax==0 else nw.mean(0)
        n=len(fr); idx=[i for i in range(6,n-6) if fr[i]>0.5 and min(fr[i-6],fr[i+6])<0.3]
        for i in idx:
            if ax==0: nw[i,:]=False
            else: nw[:,i]=False
    # column split: emptiest column near center
    c=nw[:, int(W*.35):int(W*.65)].sum(0); x0=int(W*.35)+int(np.argmin(c)); 
    zs=np.where(c==c.min())[0]; x0=int(W*.35)+int(zs[len(zs)//2])
    panels=[]
    for (xa,xb) in [(0,x0-3),(x0+3,W)]:
        sub=nw[:,xa:xb]; prof=sub.sum(1)>3
        rr=[r for r in runs(prof,8) if r[1]-r[0]>150]
        col=[]
        for (ya,yb) in rr:
            cp=sub[ya:yb+1].sum(0)>3; cr=[r for r in runs(cp,8) if r[1]-r[0]>100]
            ca,cb=cr[0][0],cr[-1][1]
            col.append((xa+ca,ya,xa+cb,yb))
        panels.append(col)
    order=[p for row in zip(*panels) for p in row]
    assert len(order)==len(names),(f,len(order),panels)
    for n,(l,t,r,b) in zip(names,order):
        # strip border if edge dark
        def dark(v): return (v<90).mean()>0.6
        for _ in range(10):
            ch=False
            if dark(g[t,l:r]): t+=1;ch=True
            if dark(g[b,l:r]): b-=1;ch=True
            if dark(g[t:b,l]): l+=1;ch=True
            if dark(g[t:b,r]): r-=1;ch=True
            if not ch: break
        l+=2;t+=2;r-=2;b-=2
        crop=im.crop((l,t,r+1,b+1)); 
        crop=crop.resize((crop.width*2,crop.height*2),Image.LANCZOS)
        crop.save(f"{out}/{n}.jpg",quality=92)
        print(n,(l,t,r,b),crop.size)
