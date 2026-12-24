import sys,os,json,hashlib,warnings,subprocess,glob,re;warnings.filterwarnings('ignore')
import numpy as np
from piper import PiperVoice,SynthesisConfig
import plan,norm
SR=22050; OUT='out'; os.makedirs(OUT,exist_ok=True)
def V(n): m=glob.glob(f'voz/vits-piper-pt_BR-{n}/*.onnx')[0]; return PiperVoice.load(m,config_path=m+'.json')
vo={}
def say(txt,who):
    if who not in vo: vo[who]=V(who)
    ls={'cadu-medium':1.07,'faber-medium':1.18}[who]; parts=[]
    for ch in vo[who].synthesize(txt,syn_config=SynthesisConfig(length_scale=ls,noise_scale=.55,noise_w_scale=.7)):
        x=ch.audio_float_array.astype(np.float32); parts+= [x,np.zeros(int(SR*.2),np.float32)]
    x=np.concatenate(parts[:-1]) if parts else np.zeros(10,np.float32)
    r=np.sqrt(np.mean(x[np.abs(x)>.01]**2)) if (np.abs(x)>.01).any() else 1
    return np.clip(x*(.11/r),-.97,.97)
def ding(f1,f2):
    t=np.arange(int(SR*.32))/SR; y=(np.sin(2*np.pi*f1*t)*np.exp(-t*14)+np.where(t>.1,np.sin(2*np.pi*f2*(t-.1))*np.exp(-(t-.1)*14),0))*.10
    return y.astype(np.float32)
D=ding(660,880)
def make(t):
    segs=t['segs']; key=hashlib.sha1(json.dumps([norm.norm(s[2])for s in segs]+[t['kind'],'v3']).encode()).hexdigest()[:10]
    mp=f"{OUT}/{t['id']}.mp3"; js=f"{OUT}/{t['id']}.json"
    if os.path.exists(js) and os.path.exists(mp) and json.load(open(js))['key']==key: return 0
    buf=[np.zeros(int(SR*.4),np.float32)]; pos=len(buf[0]); cues=[]
    def add(x):
        nonlocal pos; buf.append(x); pos+=len(x)
    for i,(k,show,txt) in enumerate(segs):
        n=norm.norm(txt)
        if n and n[-1] not in '.!?': n+='.'
        n=n[0].upper()+n[1:]
        if k=='q': add(D)
        if show: cues.append([round(pos/SR,2),k,show])
        add(say(n,'faber-medium' if k=='q' else 'cadu-medium'))
        add(np.zeros(int(SR*{'q':4.2 if t['kind']=='treino' else 3.6,'a':1.1,'n':.6}[k]),np.float32))
    x=np.concatenate(buf); w=(x*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','32k','-write_xing','0','-id3v2_version','0',mp],input=w,check=True)
    json.dump(dict(key=key,dur=round(len(x)/SR,1),cues=cues),open(js,'w'),ensure_ascii=False)
    return len(x)/SR
if __name__=='__main__':
    T,_,_=plan.tracks(); w,n=int(sys.argv[1]),int(sys.argv[2]); only=sys.argv[3:] 
    for i,t in enumerate(T):
        if only and t['id'] not in only: continue
        if i%n!=w: continue
        d=make(t); print(t['id'],round(d),flush=True)
