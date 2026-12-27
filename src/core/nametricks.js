// The second look at a name, after the word search in names.js: bad words that are masked (f_ck, fxck, f0ck), spelled with other letters (z for s, y for i, q for ck),
// turned round, mixed up, without their vowels, or glued to a harmless bit (xwordx, mywordpro). No DOM and no Node-only calls: the servers use it too.
// How: every bad word gives a set of spellings, every name gives a few plain readings, and one is looked up in the other.
// SAFE holds spellings that are harmless words as well. It comes from a dictionary: node tools/check-tricks.mjs --safe prints a new one.
const V=/[aeiou]/,rep=s=>s.replace(/(.)\1+/gu,'$1');
// coarse: letters that are often swapped become one letter
const co=s=>rep(s.replace(/ph/g,'f').replace(/ck|cc|kk|[cq]/g,'k').replace(/vv/g,'w').replace(/z/g,'s').replace(/[yj]/g,'i').replace(/v/g,'u'));
const FRONT=['x','xx','xxx','my','mr','mrs','the','big','im','ur','your','lil','sir','dr','its','ilove','i','a','u','team','real'],BACK=['x','xx','xxx','pro','king','boy','man','lord','god','lover','yt','tv','gamer','gaming','face','head','hole','guy','girl','bro','s','z','y','ing','ed','lol','team','fan','master','queen','eater','sucker','licker'];
const FS=new Set(['',...FRONT.map(co)]),BS=new Set(['',...BACK.map(co)]);
// safe.any, safe.word: spellings that do not count. safe.exact: whole harmless words. CORE: the worst words, none of their spellings can be made safe
export function makeTricks(ANY,WORD,safe,CORE=[]){let core=false;const any=new Set(),word=new Set(),raw=new Set(),raw2=new Set(),ok=s=>/^[a-z]+$/.test(s),put=(S,s,n,k)=>{if(s.length>=n&&(core||!safe[k].has(s)))S.add(s);if(core)hard.add(s)},hard=new Set([]);
 for(const w of[...ANY,...WORD]){if(!ok(w)||w.length<3)continue;core=CORE.includes(w);const strong=ANY.includes(w),c=co(w);
  if(strong){put(any,c,4,'any');put(word,c,3,'word')}else put(word,c,3,'word');
  // without one vowel, and without all of them
  for(let i=1;i<w.length-1;i++)if(V.test(w[i])){const d=w.slice(0,i)+w.slice(i+1);put(word,'-'+rep(d),4,'word');if(strong&&d.length>4)put(any,'-'+rep(d),6,'any')}
  const n=w[0]+w.slice(1).replace(/[aeiou]/g,'');if(n.length>2)put(word,'-'+rep(n),4,'word');
  // the worst ones exactly as they are, without a vowel or turned round, also where the coarse form is too short or harmless (cck, kcid)
  if(core)for(const x of[[...w].reverse().join(''),...[...w].map((q,i)=>i&&V.test(q)?w.slice(0,i)+w.slice(i+1):'')])if(x.length>2)raw2.add(x);
  // turned round
  const r=co([...w].reverse().join(''));put(word,r,4,'word');if(strong)put(any,r,5,'any');
  // two letters changed places
  if(w.length>3)for(let i=0;i<w.length-1;i++)if(w[i]!==w[i+1])put(word,co(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2)),4,'word');
  raw.add(c)}
 // the worst ones with a wrong vowel in them
 const wrong=/^(?:f[aeiou]k(?:er|ing?|s|u|of|me|iou)?|n[ieu]g(?:er|a|ers|as|ah)|b[ieu]a?t?k?h(?:es|i)?|she[iy]?ts?|shi?[iy]ts?|p[eu]si|f[ae]g(?:ot|it|ots)?)$/;
 const read=(s,h,l,b)=>s.replace(/0/g,'o').replace(/1/g,l?'l':'i').replace(/2/g,'s').replace(/3/g,'e').replace(/4/g,h?'h':'a').replace(/5/g,'s').replace(/6/g,b?'b':'g').replace(/7/g,'t').replace(/8/g,'b').replace(/9/g,'g');
 const part=(p,W)=>{for(let i=0;i<p.length;i++)for(let j=i+3;j<=p.length;j++)if(W.has(p.slice(i,j)))return p.slice(i,j);return''};
 const glued=c=>{for(let i=0;i<c.length-2&&i<7;i++)if(FS.has(c.slice(0,i)))for(let j=i+3;j<=c.length;j++){if(!i&&j===c.length||!BS.has(c.slice(j)))continue;const m=c.slice(i,j);if(raw.has(m)&&(!safe.word.has(c)||hard.has(m)))return'='+c}return''};
 // one piece of a name: plain small letters and numbers, separators gone. mask: it had a sign or an x or 0 where a vowel belongs
 const piece=(p,cut)=>{/* two numbers at the end are a year or a favourite number: Moose62 */const yr=/[a-z]{3}\d\d+$/.test(p);for(const q of new Set([yr?p.replace(/\d+$/,''):p,p.replace(/^\d+|\d+$/g,''),p.replace(/\d/g,'')])){if(q.length<3)continue;
   for(const t of /\d/.test(q)?[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,1]].map(a=>read(q,...a)):[q]){const c=co(t);if(safe.exact.has(t))continue;if(word.has(c)||wrong.test(c))return c;const a=part(c,any);if(a)return a;const g=glued(c);if(g)return g;const x=co(t.replace(/x+$/,'k'));if(x!==c&&word.has(x))return x}
   // vowels left out or masked
   const bare=q.replace(/(?<=[a-z])[x0*]+(?=[a-z])/g,'');for(const t of new Set([read(q,0,0,0),read(bare,0,0,0)])){const m='-'+rep(t);if(safe.exact.has(t))continue;if(raw2.has(t))return t;if(word.has(m)&&(cut||t!==q||!V.test(t)||m.length>5))return m;for(let i=0;i<t.length;i++)for(let j=i+5;j<=t.length;j++)if(any.has('-'+rep(t).slice(i,j)))return rep(t).slice(i,j)}}return''};
 return{any,word,hard,find(f,name){// f: the plain letters of the name and where its pieces end (fold in names.js)
  const H=[...f.hard].sort((a,b)=>a-b),P=H.slice(1).map((h,i)=>f.s.slice(H[i],h)).filter(Boolean),C=[];const cam=name.split(/[ _.\-]+|(?<=\p{Ll})(?=\p{Lu})/u).map(x=>x.toLowerCase()).filter(x=>/^[a-z0-9]+$/.test(x));
  for(const p of new Set([...P,...cam])){const r=piece(p,0);if(r)return r}
  // pieces that are no words by themselves belong together: f_ck, s h i t
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const L=P.slice(i,j+1);if(!L.every((x,k)=>x.length<3||!V.test(x))&&!(L.length===2&&Math.min(L[0].length,L[1].length)<3))continue;const r=piece(L.join(''),1);if(r)return r}
  return''}}}
