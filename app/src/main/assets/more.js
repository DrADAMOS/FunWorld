'use strict';
(function(){
const DECLARED_LV=6,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const bounds=g=>window.FunWorldAge?FunWorldAge.levelBounds(g.id,DECLARED_LV):{min:1,max:DECLARED_LV};
const ageMax=g=>bounds(g).max;
const allowed=id=>!window.FunWorldAge||FunWorldAge.isActivityAvailable(id);
const profileId=()=>window.FunWorldAge?FunWorldAge.getProfile().id:'school';
const clampLv=g=>Math.max(bounds(g).min,Math.min(Number(g.lv)||bounds(g).min,ageMax(g)));
const challenge=(id,lv)=>{
 const d=window.FunWorldAge?FunWorldAge.difficulty(id,lv):{};
 const tier=Math.max(1,Math.min(8,Number(d.challengeLevel)||Number(d.effectiveLevel)||lv));
 return {tier,choices:Math.max(2,Math.min(6,Number(d.choices)||4)),
  mathMax:Math.max(5,Number(d.mathMax)||20),items:Math.max(3,Number(d.visualItems)||10),
  memorySpan:Math.max(2,Math.min(12,Math.ceil((Number(d.memoryPairs)||5)*.6)))};
};
const PRAISE=['برافو!','أحسنت!','رائع!','ممتاز!','يا لك من ذكي!'];
const ST=document.createElement('style');
ST.textContent=`.qbox{display:table;margin:0 auto 16px;background:#fff;border:5px solid #33305A;border-radius:20px;padding:6px 22px;box-shadow:0 6px 0 #33305A;font-size:32px;font-weight:800;text-align:center;line-height:1.5;max-width:100%;word-break:break-word}
.qopts{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.qopt{min-width:78px;min-height:78px;padding:6px 14px;font-size:34px;font-weight:800;background:#fff;color:#33305A;border:5px solid #33305A;border-radius:22px;box-shadow:0 6px 0 #33305A;cursor:pointer}
.qopt:active{transform:translateY(4px);box-shadow:0 2px 0 #33305A}
.qopt.right{background:#9BE28C;animation:rightPop .6s}.qopt.wrong{background:#FFB1B1;animation:shake .45s}.qopt.ok{background:#9BE28C;opacity:.6}.g3cell.wrong{background:#FFB1B1!important;animation:shake .35s}.g3cell.sel{background:#9BE28C!important}
.count-items{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;max-width:100%;padding:8px 4px;line-height:1.05;font-size:42px;direction:ltr}
.count-items .count-item{display:inline-grid;place-items:center;width:42px;height:42px;flex:0 0 42px}
.sw{display:inline-block;width:46px;height:46px;border-radius:50%;border:4px solid #33305A;vertical-align:middle}
.smgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:300px;margin:0 auto;direction:ltr}
.smpad{aspect-ratio:1;border:5px solid #33305A;border-radius:24px;box-shadow:0 6px 0 #33305A;opacity:.55;cursor:pointer}
.smpad.lit{opacity:1;transform:scale(1.06);filter:brightness(1.2)}
.arena{position:relative;height:340px;max-width:420px;margin:0 auto;background:rgba(255,255,255,.55);border:5px solid #33305A;border-radius:22px;overflow:hidden;direction:ltr}
.bub{
 position:absolute;
 bottom:-76px;
 width:68px;
 height:68px;
 border-radius:50%;
 border:4px solid rgba(51,48,90,.9);
 display:grid;
 place-items:center;
 cursor:pointer;
 animation:rise linear forwards;
 box-shadow:
  inset 7px 7px 0 rgba(255,255,255,.45),
  inset -5px -7px 0 rgba(0,0,0,.08),
  0 5px 0 rgba(51,48,90,.35);
 transform:translateZ(0);
 touch-action:manipulation;
 user-select:none;
 -webkit-user-select:none;
}

.bub-symbol{
 display:block;
 font-size:38px;
 line-height:1;
 filter:drop-shadow(0 2px 0 rgba(51,48,90,.22));
 pointer-events:none;
}

.bub::after{
 content:'';
 position:absolute;
 width:13px;
 height:8px;
 border-radius:50%;
 background:rgba(255,255,255,.72);
 top:10px;
 left:13px;
 transform:rotate(-25deg);
 pointer-events:none;
}

.bub.wrong{
 animation:bubbleWrong .22s ease-out forwards;
}

.bub.pop{
 animation:bubblePop .18s ease-out forwards;
}

@keyframes bubblePop{
 0%{transform:scale(1);opacity:1}
 60%{transform:scale(1.3);opacity:.9}
 100%{transform:scale(.15);opacity:0}
}

@keyframes bubbleWrong{
 0%{transform:scale(1)}
 50%{transform:scale(.88) rotate(-5deg)}
 100%{transform:scale(.75);opacity:0}
}

@keyframes rise{
 to{transform:translateY(-440px)}
}
@keyframes rise{to{transform:translateY(-440px)}}`;
document.head.appendChild(ST);

/* progress */
const P={};try{Object.assign(P,JSON.parse(localStorage.getItem('funworld_p2')||'{}'));}catch(e){}
const sv=()=>{try{localStorage.setItem('funworld_p2',JSON.stringify(P));}catch(e){}};
const st=g=>{const s=P[g.id]||(P[g.id]={u:1,d:[]});s.u=Math.max(1,Number(s.u)||1);s.d=s.d||[];s.levels=s.levels||{};return s;};
const near=(n,k,lo)=>{const s=new Set();let t=0;const span=Math.max(3,k);while(s.size<k&&t++<99){const x=n+ri(-span,span);if(x!==n&&x>=lo)s.add(x);}for(let x=Math.max(lo,n+1);s.size<k;x++)s.add(x);return[...s].map(String);};
const pickN=(arr,n,ex)=>shuffle(arr.filter(x=>x!==ex)).slice(0,n);

/* ---------- data ---------- */
const E=['🍎','⭐','🐟','🎈','🐥','🌸','🍓','🚗'];
const LET=[['أ','أرنب','🐰'],['ب','بطة','🦆'],['ت','تفاحة','🍎'],['ث','ثعلب','🦊'],['ج','جمل','🐪'],['ح','حصان','🐴'],['خ','خروف','🐑'],['د','دب','🐻'],['ذ','ذرة','🌽'],['ر','روبوت','🤖'],['ز','زرافة','🦒'],['س','سمكة','🐟'],['ش','شمس','☀️'],['ص','صاروخ','🚀'],['ض','ضفدع','🐸'],['ط','طائرة','✈️'],['ظ','ظرف','✉️'],['ع','عنب','🍇'],['غ','غيمة','☁️'],['ف','فيل','🐘'],['ق','قمر','🌙'],['ك','كتاب','📖'],['ل','ليمون','🍋'],['م','موز','🍌'],['ن','نجمة','⭐'],['ه','هاتف','📱'],['و','وردة','🌹'],['ي','يد','✋']];
const CATS=[['dog','cat','rabbit','lion','elephant','cow','horse'],['apple','banana','grapes','orange'],['car','bicycle','plane','rocket'],['flower','generic_tree','olive_tree','palm_tree'],['circle','square','triangle','star']];
const SY=['🔴','🟡','🔵','🟢','🟣','🟠','⭐','❤️'];
const COL=[['أحمر','#E8483F'],['أزرق','#2E86D6'],['أخضر','#57A64E'],['أصفر','#FFD34D'],['برتقالي','#FF8C42'],['بنفسجي','#8A5CC9'],['وردي','#F79AD3'],['بني','#8B5A2B']];
const SHP=[['مثلث','🔺'],['مربع','⬛'],['دائرة','⭕'],['نجمة','⭐'],['قلب','❤️'],['معيّن','🔷']];
const CIR=[['حمراء','🔴'],['زرقاء','🔵'],['خضراء','🟢'],['صفراء','🟡'],['برتقالية','🟠'],['بنفسجية','🟣']];
const SQR=[['أحمر','🟥'],['أزرق','🟦'],['أخضر','🟩'],['أصفر','🟨'],['برتقالي','🟧'],['بنفسجي','🟪']];

/* ---------- generators ---------- */
const gens={
 count:lv=>{const d=challenge('count',lv),m=Math.min(40,d.items,d.mathMax),n=ri(Math.max(1,m-4),m),e=rnd(E);return{q:(e+' ').repeat(n).trim(),a:''+n,d:near(n,d.choices-1,1)};},
 math:lv=>{const d=challenge('math',lv),max=Math.floor(d.mathMax);let a,b,r,op='+';
  if(d.tier<=2){a=ri(1,Math.max(2,Math.floor(max/2)));b=ri(1,max-a);r=a+b;}
  else if(d.tier<=4){a=ri(3,max);b=ri(1,a);op='−';r=a-b;}
  else{const factor=Math.max(2,Math.floor(Math.sqrt(max)));a=ri(2,factor);b=ri(2,factor);
   if(d.tier>=6&&Math.random()<.5){r=a; a*=b;op='÷';}else{op='×';r=a*b;}}
  if(d.tier>=7){const c=ri(2,5),sum=ri(3,Math.max(3,Math.floor(max/c)));a=ri(1,sum-1);b=sum-a;r=sum*c;return{q:`<span dir="ltr">(${a} + ${b}) × ${c} = ؟</span>`,a:''+r,d:near(r,d.choices-1,0)};}
  return{q:`<span dir="ltr">${a} ${op} ${b} = ؟</span>`,a:''+r,d:near(r,d.choices-1,0)};},
 letters:lv=>{const d=challenge('letters',lv),it=rnd(LET);
  if(d.tier<=2)return{q:it[0],a:it[2],d:pickN(LET,d.choices-1,it).map(x=>x[2])};
  const q=d.tier<6?it[2]:it[1].replace(it[0],'_');
  return{q,a:it[0],d:pickN(LET,d.choices-1,it).map(x=>x[0])};},
 odd:lv=>{const d=challenge('odd',lv),n=Math.min(6,d.choices),c=rnd(CATS.filter(x=>x.length>=n-1)),o=rnd(CATS.filter(x=>x!==c)),a=rnd(o);return{q:'من الغريب؟ 🤔',a,d:pickN(c,n-1)};},
 pattern:lv=>{
  const d=challenge('pattern',lv),span=d.tier<=2?4:d.tier<=4?6:8;
  if(d.tier>=5){const s=[];let x=ri(1,3);const k=ri(2,Math.max(3,Math.min(30,Math.floor(d.mathMax/span))));for(let i=0;i<span;i++){s.push(d.tier<7?x+i*k:x);if(d.tier>=7)x*=2;}
   const a=s.pop();return{q:s.join(' ، ')+' ، ❓',a:''+a,d:near(a,d.choices-1,0)};}
  const u=d.tier<=1?'AB':d.tier<=2?'ABC':d.tier<=3?rnd(['AAB','ABB']):rnd(['ABCD','ABBA','AABB']);
  const sy=shuffle([...SY]),seq=[];for(let i=0;i<span;i++)seq.push(sy[u.charCodeAt(i%u.length)-65]);
  const a=seq.pop();return{q:seq.join(' ')+' ❓',a,d:pickN(SY,d.choices-1,a)};},
 colors:lv=>{
  const d=challenge('colors',lv);
  if(d.tier<=2){const c=rnd(COL);return{q:'أين اللون '+c[0]+'؟',a:`<span class="sw" style="background:${c[1]}"></span>`,d:pickN(COL,d.choices-1,c).map(x=>`<span class="sw" style="background:${x[1]}"></span>`)};}
  if(d.tier<=4){const s=rnd(SHP);return{q:'أين ال'+s[0]+'؟',a:s[1],d:pickN(SHP,d.choices-1,s).map(x=>x[1])};}
  const t=ri(0,1),A=t?SQR:CIR,B=t?CIR:SQR,i=ri(0,5),j=(i+ri(1,5))%6;
  const a=A[i][1],pool=[B[i][1],A[j][1],B[j][1],...pickN([...A,...B].map(x=>x[1]),d.choices,a)];
  return{q:(t?'مربع ':'دائرة ')+A[i][0],a,d:[...new Set(pool)].filter(x=>x!==a).slice(0,d.choices-1)};}
};

/* ---------- game registry ---------- */
const GAMES=[
 {id:'count',title:'العدّ',icon:'🔢',col:'#FF8FB1',sub:'عدّ الأشياء واختر الرقم',instr:'عدّ واختر الرقم الصحيح',k:'quiz',desc:['حتى 5','حتى 7','حتى 9','حتى 11','حتى 13','حتى 15'],cat:'brain'},
 {id:'math',title:'الحساب',icon:'🧮',col:'#9BE28C',sub:'جمع وطرح وضرب',instr:'احسب واختر الناتج',k:'quiz',desc:['جمع صغير','جمع أكبر','طرح','جمع وطرح حتى 20','ضرب بسيط','جدول الضرب'],cat:'brain'},
 {id:'letters',title:'الحروف',icon:'🔤',col:'#58C9E8',sub:'تعرّف على حروف العربية',instr:'اربط الحرف بالصورة',k:'quiz',desc:['حرف ← صورة (سهل)','حرف ← صورة','صورة ← حرف','صورة ← حرف (أصعب)','صورة ← حرف','أكمل الكلمة'],cat:'brain'},
 {id:'odd',title:'الغريب',icon:'🕵️',col:'#B993E6',sub:'اعثر على الغريب بين الصور',instr:'اضغط على الصورة الغريبة',k:'quiz',desc:['3 صور','4 صور','5 صور','6 صور','6 صور','6 صور'],cat:'puzzles'},
 {id:'pattern',title:'أكمل النمط',icon:'🧩',col:'#FFD34D',sub:'ما الشكل أو الرقم التالي؟',instr:'اختر ما يكمل النمط',k:'quiz',desc:['أ ب','أ ب ج','أ أ ب','أرقام تزيد','أنماط أطول','أرقام تتضاعف'],cat:'puzzles'},
 {id:'colors',title:'ألوان وأشكال',icon:'🎨',col:'#FF6B6B',sub:'تعلّم الألوان والأشكال',instr:'اختر الإجابة الصحيحة',k:'quiz',desc:['ألوان','ألوان أكثر','أشكال','أشكال أكثر','دائرة أم مربع؟','لون وشكل معاً'],cat:'brain'},
 {id:'order',title:'رتّب الأرقام',icon:'🔼',col:'#45C4B0',sub:'اضغط الأرقام بالترتيب',instr:'اضغط الأرقام بالترتيب المطلوب',k:'order',desc:['3 أرقام','4 أرقام','5 أرقام','6 أرقام','7 أرقام تنازلياً','8 أرقام تنازلياً'],cat:'brain'},
 {id:'memory',title:'تذكّر الألوان',icon:'🧠',col:'#F79AD3',sub:'شاهد ثم كرّر التسلسل',instr:'شاهد الألوان ثم كرّرها بنفس الترتيب',k:'memory',desc:['3 ألوان','4 ألوان','5 ألوان','6 ألوان','7 ألوان','8 ألوان'],cat:'brain'},
 {id:'bubbles',title:'فقاعات',icon:'🫧',col:'#7DD7EA',sub:'فقّع الصور المطلوبة',instr:'فقّع الفقاعات التي تحمل الصورة المطلوبة',k:'bubbles',desc:['7 فقاعات','9 فقاعات','11 فقاعة','13 فقاعة','15 فقاعة','17 فقاعة'],cat:'action'}
];

/* ---------- shared UI ---------- */
const fwMoreTr=(s)=>{
 const fn=window.FunWorldI18n&&FunWorldI18n.translateText;
 return fn?fn(String(s)):String(s);
};

function lvls(g){
 const s=st(g),L=g.el.querySelector('.levelbar');L.innerHTML='';
 const range=bounds(g),unlocked=Math.max(range.min,s.u),d=challenge(g.id,g.lv);
 for(let l=range.min;l<=range.max;l++){const b=document.createElement('button'),d=s.d.includes(l);
  b.className='level-btn'+(l===g.lv?' active':'')+(d?' done':'');
  if(l>unlocked){b.classList.add('locked');b.textContent='🔒 '+l;b.disabled=true;}
  else{b.textContent=(d?'✓ ':'')+fwMoreTr('المستوى')+' '+l;b.onclick=()=>{sPop();g.lv=l;g.start();};}
  L.appendChild(b);}
 const detail=g.id==='count'?fwMoreTr('حتى')+' '+Math.min(40,d.items,d.mathMax):g.id==='math'||g.id==='order'?fwMoreTr('حتى')+' '+d.mathMax:g.id==='memory'?d.memorySpan+' '+fwMoreTr('ألوان'):g.id==='pattern'?fwMoreTr('أنماط')+' • '+(d.tier<=2?4:d.tier<=4?6:8):d.choices+' '+fwMoreTr('خيارات');
 g.el.querySelector('.level-info').textContent=fwMoreTr('المستوى')+' '+g.lv+' • '+detail;
}
function done(g,m){
 const s=st(g);if(!s.d.includes(g.lv))s.d.push(g.lv);
 if(g.lv<ageMax(g))s.u=Math.max(s.u,g.lv+1);sv();lvls(g);
 if(FunWorld&&FunWorld.ui&&FunWorld.ui.showVictoryModal){
  FunWorld.ui.showVictoryModal(g.id,g.lv,undefined,g.lv<ageMax(g)?'فتحت المستوى التالي!':'أنهيت كل المستويات!');
 }else{
  showWin(fwMoreTr('أحسنت يا بطل!'),fwMoreTr(g.lv<ageMax(g)?'فتحت المستوى التالي!':'أنهيت كل المستويات!'),rnd(CHARS),m===0?3:m<3?2:1);
 }
}
function quiz(g){
 const q=g.el.querySelector('.qbox'),o=g.el.querySelector('.qopts'),dt=g.el.querySelector('.dots');
 let R=5,i=0,m=0,busy=false,tok=0;
 function dots(){dt.innerHTML='';for(let k=0;k<R;k++){const d=document.createElement('span');d.className='dot'+(k<i?' done':k===i?' cur':'');dt.appendChild(d);}}
 function nx(){
  const r=gens[g.id](g.lv);r.q=fwMoreTr(r.q);r.a=fwMoreTr(r.a);r.d=(r.d||[]).map(fwMoreTr);
  const visual=x=>{const s=String(x);const artIds=new Set(['dog','cat','rabbit','lion','elephant','cow','horse','apple','banana','grapes','orange','car','bicycle','plane','rocket','flower','generic_tree','olive_tree','palm_tree','circle','square','triangle','star']);return ['count','letters','odd','pattern','colors'].includes(g.id)&&(artIds.has(s)||/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s))?FunWorld.art.picture(s,s):s;};
  if(g.id==='count'){
   const items=String(r.q).trim().split(/\s+/).filter(Boolean);
   q.innerHTML='<div class="count-items">'+items.map(x=>'<span class="count-item">'+x+'</span>').join('')+'</div>';
  }else{
   q.innerHTML=(g.id==='letters'||g.id==='odd'||g.id==='pattern')?String(r.q).replace(/([^\\s]+)/g,m=>/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(m)?FunWorld.art.picture(m,m):m):r.q;
  }
  o.innerHTML='';dots();
  const seen=new Set([r.a]),ds=r.d.filter(x=>!seen.has(x)&&seen.add(x));
  shuffle([{h:r.a,ok:1},...ds.map(h=>({h}))]).forEach(x=>{const b=document.createElement('button');b.className='qopt';b.innerHTML=visual(x.h);b.onclick=()=>pk(x,b);o.appendChild(b);});
 }
 function pk(x,b){
  if(busy)return;
  if(x.ok){busy=true;b.classList.add('right');sGood();if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,26,.9);i++;say(rnd(PRAISE));
   const t=tok;
   setTimeout(()=>{if(t!==tok)return;busy=false;if(i>=R)done(g,m);else nx();},900);}
  else{b.classList.add('wrong');m++;if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);sBad();setTimeout(()=>b.classList.remove('wrong'),500);}
 }
 g.start=()=>{g.lv=clampLv(g);tok++;R=challenge(g.id,g.lv).tier<=2?4:challenge(g.id,g.lv).tier<6?5:7;i=0;m=0;busy=false;lvls(g);nx();say(fwMoreTr('المستوى')+' '+g.lv+' — '+fwMoreTr('هيا نلعب!'));};
 g.stop=()=>{tok++;busy=true;};
}
function order(g){
 const bx=g.el.querySelector('.qopts'),q=g.el.querySelector('.qbox');
 let tok=0;
 g.stop=()=>{tok++;};
 g.start=()=>{g.lv=clampLv(g);tok++;const t=tok;
  lvls(g);const d=challenge(g.id,g.lv),c=Math.min(12,Math.max(3,Math.ceil(d.items*.4))),hi=Math.max(c,Math.floor(d.mathMax)),desc=d.tier>=5,s=new Set();
  while(s.size<c)s.add(ri(1,hi));
  const nums=[...s],sorted=[...nums].sort((a,b)=>desc?b-a:a-b);let nxt=0,m=0;
  q.textContent=desc?'من الأكبر إلى الأصغر':'من الأصغر إلى الأكبر';bx.innerHTML='';
  shuffle([...nums]).forEach(v=>{const b=document.createElement('button');b.className='qopt';b.textContent=v;
   b.onclick=()=>{if(t!==tok||b.classList.contains('ok'))return;
    if(v===sorted[nxt]){b.classList.add('ok');nxt++;sGood();if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);if(nxt===c)setTimeout(()=>{if(t===tok)done(g,m);},400);}
    else{m++;if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);sBad();b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),450);}};
   bx.appendChild(b);});
  say(fwMoreTr('رتّب الأرقام!'));};
}
function memory(g){
 const C=['#57C84D','#E8483F','#FFD34D','#58C9E8'],F=[392,330,262,523],grid=g.el.querySelector('.smgrid');
 const pads=C.map((c,k)=>{const p=document.createElement('div');p.className='smpad';p.style.background=c;p.onclick=()=>tap(k);grid.appendChild(p);return p;});
 let seq=[],pos=0,busy=true,tok=0;
 const target=()=>challenge(g.id,g.lv).memorySpan;
 const flash=k=>{pads[k].classList.add('lit');beep(F[k],F[k],.25,'sine',.25);setTimeout(()=>pads[k].classList.remove('lit'),300);};
 function play(){busy=true;const t=tok,gap=Math.max(350,850-challenge(g.id,g.lv).tier*60);
  seq.forEach((k,j)=>setTimeout(()=>{if(t===tok)flash(k);},500+j*gap));
  setTimeout(()=>{if(t===tok){busy=false;pos=0;say(fwMoreTr('دورك!'));}},500+seq.length*gap);
 }
 function add(){seq.push(ri(0,3));say(fwMoreTr('الجولة')+' '+seq.length+' '+fwMoreTr('من')+' '+target()+' — '+fwMoreTr('شاهد!'));play();}
 function tap(k){
  if(busy)return;flash(k);const t=tok;
  if(k===seq[pos]){pos++;if(pos===seq.length){busy=true;sGood();
   if(seq.length>=target()){if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);setTimeout(()=>{if(t===tok)done(g,0);},500);}else setTimeout(()=>{if(t===tok)add();},800);}}
  else{busy=true;sBad();if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);say(fwMoreTr('حاول مرة أخرى!'));setTimeout(()=>{if(t===tok)play();},900);}
 }
 g.stop=()=>{tok++;busy=true;pads.forEach(p=>p.classList.remove('lit'));};
 g.start=()=>{g.lv=clampLv(g);tok++;seq=[];pos=0;lvls(g);add();};
}
function bubbles(g){
 const ar=g.el.querySelector('.arena'),sc=g.el.querySelector('.qbox'),T=['🍎','⭐','🐟','🎈','🐥','🌸'];
 let n=0,iv=0,tgt='',tok=0,pendingDone=false;
 const goal=()=>Math.min(25,challenge(g.id,g.lv).items+2);
 const paint=()=>{sc.textContent=tgt+'  '+n+' / '+goal();};

 g.stop=()=>{
  tok++;
  pendingDone=false;
  clearInterval(iv);
  iv=0;
  ar.innerHTML='';
 };

 function spawn(){
  const b=document.createElement('div');
  const e=Math.random()<.5?tgt:rnd(T.filter(x=>x!==tgt));

  b.className='bub';
  const bubbleColors={
 '🍎':'#FF7B7B',
 '⭐':'#FFD34D',
 '🐟':'#65C7E8',
 '🎈':'#C49BEF',
 '🐥':'#FFD95A',
 '🌸':'#F59BC8'
};
b.innerHTML='<span class="bub-symbol">'+e+'</span>';
b.style.background=bubbleColors[e]||'#8EDFF0';
  b.style.left=ri(2,80)+'%';
  b.style.animationDuration=Math.max(2.2,5.2-challenge(g.id,g.lv).tier*.35)+'s';

  let hitDone=false;

  const hit=ev=>{
   if(ev){
    ev.preventDefault();
    ev.stopPropagation();
   }

   if(hitDone || !b.parentNode)return;
   hitDone=true;
   b.dataset.hit='1';

   if(e===tgt){
    n++;
    sPop();

    const r=b.getBoundingClientRect();
    burst(
     r.left+r.width/2,
     r.top+r.height/2,
     14,
     .6
    );

    b.remove();
    paint();

    if(n>=goal()){
     if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)
      FunWorld.ui.recordAnswer(true);

     const t=tok;
     g.stop();
     pendingDone=true;

     setTimeout(()=>{
      if(t===tok-1&&pendingDone){
       pendingDone=false;
       done(g,0);
      }
     },300);
    }
   }else{
    sBad();

    if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)
     FunWorld.ui.recordAnswer(false);

    b.classList.add('wrong');

    setTimeout(()=>{
     if(b.parentNode)b.remove();
    },120);
   }
  };

  /*
   * Android WebView can occasionally fail to dispatch click
   * reliably for animated/positioned elements.
   * pointerdown is therefore the primary input and click
   * remains as a fallback.
   */
  b.addEventListener('pointerdown',hit,{passive:false});
  b.addEventListener('click',hit);

  b.addEventListener('animationend',()=>{
   if(b.parentNode)b.remove();
  });

  ar.appendChild(b);
 }

 g.start=()=>{
  g.lv=clampLv(g);
  g.stop();

  const t=tok;

  lvls(g);
  n=0;
  tgt=rnd(T);
  paint();

  say(
   fwMoreTr('فقّع')+' '+
   fwMoreTr(tgt)+' '+
   fwMoreTr('فقط!')
  );

  iv=setInterval(
   spawn,
   Math.max(300,680-challenge(g.id,g.lv).tier*45)
  );

  spawn();
  spawn();
 }
}
/* ---------- build screens + menu ---------- */
const main=document.querySelector('main'),menu=document.querySelector('.menu');

