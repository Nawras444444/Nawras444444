# Mix voiceover + soft chime on each number + whoosh on each transition + quiet ambient pad.
import numpy as np, wave
with wave.open('voice.wav') as w: sr=w.getframerate(); v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.0
n=len(v); out=v.copy(); rng=np.random.default_rng(1)
B=[13.9,29.6,45.3,56.5,68.3,80.2,91.0,102.9,116.6]          # transitions (match scene.html)
N=[1.59,14.43,30.16,45.71,56.88,68.70,80.56,91.34,103.27,117.01]  # numbers spoken
db=lambda d:10**(d/20)
def add(sig,t,g):
    i=int(t*sr); j=min(n,i+len(sig)); out[i:j]+=sig[:j-i]*g
tt=np.arange(int(1.6*sr))/sr                               # chime: two bell partials, fast decay
chime=(np.sin(2*np.pi*1318.5*tt)+.5*np.sin(2*np.pi*1975.5*tt)+.25*np.sin(2*np.pi*2637*tt))*np.exp(-tt*3.2)*np.minimum(1,tt/.004)
for t in N: add(chime/np.abs(chime).max(),t-.08,db(-24))
L=int(.7*sr); x=rng.standard_normal(L); env=np.sin(np.pi*np.arange(L)/L)**2   # whoosh: noise through a sweeping one-pole lowpass
a=np.linspace(.02,.25,L)**1.0; y=np.zeros(L); s=0
for k in range(L): s+=a[k]*(x[k]-s); y[k]=s
wh=y*env; wh/=np.abs(wh).max()
for t in B: add(wh,t-.35,db(-20))
t=np.arange(n)/sr                                           # ambient pad: soft major-ish chord with slow swell
pad=sum(np.sin(2*np.pi*f*t+p)*(1+.3*np.sin(2*np.pi*.07*t+p)) for f,p in [(130.81,0),(196.0,1),(261.63,2),(329.63,3)])
pad*=np.minimum(1,t/3)*np.minimum(1,(t[-1]-t)/2.5); pad/=np.abs(pad).max()
out+=pad*db(-30)
out/=max(1,np.abs(out).max()/.98)
with wave.open('mix.wav','w') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype(np.int16).tobytes())
print('peak ok',round(float(np.abs(out).max()),3))
