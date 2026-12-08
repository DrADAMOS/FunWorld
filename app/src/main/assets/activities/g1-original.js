/* FunWorld G1 — 8 original offline educational activities */
(function(){
'use strict';
if(!window.FunWorld||!FunWorld.registry)return;
// Shared by the four waves (loaded in g1..g4 order). Only generation receives a
// content tier; the public currentLevel and victory/retry level remain logical.
const ageSetup=window.FunWorldWaveSetup||(window.FunWorldWaveSetup=(()=>{
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number(v)||min));
 const setup={
  mathMax(g,cap=999){return Math.round(clamp(g.ageDifficulty.mathMax||[10,20,40,80,150,300,600,999][g.challengeLevel-1],3,cap))},
  options(answer,pool,count){return [answer,...Array.from(new Set(pool)).filter(x=>x!==answer).sort(()=>Math.random()-.5).slice(0,Math.max(1,count-1))].sort(()=>Math.random()-.5)},
  arithmetic(g,cap=999){
   const max=this.mathMax(g,cap),tier=g.challengeLevel;
   const ops=tier<3?['+']:tier<5?['+','−']:['+','−','×'];
   const op=ops[Math.floor(Math.random()*ops.length)];let a,b;
   if(op==='×'){const limit=Math.max(2,Math.min(tier<7?12:25,Math.floor(Math.sqrt(max))));a=2+Math.floor(Math.random()*(limit-1));b=1+Math.floor(Math.random()*Math.max(1,Math.floor(max/a)))}
   else{a=1+Math.floor(Math.random()*(max-1));b=1+Math.floor(Math.random()*(op==='+'?max-a:a))}
   return {a,b,op,answer:op==='+'?a+b:op==='−'?a-b:a*b};
  },
  bind(g){
   const generate=g.startLevel;
   g.startLevel=function(level,c){
    const logical=Math.max(1,Math.floor(Number(level)||1));
    const d=window.FunWorldAge&&window.FunWorldAge.difficulty?window.FunWorldAge.difficulty(this.id,logical):{profile:'school',effectiveLevel:logical,choices:4};
    const fallback=d.profile==='preschool'?1+Math.round((Math.min(3,logical)-1)/2):d.profile==='teen'?5+Math.round((Math.min(8,logical)-1)*3/7):2+Math.round((Math.min(5,logical)-1));
    this.ageDifficulty=d;this.challengeLevel=Math.round(clamp(d.challengeLevel||fallback,1,8));this.currentLevel=logical;this.c=c;
    // Ignore legacy assignments of the content tier to currentLevel during
    // generation, so even synchronous observers see the logical stage.
    const descriptor=Object.getOwnPropertyDescriptor(this,'currentLevel');
    Object.defineProperty(this,'currentLevel',{configurable:true,enumerable:true,get:()=>logical,set:()=>{}});
    let tier=this.challengeLevel;
    // Adapt older sequence thresholds without changing their play mechanics.
    if(this.id==='fw_rhythm_memory')tier=[1,3,4,5,6,7,8,8][tier-1];
    if(this.id==='fw_traffic_controller')tier=tier===1?1:tier<5?4:7;
    if(this.id==='fw_water_cycle')tier=tier===1?1:3;
    try{generate.call(this,tier,c)}finally{Object.defineProperty(this,'currentLevel',descriptor)}
    const answer=this.answer!==undefined?this.answer:this.target;
    if((typeof answer==='number'||typeof answer==='string')&&!this.waveKeepChoices){
     const nodes=Array.from(c.querySelectorAll('[data-v]'));
     const right=nodes.find(b=>b.dataset.v===String(answer));
     if(right){const seen=new Set([String(answer)]),limit=[2,3,3,4,5,5,6,6][this.challengeLevel-1];let kept=1;
      for(const b of nodes){if(b===right)continue;const v=b.dataset.v;if(seen.has(v)||kept>=limit)b.remove();else{seen.add(v);kept++}}
     }
    }
   };
   return g;
  }
 };
 return setup;
})());
const R=(n)=>Math.floor(Math.random()*n),P=a=>a[R(a.length)],S=a=>a.slice().sort(()=>Math.random()-.5);
if(!document.getElementById('fw-g1-style')){const s=document.createElement('style');s.id='fw-g1-style';s.textContent='.g1{display:flex;flex-direction:column;gap:14px;align-items:center;width:100%}.g1c{width:min(100%,460px);background:#fff;border:4px solid #33305A;border-radius:22px;box-shadow:0 6px 0 #33305A;padding:15px;text-align:center}.g1p{font-size:21px;font-weight:900;line-height:1.4}.g1big{font-size:42px;font-weight:900;margin:8px}.g1-letter-art{display:flex;align-items:center;justify-content:center;min-height:210px}.g1-letter-art .fw-picture,.g1-letter-art .fw-picture-svg{width:210px !important;height:210px !important;max-width:none !important;max-height:none !important;object-fit:contain;transform:scale(1.25);transform-origin:center}.g1r{display:flex;gap:9px;flex-wrap:wrap;justify-content:center}.g1b{min-height:52px;padding:8px 14px;border:3px solid #33305A;border-radius:16px;background:#fff;color:#33305A;font:800 20px inherit;box-shadow:0 4px 0 #33305A;cursor:pointer}.g1b:active{transform:translateY(3px);box-shadow:0 1px 0 #33305A}.g1b.bad{animation:g1shake .35s;border-color:#E8483F}.g1b.good{background:#9BE28C;border-color:#3E7D38}.g1grid{display:grid;gap:8px;width:min(100%,420px);direction:ltr}.g1sq{border:0;min-height:58px;font-size:30px;cursor:pointer}.g1light{background:#FFF6E5}.g1dark{background:#7DD7EA}.g1sel{outline:5px solid #FFD34D;outline-offset:-5px}.g1move{box-shadow:inset 0 0 0 5px #7ED957}@keyframes g1shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}';document.head.appendChild(s)}
const B=(id,title,category,icon,description,col)=>({id,title,category,icon,description,col,maxLevels:8,currentLevel:1,sessionToken:0});
const win=(g,msg)=>{clearTimeout(g.timeoutId);const token=g.sessionToken;g.timeoutId=setTimeout(()=>{if(token!==g.sessionToken)return;FunWorld.ui.showVictoryModal(g.id,g.currentLevel,3,msg)},300)};
const bad=b=>{FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);if(b){b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),350)}};
const good=b=>{FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);if(b)b.classList.add('good')};
const hint=(c,sel)=>{const b=c&&c.querySelector(sel);if(b){b.style.borderColor='#FFC93C';setTimeout(()=>b.style.borderColor='',1300)}};

