'use strict';
(function(){
  /* FunWorld Backgammon — local 2-player board game */
  const ID='backgammon', STORAGE='funworld_backgammon_v1';
  const available=()=>!window.FunWorldAge||FunWorldAge.isActivityAvailable(ID);
  const profileId=()=>window.FunWorldAge?FunWorldAge.getProfile().id:'school';
  const checkerCount=()=>state.checkerCount||15;
  const signal=name=>{if(typeof window.dispatchEvent==='function'&&typeof Event==='function')window.dispatchEvent(new Event(name))};
  let activeProfile=null,active=false;

  const STYLE=`
    body.fw-backgammon-active{height:auto;min-height:100%}
    body.fw-backgammon-active main{max-width:820px}
    body.fw-backgammon-active #guide{display:none}
    body.fw-backgammon-active #hudTitle{min-width:0;max-width:20vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px;padding:3px 10px}
    #backgammon .levelbar:empty{display:none}
    #backgammon .bg-wrap{width:100%;max-width:760px;min-width:0;margin:auto}
    #backgammon .bg-top{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}
    #backgammon .bg-btn{border:3px solid #33305A;border-radius:14px;background:#fff;padding:9px 14px;font:inherit;font-size:15px;font-weight:800;min-height:44px;cursor:pointer;box-shadow:0 3px 0 #33305A}
    #backgammon .bg-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #33305A}
    #backgammon .bg-btn:disabled{opacity:.55;cursor:default}
    #backgammon .bg-status{font-weight:900;text-align:center;min-height:28px;overflow-wrap:anywhere}
    #backgammon .bg-hint{font-size:13px;opacity:.9;margin:4px 0 9px}
    #backgammon .bg-direction{text-align:center;font-size:12px;font-weight:800;margin:5px 0}
    #backgammon .bg-dice{font-size:25px;min-width:90px;text-align:center;direction:ltr}
    #backgammon .bg-board-labels{direction:ltr;display:grid;grid-template-columns:minmax(0,1fr) 30px minmax(0,1fr);gap:4px;text-align:center;font-size:12px;font-weight:800;margin:8px 0;align-items:center}
    #backgammon .bg-board-labels>span:last-child{grid-column:3}
    #backgammon .bg-board{width:100%;direction:ltr;display:grid;grid-template-columns:minmax(0,1fr) 30px minmax(0,1fr);gap:4px;background:#9a633d;border:6px solid #4a2b1b;border-radius:18px;padding:6px;box-shadow:0 6px 0 #3a2115;touch-action:manipulation}
    #backgammon .bg-side{min-width:0;display:grid;grid-template-rows:1fr 1fr;gap:10px;background:#c9905d;padding:0}
    #backgammon .bg-half{min-width:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;background:#c9905d;padding:0}
    #backgammon .bg-point{position:relative;min-width:0;width:100%;touch-action:manipulation;height:clamp(100px,28vw,190px);display:block;cursor:pointer;overflow:visible;border:0;padding:0;border-radius:4px;background:transparent;color:#24180f;font:inherit}
    #backgammon .bg-point::before{content:'';position:absolute;inset:0 0 16px;clip-path:polygon(0 0,100% 0,50% 100%);background:#e3b88c;pointer-events:none}
    #backgammon .bg-point:nth-child(even)::before{background:#713f2b}
    #backgammon .bg-bottom .bg-point::before{inset:16px 0 0;clip-path:polygon(50% 0,100% 100%,0 100%)}
    #backgammon .bg-point.movable{box-shadow:inset 0 0 0 2px #347cda}
    #backgammon .bg-point.selected{outline:4px solid #FFD34D;outline-offset:-4px}
    #backgammon .bg-point.destination{outline:4px solid #55E39A;outline-offset:-4px;box-shadow:inset 0 0 0 3px #55E39A}
    #backgammon .bg-point.destination::after{content:'✓';position:absolute;top:45%;left:50%;transform:translate(-50%,-50%);font-size:22px;color:#123d26;text-shadow:0 0 3px #fff;font-weight:900;pointer-events:none}
    #backgammon .bg-point-number{position:absolute;bottom:0;left:0;right:0;font-size:11px;line-height:16px;font-weight:900;text-align:center;z-index:2}
    #backgammon .bg-bottom .bg-point-number{top:0;bottom:auto}
    #backgammon .bg-checkers{position:absolute;top:22px;left:0;right:0;display:flex;flex-direction:column;align-items:center;overflow:visible;pointer-events:none}
    #backgammon .bg-bottom .bg-checkers{top:auto;bottom:22px;flex-direction:column-reverse}
    #backgammon .bg-checker{display:block;width:88%;height:auto;aspect-ratio:1;flex:0 0 auto;border-radius:50%;border:2px solid #24180f;box-shadow:0 1px 2px #2228;font-size:0}
    #backgammon .bg-checker+.bg-checker{margin-top:-55%}
    #backgammon .bg-stack-many .bg-checker+.bg-checker{margin-top:-85%}
    #backgammon .bg-bottom .bg-checker+.bg-checker{margin-top:0;margin-bottom:-55%}
    #backgammon .bg-bottom .bg-stack-many .bg-checker+.bg-checker{margin-top:0;margin-bottom:-85%}
    #backgammon .bg-white{background:#fff6e5}
    #backgammon .bg-black{background:#292624;border-color:#100d0c}
    #backgammon .bg-count{position:absolute;top:2px;right:1px;font-size:11px;line-height:16px;font-weight:900;background:#fff6e5;border-radius:7px;padding:0 3px;z-index:3}
    #backgammon .bg-bottom .bg-count{top:auto;bottom:2px}
    #backgammon .bg-bar{min-width:0;background:#4d2e20;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;border-radius:7px;color:#fff6e5}
    #backgammon .bg-bar-label{font-size:10px;font-weight:900;max-width:100%;overflow-wrap:anywhere;text-align:center}
    #backgammon .bg-bar-stack{width:100%;display:flex;flex-direction:column;align-items:center;pointer-events:none}
    #backgammon .bg-bar-count{font-size:11px;font-weight:900;direction:ltr;white-space:nowrap}
    #backgammon .bg-off{display:flex;justify-content:center;font-weight:900;margin-top:12px;gap:12px;flex-wrap:wrap;font-size:14px}
    #backgammon .bg-off-btn{border:3px solid #33305A;border-radius:12px;background:#fff8d8;padding:7px 10px;font:inherit;font-size:14px;font-weight:800;min-height:44px;cursor:pointer;box-shadow:0 3px 0 #33305A}
    #backgammon .bg-off-btn.destination{outline:4px solid #55E39A;outline-offset:1px}
    #backgammon .bg-off-btn:disabled{opacity:.55;cursor:default}
    #backgammon .bg-point:focus-visible,#backgammon .bg-btn:focus-visible,#backgammon .bg-off-btn:focus-visible{outline:3px solid #347cda;outline-offset:2px}
    @media(max-width:520px){#backgammon .bg-board{grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr);gap:3px;padding:4px;border-width:5px}#backgammon .bg-checker{border-width:1.5px}#backgammon .bg-btn{font-size:14px;padding:8px 10px}}
  `;
  function installStyle(){
    if(document.getElementById('fw-backgammon-style'))return;
    const s=document.createElement('style');s.id='fw-backgammon-style';s.textContent=STYLE;document.head.appendChild(s);
  }

  const state={points:[],bar:{w:0,b:0},off:{w:0,b:0},turn:'w',dice:[],moves:[],selected:null,level:1,checkerCount:15,mode:'2p',aiDifficulty:2};
  function savedData(){
    try{const x=JSON.parse(localStorage.getItem(STORAGE)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch(e){return {}}
  }
  function validSave(x,count){
    if(!x||!Array.isArray(x.points)||x.points.length!==24||(x.checkerCount||15)!==count)return false;
    if(!x.points.every(p=>Array.isArray(p)&&p.length<=count&&p.every(c=>c==='w'||c==='b')&&p.every(c=>c===p[0])))return false;
    if(!x.bar||!x.off||!['w','b'].includes(x.turn))return false;
    for(const c of ['w','b']){
      if(!Number.isInteger(x.bar[c])||!Number.isInteger(x.off[c])||x.bar[c]<0||x.off[c]<0||x.bar[c]>count||x.off[c]>count)return false;
      const total=x.points.reduce((n,p)=>n+p.filter(v=>v===c).length,0)+x.bar[c]+x.off[c];
      if(total!==count)return false;
    }
    if(!Array.isArray(x.dice)||x.dice.length>4||!x.dice.every(d=>Number.isInteger(d)&&d>=1&&d<=6))return false;
    if(x.dice.length>2&&!x.dice.every(d=>d===x.dice[0]))return false;
    return true;
  }
  function save(){
    if(!activeProfile||!state.points.length)return;
    try{
      const data=savedData();
      const profiles=data.profiles&&typeof data.profiles==='object'&&!Array.isArray(data.profiles)?{...data.profiles}:{};
      if(data.points&&!profiles.teen)profiles.teen={...data,checkerCount:15};
      profiles[activeProfile]=JSON.parse(JSON.stringify(state));
      localStorage.setItem(STORAGE,JSON.stringify({profiles}));
    }catch(e){}
  }
  function load(){
    state.points=[];
    state.mode='2p';state.aiDifficulty=2;
    try{
      const data=savedData();
      const x=data.profiles?.[activeProfile]||(activeProfile==='teen'&&data.points?data:null);
      const count=activeProfile==='school'?7:15;
      if(validSave(x,count))Object.assign(state,{points:x.points.map(p=>[...p]),bar:{...x.bar},off:{...x.off},turn:x.turn,dice:[...x.dice],moves:[],selected:null,level:1,checkerCount:count,mode:x.mode==='ai'?'ai':'2p',aiDifficulty:[1,2,3].includes(x.aiDifficulty)?x.aiDifficulty:2});
    }catch(e){}
  }
  function reset(){
    if(!available())return;
    if(!activeProfile)activeProfile=profileId();
    state.checkerCount=activeProfile==='school'?7:15;
    state.points=Array.from({length:24},()=>[]);
    if(state.checkerCount===7){
      // Short race starts nearer home; the normal hit/bar/bear-off rules remain.
      state.points[11]=Array(2).fill('w');state.points[16]=Array(2).fill('w');state.points[18]=Array(3).fill('w');
      state.points[12]=Array(2).fill('b');state.points[7]=Array(2).fill('b');state.points[5]=Array(3).fill('b');
    }else{
      state.points[0]=Array(2).fill('w'); state.points[11]=Array(5).fill('w'); state.points[16]=Array(3).fill('w'); state.points[18]=Array(5).fill('w');
      state.points[23]=Array(2).fill('b'); state.points[12]=Array(5).fill('b'); state.points[7]=Array(3).fill('b'); state.points[5]=Array(5).fill('b');
    }
    state.bar={w:0,b:0};state.off={w:0,b:0};state.turn='w';state.dice=[];state.moves=[];state.selected=null;save();signal('funworld:backgammon-reset');
  }
  function roll(){
    if(!active||!available()||state.dice.length||state.off[state.turn]>=checkerCount())return;
    const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);
    state.dice=a===b?[a,a,a,a]:[a,b];
    state.moves=[];
    state.selected=null;
    normalizeTurn();
    save();
    render();
  }
  // Keep storage/engine indices stable: White increases 0 -> 23, Black decreases.
  // The view uses White's standard point numbers (24 - index), home lower-right.
  function pointNumber(i){return 24-i;}
  function homeRange(color){
    return color==='w' ? [18,19,20,21,22,23] : [0,1,2,3,4,5];
  }
  function allHome(color){
    if(state.bar[color]>0)return false;
    return state.points.every((p,i)=>!p.includes(color)||homeRange(color).includes(i));
  }
  function distance(color,from,to){return color==='w'?to-from:from-to}
  function destinationOpen(color,to){
    if(to<0||to>23)return false;
    const p=state.points[to];return p.length===0||p[0]===color||p.length===1;
  }
  function rawDestinations(from){
    const color=state.turn;
    if(state.bar[color]>0)return [];
    if(!state.points[from]?.includes(color))return [];
    const out=[];
    for(const d of [...new Set(state.dice)]){
      const to=color==='w'?from+d:from-d;
      if(to>=0&&to<=23){
        if(destinationOpen(color,to))out.push({to,d});
        continue;
      }

      // Bearing off is allowed only when every checker is in the home board.
      if(!allHome(color))continue;

      // Exact bear-off: the die matches the distance to the edge.
      const exactDistance=color==='w' ? 24-from : from+1;
      if(d===exactDistance){
        out.push({to:null,d});
        continue;
      }

      // Overshoot bear-off: only the furthest checker from the edge may
      // use a die larger than its exact distance, and only when there is
      // no checker on a higher point (for that player's direction).
      if(d>exactDistance){
        const occupied=(color==='w'?[18,19,20,21,22,23]:[0,1,2,3,4,5])
          .filter(i=>state.points[i]?.includes(color));
        if(!occupied.length)continue;
        const furthest=color==='w'?Math.min(...occupied):Math.max(...occupied);
        if(from===furthest)out.push({to:null,d});
      }
    }
    return out;
  }

  function hasAnyLegalMove(){
    const color=state.turn;
    if(state.off[color]>=checkerCount())return false;
    if(state.bar[color]>0)return barDestinations().length>0;
    return state.points.some((p,i)=>p.includes(color)&&legalDestinations(i).length>0);
  }

  // A rolled position with no legal move must end immediately. When only
  // one die can be played, the higher die has priority as in standard rules.
  function normalizeTurn(){
    const color=state.turn;
    if(state.off[color]>=checkerCount())return;
    if(!state.dice.length)return;
    if(!hasAnyLegalMove()){
      state.dice=[];state.selected=null;state.turn=color==='w'?'b':'w';
    }
  }
  function rawBarDestinations(){
    const color=state.turn, out=[];
    for(const d of [...new Set(state.dice)]){
      const to=color==='w'?d-1:24-d;
      if(destinationOpen(color,to))out.push({to,d});
    }
    return out;
  }
  // Choose only moves that consume the maximum possible dice; when only one
  // non-double die can be used, the higher die is compulsory.
  let optionsKey='',optionsCache=[];
  function turnOptions(){
    const key=JSON.stringify([state.points,state.bar,state.off,state.turn,state.dice,checkerCount()]);
    if(key===optionsKey)return optionsCache;
    const color=state.turn;
    function walk(){
      if(!state.dice.length||state.off[color]>=checkerCount())return [[]];
      const opts=state.bar[color]>0?rawBarDestinations().map(x=>({...x,from:'bar'})):
        state.points.flatMap((p,i)=>p.includes(color)?rawDestinations(i).map(x=>({...x,from:i})):[]);
      if(!opts.length)return [[]];
      const sequences=[];
      for(const m of opts){
        const points=state.points.map(p=>[...p]),bar={...state.bar},off={...state.off},dice=[...state.dice];
        if(m.from==='bar')state.bar[color]--;else state.points[m.from].pop();
        if(m.to===null)state.off[color]++;
        else{
          if(state.points[m.to].length===1&&state.points[m.to][0]!==color){state.bar[state.points[m.to][0]]++;state.points[m.to]=[];}
          state.points[m.to].push(color);
        }
        consumeDie(m.d);
        for(const tail of walk())sequences.push([m,...tail]);
        state.points=points;state.bar=bar;state.off=off;state.dice=dice;
      }
      const max=Math.max(...sequences.map(s=>s.length));
      return sequences.filter(s=>s.length===max);
    }
    // Search only detached working arrays. Callers may still hold references
    // to the live board (e.g. .some() or a renderer); never mutate those.
    const original={points:state.points,bar:state.bar,off:state.off,dice:state.dice};
    state.points=original.points.map(p=>[...p]);state.bar={...original.bar};state.off={...original.off};state.dice=[...original.dice];
    try{
      let sequences=walk();
      if(sequences[0]?.length===1&&state.dice.length===2&&state.dice[0]!==state.dice[1]){
        const hi=Math.max(...sequences.map(s=>s[0].d));sequences=sequences.filter(s=>s[0].d===hi);
      }
      optionsKey=key;optionsCache=sequences.filter(s=>s.length).map(s=>s[0]);
      return optionsCache;
    }finally{
      state.points=original.points;state.bar=original.bar;state.off=original.off;state.dice=original.dice;
    }
  }
  function legalDestinations(from){return turnOptions().filter(x=>x.from===from);}
  function barDestinations(){return turnOptions().filter(x=>x.from==='bar');}
  function consumeDie(d){
    const i=state.dice.indexOf(d);if(i>=0)state.dice.splice(i,1);
  }
  function move(from,to,d){
    if(!active||!available())return;
    const color=state.turn;
    if(from==='bar'){
      if(state.bar[color]<=0)return;
      const legal=barDestinations().find(x=>x.d===d&&x.to===to);if(!legal)return;
      state.bar[color]--;
    }else{
      const legal=legalDestinations(from).find(x=>x.d===d&&x.to===to);if(!legal)return;
      const arr=state.points[from],idx=arr.lastIndexOf(color);if(idx<0)return;arr.splice(idx,1);
    }
    if(to===null){
      state.off[color]++;
      consumeDie(d);
      finishTurnIfNeeded();
      save();
      render();
      return;
    }
    if(state.points[to].length===1&&state.points[to][0]!==color){
      state.bar[state.points[to][0]]++;
      state.points[to]=[];
    }
    state.points[to].push(color);
    consumeDie(d);
    state.selected=null;
    finishTurnIfNeeded();
    save();
    render();
  }
  function finishTurnIfNeeded(){
    if(state.off[state.turn]>=checkerCount()){state.dice=[];state.moves=[];state.selected=null;return}
    state.selected=null;
    if(!state.dice.length){
      state.turn=state.turn==='w'?'b':'w';
      state.moves=[];
      // The new player starts with no dice, ready to roll.
    }else normalizeTurn();
  }
  function pointHTML(i,bottom){
    const arr=state.points[i], selected=state.selected===i;
    const color=state.turn;
    const destinations=state.bar[color]>0?barDestinations():state.selected===null?[]:legalDestinations(state.selected);
    const isDestination=destinations.some(x=>x.to===i);
    const movable=!state.bar[color]&&state.dice.length&&state.selected===null&&arr.includes(color)&&legalDestinations(i).length>0;
    const contents=arr.length?arr.length+' '+bgText(arr[0]==='w'?'أبيض':'أسود',arr[0]==='w'?'white':'black'):bgText('فارغة','empty');
    const label=bgText('الخانة ','Point ')+pointNumber(i)+': '+contents+(isDestination?bgText('، نقلة متاحة',', legal destination'):'');
    let h='<button type="button" class="bg-point '+(bottom?'bg-bottom ':'')+(movable?'movable ':'')+(selected?'selected ':'')+(isDestination?'destination':'')+'" data-point="'+i+'" aria-label="'+label+'" aria-pressed="'+selected+'">';
    h+='<span class="bg-point-number" aria-hidden="true">'+pointNumber(i)+'</span><span class="bg-count" aria-hidden="true">'+(arr.length?arr.length:'')+'</span><span class="bg-checkers '+(arr.length>5?'bg-stack-many':'')+'" aria-hidden="true">';
    arr.forEach(c=>h+='<span class="bg-checker '+(c==='w'?'bg-white':'bg-black')+'"></span>');
    return h+'</span></button>';
  }
  function bgText(ar,en){
    return window.FunWorldI18n&&window.FunWorldI18n.language==='en'?en:ar;
  }
  function refreshText(){
    const info=screen?.querySelector('.level-info');
    const instr=screen?.querySelector('.instr');
    const short=profileId()==='school';
    const title=short?bgText('طاولة قصيرة — 7 قطع','Short Backgammon — 7 checkers'):bgText('طاولة الزهر الكاملة — 15 قطعة','Full Backgammon — 15 checkers');
    if(info)info.textContent=title;
    if(instr)instr.textContent=bgText('حرّك القطع حسب النرد، اضرب القطعة المفردة، وأخرج كل قطعك أولاً.','Move your checkers using the dice, hit single checkers, and bear off all your checkers first.');
    const hud=document.getElementById('hudTitle');
    if(active&&hud)hud.textContent=bgText('طاولة','Backgammon');
    const card=menu?.querySelector('[data-game-id="'+ID+'"]');
    if(card){
      const title=card.querySelector('.mtxt b'),desc=card.querySelector('.mtxt small');
      if(title)title.textContent=short?bgText('طاولة قصيرة','Short Backgammon'):bgText('طاولة الزهر','Backgammon');
      if(desc)desc.textContent=bgText('لعبة استراتيجية للاعبين','Two-player strategy game');
    }
  }
  function render(){
    const el=document.getElementById(ID);if(!el)return;
    refreshText();
    const focused=document.activeElement;
    const focusPoint=focused?.dataset?.point,focusAction=focused?.dataset?.act;
    const diceText=state.dice.length?state.dice.join(' • '):'—';
    const canRoll=!state.dice.length&&state.off[state.turn]<checkerCount();
    const remaining=state.dice.length;
    const moveHint=remaining
      ? state.bar[state.turn]>0
        ? bgText('أعد القطعة من الحاجز أولاً: اضغط خانة خضراء.','Re-enter from the bar first: tap a green point.')
        : state.selected===null
          ? bgText('اختر قطعة في خانة زرقاء، ثم اضغط وجهة خضراء.','Choose a checker on a blue point, then tap a green destination.')
          : bgText('اضغط وجهة خضراء أو زر إخراج. اضغط القطعة المحددة لإلغاء الاختيار.','Tap a green destination or Bear off. Tap the selected checker again to deselect.')
      : bgText('لاعبان على الجهاز نفسه. ارمِ النرد لبدء الدور.','Two players on this device. Roll the dice to begin the turn.');
    const winnerAr=state.turn==='w'?'الأبيض':'الأسود',winnerEn=state.turn==='w'?'White':'Black';
    const status=state.off[state.turn]>=checkerCount()
      ?'🏆 '+bgText(winnerAr+' فاز!',winnerEn+' wins!')
      :bgText('الدور: '+(state.turn==='w'?'⚪ الأبيض':'⚫ الأسود')+(state.dice.length?' — اختر قطعة ثم مكانها':' — ارمِ النرد'),
              'Turn: '+(state.turn==='w'?'⚪ White':'⚫ Black')+(state.dice.length?' — choose a checker then destination':' — roll the dice'));
    let html='<div class="bg-wrap"><div class="bg-top">';
    html+='<button class="bg-btn" data-act="new">'+bgText('🔄 لعبة جديدة','🔄 New Game')+'</button><button class="bg-btn" data-act="roll" '+(canRoll?'':'disabled')+'>'+bgText('🎲 رمي النرد','🎲 Roll Dice')+'</button>';
    html+='<span class="bg-dice">🎲 '+diceText+'</span></div>';
    html+='<div class="bg-status" role="status" aria-live="polite">'+status+'</div>';
    html+='<div class="bg-status bg-hint">'+moveHint+'</div>';
    html+='<div class="bg-direction">'+bgText('الترقيم من جهة الأبيض: الأبيض من 24 إلى 1 • الأسود من 1 إلى 24','White-side numbering: White 24 → 1 • Black 1 → 24')+'</div>';
    html+='<div class="bg-board-labels"><span dir="auto">'+bgText('خارج بيت الأبيض',"White’s outer board")+'</span><span dir="auto" data-board-label="black-home">'+bgText('بيت الأسود',"Black’s home")+'</span></div>';
    html+='<div class="bg-board" role="group" aria-label="'+bgText('لوحة الطاولة، 24 خانة، بيت الأبيض أسفل اليمين','Backgammon board, 24 points, White home lower-right')+'"><div class="bg-side">';
    html+='<div class="bg-half">'+[11,10,9,8,7,6].map(i=>pointHTML(i,false)).join('')+'</div>';
    html+='<div class="bg-half bg-bottom">'+[12,13,14,15,16,17].map(i=>pointHTML(i,true)).join('')+'</div></div>';
    html+='<div class="bg-bar"><span class="bg-bar-label">'+bgText('الحاجز','BAR')+'</span>';
    for(const c of ['w','b']){
      html+='<span class="bg-bar-count">'+(c==='w'?'⚪':'⚫')+state.bar[c]+'</span><span class="bg-bar-stack '+(state.bar[c]>5?'bg-stack-many':'')+'" aria-hidden="true">';
      for(let n=0;n<state.bar[c];n++)html+='<span class="bg-checker '+(c==='w'?'bg-white':'bg-black')+'"></span>';
      html+='</span>';
    }
    html+='</div><div class="bg-side">';
    html+='<div class="bg-half">'+[5,4,3,2,1,0].map(i=>pointHTML(i,false)).join('')+'</div>';
    html+='<div class="bg-half bg-bottom">'+[18,19,20,21,22,23].map(i=>pointHTML(i,true)).join('')+'</div></div></div>';
    html+='<div class="bg-board-labels"><span dir="auto">'+bgText('خارج بيت الأسود',"Black’s outer board")+'</span><span dir="auto" data-board-label="white-home">'+bgText('بيت الأبيض',"White’s home")+'</span></div>';
    const selectedColor=state.turn;
    const selectedMoves=state.selected===null?[]:legalDestinations(state.selected);
    const canBearOff=selectedMoves.some(x=>x.to===null);
    const offLabel=bgText('إخراج','Bear off');
    html+='<div class="bg-off">';
    html+='<span>'+bgText('⚪ خارج: ','⚪ Off: ')+state.off.w+'/'+checkerCount()+'</span><span>'+bgText('⚫ خارج: ','⚫ Off: ')+state.off.b+'/'+checkerCount()+'</span>';
    if(state.selected!==null&&canBearOff){
      html+='<button class="bg-off-btn destination" data-off="'+selectedColor+'">'+offLabel+' 🎯</button>';
    }
    html+='</div></div>';
    el.querySelector('.qopts').innerHTML=html;
    el.querySelectorAll('[data-point]').forEach(node=>{
      node.addEventListener('click',e=>{
        e.preventDefault();
        e.stopPropagation();
        tapPoint(Number(node.dataset.point));
      });
    });
    const rollBtn=el.querySelector('[data-act="roll"]');
    if(rollBtn)rollBtn.addEventListener('click',e=>{e.preventDefault();roll()});
    const newBtn=el.querySelector('[data-act="new"]');
    if(newBtn)newBtn.addEventListener('click',e=>{e.preventDefault();if(!active)return;reset();render()});
    const offBtn=el.querySelector('[data-off]');
    if(offBtn)offBtn.addEventListener('click',e=>{
      e.preventDefault();
      e.stopPropagation();
      const color=state.turn;
      if(state.selected===null||state.bar[color]>0)return;
      const opt=legalDestinations(state.selected).find(x=>x.to===null);
      if(opt)move(state.selected,null,opt.d);
    });
    const nextFocus=focusPoint!==undefined?el.querySelector('[data-point="'+focusPoint+'"]'):
      focusAction==='roll'&&!canRoll?el.querySelector('.bg-point.movable,.bg-point.destination'):
      focusAction?el.querySelector('[data-act="'+focusAction+'"]'):null;
    nextFocus?.focus?.({preventScroll:true});
    signal('funworld:backgammon-rendered');
  }
  function tapPoint(i){
    if(!active||!available())return;
    const color=state.turn;
    if(!state.dice.length)return;

    // A checker on the bar must enter before any other checker can move.
    if(state.bar[color]>0){
      const entry=barDestinations().find(x=>x.to===i);
      if(entry){move('bar',i,entry.d);return;}
      render();return;
    }

    // First tap selects one of the current player's checkers.
    if(state.selected===null){
      if(state.points[i]?.includes(color)){
        state.selected=i;
      }
      render();return;
    }

    // Second tap is the destination. If it is not legal, keep the
    // selection so the player can try another destination.
    if(state.selected===i){state.selected=null;render();return;}
    const opts=legalDestinations(state.selected);
    const opt=opts.find(x=>x.to===i);
    if(opt){
      move(state.selected,i,opt.d);
      return;
    }

    // Tapping another own checker changes the selected source.
    if(state.points[i]?.includes(color)){
      state.selected=i;
    }
    render();
  }
  function start(){
    if(!available()){stop();return;}
    stop();activeProfile=profileId();active=true;
    document.body?.classList?.add('fw-backgammon-active');
    installStyle();load();
    if(!state.points.length)reset();
    // Older/imported saves may contain a rolled turn that has no legal move.
    // Apply the same forced-pass rule as a fresh roll, without changing pieces.
    const restoredTurn=state.turn;
    normalizeTurn();
    if(state.turn!==restoredTurn)save();
    if(window.FunWorldAge&&FunWorldAge.renderActivityInfo)FunWorldAge.renderActivityInfo(ID,1);
    render();
    // The menu may have scrolled its body to a low card on a short screen.
    // Open the game from its heading and controls, not that inherited offset.
    if(document.body)document.body.scrollTop=0;
    window.scrollTo?.(0,0);
  }
  function stop(){save();active=false;state.selected=null;document.body?.classList?.remove('fw-backgammon-active');signal('funworld:backgammon-stop');}

  const screen=document.createElement('section');
  screen.className='screen';screen.id=ID;
  screen.innerHTML='<div class="levelbar"></div><div class="level-info"></div><div class="instr"></div><div class="qopts"></div>';
  const menu=document.querySelector('.menu'),main=document.querySelector('main');
  if(main&&!document.getElementById(ID))main.appendChild(screen);
  if(menu&&!menu.querySelector('[data-game-id="'+ID+'"]')){
    const b=document.createElement('button');b.className='mcard mc3';b.dataset.gameId=ID;b.dataset.cat='board';b.style.background='#D99A63';
    b.innerHTML='<span class="micon">🎲</span><span class="mtxt"><b></b><small></small></span>';
    b.onclick=()=>{if(typeof sPop==='function')sPop();if(typeof go==='function')go(ID)};menu.appendChild(b);
  }
  if(typeof go==='function'){
    const previousGo=go;
    go=function(id){
      if(id!=='home'&&window.FunWorldAge&&!FunWorldAge.isActivityAvailable(id))id='home';
      stop();previousGo(id);
      if(id===ID&&cur===ID&&available())start();
    };
  }
  function refreshAge(){
    const card=menu?.querySelector('[data-game-id="'+ID+'"]');
    const visible=!window.FunWorldAge||window.FunWorldAge.isActivityAvailable(ID);
    if(card){card.hidden=!visible;card.style.display=visible?'':'none'}
    const current=document.querySelector('.screen.active')?.id;
    stop();refreshText();
    if(current===ID){if(!visible&&typeof go==='function')go('home');else start();}
  }
  window.addEventListener('funworld:agechange',refreshAge);
  window.addEventListener('funworld-language-change',()=>{refreshText();if(active)render()});
  refreshText();
  refreshAge();
  window.FunWorldBackgammon={start,stop,reset,roll,state,legalDestinations,barDestinations,move,normalizeTurn,finishTurnIfNeeded,save,render};
})();
