// Checks that every explanation the games can give is made only of recordings. Run from the repository root: node tools/voice/check-cover.cjs
const fs=require('fs');global.window={};
for(const f of['js/word-audio.js','js/explain-audio.js','js/explain-voice.js'])eval(fs.readFileSync(f,'utf8'));
const P=window.ArabicExplain.pieces,src=f=>fs.readFileSync(f,'utf8'),part=(s,a,b)=>{const i=s.indexOf(a);return s.slice(i,s.indexOf(b,i))};
const G=src('js/noun-game.js'),V=src('js/verbs.js'),J=src('js/join-game.js'),T=new Map();const add=(k,t)=>T.set(JSON.stringify(t),[k,t]);
const g=new Function(part(G,'var ONE','function el(')+part(G,'// Why the tapped answer','document.addEventListener')+';return {ONE,TWO,MANY,PRO,questions,wrongWhy};')();
for(const w of[...g.ONE,...g.TWO,...g.MANY])g.questions(w).forEach((q,qi)=>q.o.forEach((o,i)=>{if(i!==q.a)add('noun',g.wrongWhy(w,qi,i,q))}));
g.PRO.forEach(x=>g.PRO.forEach(y=>x!==y&&add('pro','You chose '+x[0]+'. That means “'+x[1]+'”. But we need “'+y[1]+'”. The correct word is '+y[0]+'.')));
const v=new Function(part(V,'var P =','var COUNT').replace(/function explained[\s\S]*?\n  }\n/,'')+';return {P,why,wrongWhy};')();
const D=JSON.parse(src('quiz/data/verb.json'));
const forms=[];(function walk(x){if(Array.isArray(x)&&x.length===13&&typeof x[0]==='string')forms.push(x);else if(x&&typeof x==='object'){Object.values(x).forEach(walk)}})(D);console.log('form lists',forms.length);
for(const F of forms)for(const t of['past','present'])for(let k=0;k<13;k++)for(let i=0;i<13;i++)if(i!==k&&F[i]!==F[k])for(const to of[true,false])add('verb',v.wrongWhy(F,t,k,i,to));
for(const t of['past','present'])for(let k=0;k<13;k++)add('verb-why',v.why(t,k));
const j=new Function(part(J,'var NOUNS','var host')+';return {NOUNS,KINDS,FRAMES,LINES};')();
for(const k of j.KINDS)for(const[s,fr]of j.FRAMES.entries())for(const w of j.NOUNS){const right=k.e[s],word=w[0]+right.slice(1);add('join-ok',[fr.ar[k.f]+' '+word]);add('join-is',right+' is for '+k.who+'. '+fr.why);
 for(const got of j.KINDS)for(const e of got.e)if(e!==right)add('join-no','You chose '+e+'. '+(got===k?'That is for '+k.who+', which is right, but the status is not. ':'That is for '+got.who+', but here we need '+k.who+'. ')+fr.why+' So we join '+right+', and the word is '+word+'.')}
for(const l of j.LINES)for(let i=0;i<l[0].split(' ').length;i++)add('build',(i?'The first '+(i===1?'word is':i+' words are')+' right. ':'')+'Here is how the sentence is built. '+l[5]),add('b',l[5]);
for(const m of src('noun-story.html').matchAll(/<div class="ex" data-explain>\s*<p class="ar"[^>]*>([^<]+)<\/p>[\s\S]*?data-say="([^"]+)"/g))add('story',[m[1],m[2]]);
const C={},B={},files=new Set();for(const[k,t]of T.values()){C[k]=(C[k]||0)+1;for(const p of P(t)){if(p.line)files.add('audio/x/'+p.line+'.mp3');else if(p.clip)files.add('audio/w/'+String(p.clip).padStart(3,'0')+'.mp3');else{(B[k]||={})[JSON.stringify(p)]=(B[k][JSON.stringify(p)]||0)+1}}}
console.log('texts',C);console.log('NOT RECORDED',Object.fromEntries(Object.entries(B).map(([k,x])=>[k,[Object.keys(x).length,Object.keys(x).join(" ")]])));
console.log('files',files.size,'missing',[...files].filter(f=>!fs.existsSync(f)));
console.log(P([...T.values()].find(x=>x[0]==='noun')[1]),P([...T.values()].find(x=>x[0]==='verb')[1]),P([...T.values()].find(x=>x[0]==='join-no')[1]));
