# contact sheet of out/stills/*.jpg (arg order) -> scratch file
import sys
from PIL import Image, ImageDraw
ts=sys.argv[2:];W,H=360,640;cols=4;rows=(len(ts)+cols-1)//cols
S=Image.new('RGB',(cols*W+(cols+1)*8,rows*H+(rows+1)*8),'#555');d=ImageDraw.Draw(S)
for i,t in enumerate(ts):
    im=Image.open(f'out/stills/t{t.removesuffix(".0")}.jpg').resize((W,H));x=8+(i%cols)*(W+8);y=8+(i//cols)*(H+8);S.paste(im,(x,y));d.rectangle([x,y,x+60,y+20],fill='black');d.text((x+4,y+4),t,fill='yellow')
S.save(sys.argv[1],quality=85)