/* 1 Math Factory */
const math=Object.assign(B('fw_math_factory','مصنع الأرقام','math','🏭','حلّ المسألة وشغّل الآلة','#FF6B6B'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();Object.assign(this,ageSetup.arithmetic(this,999));let d=S([-3,-2,2,3,-5,5,-7,7].map(k=>this.answer+k).filter(x=>x>=0&&x!==this.answer));let o=ageSetup.options(this.answer,d,this.ageDifficulty.choices||4);c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">أكمل طلب المصنع</div><div class="g1big">'+this.a+' '+this.op+' '+this.b+' = ؟</div><div>اختر الإجابة الصحيحة</div></div><div class="g1r">'+o.map(x=>'<button class="g1b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g1b');if(!b)return;+b.dataset.v===this.answer?(good(b),win(this,'شغّلت المصنع بالحساب الصحيح!')):bad(b)}} ,
provideHint(){hint(this.c,'.g1b[data-v="'+this.answer+'"]')},stop(){clearTimeout(this.timeoutId);this.timeoutId=null;this.sessionToken=(this.sessionToken||0)+1}
});

/* 2 Letter Catcher — missing-letter puzzle */
const letterClues=(window.FunWorldI18n&&window.FunWorldI18n.language==='en'
 ? [['A','pple','🍎'],['B','us','🚌'],['C','at','🐱'],['D','og','🐶'],['F','ish','🐟'],['H','orse','🐴'],['L','ion','🦁'],['M','oon','🌙'],['S','un','☀️'],['T','ree','🌳']]
 : [['أ','رنب','🐰'],['ب','اص','🚌'],['ت','فاحة','🍎'],['ث','علب','🦊'],['ج','مل','🐪'],['ح','صان','🐴'],['خ','روف','🐑'],['د','ب','🐻'],['س','مكة','🐟'],['ش','مس','☀️'],['ع','نب','🍇'],['ف','يل','🐘'],['ق','مر','🌙'],['ك','تاب','📖'],['م','فتاح','🔑'],['ن','ملة','🐜'],['ش','جرة','🌳']]);
