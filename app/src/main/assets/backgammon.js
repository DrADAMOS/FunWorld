'use strict';
(function(){
  /* FunWorld Backgammon — local 2-player board game */
  const ID='backgammon', STORAGE='funworld_backgammon_v1';

  const STYLE=`
    #backgammon .bg-wrap{width:min(96vw,760px);margin:auto}
    #backgammon .bg-top{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}
    #backgammon .bg-btn{border:3px solid #33305A;border-radius:14px;background:#fff;padding:9px 14px;font:800 15px inherit;cursor:pointer;box-shadow:0 3px 0 #33305A}
    #backgammon .bg-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #33305A}
    #backgammon .bg-status{font-weight:900;text-align:center;min-height:28px}
    #backgammon .bg-dice{font-size:30px;min-width:110px;text-align:center}
    #backgammon .bg-board{display:grid;grid-template-columns:1fr 34px 1fr;gap:4px;background:#9a633d;border:7px solid #4a2b1b;border-radius:18px;padding:7px;box-shadow:0 8px 0 #3a2115;touch-action:manipulation}
    #backgammon .bg-side{display:grid;grid-template-rows:1fr 1fr;gap:4px;background:#c9905d;padding:3px}
    #backgammon .bg-half{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;background:#c9905d;padding:3px}
    #backgammon .bg-point{position:relative;touch-action:manipulation;height:min(27vw,190px);min-height:130px;display:flex;align-items:center;justify-content:flex-start;flex-direction:column;cursor:pointer;overflow:hidden;border-radius:5px}
    #backgammon .bg-point:nth-child(odd){background:linear-gradient(180deg,#d8a06b 0 72%,transparent 72%)}
    #backgammon .bg-point:nth-child(even){background:linear-gradient(180deg,#713f2b 0 72%,transparent 72%)}
    #backgammon .bg-bottom .bg-point{justify-content:flex-end}
    #backgammon .bg-bottom .bg-point:nth-child(odd){background:linear-gradient(0deg,#d8a06b 0 72%,transparent 72%)}
    #backgammon .bg-bottom .bg-point:nth-child(even){background:linear-gradient(0deg,#713f2b 0 72%,transparent 72%)}
    #backgammon .bg-point.selected{outline:4px solid #FFD34D;outline-offset:-4px}
    #backgammon .bg-point.destination{outline:4px solid #55E39A;outline-offset:-4px;box-shadow:inset 0 0 0 3px #55E39A}
    #backgammon .bg-point.destination::after{content:'✓';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:24px;font-weight:900;pointer-events:none}
    #backgammon .bg-checkers{display:flex;flex-direction:column;align-items:center;max-height:96%;overflow:hidden}
    #backgammon .bg-bottom .bg-checkers{flex-direction:column-reverse}
    #backgammon .bg-checker{width:min(8vw,42px);height:min(8vw,42px);max-width:42px;max-height:42px;border-radius:50%;border:3px solid #333;box-shadow:0 2px 2px #222;font-size:0}
    #backgammon .bg-white{background:#f5eee0}.bg-black{background:#252525}
    #backgammon .bg-count{font-size:12px;font-weight:900;background:#fff8;border-radius:8px;padding:1px 5px;z-index:2}
    #backgammon .bg-bar{background:#4d2e20;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:5px;border-radius:10px}
    #backgammon .bg-bar .bg-checker{width:25px;height:25px}
    #backgammon .bg-off{display:flex;justify-content:space-around;font-weight:900;margin-top:7px;gap:8px;flex-wrap:wrap}
    #backgammon .bg-off-btn{border:3px solid #33305A;border-radius:12px;background:#fff8d8;padding:7px 10px;font:800 13px inherit;cursor:pointer;box-shadow:0 3px 0 #33305A}
    #backgammon .bg-off-btn.destination{outline:4px solid #55E39A;outline-offset:1px}
    #backgammon .bg-off-btn:disabled{opacity:.55;cursor:default}
    @media(max-width:520px){#backgammon .bg-board{grid-template-columns:1fr 25px 1fr;padding:4px;border-width:5px}.bg-point{min-height:54px!important;height:min(15vw,78px)!important}.bg-checker{width:min(6vw,30px)!important;height:min(6vw,30px)!important;border-width:2px!important}}
  `;
  function installStyle(){
    if(document.getElementById('fw-backgammon-style'))return;
    const s=document.createElement('style');s.id='fw-backgammon-style';s.textContent=STYLE;document.head.appendChild(s);
  }

  const state={points:[],bar:{w:0,b:0},off:{w:0,b:0},turn:'w',dice:[],moves:[],selected:null,level:1};
  function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state))}catch(e){}}
  function load(){try{const x=JSON.parse(localStorage.getItem(STORAGE)||'null');if(x&&Array.isArray(x.points)&&x.points.length===24)Object.assign(state,x)}catch(e){}}
  function reset(){
    state.points=Array.from({length:24},()=>[]);
    state.points[0]=Array(2).fill('w'); state.points[11]=Array(5).fill('w'); state.points[16]=Array(3).fill('w'); state.points[18]=Array(5).fill('w');
    state.points[23]=Array(2).fill('b'); state.points[12]=Array(5).fill('b'); state.points[7]=Array(3).fill('b'); state.points[5]=Array(5).fill('b');
    state.bar={w:0,b:0};state.off={w:0,b:0};state.turn='w';state.dice=[];state.moves=[];state.selected=null;save();
  }
  function roll(){
    if(state.dice.length)return;
    const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);
    state.dice=a===b?[a,a,a,a]:[a,b];
    state.moves=[];
    state.selected=null;
    normalizeTurn();
    save();
    render();
  }
  // Board direction matches the standard starting layout below:
  // White: 1 -> 24 (indices increase), Black: 24 -> 1 (indices decrease).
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
  function legalDestinations(from){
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
        const furthest=color==='w'?Math.max(...occupied):Math.min(...occupied);
        if(from===furthest)out.push({to:null,d});
      }
    }
    return out;
  }

  function hasAnyLegalMove(){
    const color=state.turn;
    if(state.off[color]>=15)return false;
    if(state.bar[color]>0)return barDestinations().length>0;
    return state.points.some((p,i)=>p.includes(color)&&legalDestinations(i).length>0);
  }

  // A rolled position with no legal move must end immediately. When only
  // one die can be played, the higher die has priority as in standard rules.
  function normalizeTurn(){
    const color=state.turn;
    if(state.off[color]>=15)return;
    if(!state.dice.length)return;

    // If both dice cannot be used at once, but only one is playable,
    // discard the lower die when the higher die is available.
    if(state.dice.length===2 && state.dice[0]!==state.dice[1]){
      const hi=Math.max(...state.dice),lo=Math.min(...state.dice);
      const hiPlayable=state.bar[color]>0
        ? barDestinations().some(x=>x.d===hi)
        : state.points.some((p,i)=>p.includes(color)&&legalDestinations(i).some(x=>x.d===hi));
      const loPlayable=state.bar[color]>0
        ? barDestinations().some(x=>x.d===lo)
        : state.points.some((p,i)=>p.includes(color)&&legalDestinations(i).some(x=>x.d===lo));
      if(hiPlayable && !loPlayable)state.dice=[hi];
      else if(!hiPlayable && !loPlayable){state.dice=[];state.selected=null;state.turn=color==='w'?'b':'w';}
    }

    if(state.dice.length && !hasAnyLegalMove()){
      state.dice=[];state.selected=null;state.turn=color==='w'?'b':'w';
    }
  }
  function barDestinations(){
    const color=state.turn, out=[];
    for(const d of [...new Set(state.dice)]){
      const to=color==='w'?d-1:24-d;
      if(destinationOpen(color,to))out.push({to,d});
    }
    return out;
  }
  function consumeDie(d){
    const i=state.dice.indexOf(d);if(i>=0)state.dice.splice(i,1);
  }
  function move(from,to,d){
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
    if(state.off[state.turn]>=15){state.dice=[];state.moves=[];state.selected=null;return}
    state.selected=null;
    normalizeTurn();
    if(!state.dice.length){
      state.turn=state.turn==='w'?'b':'w';
      state.moves=[];
      // The new player starts with no dice, ready to roll.
    }
  }
  function pointHTML(i,bottom){
    const arr=state.points[i], selected=state.selected===i;
    const destinations=state.selected===null?[]:legalDestinations(state.selected);
    const isDestination=destinations.some(x=>x.to===i);
    let h='<div class="bg-point '+(bottom?'bg-bottom':'')+' '+(selected?'selected ':'')+(isDestination?'destination':'')+'" data-point="'+i+'">';
    h+='<span class="bg-count">'+(arr.length?arr.length:'')+'</span><div class="bg-checkers">';
    arr.forEach(c=>h+='<span class="bg-checker '+(c==='w'?'bg-white':'bg-black')+'"></span>');
    return h+'</div></div>';
  }
  function bgText(ar,en){
    return window.FunWorldI18n&&window.FunWorldI18n.language==='en'?en:ar;
  }
  function refreshText(){
    const info=screen?.querySelector('.level-info');
    const instr=screen?.querySelector('.instr');
    if(info)info.textContent=bgText('طاولة الزهر','Backgammon');
    if(instr)instr.textContent=bgText('حرّك القطع حسب النرد، اضرب القطعة المفردة، وأخرج كل قطعك أولاً.','Move your checkers using the dice, hit single checkers, and bear off all your checkers first.');
    const card=menu?.querySelector('[data-game-id="'+ID+'"]');
    if(card){
      const title=card.querySelector('.mtxt b'),desc=card.querySelector('.mtxt small');
      if(title)title.textContent=bgText('طاولة الزهر','Backgammon');
      if(desc)desc.textContent=bgText('لعبة استراتيجية للاعبين','Two-player strategy game');
    }
  }
  function render(){
    const el=document.getElementById(ID);if(!el)return;
    refreshText();
    const diceText=state.dice.length?state.dice.join(' • '):'—';
    const canRoll=!state.dice.length&&state.off[state.turn]<15;
    const remaining=state.dice.length;
    const moveHint=remaining
      ? bgText('القطع المضيئة هي النقلات المتاحة','Highlighted points are legal moves')
      : '';
    const winnerAr=state.turn==='w'?'الأبيض':'الأسود',winnerEn=state.turn==='w'?'White':'Black';
    const status=state.off[state.turn]>=15
      ?'🏆 '+bgText(winnerAr+' فاز!',winnerEn+' wins!')
      :bgText('الدور: '+(state.turn==='w'?'⚪ الأبيض':'⚫ الأسود')+(state.dice.length?' — اختر قطعة ثم مكانها':' — ارمِ النرد'),
              'Turn: '+(state.turn==='w'?'⚪ White':'⚫ Black')+(state.dice.length?' — choose a checker then destination':' — roll the dice'));
    let html='<div class="bg-wrap"><div class="bg-top">';
    html+='<button class="bg-btn" data-act="new">'+bgText('🔄 لعبة جديدة','🔄 New Game')+'</button><button class="bg-btn" data-act="roll" '+(canRoll?'':'disabled')+'>'+bgText('🎲 رمي النرد','🎲 Roll Dice')+'</button>';
    html+='<span class="bg-dice">🎲 '+diceText+'</span></div>';
    html+='<div class="bg-status">'+status+'</div>';
    if(moveHint)html+='<div class="bg-status" style="font-size:12px;opacity:.78">'+moveHint+'</div>';
    html+='<div class="bg-board"><div class="bg-side">';
    html+='<div class="bg-half">'+[12,13,14,15,16,17].map(i=>pointHTML(i,false)).join('')+'</div>';
    html+='<div class="bg-half bg-bottom">'+[11,10,9,8,7,6].map(i=>pointHTML(i,true)).join('')+'</div></div>';
    html+='<div class="bg-bar"><span>BAR</span>';
    for(let n=0;n<state.bar.w;n++)html+='<span class="bg-checker bg-white"></span>';
    for(let n=0;n<state.bar.b;n++)html+='<span class="bg-checker bg-black"></span>';
    html+='</div><div class="bg-side">';
    html+='<div class="bg-half">'+[23,22,21,20,19,18].map(i=>pointHTML(i,false)).join('')+'</div>';
    html+='<div class="bg-half bg-bottom">'+[0,1,2,3,4,5].map(i=>pointHTML(i,true)).join('')+'</div></div></div>';
    const selectedColor=state.turn;
    const selectedMoves=state.selected===null?[]:legalDestinations(state.selected);
    const canBearOff=selectedMoves.some(x=>x.to===null);
    const offLabel=bgText('إخراج','Bear off');
    html+='<div class="bg-off">';
    html+='<span>'+bgText('⚪ خارج: ','⚪ Off: ')+state.off.w+'/15</span><span>'+bgText('⚫ خارج: ','⚫ Off: ')+state.off.b+'/15</span>';
    if(state.selected!==null&&canBearOff){
      html+='<button class="bg-off-btn destination" data-off="'+selectedColor+'">'+offLabel+' 🎯</button>';
    }
    html+='</div></div>';
    el.querySelector('.qopts').innerHTML=html;
    el.querySelectorAll('[data-point]').forEach(node=>{
      node.addEventListener('pointerup',e=>{
        e.preventDefault();
        e.stopPropagation();
        tapPoint(Number(node.dataset.point));
      },{passive:false});
    });
    const rollBtn=el.querySelector('[data-act="roll"]');
    if(rollBtn)rollBtn.addEventListener('pointerup',e=>{e.preventDefault();roll()},{passive:false});
    const newBtn=el.querySelector('[data-act="new"]');
    if(newBtn)newBtn.addEventListener('pointerup',e=>{e.preventDefault();reset();render()},{passive:false});
    const offBtn=el.querySelector('[data-off]');
    if(offBtn)offBtn.addEventListener('pointerup',e=>{
      e.preventDefault();
      e.stopPropagation();
      const color=state.turn;
      if(state.selected===null||state.bar[color]>0)return;
      const opt=legalDestinations(state.selected).find(x=>x.to===null);
      if(opt)move(state.selected,null,opt.d);
    },{passive:false});
  }
  function tapPoint(i){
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
    installStyle();load();
    if(!state.points.length)reset();
    render();
  }
  function stop(){save()}

  const screen=document.createElement('section');
  screen.className='screen';screen.id=ID;
  screen.innerHTML='<div class="levelbar"></div><div class="level-info"></div><div class="instr"></div><div class="qopts"></div>';
  const menu=document.querySelector('.menu'),main=document.querySelector('main');
  if(main&&!document.getElementById(ID))main.appendChild(screen);
  if(menu&&!menu.querySelector('[data-game-id="'+ID+'"]')){
    const b=document.createElement('button');b.className='mcard mc3';b.dataset.gameId=ID;b.dataset.cat='board';b.style.background='#D99A63';
    b.innerHTML='<span class="micon">🎲</span><span class="mtxt"><b></b><small></small></span>';
    b.onclick=()=>{if(typeof sPop==='function')sPop();if(typeof go==='function')go(ID);start()};menu.appendChild(b);
  }
  function refreshAge(){
    const card=menu?.querySelector('[data-game-id="'+ID+'"]');
    const visible=!window.FunWorldAge||window.FunWorldAge.isActivityAvailable(ID);
    if(card){card.hidden=!visible;card.style.display=visible?'':'none'}
    const active=document.querySelector('.screen.active')?.id;
    if(active===ID&&!visible&&typeof go==='function')go('home');
  }
  window.addEventListener('funworld:agechange',refreshAge);
  window.addEventListener('funworld-language-change',()=>{refreshText();render()});
  refreshText();
  refreshAge();
  window.FunWorldBackgammon={start,stop,reset,roll,state};
})();