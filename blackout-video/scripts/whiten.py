# Pushes near-white backgrounds of isolated assets to pure #FFFFFF so multiply blending leaves no box.
import sys, numpy as np
from PIL import Image
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert("RGB")).astype(float)
    m=a.min(2,keepdims=True); k=np.clip((m-218)/24,0,1)
    Image.fromarray((a+(255-a)*k).astype(np.uint8)).save(f,quality=93)
