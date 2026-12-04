# Synthesizes the soft UI sound effects (no music) into public/sfx/.
import numpy as np, wave
SR=48000
def save(name,x,gain=0.8):
    x=x/ (np.abs(x).max()+1e-9)*gain
    with wave.open(f"public/sfx/{name}.wav","wb") as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
        w.writeframes((x*32767).astype(np.int16).tobytes())
def t(d): return np.arange(int(SR*d))/SR
def env(n,a,r):
    e=np.ones(n);A=int(SR*a);R=int(SR*r)
    e[:A]=np.linspace(0,1,A);e[-R:]*=np.linspace(1,0,R)**2;return e
rng=np.random.default_rng(7)
def lp(x,k):  # one-pole lowpass, k in 0..1
    y=np.zeros_like(x);s=0
    for i,v in enumerate(x): s+=k[i]*(v-s) if hasattr(k,'__len__') else k*(v-s);y[i]=s
    return y
# whoosh: noise through a sweeping lowpass
d=t(0.7);n=rng.standard_normal(len(d));k=0.02+0.25*np.sin(np.pi*d/0.7)**2
w=lp(n,k)-lp(n,k*0.3);save("whoosh",w*np.sin(np.pi*d/0.7)**1.5,0.7)
# tick
d=t(0.045);save("tick",np.sin(2*np.pi*2200*d)*np.exp(-d*90),0.5)
# pop for cards
d=t(0.12);f=900-400*d/0.12;save("pop",np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-d*35),0.6)
# power down: falling hum + crackle
d=t(1.6);f=220*np.exp(-d*2.2)+30;ph=2*np.pi*np.cumsum(f)/SR
hum=np.sin(ph)+0.4*np.sign(np.sin(ph*2))*0.3
cr=(rng.random(len(d))<0.004)*rng.standard_normal(len(d))*3*np.exp(-d*1.5)
save("powerdown",(hum*np.exp(-d*1.4)+cr)*env(len(d),0.01,0.4),0.75)
# chime: soft gold shimmer
d=t(1.8);x=sum(np.sin(2*np.pi*fr*d)*np.exp(-d*(2+i)) for i,fr in enumerate([880,1320,1760,2640]))
save("chime",x*env(len(d),0.005,0.6),0.5)