GAMES.forEach((g,k)=>{
 const s=document.createElement('section');
 s.className='screen';
 s.id=g.id;

 const body=
  g.k==='memory'
   ?'<div class="smgrid"></div>'
   :g.k==='bubbles'
    ?'<div class="qbox"></div><div class="arena"></div>'
    :g.k==='order'
     ?'<div class="qbox"></div><div class="qopts"></div>'
     :'<div class="qbox"></div><div class="qopts"></div><div class="dots"></div>';

 s.innerHTML=
  '<div class="levelbar"></div>'+
  '<div class="level-info"></div>'+
  '<div class="instr">'+fwMoreTr(g.instr)+'</div>'+
  body;

 main.appendChild(s);
 g.el=s;
 g.lv=1;

 ({quiz,order,memory,bubbles})[g.k](g);

 const originalStart=g.start;

 g.start=()=>{
  if(!allowed(g.id)){if(g.stop)g.stop();return;}
  g.lv=clampLv(g);
  st(g).levels[profileId()]=g.lv;sv();
  if(window.FunWorldAge&&FunWorldAge.renderActivityInfo)FunWorldAge.renderActivityInfo(g.id,g.lv);
  if(FunWorld&&FunWorld.ui&&FunWorld.ui.startAttempt)
   FunWorld.ui.startAttempt(g.id,g.lv);
  originalStart();
 };

 const b=document.createElement('button');
 b.className='mcard mc'+(k%3+1);
 b.dataset.cat=g.cat||'brain';
 b.dataset.gameId=g.id;
 b.style.background=g.col;

 b.innerHTML=
  '<span class="micon">'+
  (window.FunWorld&&FunWorld.art&&typeof FunWorld.art.activityPicture==='function'
   ?FunWorld.art.activityPicture(g.id,fwMoreTr(g.title))
   :(typeof childActivityIcon==='function'
    ?childActivityIcon(g)
    :g.icon))+
  '</span>'+
  '<span class="mtxt"><b>'+
  fwMoreTr(g.title)+
  '</b><small>'+
  fwMoreTr(g.sub)+
  '</small></span>';

 b.onclick=()=>{
  sPop();
  go(g.id);
 };

 menu.appendChild(b);
});

