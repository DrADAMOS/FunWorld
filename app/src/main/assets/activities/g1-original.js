/* FunWorld G1 — 8 original offline educational activities */
(function(){
'use strict';
if(!window.FunWorld||!FunWorld.registry)return;
const R=(n)=>Math.floor(Math.random()*n),P=a=>a[R(a.length)],S=a=>a.slice().sort(()=>Math.random()-.5);
if(!document.getElementById('fw-g1-style')){const s=document.createElement('style');s.id='fw-g1-style';s.textContent='.g1{display:flex;flex-direction:column;gap:14px;align-items:center;width:100%}.g1c{width:min(100%,460px);background:#fff;border:4px solid #33305A;border-radius:22px;box-shadow:0 6px 0 #33305A;padding:15px;text-align:center}.g1p{font-size:21px;font-weight:900;line-height:1.4}.g1big{font-size:42px;font-weight:900;margin:8px}.g1r{display:flex;gap:9px;flex-wrap:wrap;justify-content:center}.g1b{min-height:52px;padding:8px 14px;border:3px solid #33305A;border-radius:16px;background:#fff;color:#33305A;font:800 20px inherit;box-shadow:0 4px 0 #33305A;cursor:pointer}.g1b:active{transform:translateY(3px);box-shadow:0 1px 0 #33305A}.g1b.bad{animation:g1shake .35s;border-color:#E8483F}.g1b.good{background:#9BE28C;border-color:#3E7D38}.g1grid{display:grid;gap:8px;width:min(100%,420px);direction:ltr}.g1sq{border:0;min-height:58px;font-size:30px;cursor:pointer}.g1light{background:#FFF6E5}.g1dark{background:#7DD7EA}.g1sel{outline:5px solid #FFD34D;outline-offset:-5px}.g1move{box-shadow:inset 0 0 0 5px #7ED957}@keyframes g1shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}';document.head.appendChild(s)}
const B=(id,title,category,icon,description,col)=>({id,title,category,icon,description,col,maxLevels:8,currentLevel:1});
const win=(g,msg)=>{clearTimeout(g.timeoutId);g.timeoutId=setTimeout(()=>FunWorld.ui.showVictoryModal(g.id,g.currentLevel,3,msg),300)};
const bad=b=>{FunWorld.sounds.wrong();if(b){b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),350)}};
const good=b=>{FunWorld.sounds.correct();if(b)b.classList.add('good')};
const hint=(c,sel)=>{const b=c&&c.querySelector(sel);if(b){b.style.borderColor='#FFC93C';setTimeout(()=>b.style.borderColor='',1300)}};

/* 1 Math Factory */
const math=Object.assign(B('fw_math_factory','مصنع الأرقام','math','🏭','حلّ المسألة وشغّل الآلة','#FF6B6B'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();let max=l<3?10:l<5?20:l<7?50:100,ops=l<3?['+']:l<5?['+','−']:['+','−','×'];this.op=P(ops);this.a=R(max)+1;this.b=R(Math.max(2,max/2))+1;if(this.op==='−'&&this.b>this.a)[this.a,this.b]=[this.b,this.a];if(this.op==='×'){this.a=R(l<7?9:12)+1;this.b=R(l<7?6:9)+1}this.answer=this.op==='+'?this.a+this.b:this.op==='−'?this.a-this.b:this.a*this.b;let o=S([this.answer,this.answer+P([-3,-2,2,3]),this.answer+P([-5,5]),Math.max(0,this.answer+P([-7,7]))].filter((x,i,a)=>a.indexOf(x)===i));c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">أكمل طلب المصنع</div><div class="g1big">'+this.a+' '+this.op+' '+this.b+' = ؟</div><div>اختر الإجابة الصحيحة</div></div><div class="g1r">'+o.map(x=>'<button class="g1b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g1b');if(!b)return;+b.dataset.v===this.answer?(good(b),win(this,'شغّلت المصنع بالحساب الصحيح!')):bad(b)}} ,
provideHint(){hint(this.c,'.g1b[data-v="'+this.answer+'"]')},stop(){clearTimeout(this.timeoutId)}
});

