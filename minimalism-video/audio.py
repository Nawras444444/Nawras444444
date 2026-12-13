# Soft ambient piano + breath/air SFX, then mix with VO (VO at +1.00s, -16 LUFS; piano -30 LUFS ducked under VO).
import numpy as np, wave, subprocess, re, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sr=48000;D=45;N=sr*D;rng=np.random.default_rng(7)

def write(path,y):
    y=y/np.abs(y).max()*0.7
    w=wave.open(path,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32767).astype('<i2').tobytes());w.close()
def add(buf,s,x,g=1.0):
    i=int(s*sr);x=x[:N-i];buf[i:i+len(x)]+=x*g
def band(x,lo,hi):  # brick-wall band-pass in the frequency domain
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);X[(f<lo)|(f>hi)]=0;return np.fft.irfft(X,len(x))

# felt-piano note: few slightly inharmonic partials, upper ones die fast, two-stage decay
def note(f,vel,dur=6.0):
    n=int(dur*sr);t=np.arange(n)/sr;x=np.zeros(n)
    for k in range(1,7):
        fk=f*k*np.sqrt(1+0.0004*k*k)
        if fk>9000:break
        x+=np.sin(2*np.pi*fk*t)*(vel**(0.4*k))/k**1.4*np.exp(-t*(0.5+0.8*k)*(f/260)**0.3)
    env=(0.55*np.exp(-t/0.4)+0.45*np.exp(-t/(2.8*(220/f)**0.4)))*np.minimum(t/0.008,1)
    return x*env*vel
hz=lambda m:440*2**((m-69)/12)
P=np.zeros((N,2))
def play(s,m,vel,pan=0.0):
    x=note(hz(m),vel);add(P[:,0],s,x,1-0.4*pan);add(P[:,1],s,x,1+0.4*pan)
# 60 BPM, one chord per 4 s bar: Fmaj7, Cmaj7/E, Am7, Gsus2 (MIDI: bass, voicing, melody tones)
CH=[(41,[57,60,64],[72,76,69]),(40,[55,59,64],[71,67,72]),(45,[60,64,67],[76,72,74]),(43,[57,62,67],[74,69,71])]
for b in range(10):
    s=b*4.0;bass,voi,mel=CH[b%4]
    play(s,bass,0.42)
    for j,m in enumerate(voi):play(s+0.07*j,m,0.28,0.3*(j-1))  # gentle roll
    play(s+2.0,mel[b%3],0.22,0.4)
    if b%2:play(s+3.5,mel[(b+1)%3],0.16,-0.4)
play(40.0,41,0.32)
for j,m in enumerate([65,69,72,76]):play(42.8+0.09*j,m,0.2,0.25*(j-1.5))  # last ring-out after the VO ends
# reverb: decaying stereo noise IR, warm (low-passed), 20 ms pre-delay
L=int(3.5*sr);t=np.arange(L)/sr;M=1<<int(np.ceil(np.log2(N+L)))
for c in range(2):
    ir=band(rng.standard_normal(L),80,4500)*np.exp(-6.9*t/3.2);ir=np.concatenate([np.zeros(int(.02*sr)),ir])[:L];ir/=np.sqrt((ir**2).sum())
    wet=np.fft.irfft(np.fft.rfft(P[:,c],M)*np.fft.rfft(ir,M),M)[:N]
    P[:,c]=0.7*P[:,c]+0.55*wet/np.abs(wet).max()*np.abs(P[:,c]).max()
P*=np.clip((D-np.arange(N)/sr)/1.0,0,1)[:,None]  # fade with the picture 44-45 s
write('piano.wav',P)

# SFX: breaths and air swells from shaped, band-limited noise
X=np.zeros((N,2))
def noise(dur,lo,hi,env):
    n=int(dur*sr);x=band(rng.standard_normal(n),lo,hi);u=np.arange(n)/n;return x*env(u)/np.abs(x).max()
def sfx(s,x,g):add(X[:,0],s,x,g);add(X[:,1],s,np.roll(x,int(.0004*sr)),g)
inhale=lambda d:noise(d,350,2600,lambda u:u**1.4*(1-u)**0.35)
exhale=lambda d:noise(d,200,1500,lambda u:u**0.25*(1-u)**1.6)
air=lambda d:noise(d,60,900,lambda u:np.sin(np.pi*u)**2)
sfx(0.0,inhale(1.0),1.0)
for s in (3.1,20.0):sfx(s,air(0.8),0.35)
sfx(34.1,exhale(0.8),0.9)
sfx(42.9,exhale(0.9),0.45)
write('sfx.wav',X)

def loud(path):
    e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',path,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',e)[-1])
gv,gp,gs=-16-loud('vo.wav')[0],-30-loud('piano.wav')[0],-28-loud('sfx.wav')[0]
fc=(f"[0:a]aresample={sr},aformat=channel_layouts=stereo,adelay=1000|1000,volume={gv:.2f}dB,asplit=2[vo][key];"
    f"[1:a]volume={gp:.2f}dB[pn];[pn][key]sidechaincompress=threshold=0.05:ratio=2.5:attack=40:release=700[pd];"
    f"[2:a]volume={gs:.2f}dB[sx];[vo][pd][sx]amix=inputs=3:normalize=0:duration=longest,aresample=192000,alimiter=limit=0.85:level=false,aresample=48000,atrim=0:{D}[m]")
subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i','vo.wav','-i','piano.wav','-i','sfx.wav','-filter_complex',fc,'-map','[m]','-ar',str(sr),'mix.wav'],check=True)
print('mix: %.1f LUFS, true peak %.1f dBFS'%loud('mix.wav'))
