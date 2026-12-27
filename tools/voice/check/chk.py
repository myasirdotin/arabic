# chk.py batches... : cuts, runs the sound recogniser on every piece, compares consonants and final vowel with the text -> ar/bN.chk
import json,re,sys,os,cut,difflib
from multiprocessing import Pool
A=json.load(open('arb.json')) if os.path.exists('arb.json') else []
C={'ب':'b','ت':'t','ط':'t','ة':'t','ث':'s','س':'s','ص':'s','ج':'j','خ':'x','د':'d','ض':'d','ذ':'z','ز':'z','ظ':'z','ر':'r','ش':'S','غ':'g','ف':'f','ق':'k','ك':'k','ل':'l','م':'m','ن':'n'}
SUN='تثدذرزسشصضطظلن'
def want(t):
    t=re.sub('(?<![\u0621-\u064A])(و|ف|ب|ك)?َ?ِ?(ا|)ل(?=[%s]\u0651)'%SUN,lambda m:m[1] or '',t) 
    t=re.sub('ال(?=[%s]\u0651)|لل(?=[%s]\u0651)'%(SUN,SUN),'',t)
    t=t.replace('ً','ن').replace('ٌ','ن').replace('ٍ','ن')
    return ''.join(C.get(c,'') for c in t)
def fin(t):
    t=re.sub('[^\u0621-\u0652]','',t)
    if t.endswith(('نْ',)):return {'ُ':'un','َ':'an','ِ':'in'}.get(t[-3],'n')
    for e,v in (('و','u'),('وا','u'),('ُ','u'),('ي','i'),('ِ','i'),('ا','a'),('ى','a'),('َ','a'),('ٰذَا','a')):
        if t.endswith(e):return v
    return ''
I=[('dʒ','j'),('ɟ','j'),('tʃ','t'),('ts','ts'),('ʒ','j'),('θ','s'),('ð','z'),('ʃ','S'),('ɕ','S'),('ʂ','S'),('s','s'),('z','z'),('ʁ','g'),('ɣ','g'),('ɡ','g'),('χ','x'),('x','x'),('ħ','x'),('q','k'),('k','k'),('c','k'),('t','t'),('ʈ','t'),('d','d'),('ɖ','d'),('b','b'),('p','b'),('β','b'),('v','f'),('f','f'),('ɾ','r'),('r','r'),('ɹ','r'),('l','l'),('ɫ','l'),('m','m'),('n','n'),('ŋ','n'),('ɳ','n'),('ɲ','n')]
def norm(p):
    o=''
    for w in p.split():
        for a,b in I:
            if w.startswith(a):
                o+=b;break
    return o
VW={'a':'aæɐʌɑəɛeE','i':'iɪyɨe','u':'uʊoɔɯʉ'}
def end(p):
    w=p.split();
    while w and w[-1][0] in 'hʔħ':w.pop()
    n=w and w[-1][0] in 'nɲŋɳm'
    v=w[-2] if n and len(w)>1 else w[-1] if w else ''
    k=''.join(q for q in 'aiu' if v and v[0] in VW[q])
    return k,bool(n)
def init():
    global P
    import torch,ph;torch.set_num_threads(1);P=ph
def one(a):
    b,i,x,t=a;p=P.ph(x);w=want(t);h=norm(p);r=difflib.SequenceMatcher(None,w,h,autojunk=False).ratio() if w or h else 1
    f=fin(t);k,n=end(p);ok=f=='' or (f[0] in k and (len(f)==1 or n))
    return b,i,t,p,round(r,2),ok,round(len(x)/16000,2)
def seg(i,T):
    for sil in (.28,.22,.17,.13):
        s,g=cut.segment(f'ar/b{i}.mp3',T,sil)
        if s:
            print(i,'pause',sil,'gaps',len(g),'of',len(T)-1);return s
if __name__=='__main__':
    J=[]
    for i in map(int,sys.argv[1:]):
        T=[x[1] for x in A[i]];s=seg(i,T);json.dump(s,open(f'ar/b{i}.seg','w'));x=cut.load(f'ar/b{i}.mp3')
        J+=[(i,k,x[max(0,int(a*16000)-800):int(b*16000)+1200].copy(),t) for k,((a,b),t) in enumerate(zip(s,T))]
    with Pool(4,init) as p:R=p.map(one,J,chunksize=6)
    for i in sorted({r[0] for r in R}):
        q=[r for r in R if r[0]==i];json.dump(q,open(f'ar/b{i}.chk','w'),ensure_ascii=False)
        print(i,len(q),'low',sum(r[4]<.6 for r in q),'ending',sum(not r[5] for r in q))
