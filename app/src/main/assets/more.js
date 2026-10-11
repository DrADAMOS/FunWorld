'use strict';
(function(){
const DECLARED_LV=6,ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const ageMax=g=>window.FunWorldAge?FunWorldAge.maxLevels(g.id,DECLARED_LV):DECLARED_LV;
const clampLv=g=>Math.max(1,Math.min(Number(g.lv)||1,ageMax(g)));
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
const st=g=>{const s=P[g.id]||(P[g.id]={u:1,d:[]});s.u=Math.max(1,Number(s.u)||1);return s;};
const near=(n,k,lo)=>{const s=new Set();let t=0;while(s.size<k&&t++<99){const x=n+ri(-3,3);if(x!==n&&x>=lo)s.add(x);}return[...s].map(String);};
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
 count:lv=>{const m=3+lv*2,n=ri(Math.max(1,m-4),m),e=rnd(E);return{q:(e+' ').repeat(n).trim(),a:''+n,d:near(n,lv<3?2:3,1)};},
 math:lv=>{let a,b,r,op='+';
  if(lv<=2){a=ri(1,lv*4);b=ri(1,lv*4);r=a+b;}
  else if(lv===3){a=ri(3,10);b=ri(1,a);op='−';r=a-b;}
  else if(lv===4){if(Math.random()<.5){a=ri(5,15);b=ri(1,20-a);r=a+b;}else{a=ri(8,20);b=ri(1,a);op='−';r=a-b;}}
  else{a=ri(2,lv===5?5:9);b=ri(2,lv===5?5:9);op='×';r=a*b;}
  return{q:`<span dir="ltr">${a} ${op} ${b} = ؟</span>`,a:''+r,d:near(r,3,0)};},
 letters:lv=>{const it=rnd(LET);
  if(lv<=3)return{q:it[0],a:it[2],d:pickN(LET,lv<2?2:3,it).map(x=>x[2])};
  const q=lv<6?it[2]:it[1].replace(it[0],'_');
  return{q,a:it[0],d:pickN(LET,3,it).map(x=>x[0])};},
 odd:lv=>{const n=Math.min(6,lv+2),c=rnd(CATS),o=rnd(CATS.filter(x=>x!==c)),a=rnd(o);return{q:'من الغريب؟ 🤔',a,d:pickN(c,n-1)};},
 pattern:lv=>{
  if(lv===4||lv===6){const s=[];let x=ri(1,3);const k=ri(2,4);for(let i=0;i<6;i++){s.push(lv===4?x+i*k:x);if(lv===6)x*=2;}
   const a=s.pop();return{q:s.join(' ، ')+' ، ❓',a:''+a,d:near(a,3,0)};}
  const u=lv===1?'AB':lv===2?'ABC':lv===3?rnd(['AAB','ABB']):rnd(['ABCD','ABBA','AABB']);
  const sy=shuffle([...SY]),seq=[];for(let i=0;i<7;i++)seq.push(sy[u.charCodeAt(i%u.length)-65]);
  const a=seq.pop();return{q:seq.join(' ')+' ❓',a,d:pickN(SY,3,a)};},
 colors:lv=>{
  if(lv<=2){const c=rnd(COL);return{q:'أين اللون '+c[0]+'؟',a:`<span class="sw" style="background:${c[1]}"></span>`,d:pickN(COL,lv<2?2:3,c).map(x=>`<span class="sw" style="background:${x[1]}"></span>`)};}
  if(lv<=4){const s=rnd(SHP);return{q:'أين ال'+s[0]+'؟',a:s[1],d:pickN(SHP,lv<4?2:3,s).map(x=>x[1])};}
  const t=ri(0,1),A=t?SQR:CIR,B=t?CIR:SQR,i=ri(0,5),j=(i+ri(1,5))%6;
  return{q:(t?'مربع ':'دائرة ')+A[i][0],a:A[i][1],d:lv===5?pickN([...A,...B].map(x=>x[1]),3,A[i][1]):[B[i][1],A[j][1],B[j][1]]};}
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
 for(let l=1;l<=ageMax(g);l++){const b=document.createElement('button'),d=s.d.includes(l);
  b.className='level-btn'+(l===g.lv?' active':'')+(d?' done':'');
  if(l>s.u){b.classList.add('locked');b.textContent='🔒 '+l;b.disabled=true;}
  else{b.textContent=(d?'✓ ':'')+fwMoreTr('المستوى')+' '+l;b.onclick=()=>{sPop();g.lv=l;g.start();};}
  L.appendChild(b);}
 g.el.querySelector('.level-info').textContent=fwMoreTr('المستوى')+' '+g.lv+' • '+fwMoreTr(g.desc[g.lv-1]);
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
 g.start=()=>{g.lv=clampLv(g);tok++;R=g.lv<4?5:7;i=0;m=0;busy=false;lvls(g);nx();say(fwMoreTr('المستوى')+' '+g.lv+' — '+fwMoreTr('هيا نلعب!'));};
 g.stop=()=>{tok++;};
}
function order(g){
 const bx=g.el.querySelector('.qopts'),q=g.el.querySelector('.qbox');
 let tok=0;
 g.start=()=>{g.lv=clampLv(g);tok++;const t=tok;
  lvls(g);const c=g.lv+2,hi=g.lv<3?10:g.lv<5?30:99,desc=g.lv>=5,s=new Set();
  while(s.size<c)s.add(ri(1,hi));
  const nums=[...s],sorted=[...nums].sort((a,b)=>desc?b-a:a-b);let nxt=0,m=0;
  q.textContent=desc?'من الأكبر إلى الأصغر':'من الأصغر إلى الأكبر';bx.innerHTML='';
  shuffle([...nums]).forEach(v=>{const b=document.createElement('button');b.className='qopt';b.textContent=v;
   b.onclick=()=>{if(b.classList.contains('ok'))return;
    if(v===sorted[nxt]){b.classList.add('ok');nxt++;sGood();if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);if(nxt===c)setTimeout(()=>{if(t===tok)done(g,m);},400);}
    else{m++;if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);sBad();b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),450);}};
   bx.appendChild(b);});
  say(fwMoreTr('رتّب الأرقام!'));};
}
function memory(g){
 const C=['#57C84D','#E8483F','#FFD34D','#58C9E8'],F=[392,330,262,523],grid=g.el.querySelector('.smgrid');
 const pads=C.map((c,k)=>{const p=document.createElement('div');p.className='smpad';p.style.background=c;p.onclick=()=>tap(k);grid.appendChild(p);return p;});
 let seq=[],pos=0,busy=true,tok=0;
 const flash=k=>{pads[k].classList.add('lit');beep(F[k],F[k],.25,'sine',.25);setTimeout(()=>pads[k].classList.remove('lit'),300);};
 function play(){busy=true;const t=tok,gap=Math.max(380,720-g.lv*55);
  seq.forEach((k,j)=>setTimeout(()=>{if(t===tok)flash(k);},500+j*gap));
  setTimeout(()=>{if(t===tok){busy=false;pos=0;say(fwMoreTr('دورك!'));}},500+seq.length*gap);
 }
 function add(){seq.push(ri(0,3));say(fwMoreTr('الجولة')+' '+seq.length+' '+fwMoreTr('من')+' '+(g.lv+2)+' — '+fwMoreTr('شاهد!'));play();}
 function tap(k){
  if(busy)return;flash(k);const t=tok;
  if(k===seq[pos]){pos++;if(pos===seq.length){busy=true;sGood();
   if(seq.length>=g.lv+2){if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);setTimeout(()=>{if(t===tok)done(g,0);},500);}else setTimeout(()=>{if(t===tok)add();},800);}}
  else{busy=true;sBad();if(FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);say(fwMoreTr('حاول مرة أخرى!'));setTimeout(()=>{if(t===tok)play();},900);}
 }
 g.stop=()=>{tok++;};
 g.start=()=>{g.lv=clampLv(g);tok++;seq=[];pos=0;lvls(g);add();};
}
function bubbles(g){
 const ar=g.el.querySelector('.arena'),sc=g.el.querySelector('.qbox'),T=['🍎','⭐','🐟','🎈','🐥','🌸'];
 let n=0,iv=0,tgt='',tok=0,pendingDone=false;
 const goal=()=>5+g.lv*2;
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
  b.style.animationDuration=Math.max(2.2,4.2-g.lv*.3)+'s';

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
   Math.max(300,520-g.lv*35)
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
  if(FunWorld&&FunWorld.ui&&FunWorld.ui.startAttempt)
   FunWorld.ui.startAttempt(g.id,g.lv);
  originalStart();
 };

 const b=document.createElement('button');
 b.className='mcard mc'+(k%3+1);
 // Include legacy More games in the shared age filter and live catalog count.
 b.dataset.gameId=g.id;
 b.dataset.cat=g.cat||'brain';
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
 og(id);

 const g=GAMES.find(x=>x.id===id);

 GAMES.forEach(x=>{
  if(x!==g&&x.stop)x.stop();
 });

 if(g){
  hudTitle.textContent=fwMoreTr(g.title);
  g.lv=clampLv(g);
  g.lv=st(g).u;
  g.lv=clampLv(g);
  g.start();
 }
};

window.addEventListener('funworld:agechange',()=>{
 GAMES.forEach(g=>{
  const s=st(g);
  if(g.lv>ageMax(g))g.lv=ageMax(g);
 });

 const g=GAMES.find(x=>x.id===cur);

 if(g){
  g.lv=clampLv(g);
  lvls(g);
  g.start();
 }
});

$('againBtn').addEventListener('click',()=>{
 const g=GAMES.find(x=>x.id===cur);
 if(g)g.start();
});

})();