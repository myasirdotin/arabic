# cut.py rec.mp3 lines.json(list of texts) outdir prefix : splits a recording at its long pauses (chosen so piece lengths fit the text), 64k mono mp3
import sys,json,subprocess,re,os
import numpy as np
def load(f,sr=16000):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
def weight(t):
    a=len(re.findall(r'[\u0621-\u064A\u064B-\u0650\u0652\u0670]',t)); return len(re.findall(r'[A-Za-z]',t))+a*0.95+4*len(re.findall(r'[.,?:؟،]',t))+3
def segment(f,texts,sil=0.28,db=-42):
    x=load(f);h=160;n=len(x)//h;e=20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-7)
    q=e<db;gaps=[];i=0
    while i<n:
        if q[i]:
            j=i
            while j<n and q[j]:j+=1
            if (j-i)*.01>=sil:gaps.append((i*.01,j*.01))
            i=j
        else:i+=1
    dur=n*.01;st=0
    if gaps and gaps[0][0]<.05:st=gaps.pop(0)[1]
    en=dur
    if gaps and gaps[-1][1]>dur-.05:en=gaps.pop()[0]
    N=len(texts);w=np.array([weight(t) for t in texts]);
    G=len(gaps)
    if G<N-1:return None,gaps
    L=np.array([b-a for a,b in gaps]);
    big=np.sort(L)[::-1][:max(N-1,1)].sum() if N>1 else 0
    rate=(en-st-big)/w.sum()
    s=[st]+[b for a,b in gaps];t=[a for a,b in gaps]+[en]   # piece from s[i] to t[j]
    INF=1e18;D=np.full((N+1,G+2),INF);B=np.zeros((N+1,G+2),int);D[0,0]=0
    for k in range(1,N+1):
        for j in range(k,G+2):
            for i in range(k-1,j):
                if D[k-1,i]>=INF:continue
                d=t[j-1]-s[i];ex=w[k-1]*rate
                c=D[k-1,i]+(np.log((d+.25)/(ex+.25)))**2*4
                if j<G+1:c-=min(L[j-1],1.5)*4
                if c<D[k,j]:D[k,j]=c;B[k,j]=i
    j=G+1;segs=[]
    for k in range(N,0,-1):
        i=B[k,j];segs.append((s[i],t[j-1]));j=i
    return segs[::-1],gaps
def write(f,segs,outs,pad=.06):
    fs=[]
    for (a,b),o in zip(segs,outs):
        a=max(0,a-pad);d=b-a+pad+.06
        fs.append(subprocess.Popen(['ffmpeg','-v','error','-y','-ss',f'{a:.3f}','-t',f'{d:.3f}','-i',f,'-map_metadata','-1','-ac','1','-ar','44100','-b:a','64k','-write_xing','1',o]))
        if len(fs)>=4:fs.pop(0).wait()
    for p in fs:p.wait()
