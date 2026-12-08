/* FunWorld G2 — 12 original offline educational activities
 * Inspired by educational game mechanics; all FunWorld names, artwork and implementations are original.
 */
(function(){
'use strict';
if(!window.FunWorld||!FunWorld.registry)return;
// g1 is loaded first by the managed page and owns the shared wave adapter.
const ageSetup=window.FunWorldWaveSetup;
const R=n=>Math.floor(Math.random()*n), P=a=>a[R(a.length)], S=a=>a.slice().sort(()=>Math.random()-.5);
if(!document.getElementById('fw-g2-style')){
 const s=document.createElement('style');s.id='fw-g2-style';s.textContent=
 '.g2{display:flex;flex-direction:column;gap:14px;align-items:center;width:100%}.g2c{width:min(100%,470px);background:#fff;border:4px solid #33305A;border-radius:22px;box-shadow:0 6px 0 #33305A;padding:16px;text-align:center}.g2p{font-size:21px;font-weight:900;line-height:1.45}.g2big{font-size:42px;font-weight:900;margin:8px}.g2r{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.g2b{min-height:52px;min-width:74px;padding:9px 14px;border:3px solid #33305A;border-radius:16px;background:#fff;color:#33305A;font:800 19px inherit;box-shadow:0 4px 0 #33305A;cursor:pointer}.g2b:active{transform:translateY(3px);box-shadow:0 1px 0 #33305A}.g2b.good{background:#9BE28C}.g2b.bad{animation:g2shake .35s;border-color:#E8483F}.g2grid{display:grid;gap:8px;width:min(100%,430px);direction:ltr}.g2tile{min-height:62px;font-size:28px;display:flex;align-items:center;justify-content:center}.g2seq{font-size:22px;font-weight:900;letter-spacing:4px;margin:8px}.animal-sound-picture .fw-picture-svg{width:180px;height:180px}.g2dot{display:inline-flex;width:18px;height:18px;border-radius:50%;margin:3px}@keyframes g2shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}';
 document.head.appendChild(s);
}
const B=(id,title,category,icon,description,col)=>({id,title,category,icon,description,col,maxLevels:8,currentLevel:1,sessionToken:0});
const wordPicture=w=>{const k=String(w).toLowerCase(),s=b=>'<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg" aria-label="'+w+'">'+b+'</svg>',ink='#33305A';
if(k==='قمر'||k==='moon')return s('<circle cx="55" cy="42" r="29" fill="#FFD34D" stroke="'+ink+'" stroke-width="5"/><circle cx="70" cy="32" r="29" fill="#fff"/><circle cx="42" cy="32" r="4" fill="#FF8FB1"/><circle cx="60" cy="55" r="3" fill="#58C9E8"/>');
if(k==='كتاب'||k==='book')return s('<path d="M18 18h38c10 0 16 5 16 14v40H34c-8 0-16-5-16-13z" fill="#58C9E8" stroke="'+ink+'" stroke-width="5"/><path d="M72 18h24v54H72c-8 0-16-5-16-13V32c0-9 6-14 16-14z" fill="#FFD34D" stroke="'+ink+'" stroke-width="5"/><path d="M30 33h26M30 45h22M78 33h12M78 45h12" stroke="'+ink+'" stroke-width="3" stroke-linecap="round"/>');
if(k==='تفاح'||k==='apple')return s('<path d="M59 25c-8-10-26-5-30 12-4 18 8 38 26 39 18 1 30-21 26-38-4-17-17-23-22-13z" fill="#FF6B6B" stroke="'+ink+'" stroke-width="5"/><path d="M59 24c0-11 7-16 17-17" stroke="#3E7D38" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M67 15c9-7 20-2 22 5-10 3-17 1-22-5z" fill="#7ED957" stroke="'+ink+'" stroke-width="3"/>');
if(k==='سمكة'||k==='fish')return s('<path d="M20 45c18-25 46-25 66 0-20 25-48 25-66 0z" fill="#58C9E8" stroke="'+ink+'" stroke-width="5"/><path d="M86 45l22-17v34z" fill="#FFD34D" stroke="'+ink+'" stroke-width="5"/><circle cx="42" cy="39" r="4" fill="'+ink+'"/><path d="M55 50q8 7 16 0" stroke="'+ink+'" stroke-width="3" fill="none" stroke-linecap="round"/>');
if(k==='شمس'||k==='sun')return s('<circle cx="60" cy="44" r="22" fill="#FFD34D" stroke="'+ink+'" stroke-width="5"/><g stroke="#FFB52E" stroke-width="5" stroke-linecap="round"><path d="M60 8v12M60 68v12M24 44H12M108 44H96M35 19l-8-8M85 69l8 8M85 19l8-8M35 69l-8 8"/></g>');
if(k==='باب'||k==='door')return s('<rect x="30" y="10" width="58" height="70" rx="5" fill="#B993E6" stroke="'+ink+'" stroke-width="5"/><circle cx="74" cy="47" r="4" fill="#FFD34D" stroke="'+ink+'" stroke-width="2"/><path d="M18 80h84" stroke="'+ink+'" stroke-width="6" stroke-linecap="round"/>');
if(k==='مفتاح'||k==='key')return s('<circle cx="34" cy="43" r="18" fill="#FFD34D" stroke="'+ink+'" stroke-width="5"/><circle cx="34" cy="43" r="7" fill="#fff" stroke="'+ink+'" stroke-width="3"/><path d="M49 43h49l-8 9h-9l-7 8-9-9" fill="#FFD34D" stroke="'+ink+'" stroke-width="5" stroke-linejoin="round"/>');
if(k==='شجرة'||k==='tree')return s('<path d="M55 55h18v25H55z" fill="#A66A3F" stroke="'+ink+'" stroke-width="5"/><circle cx="64" cy="30" r="25" fill="#7ED957" stroke="'+ink+'" stroke-width="5"/><circle cx="42" cy="42" r="17" fill="#45C4B0" stroke="'+ink+'" stroke-width="4"/><circle cx="85" cy="43" r="16" fill="#7ED957" stroke="'+ink+'" stroke-width="4"/>');
return s('<circle cx="60" cy="45" r="27" fill="#FFD34D" stroke="'+ink+'" stroke-width="5"/><path d="M45 48l10 10 22-25" fill="none" stroke="'+ink+'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')};

const win=(g,msg)=>{clearTimeout(g.timeoutId);const token=g.sessionToken;g.timeoutId=setTimeout(()=>{if(token!==g.sessionToken)return;FunWorld.ui.showVictoryModal(g.id,g.currentLevel,3,msg)},250)};
const ok=b=>{FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);if(b)b.classList.add('good')};
const no=b=>{FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);if(b){b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),350)}};
const hint=(c,el)=>{if(!el)return;el.style.outline='5px solid #FFC93C';setTimeout(()=>el.style.outline='',1200)};
const stopBase=function(){clearTimeout(this.timeoutId);this.timeoutId=null;this.sessionToken=(this.sessionToken||0)+1};