const og=go;

go=function(id){
 if(id!=='home'&&!allowed(id))id='home';
 const g=GAMES.find(x=>x.id===id);
 GAMES.forEach(x=>{
  if(x!==g&&x.stop)x.stop();
 });
 og(id);
 if(g&&cur===id&&allowed(id)){
  hudTitle.textContent=fwMoreTr(g.title);
  g.lv=st(g).levels[profileId()]||st(g).u;
  g.lv=clampLv(g);
  g.start();
 }
};

function refreshAge(){
 const current=GAMES.find(x=>x.id===cur);
 GAMES.forEach(g=>{
  if(g.stop)g.stop();
  const card=menu.querySelector('[data-game-id="'+g.id+'"]');
  if(card){card.hidden=!allowed(g.id);card.style.display=allowed(g.id)?'':'none';}
 });
 if(current){
  if(!allowed(current.id)){go('home');return;}
  current.lv=st(current).levels[profileId()]||st(current).u;
  current.lv=clampLv(current);
  current.start();
 }
 if(typeof window.applyGameCategoryFilter==='function')window.applyGameCategoryFilter(window.activeGameCategory||'all');
}
window.addEventListener('funworld:agechange',refreshAge);
// Initial card filtering must not start a game.
GAMES.forEach(g=>{const card=menu.querySelector('[data-game-id="'+g.id+'"]');if(card){card.hidden=!allowed(g.id);card.style.display=allowed(g.id)?'':'none';}});

$('againBtn').addEventListener('click',()=>{
 const g=GAMES.find(x=>x.id===cur);
 if(g)g.start();
});

})();
