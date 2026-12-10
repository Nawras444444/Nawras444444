from PIL import Image,ImageFilter
import os
U='/root/.claude/uploads/20d5f2b6-db51-54fe-8a38-fc4b57e5ef99/'
order=['71159005','1c72161d','b75520fc','4f0a6523','381371e3','72ede14f','f06a40ba','dfa91157']
gut={'72ede14f':(378,672,12),'dfa91157':(378,672,11)}
os.makedirs('panels',exist_ok=True)
OW,OH=1242,2208  # 1.15x of 1080x1920, zoom headroom
thumbs=[]
for si,k in enumerate(order):
    im=Image.open(U+k+'-image.jpg').convert('RGB');W,H=im.size
    cx,cy,g=gut.get(k,(378,672,8));o=22 if k in gut else 16
    rects=[(o,o,cx-g,cy-g),(cx+g,o,W-o,cy-g),(o,cy+g,cx-g,H-o),(cx+g,cy+g,W-o,H-o)]
    for pi,(x0,y0,x1,y1) in enumerate(rects):
        w,h=x1-x0,y1-y0;t=OW/OH
        if w/h>t: nw=h*t;x0+=(w-nw)/2;x1=x0+nw
        else: nh=w/t;y0+=(h-nh)/2;y1=y0+nh
        p=im.crop((round(x0),round(y0),round(x1),round(y1))).resize((OW,OH),Image.LANCZOS)
        p=p.filter(ImageFilter.UnsharpMask(radius=2.2,percent=70,threshold=2))
        n=f'panels/s{si+1}{"ABCD"[pi]}.jpg';p.save(n,quality=94);thumbs.append(p.resize((180,320)))
sheet=Image.new('RGB',(180*8,320*4),'black')
for i,t in enumerate(thumbs): sheet.paste(t,((i//4)*180,(i%4)*320))
sheet.save('sheet.jpg',quality=85)
