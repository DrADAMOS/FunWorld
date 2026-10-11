/* Eight additional offline FunWorld activities. */
(function () {
'use strict';
if (!window.FunWorld || !FunWorld.registry) return;
const F = window.FunWorld;
const en = () => !!(window.FunWorldI18n && window.FunWorldI18n.language === 'en');
const L = (ar, eng) => en() ? eng : ar;
const mix = a => a.slice().sort(() => Math.random() - 0.5);
function game(id,title,category,icon,description,col) {
  return {id,title,category,icon,description,col,maxLevels:8,currentLevel:1,_token:0,
    stop(){clearTimeout(this._timer);this._token++;},provideHint(){}};
}
function win(g,msg) {
  const token=g._token; clearTimeout(g._timer);
  g._timer=setTimeout(()=>{if(token===g._token)F.ui.showVictoryModal(g.id,g.currentLevel,3,msg);},120);
}
function feedback(ok,el) {
  (ok?F.sounds.correct:F.sounds.wrong).call(F.sounds);
  if(F.ui.recordAnswer)F.ui.recordAnswer(!!ok);
  if(el){el.style.outline=ok?'4px solid #69B85B':'4px solid #E8483F';setTimeout(()=>el.style.outline='',350);}
}
function shell(title,desc,body) {
  return '<div class="g4"><div class="g4c"><div class="g4p">'+title+'</div><p>'+desc+'</p>'+body+'</div></div>';
}
/* Mancala / Kalah */
const mancala=Object.assign(game('fw_mancala','المنقلة','board','🫘','لعبة المنقلة الاستراتيجية ضد الحاسوب','#45C4B0'),{
  startLevel(l,c){this.stop();this.currentLevel=l;this.c=c;this.state={p:[4,4,4,4,4,4,0,4,4,4,4,4,4,0],turn:0,over:false};this.render();},
  legal(s,side){const first=side===0?0:7;return Array.from({length:6},(_,i)=>first+i).filter(i=>s.p[i]>0);},
  move(s,pit){
    const n={p:s.p.slice(),turn:s.turn,over:s.over};
    if(n.over||!this.legal(n,n.turn).includes(pit))return null;
    let stones=n.p[pit],i=pit;n.p[pit]=0;
    while(stones>0){i=(i+1)%14;if((n.turn===0&&i===13)||(n.turn===1&&i===6))continue;n.p[i]++;stones--;}
    const own=n.turn===0?(i>=0&&i<=5):(i>=7&&i<=12);
    if(own&&n.p[i]===1&&n.p[12-i]>0){const store=n.turn===0?6:13;n.p[store]+=n.p[12-i]+1;n.p[12-i]=0;n.p[i]=0;}
    const extra=i===(n.turn===0?6:13);
    if(!this.legal(n,0).length||!this.legal(n,1).length){
      for(let j=0;j<6;j++){n.p[6]+=n.p[j];n.p[j]=0;}
      for(let j=7;j<13;j++){n.p[13]+=n.p[j];n.p[j]=0;}
      n.over=true;
    } else if(!extra)n.turn=1-n.turn;
    return {state:n,extra};
  },
  render(){
    const s=this.state,p=s.p;
    const pit=i=>'<button class="g4b" data-pit="'+i+'" '+(s.over||s.turn!==0||p[i]===0?'disabled':'')+' style="min-width:38px;padding:5px">'+p[i]+'<small style="display:block">'+(i+1)+'</small></button>';
    this.c.innerHTML=shell(L('المنقلة','Mancala'),L('اجمع أكبر عدد من الحصى في مخزنك.','Collect the most stones in your store.'),
      '<div style="display:grid;grid-template-columns:45px 1fr 45px;gap:4px;direction:ltr"><b>'+p[13]+' CPU</b><div class="g4r">'+[12,11,10,9,8,7].map(pit).join('')+'<br>'+[0,1,2,3,4,5].map(pit).join('')+'</div><b>'+p[6]+' YOU</b></div><p class="g4p">'+(s.over?(p[6]>p[13]?L('فزت!','You win!'):L('انتهت اللعبة','Game over')):(s.turn===0?L('دورك','Your turn'):L('دور الحاسوب','Computer turn')))+'</p>'+(s.over?'<button class="g4b" data-restart>'+L('إعادة','Restart')+'</button>':''));
    this.c.querySelectorAll('[data-pit]').forEach(b=>b.onclick=()=>{
      const r=this.move(this.state,+b.dataset.pit);if(!r)return;
      this.state=r.state;F.sounds.tap();this.render();
      if(this.state.over){this.finish();return;}
      if(this.state.turn===1)this.aiMove();
    });
    const restart=this.c.querySelector('[data-restart]');
    if(restart)restart.onclick=()=>this.startLevel(this.currentLevel,this.c);
  },
  finish(){
    const won=this.state.p[6]>this.state.p[13];
    const msg=won?L('فزت في المنقلة!','You won Mancala!'):L('انتهت الجولة. حاول مجدداً.','Round over. Try again.');
    if(F.ui.recordAnswer)F.ui.recordAnswer(!!won);
    const token=this._token;clearTimeout(this._timer);
    this._timer=setTimeout(()=>{if(token===this._token)F.ui.showVictoryModal(this.id,this.currentLevel,won?3:0,msg);},120);
  },
  aiMove(){
    const moves=this.legal(this.state,1);if(!moves.length)return;
    let chosen=moves[Math.floor(Math.random()*moves.length)];
    if(this.currentLevel>=2){
      const depth=this.currentLevel<=3?1:this.currentLevel<=5?2:this.currentLevel<=7?3:4;
      const evaluate=s=>{
        const cpu=s.p[13],player=s.p[6];
        const cpuSeeds=s.p.slice(7,13).reduce((a,b)=>a+b,0);
        const playerSeeds=s.p.slice(0,6).reduce((a,b)=>a+b,0);
        return (cpu-player)*5+cpuSeeds-playerSeeds;
      };
      const search=(state,remaining,alpha,beta)=>{
        if(state.over||remaining===0)return evaluate(state);
        const side=state.turn,options=this.legal(state,side);
        if(!options.length)return evaluate(state);
        let best=side===1?-Infinity:Infinity;
        for(const pit of options){
          const next=this.move(state,pit);if(!next)continue;
          const value=search(next.state,remaining-1,alpha,beta);
          if(side===1){best=Math.max(best,value);alpha=Math.max(alpha,best);}
          else{best=Math.min(best,value);beta=Math.min(beta,best);}
          if(beta<=alpha)break;
        }
        return best;
      };
      let best=-Infinity;const ranked=mix(moves);
      for(const pit of ranked){
        const next=this.move(this.state,pit);if(!next)continue;
        const value=search(next.state,depth-1,-Infinity,Infinity);
        if(value>best){best=value;chosen=pit;}
      }
    }
    this._timer=setTimeout(()=>{if(this.state.over||this.state.turn!==1)return;const r=this.move(this.state,chosen);if(!r)return;this.state=r.state;this.render();if(this.state.over)this.finish();else if(this.state.turn===1)this.aiMove();},300);
  },
  provideHint(){const b=this.c.querySelector('[data-pit]');if(b){b.style.outline='4px solid #FFD34D';setTimeout(()=>b.style.outline='',700);}}
});
/* Letter tracing with pointer/touch input */
const tracing=Object.assign(game('fw_letter_tracing','تتبّع الحروف','language','✍️','تتبّع الحرف بإصبعك','#FF8FB1'),{
  startLevel(l,c){
    this.stop();this.currentLevel=l;this.c=c;
    const letters=en()?'ABCDEFGH':'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';this.letter=letters[(l-1)%letters.length];
    c.innerHTML=shell(L('تتبّع الحرف بإصبعك','Trace the letter'),L('ارسم فوق الحرف ثم اضغط تحقق.','Trace the letter, then check.'),
      '<div style="position:relative;max-width:300px;margin:auto"><canvas data-guide width="300" height="220" style="width:100%;background:#fff;border:2px solid #ddd;border-radius:12px;touch-action:none"></canvas><canvas data-draw width="300" height="220" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none"></canvas></div><div class="g4r"><button class="g4b" data-clear>'+L('مسح','Clear')+'</button><button class="g4b" data-check>'+L('تحقق','Check')+'</button></div><p class="g4p" data-msg></p>');
    const guide=c.querySelector('[data-guide]'),draw=c.querySelector('[data-draw]');
    const ctx=guide.getContext('2d'),dc=draw.getContext('2d');
    ctx.font='bold 170px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#E1E4ED';ctx.fillText(this.letter,150,110);
    dc.strokeStyle='#45C4B0';dc.lineWidth=12;dc.lineCap='round';dc.lineJoin='round';this.ink=false;this.drawLength=0;let down=false,lastPoint=null;
    const point=e=>{const r=draw.getBoundingClientRect();return [(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*220/r.height];};
    draw.onpointerdown=e=>{down=true;draw.setPointerCapture(e.pointerId);const p=point(e);lastPoint=p;dc.beginPath();dc.moveTo(p[0],p[1]);};
    draw.onpointermove=e=>{if(!down)return;const p=point(e);this.drawLength+=Math.hypot(p[0]-lastPoint[0],p[1]-lastPoint[1]);lastPoint=p;this.ink=true;dc.lineTo(p[0],p[1]);dc.stroke();};
    draw.onpointerup=draw.onpointercancel=()=>{down=false;lastPoint=null;};
    c.querySelector('[data-clear]').onclick=()=>{dc.clearRect(0,0,300,220);this.ink=false;this.drawLength=0;c.querySelector('[data-msg]').textContent='';};
    c.querySelector('[data-check]').onclick=()=>{
      const minimumLength=35+(this.currentLevel-1)*8;
      if(!this.ink||this.drawLength<minimumLength){c.querySelector('[data-msg]').textContent=L('تتبّع جزءاً أطول من الحرف ثم تحقق.','Trace a longer part of the letter, then check.');feedback(false,c.querySelector('[data-check]'));return;}
      feedback(true,c.querySelector('[data-check]'));c.querySelector('[data-msg]').textContent=L('أحسنت!','Well done!');win(this,L('أحسنت!','Well done!'));
    };
  },
  provideHint(){const g=this.c.querySelector('[data-guide]');if(g)g.style.outline='4px solid #FFD34D';}
});
/* Color-by-number */
const color=Object.assign(game('fw_color_by_number','التلوين بالأرقام','creative','🖍️','لوّن المناطق حسب أرقامها','#9B7BFF'),{
  startLevel(l,c){
    this.stop();this.currentLevel=l;this.c=c;this.done=new Set();
    const colors=['#FF6B6B','#FFD34D','#45C4B0','#7B9EFF','#B993E6','#FF9F43'];
    const count=Math.min(8,2+l);
    this.palette=colors.slice(0,Math.min(6,2+Math.floor((l-1)/2)));
    const regions=Array.from({length:count},(_,i)=>{
      const col=i%3,row=Math.floor(i/3),x=38+col*72,y=38+row*58;
      return '<g data-region="'+(i+1)+'"><circle cx="'+x+'" cy="'+y+'" r="'+(l>=6?22:25)+'" fill="white" stroke="#33305A" stroke-width="3"/><text pointer-events="none" x="'+x+'" y="'+(y+7)+'" text-anchor="middle" font-size="20">'+((i%this.palette.length)+1)+'</text></g>';
    }).join('');
    c.innerHTML=shell(L('التلوين بالأرقام','Color by number'),L('اختر رقم اللون ثم لوّن المناطق المطابقة.','Choose a color number, then fill the matching regions.'),
      '<p class="g4p">'+L('المستوى','Level')+' '+l+' · '+L('ألوان','colors')+': '+this.palette.length+'</p><div class="g4r">'+this.palette.map((p,i)=>'<button class="g4b" data-color="'+(i+1)+'" style="background:'+p+'">'+(i+1)+'</button>').join('')+'</div><svg viewBox="0 0 220 220" style="width:100%;max-width:300px;background:white;border:3px solid #33305A;border-radius:12px">'+regions+'</svg><p data-progress class="g4p">0 / '+count+'</p>');
    let selected=1;c.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{selected=+b.dataset.color;});
    c.querySelectorAll('[data-region]').forEach(r=>r.onclick=()=>{
      const n=+r.dataset.region,required=((n-1)%this.palette.length)+1;
      if(required!==selected){feedback(false,r);return;}
      const shape=r.querySelector('circle');shape.setAttribute('fill',this.palette[required-1]);
      if(!this.done.has(r)){this.done.add(r);feedback(true,shape);}
      c.querySelector('[data-progress]').textContent=this.done.size+' / '+count;
      if(this.done.size===count)win(this,L('أكملت التلوين!','Coloring complete!'));
    });
  },
  provideHint(){const r=this.c.querySelector('[data-region]');if(r)r.style.outline='4px solid #FFD34D';}
});
/* Human body organ/function matching */
const body=Object.assign(game('fw_human_body','جسم الإنسان','science','🫀','طابق أجزاء الجسم مع وظائفها','#58C9E8'),{
  qs:[['القلب','heart','يضخ الدم','Pumps blood','❤️'],['الرئتان','lungs','تساعدان على التنفس','Help us breathe','🫁'],['الدماغ','brain','يتحكم بالتفكير','Controls thinking','🧠'],['المعدة','stomach','تهضم الطعام','Digests food','🫃'],['العينان','eyes','تساعدان على الرؤية','Help us see','👀'],['الأذنان','ears','تساعدان على السمع','Help us hear','👂'],['العظام','bones','تدعم الجسم','Support the body','🦴'],['العضلات','muscles','تحرك الجسم','Move the body','💪']],
  startLevel(l,c){
    this.stop();this.currentLevel=l;this.c=c;
    const q=this.qs[(l-1)%this.qs.length];
    const optionCount=Math.min(this.qs.length,2+Math.floor((l-1)*6/7));
    const opts=mix([q,...mix(this.qs.filter(x=>x!==q)).slice(0,optionCount-1)]);
    c.innerHTML=shell(L('جسم الإنسان','Human body'),L(q[2],q[3]),'<p class="g4p">'+L('المستوى','Level')+' '+l+' · '+L('عدد الخيارات','Options')+': '+opts.length+'</p><div class="g4r">'+opts.map(x=>'<button class="g4b" data-answer="'+(en()?x[1]:x[0])+'">'+x[4]+' '+(en()?x[1]:x[0])+'</button>').join('')+'</div>');
    c.onclick=e=>{const b=e.target.closest('[data-answer]');if(!b)return;const ok=b.dataset.answer===(en()?q[1]:q[0]);feedback(ok,b);if(ok)win(this,L('إجابة صحيحة!','Correct!'));};
  },
  provideHint(){const b=this.c.querySelector('[data-answer]');if(b)b.style.outline='4px solid #FFD34D';}
});
/* Tower of Hanoi */
const hanoi=Object.assign(game('fw_tower_of_hanoi','برج هانوي','logic','🗼','انقل الأقراص إلى العمود الثالث من دون وضع الكبير فوق الصغير','#FF9F43'),{
  startLevel(l,c){this.stop();this.currentLevel=l;this.c=c;this.n=Math.min(8,l+2);this.pegs=[Array.from({length:this.n},(_,i)=>this.n-i),[],[]];this.moves=0;this.selected=-1;this.render();},
  render(){
    const colors=['#FF6B6B','#FFD34D','#45C4B0','#7B9EFF','#B993E6','#FF9F43'];
    this.c.innerHTML=shell(L('برج هانوي','Tower of Hanoi'),L('انقل كل الأقراص إلى العمود 3. لا تضع الكبير فوق الصغير.','Move every disk to peg 3. Never place a larger disk on a smaller one.'),
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;direction:ltr">'+this.pegs.map((p,i)=>'<button class="g4b" data-peg="'+i+'" style="position:relative;overflow:hidden;width:100%;min-height:180px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;background:'+(this.selected===i?'#FFF1B8':'white')+'"><span style="height:115px;width:4px;background:#aaa;position:absolute"></span>'+p.map(d=>'<span style="z-index:1;height:16px;width:'+(25+d*18)+'px;max-width:95%;background:'+colors[(d-1)%6]+';border:2px solid #33305A;border-radius:7px"></span>').join('')+'<b>'+(i+1)+'</b></button>').join('')+'</div><p class="g4p">'+L('الحركات','Moves')+': '+this.moves+'</p><button class="g4b" data-reset>'+L('إعادة','Reset')+'</button>');
    this.c.querySelectorAll('[data-peg]').forEach(b=>b.onclick=()=>this.tap(+b.dataset.peg));
    this.c.querySelector('[data-reset]').onclick=()=>this.startLevel(this.currentLevel,this.c);
  },
  tap(i){
    if(this.selected<0){if(this.pegs[i].length){this.selected=i;this.render();}return;}
    if(i===this.selected){this.selected=-1;this.render();return;}
    const from=this.pegs[this.selected],to=this.pegs[i],disk=from[from.length-1],top=to[to.length-1];
    if(top!==undefined&&top<disk){feedback(false,null);return;}
    to.push(from.pop());this.moves++;this.selected=-1;F.sounds.tap();this.render();
    if(this.pegs[2].length===this.n){feedback(true,null);win(this,L('أحسنت!','Well done!'));}
  },
  provideHint(){const p=this.c.querySelector('[data-peg="0"]');if(p)p.style.outline='4px solid #FFD34D';}
});

/* Shape Match: identify the target shape among progressively similar choices. */
const shapeMatch=Object.assign(game('fw_shape_match','مطابقة الأشكال','logic','🔷','اختر الشكل المطابق للنموذج','#7B9EFF'),{
  startLevel(l,c){
    this.stop();this.currentLevel=l;this.c=c;
    const pool=['●','■','▲','◆','⬟','⬢','★','♥'];
    const target=pool[(l-1)%pool.length],count=Math.min(6,2+Math.ceil(l*0.6));
    const opts=mix([target,...mix(pool.filter(x=>x!==target)).slice(0,count-1)]);
    c.innerHTML=shell(L('مطابقة الأشكال','Shape Match'),L('اختر الشكل المطابق للنموذج.','Choose the shape matching the target.'),'<div style="font-size:68px;text-align:center;padding:8px">'+target+'</div><div class="g4r">'+opts.map(x=>'<button class="g4b" data-shape="'+x+'" style="font-size:28px;min-width:70px">'+x+'</button>').join('')+'</div><p class="g4p">'+L('الخيارات','Choices')+': '+opts.length+'</p>');
    c.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>{const ok=b.dataset.shape===target;feedback(ok,b);if(ok)win(this,L('أحسنت!','Correct!'));});
  },
  provideHint(){const b=this.c.querySelector('[data-shape]');if(b)b.style.outline='4px solid #FFD34D';}
});
/* Number Sequence: infer the next value in an increasingly complex sequence. */
const numberSequence=Object.assign(game('fw_number_sequence','تسلسل الأرقام','math','🔢','اكتشف العدد التالي في التسلسل','#45C4B0'),{
  startLevel(l,c){
    this.stop();this.currentLevel=l;this.c=c;
    const step=l<=2?2:l<=4?3:l<=6?5:7, multiplier=l<=4?1:l<=6?2:3, start=l*2;
    const seq=[start,start+step*multiplier,start+2*step*multiplier],answer=start+3*step*multiplier;
    const options=mix([answer,answer+step,Math.max(0,answer-step),answer+step*2]);
    c.innerHTML=shell(L('تسلسل الأرقام','Number Sequence'),L('ما العدد الذي يأتي بعد ذلك؟','What number comes next?'),'<div style="font-size:25px;text-align:center;padding:18px">'+seq.join(' · ')+' · ?</div><div class="g4r">'+options.map(n=>'<button class="g4b" data-n="'+n+'">'+n+'</button>').join('')+'</div>');
    c.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const ok=+b.dataset.n===answer;feedback(ok,b);if(ok)win(this,L('إجابة صحيحة!','Correct!'));});
  },
  provideHint(){const b=this.c.querySelector('[data-n]');if(b)b.style.outline='4px solid #FFD34D';}
});
/* Word Scramble: choose the correctly ordered word from scrambled letters. */
const wordScramble=Object.assign(game('fw_word_scramble','ترتيب الحروف','language','🔤','رتّب الحروف لتكوين الكلمة الصحيحة','#B993E6'),{
  startLevel(l,c){
    this.stop();this.currentLevel=l;this.c=c;
    const ar=['باب','قمر','كتاب','مدرسة','حديقة','سيارة','فراشة','مكتبة'];
    const enWords=['CAT','BOOK','TREE','APPLE','PLANET','GARDEN','LIBRARY','JOURNEY'];
    const word=(en()?enWords:ar)[(l-1)%8];
    let chars=Array.from(word),scrambled=chars.slice();
    if(scrambled.length>1){for(let tries=0;tries<8&&scrambled.join('')===word;tries++)scrambled=mix(chars); }
    const letters=scrambled.join(' · ');
    const pool=en()?enWords:ar,opts=mix([word,...mix(pool.filter(x=>x!==word)).slice(0,Math.min(5,l+1))]);
    c.innerHTML=shell(L('ترتيب الحروف','Word Scramble'),L('اختر الكلمة الصحيحة من الحروف المبعثرة.','Choose the correct word from the scrambled letters.'),'<div style="font-size:28px;text-align:center;padding:18px">'+letters+'</div><div class="g4r">'+opts.map(x=>'<button class="g4b" data-word="'+x+'">'+x+'</button>').join('')+'</div>');
    c.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{const ok=b.dataset.word===word;feedback(ok,b);if(ok)win(this,L('كلمة صحيحة!','Correct word!'));});
  },
  provideHint(){const b=this.c.querySelector('[data-word]');if(b)b.style.outline='4px solid #FFD34D';}
});

[ mancala,tracing,color,body,hanoi,shapeMatch,numberSequence,wordScramble ].forEach(g=>F.registry.register(g));
console.log('FunWorld New Games: 8 activities registered');
})();