'use strict';
(function(){
  /* FunWorld Backgammon AI & UI Extension */
  let isThinking = false;
  let aiTimer = null;

  function evaluatePosition(state, aiColor){
    const humanColor = aiColor === 'w' ? 'b' : 'w';
    let score = 0;
    score += (state.off[aiColor] * 100) - (state.off[humanColor] * 100);
    score -= (state.bar[aiColor] * 20) - (state.bar[humanColor] * 20);

    for(let i = 0; i < 24; i++){
      const p = state.points[i];
      if(!p || !p.length) continue;
      const count = p.length;
      const owner = p[0];
      const distanceToHome = aiColor === 'b' ? i + 1 : 24 - i;

      if(owner === aiColor){
        score += count * 2;
        if(count >= 2) score += 5; // made point
        score += (24 - distanceToHome); // advancement
      } else {
        score -= count * 2;
        if(count >= 2) score -= 5;
        score -= (24 - distanceToHome);
      }
    }
    return score;
  }

  function applyMove(state,color,move){
    if(move.from==='bar'){
      if(state.bar[color]<=0)throw new Error('AI move has no checker on the bar');
      state.bar[color]--;
    }else{
      const source=state.points[move.from],index=source.lastIndexOf(color);
      if(index<0)throw new Error(`AI move source ${move.from} no longer contains a ${color} checker`);
      source.splice(index,1);
    }

    if(move.to===null){
      state.off[color]++;
    }else{
      const opponent=color==='b'?'w':'b';
      if(state.points[move.to].length===1&&state.points[move.to][0]===opponent){
        state.bar[opponent]++;
        state.points[move.to]=[];
      }
      state.points[move.to].push(color);
    }

    const dieIndex=state.dice.indexOf(move.d);
    if(dieIndex<0)throw new Error('AI move does not match an available die');
    state.dice.splice(dieIndex,1);
  }

  function findAllSequences(engine, state, color){
    if(!state.dice.length || state.off[color] >= (state.checkerCount || 15)) return [[]];
    const results = [];

    function legalMoves(currState){
      const originalState={...engine.state};
      try{
        Object.assign(engine.state,currState);
        if(currState.bar[color]>0){
          return typeof engine.barDestinations==='function'
            ?engine.barDestinations().map(move=>({...move,from:'bar'})):[];
        }
        const moves=[];
        for(let i=0;i<24;i++){
          if(currState.points[i]?.includes(color)){
            for(const move of engine.legalDestinations(i))moves.push({from:i,to:move.to,d:move.d});
          }
        }
        return moves;
      }finally{
        Object.assign(engine.state,originalState);
      }
    }

    function search(currState, currentMoves){
      if(!currState.dice.length || currState.off[color] >= (state.checkerCount || 15)){
        results.push(currentMoves);
        return;
      }
      const opts=legalMoves(currState);
      if(!opts.length){
        results.push(currentMoves);
        return;
      }

      for(const m of opts){
        const nextState = JSON.parse(JSON.stringify(currState));
        applyMove(nextState,color,m);
        search(nextState, [...currentMoves, m]);
      }
    }

    search(state, []);

    if(!results.length) return [[]];
    const maxLen = Math.max(...results.map(r => r.length));
    return results.filter(r => r.length === maxLen);
  }

  function getBestMoveSequence(engine, state, difficulty){
    const sequences = findAllSequences(engine, state, 'b');
    if(!sequences.length || !sequences[0].length) return [];

    if(difficulty === 1){
      // Easy: pick random valid sequence
      return sequences[Math.floor(Math.random() * sequences.length)];
    }

    // Medium or Hard: evaluate resulting positions
    let bestScore = -Infinity;
    let bestSeq = sequences[0];

    for(const seq of sequences){
      const simState = JSON.parse(JSON.stringify(state));
      for(const m of seq)applyMove(simState,'b',m);
      const score = evaluatePosition(simState, 'b');
      // Add a touch of randomness for Medium
      const adjustedScore = difficulty === 2 ? score + (Math.random() * 20 - 10) : score;
      if(adjustedScore > bestScore){
        bestScore = adjustedScore;
        bestSeq = seq;
      }
    }
    return bestSeq;
  }

  window.FunWorldBackgammonAI = {
    evaluatePosition,
    findAllSequences,
    getBestMoveSequence
  };

  // External hook into FunWorldBackgammon
  function initAiIntegration(){
    const bg = window.FunWorldBackgammon;
    if(!bg||!bg.state)return;

    function clearAiTurn(){
      if(aiTimer!==null){clearTimeout(aiTimer);aiTimer=null}
      isThinking=false;
    }

    function checkAiTurn(){
      if(bg.state.mode!=='ai'||bg.state.turn!=='b'||bg.state.off.b>=(bg.state.checkerCount||15)||isThinking)return;
      isThinking=true;
      aiTimer=setTimeout(()=>{
        aiTimer=null;
        if(bg.state.mode!=='ai'||bg.state.turn!=='b'||bg.state.off.b>=(bg.state.checkerCount||15)){
          isThinking=false;
          return;
        }

        try{
          if(!bg.state.dice.length){
            originalRoll();
            if(bg.state.turn!=='b'||!bg.state.dice.length){
              isThinking=false;
              return;
            }
          }

          const sequence=getBestMoveSequence(bg,bg.state,bg.state.aiDifficulty);
          if(!sequence.length){
            if(bg.state.turn==='b'&&bg.state.dice.length)bg.finishTurnIfNeeded();
            if(bg.state.turn==='b'&&bg.state.dice.length){
              throw new Error('Backgammon AI found no move while legal dice remain');
            }
            bg.save();
            bg.render();
            isThinking=false;
            return;
          }

          let step=0;
          function finish(){
            if(bg.state.turn==='b'&&bg.state.dice.length){
              bg.finishTurnIfNeeded();
              if(bg.state.turn==='b'&&bg.state.dice.length){
                throw new Error('Backgammon AI ended before using or passing its legal dice');
              }
              bg.save();
              bg.render();
            }
            isThinking=false;
            aiTimer=null;
          }
          function executeNext(){
            if(bg.state.mode!=='ai'||bg.state.turn!=='b'||step>=sequence.length||!bg.state.dice.length){
              finish();
              return;
            }
            const move=sequence[step++];
            originalMove(move.from,move.to,move.d);
            if(bg.state.turn==='b'&&bg.state.dice.length&&step<sequence.length){
              aiTimer=setTimeout(executeNext,500);
            }else{
              finish();
            }
          }
          executeNext();
        }catch(error){
          isThinking=false;
          aiTimer=null;
          throw error;
        }
      },600);
    }

    const originalStart = bg.start;
    bg.start = function(){
      originalStart();
      checkAiTurn();
    };

    const originalReset = bg.reset;
    bg.reset = function(){
      clearAiTurn();
      originalReset();
      bg.render();
    };

    const originalStop = bg.stop;
    bg.stop = function(){
      clearAiTurn();
      originalStop();
    };

    const originalRoll = bg.roll;
    bg.roll = function(){
      if(isThinking || (bg.state.mode === 'ai' && bg.state.turn === 'b')) return;
      originalRoll();
      checkAiTurn();
    };

    const originalMove = bg.move;
    bg.move = function(from, to, d){
      if(isThinking || (bg.state.mode === 'ai' && bg.state.turn === 'b')) return;
      originalMove(from, to, d);
      checkAiTurn();
    };

    window.addEventListener('funworld:backgammon-rendered',checkAiTurn);
    window.addEventListener('funworld:backgammon-reset',clearAiTurn);
    window.addEventListener('funworld:backgammon-stop',clearAiTurn);

    const gameElement=document.getElementById('backgammon');
    gameElement?.addEventListener('click',event=>{
      if(!isThinking&&!(bg.state.mode==='ai'&&bg.state.turn==='b'))return;
      const input=event.target?.closest?.('[data-point], [data-off], [data-act="roll"]');
      if(!input)return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },true);

    // Inject UI controls into .bg-top
    setInterval(()=>{
      const el = document.getElementById('backgammon');
      if(!el || !el.classList.contains('active') && !document.body.classList.contains('fw-backgammon-active')) return;
      const top = el.querySelector('.bg-top');
      if(!top)return;
      const diffNames = {1: 'سهل / Easy', 2: 'متوسط / Medium', 3: 'صعب / Hard'};
      let modeBtn=top.querySelector('[data-act="toggle-ai-mode"]');
      if(!modeBtn){
        modeBtn = document.createElement('button');
        modeBtn.dataset.act = 'toggle-ai-mode';
        modeBtn.onclick = e => {
          e.preventDefault();
          if(isThinking) return;
          bg.state.mode = bg.state.mode === 'ai' ? '2p' : 'ai';
          bg.reset();
        };
        top.appendChild(modeBtn);
      }
      modeBtn.className = 'bg-btn' + (bg.state.mode === 'ai' ? ' active-mode' : '');
      modeBtn.textContent = bg.state.mode === 'ai' ? '🤖 ضد الذكاء الاصطناعي' : '👥 لاعبين';

      let diffBtn=top.querySelector('[data-act="toggle-ai-diff"]');
      if(bg.state.mode==='ai'){
        if(!diffBtn){
          diffBtn=document.createElement('button');
          diffBtn.dataset.act='toggle-ai-diff';
          diffBtn.onclick=e=>{
            e.preventDefault();
            if(isThinking)return;
            bg.state.aiDifficulty=bg.state.aiDifficulty>=3?1:bg.state.aiDifficulty+1;
            bg.save();
            diffBtn.textContent='⭐ '+diffNames[bg.state.aiDifficulty];
          };
          top.appendChild(diffBtn);
        }
        diffBtn.className='bg-btn';
        diffBtn.textContent='⭐ '+diffNames[bg.state.aiDifficulty];
      }else if(diffBtn){
        diffBtn.remove();
      }
    }, 300);
  }

  if(document.readyState === 'loading'){
    window.addEventListener('DOMContentLoaded', initAiIntegration);
  } else {
    setTimeout(initAiIntegration, 100);
  }
})();
