/* FunWorld Age System v3
 * Centralized age profiles for all activities.
 * Original educational design; no copied assets/content.
 */
'use strict';
(function(){
  const KEY='funworld_age_profile_v1';
  const PROFILES={
    preschool:{
      id:'preschool', min:3,max:5,labelAr:'3–5 سنوات',labelEn:'Ages 3–5',
      maxLevels:3, maxHints:12, timePressure:false,
      math:{max:10,operations:['+','−'],steps:1},
      memory:{pairs:[3,4,5],maxPairs:5},
      logic:{grid:3,distractors:2,steps:1},
      language:{wordLength:4,choices:3,steps:1},
      geography:{choices:3,regions:'local'},
      time:{granularity:'hour-half-hour'},
      strategy:{board:3,depth:1},
      visual:{maxItems:6,largeTargets:true}
    },
    school:{
      id:'school',min:6,max:13,labelAr:'6–13 سنة',labelEn:'Ages 6–13',
      maxLevels:5,maxHints:8,timePressure:true,
      math:{max:1000,operations:['+','−','×','÷'],steps:2},
      memory:{pairs:[4,5,6,8,10],maxPairs:10},
      logic:{grid:5,distractors:5,steps:3},
      language:{wordLength:10,choices:4,steps:2},
      geography:{choices:4,regions:'world'},
      time:{granularity:'5-minutes'},
      strategy:{board:8,depth:3},
      visual:{maxItems:18,largeTargets:false}
    },
    teen:{
      id:'teen',min:14,max:120,labelAr:'14+ سنة',labelEn:'Ages 14+',
      maxLevels:8,maxHints:5,timePressure:true,
      math:{max:100000,operations:['+','−','×','÷','^','√'],steps:4},
      memory:{pairs:[6,8,10,12,15,18,21,24],maxPairs:24},
      logic:{grid:9,distractors:10,steps:6},
      language:{wordLength:18,choices:6,steps:4},
      geography:{choices:6,regions:'world-plus'},
      time:{granularity:'minute'},
      strategy:{board:8,depth:6},
      visual:{maxItems:40,largeTargets:false}
    }
  };
  function ageFor(v){
    const n=Number(v);
    if(!Number.isFinite(n)) return 6;
    return Math.max(3,Math.min(120,Math.round(n)));
  }
  function profileForAge(age){
    const n=ageFor(age);
    if(n<=5)return PROFILES.preschool;
    if(n<=13)return PROFILES.school;
    return PROFILES.teen;
  }
  function load(){
    try{
      const raw=localStorage.getItem(KEY);
      if(raw){const age=ageFor(JSON.parse(raw).age),p=profileForAge(age);return {age,profile:p};}
    }catch(e){}
    return null;
  }
  let state=load();
  function setAge(age){
    const n=ageFor(age),profile=profileForAge(n);
    state={age:n,profile};
    try{localStorage.setItem(KEY,JSON.stringify({age:n}));}catch(e){}
    document.documentElement.dataset.fwAge=profile.id;
    window.dispatchEvent(new CustomEvent('funworld:agechange',{detail:{age:n,profile}}));
    return profile;
  }
  function getProfile(){return state?state.profile:PROFILES.school;}
  function getAge(){return state?state.age:6;}
  function effectiveLevel(activity,level){
    const p=getProfile(), raw=Math.max(1,Number(level)||1);
    if(p.id==='preschool') return Math.max(1,Math.round(1+(raw-1)*0.5));
    return raw;
  }
  function bindActivity(activity){
    if(!activity || activity.__fwAgeBound) return activity;
    activity.__fwAgeBound=true;
    const initial=Math.max(1,Number(activity.currentLevel)||1);
    activity._fwSelectedLevel=initial;
    // Keep currentLevel as the activity's real/raw progression level.
    // Age adaptation must be requested explicitly through effectiveLevel()
    // or difficulty(); never silently rewrite the level seen by activity code.
    try{
      Object.defineProperty(activity,'effectiveCurrentLevel',{
        configurable:true, enumerable:false,
        get(){return effectiveLevel(this,this.currentLevel || this._fwSelectedLevel || 1);}
      });
    }catch(e){}
    return activity;
  }
  function difficulty(activity,level){
    const p=getProfile(), l=Math.max(1,Number(level)||1);
    const t=Math.min(1,(l-1)/Math.max(1,p.maxLevels-1));
    return {
      profile:p.id,level:l,effectiveLevel:effectiveLevel(activity,l),progress:t,
      maxLevels:p.maxLevels,
      hints:Math.max(0,p.maxHints-Math.floor(t*p.maxHints*.5)),
      timePressure:p.timePressure && l>=3,
      mathMax:Math.round(p.math.max*(.25+.75*t)),
      memoryPairs:p.memory.pairs[Math.min(p.memory.pairs.length-1,l-1)]||p.memory.maxPairs,
      logicGrid:Math.max(2,Math.round(p.logic.grid*(.55+.45*t))),
      distractors:Math.max(0,Math.round(p.logic.distractors*t)),
      choices:p.language.choices,
      timeGranularity:p.time.granularity,
      board:p.strategy.board,
      strategyDepth:Math.max(1,Math.round(p.strategy.depth*(.5+.5*t))),
      visualItems:Math.max(2,Math.round(p.visual.maxItems*(.35+.65*t)))
    };
  }
  // Age-specific content windows. A game can share its engine across ages,
  // but the visible levels/content must match the selected age.
  // minLevel is important for older players: they should not be shown
  // child-level variants such as Sudoku 4x4 when a harder content tier exists.
  /*
   * AGE CONTENT CATALOG
   * -------------------
   * The age selector must change the actual game catalog, not only numbers,
   * hints, or level bounds. School is the broad/default catalog. Preschool
   * receives a curated first-learning set; Teen removes the explicitly
   * child-level activities and keeps the deeper strategy/science/language set.
   */
  // Explicit content catalog. The age selector filters the HOME GAME CARDS
  // by these real registry IDs. Difficulty alone is NOT an age filter.
  const PRESCHOOL_IDS=new Set([
    // Visual / first-learning
    'fw_letter_catcher','fw_letter_tracing','fw_shape_builder','fw_color_detective',
    'fw_spot_difference','fw_shadow_match','fw_pixel_artist','fw_tangram_studio',
    'fw_color_by_number','fw_tower_of_hanoi',
    'maze-explorer','pattern-detective','memory-expedition',
    // Early numbers
    'fw_math_factory','fw_number_train','ten-quest','num-builder',
    // Early science / world
    'fw_animal_habitat','fw_animal_facts','fw_color_mixer','fw_water_cycle',
    'fw_waterworks','world-explorer','fw_world_explorer_2',
    // Simple logic / matching
    'puzzle','match','guess','fw_find_intruder','fw_pattern_orchestra',
    'count','letters','colors','odd','pattern','order','memory','bubbles'
  ]);

  const TEEN_HIDDEN_IDS=new Set([
    // Preschool / early-childhood games
    'puzzle','match','guess','fw_letter_catcher','alphabet-safari',
    'fw_shape_builder','fw_color_detective','fw_spot_difference',
    'fw_shadow_match','fw_pixel_artist','fw_tangram_studio',
    'maze-explorer','pattern-detective','memory-expedition',
    'ten-quest','num-builder','fw_math_factory','fw_number_train',
    'fw_animal_habitat','fw_animal_facts','fw_color_mixer',
    'fw_water_cycle','fw_waterworks','world-explorer','fw_world_explorer_2',
    'count','letters','colors','odd','pattern','order','memory','bubbles',
    // Child-oriented geography drills
    'asia','africa','europe','north-america','south-america','oceania','antarctica',
    // Basic time / language
    'clock-master','word-crafter'
  ]);

  const SCHOOL_HIDDEN_IDS=new Set([
    // Keep the full educational catalog for school age; only explicitly
    // advanced adult-style modes can be added here later.
  ]);

  const ACTIVITY_RULES={
    sudoku:{preschool:{minLevel:1,maxLevel:3},school:{minLevel:1,maxLevel:5},teen:{minLevel:4,maxLevel:8}},
    chess:{preschool:{available:false},school:{minLevel:1,maxLevel:4},teen:{minLevel:1,maxLevel:8}},
    backgammon:{preschool:{available:false},school:{minLevel:1,maxLevel:5},teen:{minLevel:1,maxLevel:8}},
    puzzle:{preschool:{minLevel:1,maxLevel:3},school:{minLevel:1,maxLevel:5},teen:{minLevel:3,maxLevel:5}},
    match:{preschool:{minLevel:1,maxLevel:3},school:{minLevel:1,maxLevel:5},teen:{minLevel:3,maxLevel:5}},
    guess:{preschool:{minLevel:1,maxLevel:3},school:{minLevel:1,maxLevel:5},teen:{minLevel:3,maxLevel:5}}
  };

  function activityRule(activity){
    const id=typeof activity==='string'?activity:(activity&&activity.id);
    const p=getProfile();
    const explicit=ACTIVITY_RULES[id]&&ACTIVITY_RULES[id][p.id];
    if(explicit) return explicit;

    if(p.id==='preschool') return PRESCHOOL_IDS.has(id)?{minLevel:1,maxLevel:p.maxLevels}:{available:false};
    if(p.id==='teen') return TEEN_HIDDEN_IDS.has(id)?{available:false}:{minLevel:1,maxLevel:p.maxLevels};
    if(p.id==='school') return SCHOOL_HIDDEN_IDS.has(id)?{available:false}:{minLevel:1,maxLevel:p.maxLevels};
    return {minLevel:1,maxLevel:p.maxLevels};
  }
  function isActivityAvailable(activity){
    const rule=activityRule(activity);
    return !!rule && rule.available !== false;
  }
  function levelBounds(activity,declared){
    const p=getProfile();
    const declaredMax=Math.max(1,Number(declared)||p.maxLevels);
    const rule=activityRule(activity);
    const min=Math.max(1,Math.min(Number(rule&&rule.minLevel)||1,declaredMax));
    const max=Math.max(min,Math.min(declaredMax,p.maxLevels,Number(rule&&rule.maxLevel)||declaredMax));
    return {min,max};
  }
  function maxLevels(activity,declared){
    return levelBounds(activity,declared).max;
  }
  function minLevel(activity,declared){
    return levelBounds(activity,declared).min;
  }
  function installUi(){
    if(document.getElementById('fw-age-selector'))return;
    const host=document.querySelector('#home .tagline')||document.querySelector('#home');
    if(!host)return;
    const wrap=document.createElement('div');
    wrap.id='fw-age-selector';
    wrap.style.cssText='margin:10px auto 18px;display:flex;flex-direction:column;gap:8px;align-items:center;';
    wrap.innerHTML='<div data-age-label="title" style="font-weight:800;font-size:16px">اختر الفئة العمرية</div>'+
      '<div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center">'+
      '<button data-age="4" data-age-button="preschool" style="padding:8px 13px;border:3px solid #33305A;border-radius:14px;background:#fff;font:inherit;font-weight:800">🧸 3–5 سنوات</button>'+
      '<button data-age="9" data-age-button="school" style="padding:8px 13px;border:3px solid #33305A;border-radius:14px;background:#fff;font:inherit;font-weight:800">🎒 6–13 سنة</button>'+
      '<button data-age="14" data-age-button="teen" style="padding:8px 13px;border:3px solid #33305A;border-radius:14px;background:#fff;font:inherit;font-weight:800">🧠 14+ سنة</button></div>'+
      '<div data-age-label="count" style="font-weight:800;font-size:14px;opacity:.85"></div>';
    host.parentNode.insertBefore(wrap,host.nextSibling);
    wrap.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{setAge(b.dataset.age);refreshButtons();}));
    refreshButtons();
  }
  function refreshLanguage(){
    const wrap=document.getElementById('fw-age-selector');
    if(!wrap)return;
    const en=window.FunWorldI18n&&FunWorldI18n.language==='en';
    const title=wrap.querySelector('[data-age-label="title"]');
    if(title)title.textContent=en?'Choose age group':'اختر الفئة العمرية';
    wrap.querySelectorAll('[data-age-button]').forEach(b=>{
      const key=b.dataset.ageButton;
      const p=PROFILES[key];
      b.textContent=(key==='preschool'?'🧸 ':key==='school'?'🎒 ':'🧠 ')+(en?p.labelEn:p.labelAr);
    });
    wrap.dir=en?'ltr':'rtl';
    refreshGameCount();
  }
  function refreshButtons(){
    const p=getProfile();
    document.querySelectorAll('#fw-age-selector button').forEach(b=>{
      b.style.background=(profileForAge(b.dataset.age).id===p.id)?'#FFD34D':'#fff';
    });
    document.documentElement.dataset.fwAge=p.id;
    refreshLanguage();
    refreshGameCount();
  }
  function refreshGameCount(){
    const wrap=document.getElementById('fw-age-selector');
    if(!wrap)return;
    const count=wrap.querySelector('[data-age-label="count"]');
    if(!count)return;
    const cards=[...document.querySelectorAll('.menu .mcard[data-game-id]')];
    const visible=cards.filter(card=>!card.hidden && card.style.display!=='none').length;
    const en=window.FunWorldI18n&&FunWorldI18n.language==='en';
    count.textContent=(en?'Available games: ':'الألعاب المناسبة للفئة: ')+visible;
    // Keep the main catalog total dynamic too; 68 was a stale hard-coded
    // label and drifted as the registry grew.
    const catalog=document.querySelector('[data-fw-activity-count]');
    if(catalog){
      const total=cards.length;
      catalog.textContent=en?total+' activities':total+' نشاطًا';
    }
  }
  function boot(){
    if(!state)setAge(6);
    else document.documentElement.dataset.fwAge=state.profile.id;
    installUi();
    window.addEventListener('funworld-language-change',refreshLanguage);
    const menu=document.querySelector('.menu');
    if(menu){
      const observer=new MutationObserver(()=>refreshGameCount());
      observer.observe(menu,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','style']});
      refreshGameCount();
    }
  }
  window.FunWorldAge={profiles:PROFILES,activityRules:ACTIVITY_RULES,getAge,getProfile,setAge,difficulty,maxLevels,minLevel,levelBounds,isActivityAvailable,profileForAge,effectiveLevel,bindActivity,boot};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
