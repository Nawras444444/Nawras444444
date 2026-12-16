# Slice each 2x2 grid into 4 full-screen 1080x1920 panels (TL,TR,BL,BR), grade, sharpen.
import numpy as np
from PIL import Image, ImageFilter
# gutters measured per grid: (x0,x1,x2,x3),(y0,y1,y2,y3) = outer-left end, mid start, mid end, outer-right start
G={1:((12,379,388,755),(19,682,693,1356)),2:((13,376,391,755),(16,680,695,1356)),3:((10,377,390,757),(12,680,695,1358)),
   4:((9,377,390,758),(13,681,694,1362)),5:((16,375,391,752),(18,680,694,1357)),6:((12,380,387,755),(15,683,692,1354)),
   7:((2,380,387,765),(8,684,691,1368)),8:((1,380,386,765),(4,684,691,1370))}
INSET=9  # eat the black ink frame + 2% safety so no border shows at screen edge
NAVY=np.array([13,27,42])/255; AMBER=np.array([224,122,95])/255
def grade(a,temp):
    a=a/255.0
    a=a+(a-a.mean())*0.06                       # slight contrast
    l=a.mean(2,keepdims=True)
    a=a+(NAVY-a)*0.10*(1-l)**2+(AMBER-a)*0.05*l**2   # navy shadows / amber highlights
    a[...,0]*=1+temp; a[...,2]*=1-temp
    return (np.clip(a,0,1)*255).astype(np.uint8)
n=0
for g,((x0,x1,x2,x3),(y0,y1,y2,y3)) in G.items():
    im=Image.open(f'grids/g{g}.jpg').convert('RGB')
    for (l,r),(t,b) in [((x0,x1),(y0,y1)),((x2,x3),(y0,y1)),((x0,x1),(y2,y3)),((x2,x3),(y2,y3))]:
        n+=1
        l,r,t,b=l+INSET,r-INSET,t+INSET,b-INSET
        w=r-l; h=round(w*16/9)
        if h>b-t: h=b-t; w=round(h*9/16); l=(l+r-w)//2
        t=(t+b-h)//2
        p=im.crop((l,t,l+w,t+h)).resize((1080,1920),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,60,2))
        temp=0.06 if n==5 else (-0.03 if g<=6 else 0.0)   # flashback warm, present cool, finale untouched
        Image.fromarray(grade(np.asarray(p,float),temp)).save(f'panels/p{n:02d}.jpg',quality=93)
print(n,'panels')
