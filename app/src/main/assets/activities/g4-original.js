/* FunWorld G4 — original discovery, everyday knowledge and creative thinking activities */
(function(){
'use strict';
if(!window.FunWorld||!FunWorld.registry)return;
const R=n=>Math.floor(Math.random()*n),P=a=>a[R(a.length)],S=a=>a.slice().sort(()=>Math.random()-.5);
if(!document.getElementById('fw-g4-style')){
 const s=document.createElement('style');s.id='fw-g4-style';s.textContent='.g4{display:flex;flex-direction:column;gap:14px;align-items:center;width:100%}.g4c{width:min(100%,480px);background:#fff;border:4px solid #33305A;border-radius:22px;box-shadow:0 6px 0 #33305A;padding:16px;text-align:center}.g4big{font-size:44px;margin:8px}.fw_food_chain_art .fw-picture{width:110px;height:110px}.fw_food_chain_art .fw-picture-svg{width:110px;height:110px}.g4p{font-size:20px;font-weight:900;line-height:1.5}.g4r{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.g4b{min-height:52px;min-width:78px;padding:9px 14px;border:3px solid #33305A;border-radius:16px;background:#fff;color:#33305A;font:800 18px inherit;box-shadow:0 4px 0 #33305A}.g4b:active{transform:translateY(3px);box-shadow:0 1px 0 #33305A}.g4bar{height:34px;border:3px solid #33305A;border-radius:18px;overflow:hidden;background:#F2F5FA}.g4fill{height:100%;transition:width .35s}.g4grid{display:grid;gap:7px;width:min(92vw,390px);direction:ltr}.g4cell{aspect-ratio:1;border:3px solid #33305A;border-radius:10px;background:#fff;font-size:27px}.g4cell.on{background:#FFD34D}.g4cell.hit{background:#9BE28C}.g4swatch{width:62px;height:62px;border:4px solid #33305A;border-radius:16px}.g4clock{font-size:54px;font-weight:900;letter-spacing:2px}';
 document.head.appendChild(s);
}
const B=(id,title,category,icon,description,col)=>({id,title,category,icon,description,col,maxLevels:8,currentLevel:1,sessionToken:0});
const win=(g,msg)=>{clearTimeout(g.timeoutId);const token=g.sessionToken;g.timeoutId=setTimeout(()=>{if(token!==g.sessionToken)return;FunWorld.ui.showVictoryModal(g.id,g.currentLevel,3,msg)},220)};
const ok=b=>{FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);if(b)b.classList.add('hit')};
const no=b=>{FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);if(b){b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),300)}};
const stopBase=function(){clearTimeout(this.timeoutId);this.timeoutId=null;this.sessionToken=(this.sessionToken||0)+1};
const mark=(c,e)=>{if(!e)return;e.style.outline='5px solid #FFC93C';setTimeout(()=>e.style.outline='',1000)};

