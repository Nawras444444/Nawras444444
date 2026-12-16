# Slice 12 grid sheets into 48 full-screen 1080x1920 shots (TL,TR,BL,BR order).
import numpy as np, os
from PIL import Image, ImageFilter
W,H=1080,1920; INS=7
def runs(mask,off=0):
    out=[]
    for i,v in enumerate(mask):
        if v:
            if out and i-out[-1][1]<=1: out[-1][1]=i
            else: out.append([i,i])
    return [(a+off,b+off) for a,b in out]
def gut(std,lo,hi):  # gutter run inside [lo,hi], or None
    r=[g for g in runs(std<12) if g[0]>=lo and g[1]<=hi and g[1]-g[0]>=2]
    return min(r,key=lambda g:abs((g[0]+g[1])/2-(lo+hi)/2)) if r else None
def edge(std,first):  # outer frame extent
    r=runs(std<12); n=len(std)
    if first: return r[0][1]+1 if r and r[0][0]==0 else 0
    return r[-1][0] if r and r[-1][1]==n-1 else n
def cover(im):
    w,h=im.size; s=max(W/w,H/h); im=im.resize((round(w*s),round(h*s)),Image.LANCZOS)
    x=(im.width-W)//2; y=(im.height-H)//2; return im.crop((x,y,x+W,y+H))
def fitwide(im):  # wide panel: fit width over blurred cover of itself
    bg=cover(im).filter(ImageFilter.GaussianBlur(40)).point(lambda v:v*.6)
    s=W/im.width; fg=im.resize((W,round(im.height*s)),Image.LANCZOS)
    bg.paste(fg,(0,int(H*.40-fg.height/2))); return bg
os.makedirs('shots',exist_ok=True); n=0
for g in range(1,13):
    im=Image.open(f'src/grids/g{g:02d}.jpg').convert('RGB'); a=np.asarray(im.convert('L'),float); h,w=a.shape
    rs=a[:,100:-100].std(1); cs=a[200:-200].std(0)
    top,bot,left,right=edge(rs,1),edge(rs,0),edge(cs,1),edge(cs,0)
    hg=[gg for gg in runs(rs<12) if 200<gg[0]<h-200 and gg[1]-gg[0]>=3]
    ys=[top]+[v for gg in hg for v in (gg[0],gg[1]+1)]+[bot]
    bands=[(ys[i],ys[i+1]) for i in range(0,len(ys),2)]
    boxes=[]
    for y0,y1 in bands:
        vg=gut(a[y0+20:y1-20].std(0),w*.35,w*.65)
        boxes+= [(left,y0,vg[0],y1),(vg[1]+1,y0,right,y1)] if vg else [(left,y0,right,y1)]
    if len(boxes)==5: boxes=[boxes[0],boxes[2],boxes[3],boxes[4]]  # grid 10: drop empty valley panel
    assert len(boxes)==4,(g,boxes)
    for x0,y0,x1,y1 in boxes:
        p=im.crop((x0+INS,y0+INS,x1-INS,y1-INS))
        out=fitwide(p) if p.width>p.height else cover(p)
        n+=1; out.filter(ImageFilter.UnsharpMask(2,60,2)).save(f'shots/s{n:02d}.jpg',quality=93)
    print(g,boxes)
