# Ambient score + SFX for the comments video -> music_sfx.wav (48 kHz stereo, 95 s)
import numpy as np, wave
sr=48000; D=95.0; N=int(sr*D); rng=np.random.default_rng(7)
L=np.zeros(N); R=np.zeros(N); OFF=1.75
SHOT_VO=[1.75,6.45,12.6,14.55,19.65,23.5,26.2,28.15,29.95,33.7,36.0,39.0,41.95,45.9,49.7,51.75,
         53.55,57.05,60.55,61.78,64.15,66.42,68.7,72.5,74.7,77.9,80.0,82.0,84.2,86.5,89.9,92.2]
CUTS=[t-OFF for t in SHOT_VO]

def fft_lp(x,fc,q=0):  # zero-phase low-pass by spectral rolloff
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); X/=np.sqrt(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def fft_bp(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); X*=1/np.sqrt(1+(f/hi)**4)/np.sqrt(1+(lo/np.maximum(f,1))**4); return np.fft.irfft(X,len(x))
def add(s,x,g=1.0,pan=0.0):
    i=int(s*sr)
    if i>=N or i+len(x)<=0: return
    if i<0: x=x[-i:]; i=0
    x=x[:N-i]; L[i:i+len(x)]+=x*g*(1-pan)**.5; R[i:i+len(x)]+=x*g*(1+pan)**.5
t=np.arange(N)/sr
def saw(f,n,det=0.0):
    tt=np.arange(n)/sr; return sum(np.sin(2*np.pi*f*(1+det)*k*tt)/k for k in range(1,7))

# --- pad: chord per 4 s, arc tense -> warm -> hopeful
n2f=lambda n:440*2**((n-69)/12)
tense=[[50,57,62,65],[46,53,58,62],[48,55,60,63],[45,52,57,61]]      # Dm Bb Cm A
warm =[[50,57,62,65],[46,53,58,65],[41,48,57,60],[48,55,60,64]]      # Dm Bb F C
hope =[[41,48,57,60],[48,55,60,64],[43,50,59,62],[45,52,57,64],[41,48,57,65],[48,55,60,67]]  # F C G Am F C
pad=np.zeros(N); pr=np.zeros(N)
seg=4.0; k=0
for ci in range(int(D/seg)+1):
    s=ci*seg
    if s>=D: break
    prog=tense if s<28 else warm if s<62 else hope
    ch=prog[(ci if s<62 else k)%len(prog)]; k+=s>=62
    n=int((seg+2.0)*sr); env=np.minimum(np.arange(n)/sr/1.5,1)*np.minimum((n-np.arange(n))/sr/1.8,1)
    i=int(s*sr); m=min(n,N-i)
    for j,note in enumerate(ch):
        f=n2f(note); a=saw(f,n,.0025)*env*.018; b=saw(f,n,-.0025)*env*.018
        pad[i:i+m]+=a[:m]; pr[i:i+m]+=b[:m]
padL=fft_lp(pad,900); padR=fft_lp(pr,900)
bright=fft_lp(pad,2600)-padL; padL+=bright*np.clip((t-60)/20,0,1)*.8; padR+=(fft_lp(pr,2600)-fft_lp(pr,900))*np.clip((t-60)/20,0,1)*.8
L+=padL; R+=padR

# --- sub drone, tense section
drone=np.sin(2*np.pi*36.7*t)*.05*np.clip(1-(t-26)/6,0,1)*np.clip(t/3,0,1); L+=drone; R+=drone

# --- soft pluck pulse (eighths at 100 bpm) from 26 s, brighter after 62 s
beat=60/100/2
for i in range(int(26/beat),int(91/beat)):
    s=i*beat; prog=warm if s<62 else hope
    ch=prog[int(s/seg)%len(prog)]; note=ch[[1,2,3,2][i%4]]+12
    n=int(.5*sr); tt=np.arange(n)/sr; x=np.sin(2*np.pi*n2f(note)*tt)*np.exp(-tt*9)*(1+.3*np.sin(2*np.pi*n2f(note)*2*tt))
    add(s,x,.022 if s<62 else .03,pan=.35 if i%2 else -.35)

# --- SFX
def whoosh(d=.5):
    n=int(d*sr); tt=np.arange(n)/sr; x=fft_bp(rng.standard_normal(n),400,3500)
    return x*np.sin(np.pi*tt/d)**2*.6
def hit():
    n=int(1.6*sr); tt=np.arange(n)/sr; f=60*np.exp(-tt*1.5)+32
    return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-tt*2.8)+fft_lp(rng.standard_normal(n),300)*np.exp(-tt*7)*.3
def ping(f=1318.5):
    n=int(1.2*sr); tt=np.arange(n)/sr
    return (np.sin(2*np.pi*f*tt)+.4*np.sin(2*np.pi*f*2.01*tt))*np.exp(-tt*4.5)
def tick():
    n=int(.08*sr); return fft_bp(rng.standard_normal(n),1500,6000)*np.exp(-np.arange(n)/sr*60)
for i,c in enumerate(CUTS[1:],1):
    add(c-.25,whoosh(.55),.05,pan=(-.4 if i%2 else .4))
    if i%4==0: add(c,hit(),.16)
for v in (74.76,77.92,80.0): add(v-OFF,ping(),.045)       # steps ١ ٢ ٣
for v in (6.58,26.24,28.22,55.92,60.6,72.54): add(v-OFF,tick(),.05)  # punch words
add(91.16-OFF,ping(1046.5),.05); add(92.82-OFF,ping(1568),.05)       # final line
add(0.0,hit(),.12)

# --- master: fade in/out, normalise
fade=np.clip(t/1.2,0,1)*np.clip((D-t)/3.0,0,1); L*=fade; R*=fade
pk=max(abs(L).max(),abs(R).max()); L/=pk/0.7; R/=pk/0.7
st=(np.stack([L,R],1)*32767).astype(np.int16)
with wave.open('music_sfx.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(st.tobytes())