const letter=Object.assign(B('fw_letter_catcher','صيّاد الحروف','language','🔤','اكتشف الحرف الناقص في بداية الكلمة','#FFD34D'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const item=letterClues[(l-1)%letterClues.length];this.target=item[0];const tail=item[1];const options=S([this.target,...S(letterClues.map(x=>x[0]).filter(x=>x!==this.target)).slice(0,l<3?3:l<5?4:5)]);const mask='ـ'+tail;c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">ما الحرف الناقص في بداية الكلمة؟</div><div class="g1big"><div class="g1-letter-art">'+FunWorld.art.picture(item[2],item[0])+'</div><div style="font-size:34px;letter-spacing:3px;margin-top:4px">⬅ '+mask+'</div></div></div><div class="g1r">'+options.map(x=>'<button class="g1b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g1b');if(!b)return;b.dataset.v===this.target?(good(b),win(this,'أكملت الكلمة بالحرف الصحيح!')):bad(b)}} ,
provideHint(){hint(this.c,'.g1b[data-v="'+this.target+'"]')},stop(){clearTimeout(this.timeoutId)}
});

/* 3 Shape Builder */
const shapes=[['دائرة','<circle cx="50" cy="50" r="32" fill="#FF6B6B"/>'],['مربع','<rect x="18" y="18" width="64" height="64" rx="8" fill="#45C4B0"/>'],['مثلث','<path d="M50 12L90 86H10Z" fill="#FFD34D"/>'],['نجمة','<path d="M50 8l11 29 31 1-24 18 9 30-27-17-27 17 9-30-24-18 31-1z" fill="#9B7BFF"/>']];
const shape=Object.assign(B('fw_shape_builder','بنّاء الأشكال','brain','🔷','طابق الشكل المطلوب','#45C4B0'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.target=shapes[(l-1)%4];let n=Math.min(4,l+1),o=S([this.target,...S(shapes.filter(x=>x!==this.target)).slice(0,n-1)]);this.options=o;c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">ابنِ نسخة من</div><svg width="100" height="100" viewBox="0 0 100 100">'+this.target[1]+'</svg></div><div class="g1r">'+o.map((x,i)=>'<button class="g1b" data-i="'+i+'"><svg width="72" height="72" viewBox="0 0 100 100">'+x[1]+'</svg></button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g1b');if(!b)return;o[+b.dataset.i]===this.target?(good(b),win(this,'بنيت الشكل المطابق!')):bad(b)}} ,
provideHint(){const i=this.options?.findIndex(x=>x===this.target);if(i>=0)hint(this.c,'.g1b[data-i="'+i+'"]')},stop(){clearTimeout(this.timeoutId)}
});

