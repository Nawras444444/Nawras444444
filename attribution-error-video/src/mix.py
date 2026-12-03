# Synthesize the subtle UI SFX track (same events as the player) and mux with the voice. No music.
import json, numpy as np, wave, subprocess
SR=48000; D=91.0
ev=json.load(open("build/sfx.json")); out=np.zeros(int(SR*D)+SR)
rng=np.random.default_rng(3)
def bandsweep(n,f0,f1):
    x=rng.standard_normal(n); X=np.fft.rfft(x); f=np.fft.rfftfreq(n,1/SR)
    fc=np.sqrt(f0*f1); bw=fc*1.1; X*=np.exp(-((f-fc)/bw)**2); y=np.fft.irfft(X,n)
    return y/np.max(np.abs(y))
for e in ev:
    i=int(e["t"]*SR)
    if i<0: continue
    k=e["k"]
    if k in("whoosh","swell"):
        L=0.9 if k=="swell" else 0.45; n=int(L*SR); y=bandsweep(n,300,1800 if k=="swell" else 3200)
        env=np.interp(np.arange(n),[0,n*.55,n],[0,1,0]); y*=env*(0.05 if k=="swell" else 0.07)
    else:
        fr,L,v={"tick":(1900,.035,.04),"click":(1200,.05,.06),"thump":(85,.22,.16)}.get(k,(1900,.035,.04))
        n=int(L*SR); t=np.arange(n)/SR
        f=fr*np.exp(np.log(45/85)*t/L) if k=="thump" else np.full(n,fr)
        y=np.sin(2*np.pi*np.cumsum(f)/SR)*v*np.exp(-t/(L/5))
    out[i:i+len(y)]+=y
w=wave.open("build/sfx.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i","build/seg/list.txt",
 "-i","build/voice.wav","-i","build/sfx.wav","-filter_complex",
 "[1:a]aresample=48000,loudnorm=I=-15:TP=-1.5:LRA=11[v];[v][2:a]amix=inputs=2:duration=longest:normalize=0,apad,atrim=0:91[a]",
 "-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","192k","-ac","2","-movflags","+faststart","-t","91",
 "fundamental_attribution_error_1080x1920.mp4"],check=True)
print("ok")