/* 1 Math Bakery */
const bakery=Object.assign(B('fw_math_bakery','مخبز الأرقام','math','🥐','اجمع المكونات للوصول إلى الرقم المطلوب','#FF9F43'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();Object.assign(this,ageSetup.arithmetic(this,1500));const {a,b,op}=this;let o=ageSetup.options(this.answer,[1,-1,2,-2,4,-4,6,-6].map(x=>this.answer+x).filter(x=>x>=0),this.ageDifficulty.choices||4);c.innerHTML='<div class="g2"><div class="g2c"><div class="g2big">🥖 '+a+' '+op+' '+b+' = ?</div><div class="g2p">اختر عدد القطع الصحيح</div></div><div class="g2r">'+o.map(x=>'<button class="g2b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g2b');if(!b)return;+b.dataset.v===this.answer?(ok(b),win(this,'وصفة رياضية ناجحة!')):no(b)}},
provideHint(){hint(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 2 Number Train */
const train=Object.assign(B('fw_number_train','قطار الأرقام','math','🚂','أكمل العربة المفقودة','#58C9E8'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();let n=Math.min(8,l+3),max=Math.max(n,ageSetup.mathMax(this,2000)),step=l===1?1:l<5?P([2,3,5]):P([5,10,20,25]);step=Math.min(step,Math.max(1,Math.floor((max-1)/(n-1))));let start=R(Math.max(1,max-(n-1)*step))+1,seq=Array.from({length:n},(_,i)=>start+i*step),miss=R(n);this.seq=seq;this.step=step;this.missing=miss;this.answer=seq[miss];c.innerHTML='<div class="g2"><div class="g2c"><div class="g2big">🚂</div><div class="g2seq">'+seq.map((x,i)=>i===miss?'❓':x).join('  →  ')+'</div><div class="g2p">ما الرقم المفقود؟</div></div><div class="g2r">'+ageSetup.options(this.answer,[-2,-1,1,2,3,4].map(x=>this.answer+x*step).filter(x=>x>=0),this.ageDifficulty.choices||4).map(x=>'<button class="g2b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g2b');if(!b)return;+b.dataset.v===this.answer?(ok(b),win(this,'وصل القطار بالترتيب الصحيح!')):no(b)}},
provideHint(){hint(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 3 Equation Builder */
const equation=Object.assign(B('fw_equation_builder','بنّاء المعادلات','math','🧩','رتّب قطع المعادلة','#9B7BFF'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const task=ageSetup.arithmetic(this,500);this.parts=[task.a,task.op,task.b,'=',task.answer];if(l>=5){const extra=R(Math.min(40,Math.max(2,ageSetup.mathMax(this,999)-task.answer)))+1;this.parts=[task.a,task.op,task.b,'+',extra,'=',task.answer+extra]}this.answer=this.parts.join('|');let order=S(this.parts.map((_,i)=>i));c.innerHTML='<div class="g2"><div class="g2c"><div class="g2p">رتّب القطع لصنع المعادلة</div><div id="eq" class="g2seq">؟</div></div><div class="g2r">'+order.map(i=>'<button class="g2b" data-i="'+i+'">'+this.parts[i]+'</button>').join('')+'</div></div>';this.used=[];c.onclick=e=>{let b=e.target.closest('.g2b');if(!b||b.disabled)return;this.used.push(+b.dataset.i);b.disabled=true;c.querySelector('#eq').textContent=this.used.map(i=>this.parts[i]).join(' ');if(this.used.length===this.parts.length){let built=this.used.map(i=>this.parts[i]).join('|');built===this.answer?(ok(b),win(this,'بنيت المعادلة الصحيحة!')):(no(b),this.timeoutId=setTimeout(()=>this.startLevel(this.currentLevel,c),450))}}},
provideHint(){const next=this.parts[this.used.length],i=this.parts.findIndex((v,j)=>v===next&&!this.used.includes(j));hint(this.c,this.c.querySelector('[data-i="'+i+'"]'))},stop:stopBase});

/* 4 Logic Locks */
const locks=Object.assign(B('fw_logic_locks','أقفال المنطق','logic','🔐','استنتج رمز القفل من الأدلة','#FF6B6B'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const n=l<3?3:l<6?4:5,vals=S(Array.from({length:9},(_,i)=>i+1)).slice(0,n),cluePairs=vals.slice(0,-1).map((v,i)=>[v,vals[i+1]]);this.answer=vals.join('');const clue=cluePairs.map(p=>p[0]+' قبل '+p[1]).join(' • ');const reversed=vals.slice().reverse().join(''),rotated=vals.slice(1).concat(vals[0]).join(''),alt=vals.map(v=>v===9?1:v+1).join('');let opts=S([this.answer,reversed,rotated,alt]);c.innerHTML='<div class="g2"><div class="g2c"><div class="g2big">🔐</div><div class="g2p">اكتشف ترتيب الرمز</div><div>الدليل: '+clue+'</div></div><div class="g2r">'+opts.map(x=>'<button class="g2b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g2b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'فتحت القفل بالمنطق!')):no(b)}},
provideHint(){hint(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});
/* 5 Word Detective */
const words=(window.FunWorldI18n&&window.FunWorldI18n.language==='en'?[['moon','🌙'],['book','📖'],['apple','🍎'],['fish','🐟'],['sun','☀️'],['door','🚪'],['key','🔑'],['tree','🌳']]:[['قمر','🌙'],['كتاب','📖'],['تفاح','🍎'],['سمكة','🐟'],['شمس','☀️'],['باب','🚪'],['مفتاح','🔑'],['شجرة','🌳']]);
const detective=Object.assign(B('fw_word_detective','محقق الكلمات','language','🕵️','اكتشف الكلمة من الصورة','#FF8FB1'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const q=P(words),word=q[0],pictureToken=q[1];const mask=l<3?'ـ'+word.slice(1):l<5?'ـ'+word[0]+'_'+word.slice(2):word.split('').map((x,i)=>i%2?'_':x).join('');this.answer=word;const distractors=S(words.filter(x=>x[0]!==word)).slice(0,3).map(x=>x[0]);const o=S([word,...distractors]);c.innerHTML='<div class="g2"><div class="g2c"><div class="g2picture">'+FunWorld.art.picture(pictureToken,'')+'</div><div class="g2big" style="font-size:32px;direction:rtl">'+mask+'</div><div class="g2p">اكتشف الكلمة من الصورة</div></div><div class="g2grid" style="grid-template-columns:repeat(2,1fr);direction:rtl">'+o.map(x=>'<button class="g2b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g2b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'حللت لغز الكلمة!')):no(b)}},
provideHint(){hint(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 6 Sentence Builder */
const sentences=(window.FunWorldI18n&&window.FunWorldI18n.language==='en'?[['The child','reads','a book'],['The cat','drinks','milk'],['The sun','rises','in the morning'],['The bird','flies','in the sky'],['The flower','needs','water'],['The student','writes','the lesson'],['The car','moves','quickly'],['The rain','waters','the earth']]:[['الطفل','يقرأ','كتاباً'],['القط','يشرب','الحليب'],['الشمس','تشرق','صباحاً'],['الطائر','يطير','في السماء'],['الزهرة','تحتاج','الماء'],['الطالب','يكتب','الدرس'],['السيارة','تسير','بسرعة'],['المطر','يسقي','الأرض']]);
const sentence=Object.assign(B('fw_sentence_builder','بنّاء الجمل','language','📝','رتّب الكلمات لتكوين جملة','#FFD34D'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const en=window.FunWorldI18n&&window.FunWorldI18n.language==='en';let q=sentences[(l-1)%sentences.length].slice(0,l===1?2:3);if(l===3)q.push(en?'today':'اليوم');if(l>=4)q=en?['The student','reads','a new book','quietly','at','home'].slice(0,l<5?4:6):['الطالب','يقرأ','كتاباً','جديداً','في','البيت'].slice(0,l<5?4:6);this.sentenceParts=q;this.answer=q.join('|');let o=S(q);this.used=[];c.innerHTML='<div class="g2"><div class="g2c"><div class="g2p">رتّب الكلمات</div><div id="sent" class="g2seq">…</div></div><div class="g2r">'+o.map((x,i)=>'<button class="g2b" data-i="'+i+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g2b');if(!b||b.disabled)return;this.used.push(+b.dataset.i);b.disabled=true;c.querySelector('#sent').textContent=this.used.map(i=>o[i]).join(' ');if(this.used.length===o.length){this.used.map(i=>o[i]).join('|')===this.answer?(ok(b),win(this,'جملة صحيحة!')) :(no(b),this.timeoutId=setTimeout(()=>this.startLevel(this.currentLevel,c),450))}}},
provideHint(){let need=this.sentenceParts[this.used.length];let b=[...this.c.querySelectorAll('.g2b')].find(x=>!x.disabled&&x.textContent===need);hint(this.c,b)},stop:stopBase});

/* 7 Sound & Letter Hunt */
const sounds=(window.FunWorldI18n&&window.FunWorldI18n.language==='en'?[['B','🚌','bus'],['A','🍎','apple'],['S','☀️','sun'],['P','✏️','pencil'],['B','📖','book'],['K','🔑','key'],['A','🐜','ant'],['T','🌳','tree']]:[['ب','🚌','باص'],['ت','🍎','تفاح'],['ش','☀️','شمس'],['ق','✏️','قلم'],['ك','📖','كتاب'],['م','🔑','مفتاح'],['ن','🐜','نملة'],['ش','🌳','شجرة']]);
const sound=Object.assign(B('fw_sound_letter','صائد الحرف','language','🔎','استخرج الحرف الأول من الصورة','#45C4B0'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const q=sounds[(l-1)%sounds.length];this.answer=q[0];const o=S([q[0],...S(sounds.filter(x=>x[0]!==q[0])).slice(0,Math.min(3,l<4?2:3)).map(x=>x[0])]);c.innerHTML='<div class="g2"><div class="g2c"><div class="g2big animal-sound-picture">'+FunWorld.art.picture(q[1],'')+'</div><div class="g2p">ما الحرف الذي تبدأ به الصورة؟</div></div><div class="g2r">'+o.map(x=>'<button class="g2b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g2b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'التقطت الحرف الصحيح!')):no(b)}},
provideHint(){hint(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 8 Energy Lab */
const energy=[['☀️','لوح شمسي','💡'],['💨','توربين رياح','🔋'],['💧','توربين مائي','🏠'],['⛽','مولد وقود','💡']];
const lab=Object.assign(B('fw_energy_lab','مختبر الطاقة','science','⚡','صل المصدر بالمخرج المناسب','#FF9F43'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();this.materialPool=energy.slice(0,Math.min(4,l+1));let q=P(this.materialPool);this.answer=q[1];this.target=q[2];let o=S([q[1],...S(this.materialPool.filter(x=>x!==q)).map(x=>x[1])]);c.innerHTML='<div class="g2"><div class="g2c"><div class="g2big">'+q[0]+' → ? → '+q[2]+'</div><div class="g2p">ما الجهاز الوسيط؟</div></div><div class="g2r">'+o.map(x=>'<button class="g2b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g2b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'وصلت الطاقة بنجاح!')):no(b)}},
provideHint(){hint(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 9 Eco Builder */
const eco=[['إطفاء الضوء غير المستخدم','💡'],['إغلاق الصنبور أثناء تنظيف الأسنان','🚰'],['فرز الورق لإعادة التدوير','♻️'],['استخدام حقيبة قابلة لإعادة الاستخدام','🛍️'],['زراعة شجرة','🌳'],['المشي لمسافة قصيرة','🚶']];
const ecoGame=Object.assign(B('fw_eco_builder','باني البيئة','science','🌱','اختر السلوك الذي يحافظ على الموارد','#7ED957'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();let goodOne=P(eco.slice(0,Math.min(6,l+1))),badChoices=['ترك الماء جارياً','رمي النفايات في الشارع','ترك الأجهزة تعمل بلا حاجة','استخدام البلاستيك أحادي الاستخدام'];this.answer=goodOne[0];let o=ageSetup.options(this.answer,badChoices,Math.min(5,l+1));c.innerHTML='<div class="g2"><div class="g2c"><div class="g2big">'+goodOne[1]+'</div><div class="g2p">أي اختيار يساعد البيئة؟</div></div><div class="g2r">'+o.map(x=>'<button class="g2b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g2b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'اختيار صديق للبيئة!')):no(b)}},
provideHint(){hint(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 10 Science Sorter */
const science=[['ماء','سائل'],['حجر','صلب'],['هواء','غاز'],['ثلج','صلب'],['عصير','سائل'],['بخار','غاز'],['خشب','صلب'],['حليب','سائل']];
const sorter=Object.assign(B('fw_science_sorter','مختبر التصنيف','science','🔬','صنّف المادة حسب حالتها','#9B7BFF'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();this.materialPool=science.slice(0,l===1?2:l<5?Math.min(6,l+2):8);let q=P(this.materialPool);this.answer=q[1];let o=[...new Set(this.materialPool.map(x=>x[1]))];c.innerHTML='<div class="g2"><div class="g2c"><div class="g2big">🧪 '+q[0]+'</div><div class="g2p">ما حالتها؟</div></div><div class="g2r">'+o.map(x=>'<button class="g2b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g2b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'تصنيف علمي صحيح!')):no(b)}},
provideHint(){hint(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 11 Map Explorer */
const mapPlaces=[['العراق','آسيا','بغداد','🇮🇶'],['مصر','أفريقيا','القاهرة','🇪🇬'],['فرنسا','أوروبا','باريس','🇫🇷'],['اليابان','آسيا','طوكيو','🇯🇵'],['البرازيل','أمريكا الجنوبية','برازيليا','🇧🇷'],['كندا','أمريكا الشمالية','أوتاوا','🇨🇦'],['أستراليا','أوقيانوسيا','كانبيرا','🇦🇺'],['المغرب','أفريقيا','الرباط','🇲🇦']];
const map=Object.assign(B('fw_map_explorer','مستكشف الخريطة','geography','🗺️','اكتشف الدولة والقارة والعاصمة','#58C9E8'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();let q=P(mapPlaces),mode=l%3,prompt,ans,vals;if(mode===0){prompt='في أي قارة تقع '+q[0]+'؟';ans=q[1];vals=[...new Set(mapPlaces.map(x=>x[1]))]}else if(mode===1){prompt='ما عاصمة '+q[0]+'؟';ans=q[2];vals=mapPlaces.map(x=>x[2])}else{prompt='ما الدولة التي عاصمتها '+q[2]+'؟';ans=q[0];vals=mapPlaces.map(x=>x[0])}this.answer=ans;let o=S([ans,...S(vals.filter(x=>x!==ans)).slice(0,3)]);c.innerHTML='<div class="g2"><div class="g2c"><div class="g2big">'+q[3]+'</div><div class="g2p">'+prompt+'</div></div><div class="g2grid" style="grid-template-columns:repeat(2,1fr)">'+o.map(x=>'<button class="g2b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g2b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'اكتشاف جغرافي صحيح!')):no(b)}},
provideHint(){hint(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 12 Culture Quest */
const culture=[['العراق','بلاد الرافدين القديمة','🇮🇶'],['مصر','الأهرامات في الجيزة','🇪🇬'],['اليابان','جبل فوجي','🇯🇵'],['البرازيل','غابة الأمازون','🇧🇷'],['أستراليا','الحاجز المرجاني العظيم','🇦🇺'],['فرنسا','برج إيفل','🇫🇷'],['المغرب','مدينة مراكش التاريخية','🇲🇦'],['الهند','تاج محل','🇮🇳']];
const cultureGame=Object.assign(B('fw_culture_quest','رحلة الثقافات','geography','🌎','اربط المكان بمعلومة موثقة','#FF8FB1'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();let q=culture[(l-1)%culture.length],o=S([q[1],...S(culture.filter(x=>x!==q)).slice(0,3).map(x=>x[1])]);this.answer=q[1];c.innerHTML='<div class="g2"><div class="g2c"><div class="g2big">'+q[2]+'</div><div class="g2p">أي معلومة مرتبطة بـ '+q[0]+'؟</div></div><div class="g2r">'+o.map(x=>'<button class="g2b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g2b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'معلومة جديدة اكتُشفت!')):no(b)}},
provideHint(){hint(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

const games=[bakery,train,equation,locks,detective,sentence,sound,lab,ecoGame,sorter,map,cultureGame];
games.forEach(g=>FunWorld.registry.register(ageSetup.bind(g)));
console.log('FunWorld G2: 12 original activities registered');
})();