/* 1 Color Mixer */
const mixer=Object.assign(B('fw_color_mixer','مختبر الألوان','creative','🎨','امزج اللونين للوصول إلى اللون المطلوب','#FF8FB1'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const data=[['أحمر','أزرق','بنفسجي'],['أزرق','أصفر','أخضر'],['أحمر','أصفر','برتقالي'],['أبيض','أحمر','وردي'],['أزرق','أبيض','سماوي'],['أصفر','أسود','زيتي'],['أحمر','أبيض','وردي'],['أزرق','أحمر','بنفسجي']];const q=data[(l-1)%data.length];this.answer=q[2];c.innerHTML='<div class="g4"><div class="g4c"><div class="g4big">'+FunWorld.art.picture('🧪','مختبر الألوان')+' '+FunWorld.art.picture('🎨','لوحة الألوان')+'</div><div class="g4p">ماذا ينتج من مزج '+q[0]+' + '+q[1]+'؟</div></div><div class="g4r">'+S([q[2],...S(data.map(x=>x[2]).filter(x=>x!==q[2])).slice(0,3)]).map(x=>'<button class="g4b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'خلطة لونية صحيحة!')):no(b)}},provideHint(){mark(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 2 Animal Habitat */
const habitats=[['🐪','الجمل','الصحراء'],['🐧','البطريق','المناطق القطبية'],['🐟','السمك','الماء'],['🦁','الأسد','السافانا'],['🐸','الضفدع','المناطق الرطبة'],['🐫','الجمل العربي','الصحراء'],['🐋','الحوت','المحيط'],['🦅','النسر','الجبال']];
const habitat=Object.assign(B('fw_animal_habitat','موطن الحيوان','science','🦁','اختر الموطن المناسب للحيوان','#7ED957'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const q=habitats[(l-1)%habitats.length],o=S([q[2],...S([...new Set(habitats.map(x=>x[2]))].filter(x=>x!==q[2])).slice(0,3)]);this.answer=q[2];c.innerHTML='<div class="g4"><div class="g4c"><div class="g4big">'+FunWorld.art.picture(q[0],q[1])+'</div><div class="g4p">أين يعيش '+q[1]+' غالباً؟</div></div><div class="g4r">'+o.map(x=>'<button class="g4b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'موطن صحيح!')):no(b)}},provideHint(){mark(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 3 Food Chain */
const chain=Object.assign(B('fw_food_chain','سلسلة الغذاء','science','🌿','رتّب الكائنات من المنتج إلى المستهلك','#45C4B0'),{
startLevel(l,c){
 this.currentLevel=l;this.c=c;this.stop();
 // Clear, age-appropriate chains: producer → primary consumer → secondary consumer.
 const sets=[
  [['flower','زهرة'],['bee','نحلة'],['bird','طائر']],
  [['generic_tree','نبات'],['rabbit','أرنب'],['fox','ثعلب']],
  [['generic_tree','نبات'],['mouse','فأر'],['owl','بومة']],
  [['flower','زهرة'],['bee','نحلة'],['bird','طائر']],
  [['generic_tree','نبات'],['cricket','جندب'],['frog','ضفدع']],
  [['grass','عشب'],['cow','بقرة'],['person','إنسان']],
  [['flower','نبات مائي'],['fish','سمكة'],['whale','حيوان بحري']],
  [['palm_tree','نبات'],['goat','ماعز'],['wolf','ذئب']]
 ];
 const q=sets[(l-1)%sets.length];
 this.answer=q.map(x=>x[0]).join('→');
 let o=S(q);
 const render=x=>'<span style="display:inline-flex;flex-direction:column;align-items:center;justify-content:center;min-width:78px">'+FunWorld.art.picture(x[0],x[1])+'<small style="font-size:13px;font-weight:800">'+x[1]+'</small></span>';
 c.innerHTML='<div class="g4"><div class="g4c"><div class="g4p">رتّب السلسلة: المنتج → المستهلك الأول → المستهلك الثاني</div><div id="ch" class="g4big" style="display:flex;align-items:center;justify-content:center;gap:4px;direction:ltr;min-height:170px">…</div></div><div class="g4r" style="direction:ltr">'+o.map((x,i)=>'<button class="g4b" data-i="'+i+'" aria-label="'+x[1]+'">'+render(x)+'</button>').join('')+'</div></div>';
 this.used=[];
 c.onclick=e=>{
   const b=e.target.closest('.g4b');if(!b||b.disabled)return;
   this.used.push(+b.dataset.i);b.disabled=true;
   const ch=c.querySelector('#ch');
   ch.innerHTML=this.used.map(i=>render(o[i])).join('<b style="font-size:28px">→</b>');
   if(this.used.length===o.length){
     const built=this.used.map(i=>o[i][0]).join('→');
     built===this.answer?(ok(b),win(this,'سلسلة غذائية صحيحة!')):(no(b),this.timeoutId=setTimeout(()=>this.startLevel(l,c),700));
   }
 };
},
provideHint(){
 const q=[
  ['flower','bee','bird'],['generic_tree','rabbit','fox'],['generic_tree','mouse','owl'],['flower','bee','bird'],
  ['generic_tree','cricket','frog'],['grass','cow','person'],['flower','fish','whale'],['palm_tree','goat','wolf']
 ][(this.currentLevel-1)%8];
 const next=q[this.used.length];
 const b=[...this.c.querySelectorAll('.g4b')].find(x=>x.getAttribute('aria-label')===({flower:'زهرة',bee:'نحلة',bird:'طائر',generic_tree:'نبات',rabbit:'أرنب',fox:'ثعلب',mouse:'فأر',owl:'بومة',cricket:'جندب',frog:'ضفدع',grass:'عشب',cow:'بقرة',person:'إنسان',fish:'سمكة',whale:'حيوان بحري',palm_tree:'نبات',goat:'ماعز',wolf:'ذئب'}[next]));
 if(b)mark(this.c,b);
},
stop:stopBase});

/* 4 Solar System */
const solar=Object.assign(B('fw_solar_system','رحلة النظام الشمسي','geography','🪐','رتّب الكواكب من الشمس إلى الخارج','#9B7BFF'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const planets=['عطارد','الزهرة','الأرض','المريخ','المشتري','زحل','أورانوس','نبتون'];const count=l<3?3:l<5?4:l<7?6:8,q=planets.slice(0,count),o=S(q);this.answer=q.join('|');this.used=[];c.innerHTML='<div class="g4"><div class="g4c"><div class="g4big">'+FunWorld.art.picture('☀️','الشمس')+'</div><div class="g4p">رتّب الكواكب من الأقرب إلى الأبعد عن الشمس</div><div id="sol" class="g4p">…</div></div><div class="g4r">'+o.map((x,i)=>'<button class="g4b" data-i="'+i+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b||b.disabled)return;this.used.push(+b.dataset.i);b.disabled=true;c.querySelector('#sol').textContent=this.used.map(i=>o[i]).join(' ← ');if(this.used.length===o.length){const built=this.used.map(i=>o[i]).join('|');built===this.answer?(ok(b),win(this,'مدار مرتب!')):(no(b),this.timeoutId=setTimeout(()=>this.startLevel(l,c),450))}}},provideHint(){},stop:stopBase});

/* 5 Clock Workshop */
const clock=Object.assign(B('fw_clock_workshop','ورشة الساعة','time','🕒','اقرأ الوقت وحدد الإجابة الصحيحة','#58C9E8'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const hours=l<3?[1,3,6,9]:l<5?[2,4,7,10]:l<7?[5,8,11,12]:[1,4,7,10],h=P(hours),m=l<5?0:P([15,30,45]);this.answer=h+':'+String(m).padStart(2,'0');const o=S([this.answer,h+':'+(m===0?'30':'00'),((h%12)+1)+':'+String(m).padStart(2,'0'),h+':'+(m===15?'45':'15')]);const angH=(h%12)*30+m*0.5,angM=m*6;const face='<div style="position:relative;width:180px;height:180px;margin:8px auto;border:5px solid #33305A;border-radius:50%;background:#FFF6E5;box-shadow:0 5px 0 #33305A"><div style="position:absolute;left:50%;top:50%;width:5px;height:55px;background:#33305A;transform-origin:50% 100%;transform:translate(-50%,-100%) rotate('+angH+'deg);border-radius:5px"></div><div style="position:absolute;left:50%;top:50%;width:4px;height:70px;background:#45C4B0;transform-origin:50% 100%;transform:translate(-50%,-100%) rotate('+angM+'deg);border-radius:5px"></div><div style="position:absolute;left:50%;top:50%;width:12px;height:12px;background:#FF6B6B;border:2px solid #33305A;border-radius:50%;transform:translate(-50%,-50%)"></div><b style="position:absolute;top:5px;left:50%;transform:translateX(-50%)">12</b><b style="position:absolute;right:7px;top:50%;transform:translateY(-50%)">3</b><b style="position:absolute;bottom:5px;left:50%;transform:translateX(-50%)">6</b><b style="position:absolute;left:7px;top:50%;transform:translateY(-50%)">9</b></div>';c.innerHTML='<div class="g4"><div class="g4c">'+face+'<div class="g4p">ما الوقت الذي تشير إليه الساعة؟</div></div><div class="g4r">'+o.map(x=>'<button class="g4b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'قراءة ممتازة للساعة!')):no(b)}},provideHint(){mark(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 6 Money Match */
const money=Object.assign(B('fw_money_match','متجر الحساب','math','🪙','اجمع العملات للوصول إلى السعر','#FFD34D'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const target=l<3?10+l:l<5?20+l*2:l<7?50+l*3:100+l*5;const a=l<5?5:10,b=target-a;this.answer=target;const o=S([target,target-5,target+5,target+10]);c.innerHTML='<div class="g4"><div class="g4c"><div class="g4big">'+FunWorld.art.picture('🛒','عربة التسوق')+'</div><div class="g4p">معك '+a+' قطعة وتضيف '+b+' قطع. كم يصبح مجموعك؟</div></div><div class="g4r">'+o.map(x=>'<button class="g4b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b)return;+b.dataset.v===this.answer?(ok(b),win(this,'حساب نقود صحيح!')):no(b)}},provideHint(){mark(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 7 Fraction Pizza */
const fraction=Object.assign(B('fw_fraction_pizza','بيتزا الكسور','math','🍕','اكتشف الكسر الملوّن','#FF8FB1'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const den=l<3?2:l<5?4:l<7?6:8,num=R(den-1)+1;this.answer=num+'/'+den;const distractors=[];const candidates=[(den-num)+'/'+den,num+'/'+(den+2),num+'/'+Math.max(1,den-1),'1/'+den,'2/'+den,'3/'+den,'4/'+den,'1/'+(den+1),'2/'+(den+1)];candidates.forEach(x=>{if(x!==this.answer&&!distractors.includes(x)&&distractors.length<3)distractors.push(x)});c.innerHTML='<div class="g4"><div class="g4c"><div class="g4big">'+FunWorld.art.picture('🍕','بيتزا')+'</div><div class="g4p">'+num+' من '+den+' أجزاء ملوّنة. ما الكسر؟</div><div class="g4bar"><div class="g4fill" style="width:'+(num/den*100)+'%;background:#FF8FB1"></div></div></div><div class="g4r">'+S([this.answer,...distractors]).map(x=>'<button class="g4b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'كسر صحيح!')):no(b)}},provideHint(){mark(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 8 Measure Lab */
const measure=Object.assign(B('fw_measure_lab','مختبر القياس','science','📏','اختر الوحدة المناسبة للقياس','#58C9E8'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const q=l<3?['طول قلم','سم']:l<5?['مسافة بين مدينتين','كم']:l<7?['وزن تفاحة','غ']:['سعة زجاجة ماء','مل'];this.answer=q[1];const o=S([q[1],...S(['م','كم','سم','غ','كغ','مل','ل']).filter(x=>x!==q[1]).slice(0,3)]);c.innerHTML='<div class="g4"><div class="g4c"><div class="g4big">'+FunWorld.art.picture('📏','المسطرة')+'</div><div class="g4p">ما الوحدة المناسبة لـ «'+q[0]+'»؟</div></div><div class="g4r">'+o.map(x=>'<button class="g4b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'اختيار وحدة دقيق!')):no(b)}},provideHint(){mark(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 9 Direction Navigator */
const direction=Object.assign(B('fw_direction_navigator','بوصلة المغامر','geography','🧭','اتبع الاتجاه الصحيح للوصول إلى الهدف','#45C4B0'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const dirs=[['شمال',0,-1],['شرق',1,0],['جنوب',0,1],['غرب',-1,0]];const start=[2,2],steps=l<3?1:l<5?2:1+R(2),d=dirs[R(4)],target=[start[0]+d[1]*steps,start[1]+d[2]*steps],rows=5,cols=5;this.answer=d[0];const o=S(dirs.map(x=>x[0]));const cells=Array.from({length:rows*cols},(_,i)=>{const x=i%cols,y=Math.floor(i/cols);const here=x===start[0]&&y===start[1],goal=x===target[0]&&y===target[1];return '<div class="g4cell '+(here?'on':'')+' '+(goal?'hit':'')+'">'+(here?FunWorld.art.picture('🧭','البداية'):goal?FunWorld.art.picture('⭐','الهدف'):'')+'</div>'}).join('');c.innerHTML='<div class="g4"><div class="g4c"><div class="g4big">'+FunWorld.art.picture('🧭','البوصلة')+'</div><div class="g4p">انظر إلى الخريطة: من البوصلة إلى النجمة. في أي اتجاه تقع النجمة؟</div><div class="g4grid" style="grid-template-columns:repeat(5,1fr)">'+cells+'</div></div><div class="g4r">'+o.map(x=>'<button class="g4b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'اتجاه صحيح!')):no(b)}},provideHint(){mark(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 10 Find the Intruder */
const intruder=Object.assign(B('fw_find_intruder','اكتشف المختلف','logic','🔎','اعثر على العنصر الذي لا ينتمي إلى المجموعة','#9B7BFF'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const sets=[['🍎','🍐','🍊','🚗'],['🐶','🐱','🐰','🥕'],['🔺','🔵','🟢','🏠'],['🚲','🚌','🚗','🍕'],['🌹','🌷','🌻','🐟'],['✏️','📘','📕','🍌'],['🐟','🐬','🐳','🌵'],['☀️','🌙','⭐','🚪']];const q=sets[(l-1)%sets.length],answer=q[q.length-1];this.answer=answer;c.innerHTML='<div class="g4"><div class="g4c"><div class="g4p">أي عنصر مختلف عن البقية؟</div></div><div class="g4r">'+S(q).map(x=>'<button class="g4b" data-v="'+x+'">'+FunWorld.art.picture(x,x)+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'عينان حادتان!')):no(b)}},provideHint(){mark(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 11 Animal Sounds & Facts */
const facts=(window.FunWorldI18n&&window.FunWorldI18n.language==='en'?[['cow','cow','moo'],['cat','cat','meow'],['dog','dog','bark'],['lion','lion','roar'],['bird','bird','chirp'],['horse','horse','neigh'],['frog','frog','croak'],['sheep','sheep','baa']]:[['cow','بقرة','موو'],['cat','قطة','مواء'],['dog','كلب','نباح'],['lion','أسد','زئير'],['bird','طائر','زقزقة'],['horse','حصان','صهيل'],['frog','ضفدع','نقيق'],['sheep','خروف','ثغاء']]);
const animal=Object.assign(B('fw_animal_facts','أصوات الحيوانات','language','🐾','طابق الحيوان مع صوته','#FF9F43'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const q=facts[(l-1)%facts.length],o=S([q[2],...S(facts.filter(x=>x!==q)).slice(0,3).map(x=>x[2])]);this.answer=q[2];c.innerHTML='<div class="g4"><div class="g4c"><div class="g4big">'+FunWorld.art.picture(q[0],q[1])+'</div><div class="g4p">ما الصوت الشائع المرتبط بـ '+q[1]+'؟</div></div><div class="g4r">'+o.map(x=>'<button class="g4b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'مطابقة صوتية صحيحة!')):no(b)}},provideHint(){mark(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});

/* 12 Pattern Orchestra */
const orchestra=Object.assign(B('fw_pattern_orchestra','أوركسترا الأنماط','memory','🎵','أكمل النمط الموسيقي','#FF8FB1'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();const base=l<3?['🥁','🎺']:l<5?['🥁','🎺','🎸']:l<7?['🥁','🎺','🎸','🎻']:['🥁','🎺','🎸','🎻','🎹'];const seq=Array.from({length:base.length+2},(_,i)=>base[i%base.length]);const answer=base[(base.length+2)%base.length];const shown=seq.slice(0,-1).concat('❓');this.answer=answer;c.innerHTML='<div class="g4"><div class="g4c"><div class="g4big">'+shown.map(x=>FunWorld.art.picture(x,x)).join(' ')+'</div><div class="g4p">أي آلة تكمل النمط؟</div></div><div class="g4r">'+S([answer,...S(base.filter(x=>x!==answer))]).map(x=>'<button class="g4b" data-v="'+x+'">'+FunWorld.art.picture(x,x)+'</button>').join('')+'</div></div>';c.onclick=e=>{const b=e.target.closest('.g4b');if(!b)return;b.dataset.v===this.answer?(ok(b),win(this,'إيقاع متناسق!')):no(b)}},provideHint(){mark(this.c,this.c.querySelector('[data-v="'+this.answer+'"]'))},stop:stopBase});
const games=[mixer,habitat,chain,solar,clock,money,fraction,measure,direction,intruder,animal,orchestra];
games.forEach(g=>FunWorld.registry.register(g));
console.log('FunWorld G4: 12 original activities registered');
})();