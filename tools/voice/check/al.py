# al.py name... : splits ar/<name>.mp3 at every pause, recognises the sounds, matches the pieces to ar/<name>.txt.json (list of [key,text]) by sound -> ar/<name>.chk rows [name,i,key,text,sounds,score,ending ok,start,end]
import json,sys,cut,difflib,numpy as np
from multiprocessing import Pool
from chk import want,fin,norm,end,init,A
import chk
def rec(a):
    x,=a;return chk.P.ph(x)
def pieces(f,sil):
    s,g=cut.segment(f,['x'],sil);st,en=s[0];b=[st]+[q for p,q in g if st<p<en];e=[p for p,q in g if st<p<en]+[en];return list(zip(b,e))
def align(P,S,T):
    n,m=len(P),len(T);W=[want(t[1]) for t in T];H=[norm(p) for p in S];INF=1e9
    D=np.full((m+1,n+1),INF);B={};D[0,0]=0
    for i in range(1,m+1):
        for j in range(0,n+1):
            if D[i-1,j]<INF and D[i-1,j]+1.2<D[i,j]:D[i,j]=D[i-1,j]+1.2;B[i,j]=(j,0)   # text not spoken
            for k in range(max(0,j-14),j):
                if D[i-1,k]>=INF:continue
                h=''.join(H[k:j]);w=W[i-1]
                if len(h)>len(w)*2+6:continue
                r=difflib.SequenceMatcher(None,w,h,autojunk=False).ratio() if w or h else 1
                c=D[i-1,k]+(1-r)+.06*sum(P[q+1][0]-P[q][1] for q in range(k,j-1))
                if c<D[i,j]:D[i,j]=c;B[i,j]=(k,1)
    j=n;o=[]
    for i in range(m,0,-1):
        k,u=B[i,j];o.append((k,j) if u else None);j=k
    return o[::-1]
if __name__=='__main__':
    Q=[];J=[]
    for n in sys.argv[1:]:
        f=f'ar/{n}.mp3';P=pieces(f,.24);x=cut.load(f);Q.append((n,P,len(J)));J+=[(x[max(0,int(a*16000)-800):int(b*16000)+1200].copy(),) for a,b in P]
    with Pool(4,init) as p:R=p.map(rec,J,chunksize=6)
    for n,P,o in Q:
        T=json.load(open(f'ar/{n}.txt.json'));S=R[o:o+len(P)];q=[]
        for i,(t,g) in enumerate(zip(T,align(P,S,T))):
            if not g:q.append([n,i,*t,'',0,False,0,0]);continue
            s=' '.join(S[g[0]:g[1]]);w=want(t[1]);h=norm(s);r=difflib.SequenceMatcher(None,w,h,autojunk=False).ratio() if w or h else 1
            v=fin(t[1]);k,nn=end(s);q.append([n,i,*t,s,round(r,2),v=='' or (v[0] in k and (len(v)==1 or nn)),P[g[0]][0],P[g[1]-1][1]])
        json.dump(q,open(f'ar/{n}.chk','w'),ensure_ascii=False)
        print(n,'pieces',len(P),'texts',len(T),'low',sum(r[5]<.6 for r in q),'ending',sum(not r[6] for r in q))