/* 4 Spot Difference */
const spot=Object.assign(B('fw_spot_difference','عين النسر','puzzles','🦅','اعثر على الاختلاف الوحيد','#FF8FB1'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.n=[3,4,4,5,5,6,6,6][l-1];let total=this.n*this.n;this.diff=R(total);let icons=['🍎','⭐','🟦','🌸','🐟','🍋','🚀','🎈'].slice(0,Math.min(8,l+2)),a=Array.from({length:total},()=>P(icons)),b=a.slice();this.before=a;this.after=b;b[this.diff]=b[this.diff]==='⭐'?'🌙':'⭐';const board=x=>x.map((v,i)=>'<button class="g1sq '+(i%2?'g1dark':'g1light')+'" data-i="'+i+'">'+FunWorld.art.picture(v,v)+'</button>').join('');c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">أين الاختلاف؟</div><div>قارن اللوحتين</div></div><div class="g1r"><div class="g1grid" style="grid-template-columns:repeat('+this.n+',1fr)">'+board(a)+'</div><b style="font-size:30px">↔</b><div class="g1grid" style="grid-template-columns:repeat('+this.n+',1fr)">'+board(b)+'</div></div></div>';c.onclick=e=>{let x=e.target.closest('.g1sq');if(!x)return;+x.dataset.i===this.diff?(good(x),win(this,'عينك اكتشفت الاختلاف!')):bad(x)}} ,
provideHint(){this.c.querySelectorAll('.g1sq')[this.diff]?.classList.add('g1sel')},stop(){clearTimeout(this.timeoutId)}
});

/* 5 Color Detective */
const colors=[['أحمر','#FF6B6B'],['أصفر','#FFD34D'],['تركوازي','#45C4B0'],['سماوي','#58C9E8'],['بنفسجي','#9B7BFF'],['وردي','#FF8FB1'],['أخضر','#7ED957'],['برتقالي','#FF9F43']];
const color=Object.assign(B('fw_color_detective','محقّق الألوان','brain','🎨','طابق الاسم مع اللون','#9B7BFF'),{
startLevel(l,c){this.currentLevel=l;this.c=c;let n=Math.min(8,l+2);this.target=P(colors.slice(0,n));let o=S([this.target,...S(colors.slice(0,n).filter(x=>x!==this.target)).slice(0,n-1)]);c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">ابحث عن اللون</div><div class="g1big" style="font-size:30px">'+this.target[0]+'</div></div><div class="g1r">'+o.map((x,i)=>'<button class="g1b" data-i="'+i+'" style="width:78px;height:78px;background:'+x[1]+'" aria-label="'+x[0]+'"></button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g1b');if(!b)return;o[+b.dataset.i]===this.target?(good(b),win(this,'حددت اللون بدقة!')):bad(b)}} ,
provideHint(){hint(this.c,'.g1b[aria-label="'+this.target[0]+'"]')},stop(){clearTimeout(this.timeoutId)}
});

/* 6 World Explorer 2 */
const places=[['العراق','بغداد','آسيا','🇮🇶'],['مصر','القاهرة','أفريقيا','🇪🇬'],['فرنسا','باريس','أوروبا','🇫🇷'],['اليابان','طوكيو','آسيا','🇯🇵'],['البرازيل','برازيليا','أمريكا الجنوبية','🇧🇷'],['كندا','أوتاوا','أمريكا الشمالية','🇨🇦'],['أستراليا','كانبيرا','أوقيانوسيا','🇦🇺'],['المغرب','الرباط','أفريقيا','🇲🇦']];
const world=Object.assign(B('fw_world_explorer_2','مستكشف العالم 2','geography','🌍','اربط الدولة بالمعلومة الصحيحة','#58C9E8'),{
startLevel(l,c){this.currentLevel=l;this.c=c;let q=P(places),mode=l%3,answer,prompt,vals;if(mode===1){answer=q[1];prompt='ما عاصمة '+q[0]+'؟';vals=places.map(x=>x[1])}else if(mode===2){answer=q[2];prompt=q[0]+' تقع في أي قارة؟';vals=['آسيا','أوروبا','أفريقيا','أمريكا الشمالية','أمريكا الجنوبية','أوقيانوسيا']}else{answer=q[0];prompt='أي دولة عاصمتها '+q[1]+'؟';vals=places.map(x=>x[0])}this.answer=answer;c.innerHTML='<div class="g1"><div class="g1c"><div class="g1big">'+q[3]+'</div><div class="g1p">'+prompt+'</div></div><div class="g1grid" style="grid-template-columns:repeat(2,1fr)">'+S([answer,...S(vals.filter(x=>x!==answer)).slice(0,3)]).map(x=>'<button class="g1b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g1b');if(!b)return;b.dataset.v===answer?(good(b),win(this,'رحلة استكشافية ناجحة!')):bad(b)}} ,
provideHint(){hint(this.c,'.g1b[data-v="'+this.answer+'"]')},stop(){clearTimeout(this.timeoutId)}
});