/* 2 Letter Catcher */
const letters='أبتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
const letter=Object.assign(B('fw_letter_catcher','صيّاد الحروف','language','🔤','اصطد الحرف المطلوب','#FFD34D'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.stop();this.target=P(letters);let n=l<3?4:l<5?6:l<7?8:10,o=S([this.target,...S(letters.filter(x=>x!==this.target)).slice(0,n-1)]);c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">التقط هذا الحرف</div><div class="g1big">'+this.target+'</div></div><div class="g1r">'+o.map(x=>'<button class="g1b" data-v="'+x+'">'+x+'</button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g1b');if(!b)return;b.dataset.v===this.target?(good(b),win(this,'أمسكت الحرف الصحيح!')):bad(b)}} ,
provideHint(){hint(this.c,'.g1b[data-v="'+this.target+'"]')},stop(){clearTimeout(this.timeoutId)}
});

/* 3 Shape Builder */
const shapes=[['دائرة','<circle cx="50" cy="50" r="32" fill="#FF6B6B"/>'],['مربع','<rect x="18" y="18" width="64" height="64" rx="8" fill="#45C4B0"/>'],['مثلث','<path d="M50 12L90 86H10Z" fill="#FFD34D"/>'],['نجمة','<path d="M50 8l11 29 31 1-24 18 9 30-27-17-27 17 9-30-24-18 31-1z" fill="#9B7BFF"/>']];
const shape=Object.assign(B('fw_shape_builder','بنّاء الأشكال','brain','🔷','طابق الشكل المطلوب','#45C4B0'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.target=shapes[(l-1)%4];let n=l<3?2:l<5?3:4,o=S([this.target,...S(shapes.filter(x=>x!==this.target)).slice(0,n-1)]);c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">ابنِ نسخة من</div><svg width="100" height="100" viewBox="0 0 100 100">'+this.target[1]+'</svg></div><div class="g1r">'+o.map((x,i)=>'<button class="g1b" data-i="'+i+'"><svg width="72" height="72" viewBox="0 0 100 100">'+x[1]+'</svg></button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g1b');if(!b)return;o[+b.dataset.i]===this.target?(good(b),win(this,'بنيت الشكل المطابق!')):bad(b)}} ,
provideHint(){hint(this.c,'.g1b')},stop(){clearTimeout(this.timeoutId)}
});

/* 4 Spot Difference */
const spot=Object.assign(B('fw_spot_difference','عين النسر','puzzles','🦅','اعثر على الاختلاف الوحيد','#FF8FB1'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.n=l<3?3:l<5?4:l<7?5:6;let total=this.n*this.n;this.diff=R(total);let icons=['🍎','⭐','🟦','🌸','🐟','🍋','🚀','🎈'],a=Array.from({length:total},()=>P(icons)),b=a.slice();b[this.diff]=b[this.diff]==='⭐'?'🌙':'⭐';const board=x=>x.map((v,i)=>'<button class="g1sq '+(i%2?'g1dark':'g1light')+'" data-i="'+i+'">'+v+'</button>').join('');c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">أين الاختلاف؟</div><div>قارن اللوحتين</div></div><div class="g1r"><div class="g1grid" style="grid-template-columns:repeat('+this.n+',1fr)">'+board(a)+'</div><b style="font-size:30px">↔</b><div class="g1grid" style="grid-template-columns:repeat('+this.n+',1fr)">'+board(b)+'</div></div></div>';c.onclick=e=>{let x=e.target.closest('.g1sq');if(!x)return;+x.dataset.i===this.diff?(good(x),win(this,'عينك اكتشفت الاختلاف!')):bad(x)}} ,
provideHint(){this.c.querySelectorAll('.g1sq')[this.diff]?.classList.add('g1sel')},stop(){clearTimeout(this.timeoutId)}
});

