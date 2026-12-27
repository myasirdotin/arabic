# shortens a stretched final short vowel back to a natural length
import re,numpy as np,torch,cut,ph
torch.set_num_threads(1)
BAD=('<pad>','|','<s>','</s>','<unk>');VOW='aeiouɐɑɔəɛɪʊʌøyæɜ'
def seq(x):
    y=(x-x.mean())/(x.std()+1e-6)
    with torch.no_grad():i=ph.M(torch.tensor(y)[None]).logits[0].argmax(-1).tolist()
    return [(t*.02,ph.V[c]) for t,c in enumerate(i) if ph.V[c] not in BAD and (t==0 or i[t-1]!=c)]
def splice(X,a,D,sr,span=None):
    # Rubber Band: only the vowel is played faster, pitch kept
    from pedalboard import time_stretch
    n=len(X);f=np.ones(n);p=int(a*sr);q=int((a+span)*sr);r=min(6,(q-p)/max(1,(q-p)-D*sr));f[p:q]=r
    k=int(.008*sr);f=np.convolve(np.pad(f,k,'edge'),np.ones(2*k+1)/(2*k+1),'valid')
    Y=time_stretch(X.astype(np.float32),sr,stretch_factor=f,high_quality=True,transient_mode='smooth')
    return np.asarray(Y).reshape(-1),round(r,2)
def says(k,Y,sr):
    import subprocess
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','16000','-f','f32le','-'],input=Y.astype(np.float32).tobytes(),capture_output=True).stdout,np.float32)
    q=[b for a,b in seq(y)];t=re.sub('ا$','',k)[-1];v={'ً':'aəeɐæ','ٌ':'uʊɔo','ٍ':'iɪ'}[t]
    z=q[-1][0]
    if z=='ɔ':return 'u' in v or 'ɔ' in v
    return len(q)>1 and z in 'nmŋ' and q[-2][0] in v
def edit(k,X,sr,x):
    """k: the word; X: clip at sr; x: the same clip at 16k. returns clip, what was done"""
    w=k.rstrip();t=w[-1];tan=t in 'ًٌٍ' or w.endswith('ًا')
    if not(tan or t in 'َُِ'):return X,None
    s=seq(x)
    if len(s)<2:return X,None
    if tan:
        if s[-1][1][0]!='n' or s[-2][1][0] not in VOW:return X,None
        prev=s[-3][0] if len(s)>2 else s[-2][0]-.06
        d=s[-1][0]-prev
        if d<=.215:return X,None
        span=s[-1][0]-s[-2][0]
        for goal in(.17,.2,.23,.26):
            cutby=min(d-goal,span*.7)
            if cutby<.03:break
            Y,c=splice(X,s[-2][0]-.01,cutby,sr,span=span)
            if says(k,Y,sr):return Y,('n',round(d,2),round(cutby,2),c)
        return X,('kept',round(d,2),0,int(says(k,X,sr)))
    return X,None