/* 7 Water Cycle */
const water=[['تبخّر','☀️'],['تكاثف','☁️'],['هطول','🌧️'],['تجمّع','💧']];
const cycle=Object.assign(B('fw_water_cycle','رحلة قطرة الماء','brain','💧','رتّب مراحل دورة الماء','#45C4B0'),{
startLevel(l,c){this.currentLevel=l;this.c=c;let n=l<3?3:4,o=S([...Array(n).keys()]);this.order=[];c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">رتّب دورة الماء</div><div>اضغط المراحل بالترتيب الصحيح</div></div><div class="g1r">'+o.map(i=>'<button class="g1b" data-i="'+i+'">'+water[i][1]+' '+water[i][0]+'</button>').join('')+'</div><div id="wcSeq" class="g1r"></div></div>';c.onclick=e=>{let b=e.target.closest('.g1b');if(!b)return;let i=+b.dataset.i;if(i===this.order.length){this.order.push(i);b.disabled=true;good(b);c.querySelector('#wcSeq').insertAdjacentHTML('beforeend','<span class="g1b">'+water[i][1]+'</span>');if(this.order.length===n)win(this,'أتممت دورة الماء بالترتيب الصحيح!')}else bad(b)}} ,
provideHint(){hint(this.c,'.g1b[data-i="'+this.order.length+'"]')},stop(){clearTimeout(this.timeoutId)}
});

/* 8 Royal Checkers */
const check=Object.assign(B('fw_royal_checkers','الداما الملكية','board','♛','حرّك القطع واقفز فوق الخصم — التقط القفزات الإلزامية وتُوَّج ملكًا','#7ED957'),{
startLevel(l,c){
 this.currentLevel=l;this.c=c;this.n=l===1?4:l<5?6:8;this.stop();this.reset();this.draw();
},
reset(){
 const n=this.n;
 this.board=Array.from({length:n},()=>Array(n).fill(null));
 const rows=this.challengeLevel>=7?3:this.challengeLevel>=4?2:1;
 for(let y=0;y<rows;y++)for(let x=0;x<n;x++)if((x+y)%2)this.board[y][x]='b';
 for(let y=n-rows;y<n;y++)for(let x=0;x<n;x++)if((x+y)%2)this.board[y][x]='w';
 this.sel=null;this.over=false;this.chain=null;this.turn='w';this.quietPly=0;
},
dirsFor(p,capturing){
 const king=p==='W'||p==='B',white=p==='w'||p==='W';
 if(king)return[[-1,-1],[-1,1],[1,-1],[1,1]];
 if(capturing)return[[-1,-1],[-1,1],[1,-1],[1,1]];
 return white?[[-1,-1],[-1,1]]:[[1,-1],[1,1]];
},
moves(r,c,capturesOnly=false){
 const p=this.board[r][c];if(!p)return[];
 const out=[];
 const dirs=this.dirsFor(p,capturesOnly);
 for(const [dr,dc] of dirs){
  const y=r+dr,x=c+dc;
  if(y<0||y>=this.n||x<0||x>=this.n)continue;
  if(!this.board[y][x]){
   if(!capturesOnly&&!this.chain)out.push({r:y,c:x});
   continue;
  }
  const target=this.board[y][x],white=p==='w'||p==='W';
  if((target==='w'||target==='W')===white)continue;
  const yy=y+dr,xx=x+dc;
  if(yy>=0&&yy<this.n&&xx>=0&&xx<this.n&&!this.board[yy][xx])out.push({r:yy,c:xx,j:[y,x]});
 }
 return capturesOnly?out.filter(m=>m.j):out;
},
allMoves(p){
 const out=[];
 for(let r=0;r<this.n;r++)for(let c=0;c<this.n;c++){
  const piece=this.board[r][c];
  if(piece&&((piece==='w'||piece==='W')===(p==='w'))){
   const captures=this.moves(r,c,true);
   const normal=captures.length?[]:this.moves(r,c);
   [...captures,...normal].forEach(m=>out.push({...m,from:{r,c}}));
  }
 }
 return out;
},
hasPieces(p){return this.board.flat().some(x=>p==='w'?(x==='w'||x==='W'):(x==='b'||x==='B'));},
renderMessage(){
 const el=this.c.querySelector('#rcs');
 if(!el)return;
 el.textContent=this.over?'انتهت اللعبة':this.chain?'تابع القفزة بالقطعة نفسها':(this.turn==='b'?'دور الخصم':'دورك — الأبيض');
},
draw(){
 const n=this.n;
 this.c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">لوحة '+n+'×'+n+'</div><div id="rcs"></div></div><div id="rc" class="g1grid" style="grid-template-columns:repeat('+n+',1fr);width:min(92vw,420px);border:4px solid #33305A;border-radius:14px;overflow:hidden"></div></div>';
 this.renderMessage();
 const q=this.c.querySelector('#rc');
 for(let r=0;r<n;r++)for(let x=0;x<n;x++){
  const z=document.createElement('button');
  z.className='g1sq '+((r+x)%2?'g1dark':'g1light');
  z.dataset.r=r;z.dataset.c=x;
  const p=this.board[r][x];
  z.textContent=p==='w'?'⚪':p==='b'?'⚫':p==='W'?'♔':p==='B'?'♚':'';
  if(this.sel&&this.sel.r===r&&this.sel.c===x)z.classList.add('g1sel');
  q.appendChild(z);
 }
 q.onclick=e=>{
  const z=e.target.closest('.g1sq');
  if(z&&!this.over&&this.turn==='w')this.click(+z.dataset.r,+z.dataset.c);
 };
},
endWin(msg){
 if(this.over)return;
 this.over=true;this.chain=null;this.sel=null;
 FunWorld.sounds.correct();
 if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);
 this.draw();
 const t=++this.endToken;setTimeout(()=>{if(t!==this.endToken)return;win(this,msg)},180);
},
endLoss(msg){
 if(this.over)return;
 this.over=true;this.chain=null;this.sel=null;
 FunWorld.sounds.wrong();
 if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
 this.draw();
 const t=++this.endToken;setTimeout(()=>{if(t!==this.endToken)return;
  const ch=typeof CHARS!=='undefined'&&CHARS.length?CHARS[0]:null;
  if(typeof showWin==='function')showWin(
   window.FunWorldI18n&&window.FunWorldI18n.language==='en'?'Try again':'حاول مرة أخرى',
   msg,ch,0
  );
 },180);
},
endDraw(msg){
 if(this.over)return;
 this.over=true;this.chain=null;this.sel=null;
 this.draw();
 const t=++this.endToken;setTimeout(()=>{if(t!==this.endToken)return;
  const ch=typeof CHARS!=='undefined'&&CHARS.length?CHARS[0]:null;
  if(typeof showWin==='function')showWin('تعادل',msg,ch,0);
 },180);
},
click(r,c){
 if(this.chain&&(!this.sel||this.sel.r!==this.chain.r||this.sel.c!==this.chain.c))return;
 const p=this.board[r][c];
 if(this.sel){
  const forced=this.allMoves('w').some(x=>x.j);
  const legal=forced?this.moves(this.sel.r,this.sel.c,true):this.moves(this.sel.r,this.sel.c);
  const m=legal.find(x=>x.r===r&&x.c===c);
  if(m){
   const piece=this.board[this.sel.r][this.sel.c];
   const wasMan=piece==='w';
   this.board[r][c]=piece;this.board[this.sel.r][this.sel.c]=null;
   if(m.j)this.board[m.j[0]][m.j[1]]=null;
   const promoted=wasMan&&r===0;
   if(promoted)this.board[r][c]='W';
   this.quietPly=(m.j||promoted)?0:this.quietPly+1;
   this.sel={r,c};
   if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);
   if(m.j&&!promoted&&this.moves(r,c,true).length){
    this.chain={r,c};this.draw();return;
   }
   this.sel=null;this.chain=null;this.turn='b';
   this.draw();
   if(!this.hasPieces('b')||!this.allMoves('b').length){
    this.endWin('أحسنت! لم يعد للخصم نقلات.');
   }else if(this.quietPly>=80){
    this.endDraw('استمرت اللعبة دون أسر أو ترقية لوقت طويل — تعادل.');
   }else{
    this.timeoutId=setTimeout(()=>{if(this.over)return;this.ai()},280);
   }
   return;
  }
  if(p!=='w'&&p!=='W'&&FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
 }
 if(p==='w'||p==='W'){
  const forced=this.allMoves('w').some(x=>x.j);
  const ms=forced?this.moves(r,c,true):this.moves(r,c);
  if(ms.length){this.sel={r,c};this.draw();ms.forEach(m=>{
    const cells=this.c.querySelectorAll('.g1sq');cells[m.r*this.n+m.c].classList.add('g1move');
  });}
 }
},
ai(){
 if(this.over)return;
 let ms=this.allMoves('b');
 if(!ms.length){this.endWin('فزت! لا توجد للخصم نقلات.');return;}
 const captures=ms.filter(m=>m.j),pool=captures.length?captures:ms;
 const chosen=P(pool),piece=this.board[chosen.from.r][chosen.from.c];
 let r=chosen.from.r,c=chosen.from.c;
 let current=chosen;
 while(current){
  const wasMan=piece==='b';
  this.board[current.r][current.c]=piece;
  this.board[r][c]=null;
  if(current.j)this.board[current.j[0]][current.j[1]]=null;
  const promoted=wasMan&&current.r===this.n-1;
  if(promoted)this.board[current.r][current.c]='B';
  this.quietPly=(current.j||promoted)?0:this.quietPly+1;
  r=current.r;c=current.c;
  if(current.j&&!promoted){
   const more=this.moves(r,c,true);
   if(more.length){current=P(more);continue;}
  }
  break;
 }
 this.turn='w';this.sel=null;this.chain=null;this.draw();
 if(!this.hasPieces('w')||!this.allMoves('w').length){
  this.endLoss('لم تعد لديك حركة قانونية. يمكنك المحاولة مرة أخرى.');
 }else if(this.quietPly>=80){
  this.endDraw('استمرت اللعبة دون أسر أو ترقية لوقت طويل — تعادل.');
 }
},
provideHint(){
 const ms=this.allMoves('w');
 const m=ms[0];
 if(m){
  const cells=this.c.querySelectorAll('.g1sq');
  cells[m.from.r*this.n+m.from.c].style.outline='5px solid #FFC93C';
  cells[m.r*this.n+m.c].style.boxShadow='inset 0 0 0 5px #FFC93C';
 }
},
stop(){this.over=true;clearTimeout(this.timeoutId);this.timeoutId=0;this.endToken=(this.endToken||0)+1}
});

[math,letter,shape,spot,color,world,cycle,check].forEach(g=>FunWorld.registry.register(ageSetup.bind(g)));
console.log('FunWorld G1: 8 original activities registered');
})();