/* 5 Color Detective */
const colors=[['أحمر','#FF6B6B'],['أصفر','#FFD34D'],['تركوازي','#45C4B0'],['سماوي','#58C9E8'],['بنفسجي','#9B7BFF'],['وردي','#FF8FB1'],['أخضر','#7ED957'],['برتقالي','#FF9F43']];
const color=Object.assign(B('fw_color_detective','محقّق الألوان','brain','🎨','طابق الاسم مع اللون','#9B7BFF'),{
startLevel(l,c){this.currentLevel=l;this.c=c;let n=l<3?3:l<5?4:l<7?6:8;this.target=P(colors.slice(0,n));let o=S([this.target,...S(colors.filter(x=>x!==this.target)).slice(0,n-1)]);c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">ابحث عن اللون</div><div class="g1big" style="font-size:30px">'+this.target[0]+'</div></div><div class="g1r">'+o.map((x,i)=>'<button class="g1b" data-i="'+i+'" style="width:78px;height:78px;background:'+x[1]+'" aria-label="'+x[0]+'"></button>').join('')+'</div></div>';c.onclick=e=>{let b=e.target.closest('.g1b');if(!b)return;o[+b.dataset.i]===this.target?(good(b),win(this,'حددت اللون بدقة!')):bad(b)}} ,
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
const check=Object.assign(B('fw_royal_checkers','الداما الملكية','board','♛','حرّك القطع واقفز فوق الخصم','#7ED957'),{
startLevel(l,c){this.currentLevel=l;this.c=c;this.n=l>=7?8:6;this.stop();this.reset();this.draw()},reset(){let n=this.n,r=l=>l;this.board=Array.from({length:n},()=>Array(n).fill(null));let rows=this.currentLevel>=5?2:1;for(let y=0;y<rows;y++)for(let x=0;x<n;x++)if((x+y)%2)this.board[y][x]='b';for(let y=n-rows;y<n;y++)for(let x=0;x<n;x++)if((x+y)%2)this.board[y][x]='w';this.sel=null;this.over=false},moves(r,c){let p=this.board[r][c],d=p==='w'?[[-1,-1],[-1,1]]:[[1,-1],[1,1]],o=[];for(let [dr,dc] of d){let y=r+dr,x=c+dc;if(y>=0&&y<this.n&&x>=0&&x<this.n&&!this.board[y][x])o.push({r:y,c:x});else if(y>=0&&y<this.n&&x>=0&&x<this.n&&this.board[y][x]&&this.board[y][x]!==p){let yy=y+dr,xx=x+dc;if(yy>=0&&yy<this.n&&xx>=0&&xx<this.n&&!this.board[yy][xx])o.push({r:yy,c:xx,j:[y,x]})}}return o},draw(){let n=this.n;c.innerHTML='<div class="g1"><div class="g1c"><div class="g1p">'+(n===8?'لوحة 8×8':'لوحة 6×6')+'</div><div id="rcs">دورك — الأبيض</div></div><div id="rc" class="g1grid" style="grid-template-columns:repeat('+n+',1fr);width:min(92vw,420px);border:4px solid #33305A;border-radius:14px;overflow:hidden"></div></div>';let q=c.querySelector('#rc');for(let r=0;r<n;r++)for(let x=0;x<n;x++){let b=document.createElement('button');b.className='g1sq '+((r+x)%2?'g1dark':'g1light');b.dataset.r=r;b.dataset.c=x;b.textContent=this.board[r][x]==='w'?'⚪':this.board[r][x]==='b'?'⚫':'';q.appendChild(b)}q.onclick=e=>{let b=e.target.closest('.g1sq');if(b&&!this.over)this.click(+b.dataset.r,+b.dataset.c)}},click(r,c){let p=this.board[r][c];if(this.sel){let m=this.moves(this.sel.r,this.sel.c).find(x=>x.r===r&&x.c===c);if(m){this.board[r][c]=this.board[this.sel.r][this.sel.c];this.board[this.sel.r][this.sel.c]=null;if(m.j)this.board[m.j[0]][m.j[1]]=null;this.sel=null;this.draw();if(!this.board.flat().includes('b')){this.over=true;win(this,'حاصرت كل قطع الخصم!')}else setTimeout(()=>this.ai(),280);return}}if(p==='w'){this.sel={r,c};this.draw();this.c.querySelectorAll('.g1sq')[r*this.n+c].classList.add('g1sel');this.moves(r,c).forEach(m=>this.c.querySelectorAll('.g1sq')[m.r*this.n+m.c].classList.add('g1move'))}},ai(){if(this.over)return;let ms=[];for(let r=0;r<this.n;r++)for(let c=0;c<this.n;c++)if(this.board[r][c]==='b')this.moves(r,c).forEach(m=>ms.push({f:{r,c},...m}));if(!ms.length){this.over=true;win(this,'أغلقت كل طرق الخصم!');return}let m=P(ms.filter(x=>x.j).length?ms.filter(x=>x.j):ms);this.board[m.r][m.c]='b';this.board[m.f.r][m.f.c]=null;if(m.j)this.board[m.j[0]][m.j[1]]=null;this.draw()},provideHint(){for(let r=0;r<this.n;r++)for(let c=0;c<this.n;c++)if(this.board[r][c]==='w'&&this.moves(r,c)[0]){let m=this.moves(r,c)[0],b=this.c.querySelectorAll('.g1sq')[m.r*this.n+m.c];b.style.outline='5px solid #FFC93C';return}},stop(){this.over=true;clearTimeout(this.timeoutId)}
});

[math,letter,shape,spot,color,world,cycle,check].forEach(g=>FunWorld.registry.register(g));
console.log('FunWorld G1: 8 original activities registered');
})();