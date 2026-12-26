import json,sys,re,os,time,difflib,subprocess,numpy as np,torch,soundfile as sf,glob
from huggingface_hub import snapshot_download
n,N=int(sys.argv[1]),int(sys.argv[2]); torch.set_num_threads(4)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS as C, Conditionals
from faster_whisper import WhisperModel
from num2words import num2words
from scipy.signal import resample_poly
m=C.from_pretrained(device="cpu")
m.prepare_conditionals("ref2.wav",exaggeration=.35); G=m.conds.gen; m.prepare_conditionals("ref_ru.wav",exaggeration=.35); m.conds=Conditionals(m.conds.t3,G)
W=WhisperModel("small",device="cpu",compute_type="int8"); O=json.load(open("texts.json")); K=sorted(O,key=lambda k:-sum(map(len,O[k])))[n::N]
FORMULE="Эта формула показана на экране."
norm=lambda t:re.sub(r"[^а-я]","",re.sub(r"\d+",lambda x:num2words(int(x[0]),lang="ru"),re.sub(r"(?<=\d) (?=\d{3})","",t.lower().replace("%"," процентов").replace("$"," долларов"))).replace("ё","е"))
def hear(a): s,_=W.transcribe(resample_poly(a,2,3).astype("float32"),language="ru",beam_size=2,condition_on_previous_text=False); return " ".join(x.text for x in s)
def trim(a,sr):
    w=int(.02*sr); e=np.array([np.sqrt((a[i:i+w]**2).mean()) for i in range(0,len(a),w)]); on=np.where(e>e.max()*.04)[0]; a=a[max(0,on[0]*w-int(.04*sr)):(on[-1]+1)*w+int(.1*sr)].copy(); f=int(.02*sr); a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f); return a/np.sqrt((a**2).mean())*.08
def one(t):
    best=None
    for seed in (7,21,33,45):
        torch.manual_seed(seed); a=m.generate(t,language_id="ru",exaggeration=.35,cfg_weight=.5,temperature=.55).squeeze().cpu().numpy()
        if len(a)<2400 or np.abs(a).max()<.01: continue
        a=trim(a,m.sr); d=len(a)/m.sr; c=len(norm(t))/d; w=int(.1*m.sr); e=np.array([np.sqrt((a[i:i+w]**2).mean()) for i in range(0,len(a),w)]); g=mx=0
        for x in e: g=g+1 if x<.03*e.max() else 0; mx=max(mx,g)
        q=difflib.SequenceMatcher(None,norm(hear(a)),norm(t),autojunk=False).ratio()-(.2 if mx>11 else 0)-(.3 if c<6 or c>24 else 0)
        if best is None or q>best[0]: best=(q,a)
        if q>=.9 or (len(t)<25 and q>.75): break
    return best
os.makedirs("res",exist_ok=True); R={}; t0=time.time()
for k in K:
    P=[one(c) for c in O[k]]; P=[p for p in P if p]
    if len(P)<len(O[k]): R[k]=0; continue
    x=[]
    for p in P: x+=[p[1],np.zeros(int(.28*m.sr))]
    x=np.concatenate(x[:-1]); sf.write("t.wav",x,m.sr); R[k]=round(min(p[0] for p in P),2)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i","t.wav","-af","rubberband=tempo=.95:formant=preserved,loudnorm=I=-19:TP=-2:LRA=9","-ar","24000","-ac","1","-b:a","32k","-map_metadata","-1",f"res/{k}.mp3"],check=True); print(k,R[k],round(len(x)/m.sr,1),round(time.time()-t0),O[k][0][:50],flush=True)
json.dump(R,open(f"res/q{n}.json","w"))
