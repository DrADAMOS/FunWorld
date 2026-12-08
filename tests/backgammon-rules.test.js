'use strict';
// Run with: node tests/backgammon-rules.test.js (or include in the tests/*.test.js loop).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..','app/src/main/assets');
function harness(file,expose=''){
 const storage=new Map(),listeners={},ids=new Map();let ctx;
 class Element{constructor(){this.children=[];this.dataset={};this.style={};this.parts=new Map();this.className='';this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.disabled=false;}
 set innerHTML(s){this.html=s;this.children=[]}get innerHTML(){return this.html||''}appendChild(el){this.children.push(el);if(el.id)ids.set(el.id,el);return el}addEventListener(){}
 querySelector(sel){if(sel.startsWith('[data-game-id=')){const id=sel.match(/"([^"]+)"/)[1];return this.children.find(c=>c.dataset.gameId===id)||null}if(!this.parts.has(sel))this.parts.set(sel,new Element());return this.parts.get(sel)}querySelectorAll(){return []}getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}remove(){}
 }
 const main=new Element(),menu=new Element();for(const id of ['againBtn','hudTitle'])ids.set(id,new Element());
 const document={readyState:'loading',head:new Element(),body:new Element(),documentElement:new Element(),activeElement:null,createElement:()=>new Element(),getElementById:id=>ids.get(id)||null,querySelector:sel=>sel==='main'?main:sel==='.menu'?menu:sel==='.screen.active'?ids.get(ctx.cur)||null:null,querySelectorAll:()=>[],addEventListener:(n,f)=>(listeners[n]||=[]).push(f)};
 const sandbox={document,console,location:{search:''},cur:'home',hudTitle:ids.get('hudTitle'),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},addEventListener:(n,f)=>(listeners[n]||=[]).push(f),$:id=>ids.get(id),shuffle:a=>a,rnd:a=>a[0],sPop(){},sGood(){},sBad(){},say(){},beep(){},burst(){},CHARS:[],FunWorld:{ui:{},art:{picture:x=>x}},go:id=>{sandbox.cur=id}};sandbox.window=sandbox;ctx=vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,'funworld-age.js'),'utf8'),ctx);ctx.FunWorldAge.renderActivityInfo=()=>{};ctx.FunWorldAge.refreshCatalog=()=>{};
 function age(id){ctx.localStorage.setItem('funworld_age_profile_v1',JSON.stringify({age:id==='preschool'?4:id==='school'?9:14}));vm.runInContext(fs.readFileSync(path.join(root,'funworld-age.js'),'utf8'),ctx);ctx.FunWorldAge.renderActivityInfo=()=>{};ctx.FunWorldAge.refreshCatalog=()=>{}}
 let source=fs.readFileSync(path.join(root,file),'utf8');if(expose){const i=source.lastIndexOf('})();');source=source.slice(0,i)+expose+'\n'+source.slice(i)}vm.runInContext(source,ctx);return {ctx,storage,menu,ids,age,Element};
}
const tests=[];function test(name,fn){tests.push([name,fn])}function fresh(profile='school',expose=''){const h=harness('backgammon.js',expose);h.age(profile);h.ctx.FunWorldBackgammon.start();return {h,g:h.ctx.FunWorldBackgammon}}
// Synthetic checker-conserving test positions; these deliberately replace the normal opening board.
function board(g,color,placements,dice,bar={w:0,b:0}){const s=g.state;s.points=Array.from({length:24},()=>[]);for(const [p,c,n] of placements)s.points[p]=Array(n).fill(c);s.bar={...bar};s.off={w:0,b:0};for(const c of ['w','b'])s.off[c]=s.checkerCount-s.bar[c]-s.points.flat().filter(x=>x===c).length;s.turn=color;s.dice=[...dice];s.moves=[];s.selected=null}
function conservation(s){for(const c of ['w','b'])assert.equal(s.points.flat().filter(x=>x===c).length+s.bar[c]+s.off[c],s.checkerCount);for(const p of s.points)assert.ok(p.every(x=>x==='w')||p.every(x=>x==='b'))}
function renderedRows(h){
 const markup=h.ids.get('backgammon').querySelector('.qopts').innerHTML;
 const buttons=[...markup.matchAll(/<button\b([^>]*data-point="\d+"[^>]*)>([\s\S]*?)<\/button>/g)];
 assert.equal(buttons.length,24);
 return Object.fromEntries(['top','bottom'].map(row=>[row,buttons.filter(m=>/class="bg-point bg-bottom/.test(m[1])===(row==='bottom')).map(m=>({index:Number(m[1].match(/data-point="(\d+)"/)[1]),number:Number(m[2].match(/bg-point-number"[^>]*>(\d+)/)[1]),w:(m[2].match(/bg-checker bg-white/g)||[]).length,b:(m[2].match(/bg-checker bg-black/g)||[]).length}))]));
}
test('full opening matches standard White-side view in both languages',()=>{
 const {h,g}=fresh('teen','window.__bgTest={render};');
 for(const language of ['ar','en']){
  h.ctx.FunWorldI18n={language};h.ctx.__bgTest.render();
  const rows=renderedRows(h);
  assert.deepEqual(rows.top.map(p=>p.number),Array.from({length:12},(_,i)=>13+i));
  assert.deepEqual(rows.bottom.map(p=>p.number),Array.from({length:12},(_,i)=>12-i));
  assert.deepEqual(rows.top.filter(p=>p.w||p.b).map(p=>[p.number,p.w,p.b]),[[13,5,0],[17,0,3],[19,0,5],[24,2,0]]);
  assert.deepEqual(rows.bottom.filter(p=>p.w||p.b).map(p=>[p.number,p.w,p.b]),[[12,0,5],[8,3,0],[6,5,0],[1,0,2]]);
  for(const p of [...rows.top,...rows.bottom])assert.equal(p.number,24-p.index);
 }
 conservation(g.state);
});
test('White-side view preserves an already-played saved position without remapping it',()=>{
 const {h,g}=fresh('teen','window.__bgTest={render};');
 g.state.dice=[5,1];g.move(11,16,5);
 assert.equal(g.state.points[11].length,4);assert.equal(g.state.points[16].length,4);
 const before=JSON.stringify(g.state);g.stop();g.start();assert.equal(JSON.stringify(g.state),before);
 h.ctx.__bgTest.render();const rows=renderedRows(h);
 assert.equal(rows.top.find(p=>p.number===13).w,4);assert.equal(rows.bottom.find(p=>p.number===8).w,4);
 conservation(g.state);
});
for(const c of ['w','b']){const other=c==='w'?'b':'w',idx=i=>c==='w'?i:23-i;
 test(c+': mandatory bar reentry, hit, and blocking',()=>{const {g}=fresh();board(g,c,[[idx(10),c,1],[idx(0),other,1],[idx(1),other,2]],[1,2],{w:c==='w'?1:0,b:c==='b'?1:0});assert.equal(g.legalDestinations(idx(10)).length,0);assert.ok(g.barDestinations().some(m=>m.to===idx(0)&&m.d===1));assert.ok(!g.barDestinations().some(m=>m.to===idx(1)));g.move('bar',idx(0),1);assert.equal(g.state.bar[c],0);assert.equal(g.state.bar[other],1);conservation(g.state)});
 test(c+': fully blocked bar skips once',()=>{const {g}=fresh();board(g,c,[[idx(0),other,2],[idx(1),other,2]],[1,2],{w:c==='w'?1:0,b:c==='b'?1:0});g.normalizeTurn();assert.equal(g.state.turn,other);assert.equal(g.state.dice.length,0);g.normalizeTurn();assert.equal(g.state.turn,other)});
 test(c+': restored blocked roll passes once and persists without moving checkers',()=>{
  for(const profile of ['school','teen'])for(const onBar of [true,false]){
   const {h,g}=fresh(profile),bar={w:0,b:0};if(onBar)bar[c]=1;
   const placements=onBar?[[idx(0),other,2],[idx(1),other,2]]:[[idx(0),c,1],[idx(1),other,2],[idx(2),other,2]];
   board(g,c,placements,[1,2],bar);
   const position=JSON.stringify({points:g.state.points,bar:g.state.bar,off:g.state.off});
   g.stop();g.start();
   assert.equal(g.state.turn,other);assert.equal(g.state.dice.length,0);assert.equal(g.state.selected,null);
   assert.equal(JSON.stringify({points:g.state.points,bar:g.state.bar,off:g.state.off}),position);
   const saved=JSON.parse(h.storage.get('funworld_backgammon_v1')).profiles[profile];
   assert.equal(saved.turn,other);assert.equal(saved.dice.length,0);
   g.stop();g.start();assert.equal(g.state.turn,other);assert.equal(g.state.dice.length,0);
   conservation(g.state);
  }
 });
 test(c+': doubles use all four and change turn only once',()=>{const {g}=fresh();board(g,c,[[idx(6),c,1],[idx(23),other,1]],[2,2,2,2]);for(let n=0;n<4;n++){g.move(idx(6+n*2),idx(8+n*2),2);assert.equal(g.state.turn,n===3?other:c);assert.equal(g.state.dice.length,3-n);conservation(g.state)}g.move(idx(12),idx(14),2);g.normalizeTurn();assert.equal(g.state.turn,other)});
 test(c+': higher die compulsory when only one of two usable',()=>{const {g}=fresh();board(g,c,[[idx(10),c,1],[idx(13),other,2]],[1,2]);assert.ok(g.legalDestinations(idx(10)).length);assert.ok(g.legalDestinations(idx(10)).every(m=>m.d===2));g.move(idx(10),idx(11),1);assert.equal(g.state.points[idx(10)].length,1);g.move(idx(10),idx(12),2);assert.equal(g.state.turn,other);assert.equal(g.state.dice.length,0)});
 test(c+': maximize dice, reject move stranding remaining die',()=>{const {g}=fresh();board(g,c,[[idx(6),c,1],[idx(19),c,1],[idx(20),c,1],[idx(0),other,2],[idx(13),other,2],[idx(15),other,2]],[1,6]);assert.ok(!g.legalDestinations(idx(6)).some(m=>m.d===1));const first=g.legalDestinations(idx(6)).find(m=>m.d===6);assert.ok(first);g.move(first.from,first.to,first.d);assert.equal(g.state.turn,c);assert.equal(g.state.dice.length,1);const second=g.legalDestinations(idx(19)).find(m=>m.d===1);assert.ok(second);g.move(second.from,second.to,second.d);assert.equal(g.state.turn,other);conservation(g.state)});
 test(c+': bearing off exact, overshoot, outside home, victory',()=>{const {g}=fresh();board(g,c,[[idx(18),c,1],[idx(23),c,1]],[6]);assert.ok(g.legalDestinations(idx(18)).some(m=>m.to===null));assert.ok(!g.legalDestinations(idx(23)).some(m=>m.to===null));board(g,c,[[idx(20),c,1],[idx(23),c,1]],[6]);assert.ok(g.legalDestinations(idx(20)).some(m=>m.to===null));assert.ok(!g.legalDestinations(idx(23)).some(m=>m.to===null));board(g,c,[[idx(17),c,1],[idx(23),c,1]],[1]);assert.ok(!g.legalDestinations(idx(23)).some(m=>m.to===null));board(g,c,[[idx(23),c,1]],[1]);g.move(idx(23),null,1);assert.equal(g.state.off[c],7);assert.equal(g.state.turn,c);assert.equal(g.state.dice.length,0);g.roll();assert.equal(g.state.dice.length,0);conservation(g.state)});
}
test('mid-turn persistence and age separation, preschool gate',()=>{const {h,g}=fresh();g.state.dice=[1,2];const before=JSON.stringify(g.state);g.stop();h.age('teen');g.start();assert.equal(g.state.checkerCount,15);g.state.turn='b';g.stop();h.age('school');g.start();assert.equal(JSON.stringify(g.state),before);h.age('preschool');g.start();const snapshot=JSON.stringify(g.state);g.roll();assert.equal(JSON.stringify(g.state),snapshot);h.age('teen');g.start();assert.equal(g.state.turn,'b')});
test('invalid saved state resets and preserves unrelated profiles',()=>{const {h,g}=fresh();g.stop();const keep={sentinel:'other-profile'};h.storage.set('funworld_backgammon_v1',JSON.stringify({profiles:{school:{points:Array.from({length:24},()=>[]),checkerCount:7,turn:'w',bar:{w:0,b:0},off:{w:0,b:0},dice:[],moves:[],selected:null},teen:keep}}));g.start();conservation(g.state);assert.equal(g.state.checkerCount,7);const data=JSON.parse(h.storage.get('funworld_backgammon_v1'));assert.deepEqual(data.profiles.teen,keep)});
test('wrong-count saved game self-heals and preserves other profiles',()=>{const {h,g}=fresh();g.stop();const keep={sentinel:'untouched'};h.storage.set('funworld_backgammon_v1',JSON.stringify({profiles:{school:{points:Array.from({length:24},()=>[]),checkerCount:3,turn:'x',bar:{w:0,b:0},off:{w:0,b:0},dice:[],moves:[],selected:null},teen:keep}}));g.start();conservation(g.state);assert.equal(g.state.checkerCount,7);assert.deepEqual(JSON.parse(h.storage.get('funworld_backgammon_v1')).profiles.teen,keep)});
test('malformed point save self-heals before next roll',()=>{const {h,g}=fresh();g.stop();h.storage.set('funworld_backgammon_v1',JSON.stringify({profiles:{school:{points:Array(24).fill(null),checkerCount:7,turn:'w',bar:{w:0,b:0},off:{w:0,b:0},dice:[],moves:[],selected:null}}}));g.start();g.roll();conservation(g.state)});
test('explicit false-skipped-turn fixture retains current player when a move exists',()=>{const {g}=fresh();board(g,'w',[[0,'w',1],[12,'w',1],[1,'b',2],[2,'b',2]],[1,2]);g.normalizeTurn();assert.equal(g.state.turn,'w');assert.equal(g.state.dice.length,2);assert.ok(g.legalDestinations(12).length)});
test('lookahead and uncached rendering do not mutate caller-owned arrays',()=>{const {h,g}=fresh('school','window.__bgTest={turnOptions,pointHTML,render};');board(g,'w',[[12,'w',1],[23,'b',1]],[1,2]);g.state.off={w:6,b:6};g.state.selected=12;const s=g.state,refs={points:s.points,point:s.points[12],dest:s.points[13],bar:s.bar,off:s.off,dice:s.dice};const values=JSON.stringify(s);h.ctx.__bgTest.turnOptions();assert.equal(JSON.stringify(s),values);assert.equal(s.points,refs.points);assert.equal(s.points[12],refs.point);assert.equal(s.points[13],refs.dest);assert.equal(s.bar,refs.bar);assert.equal(s.off,refs.off);assert.equal(s.dice,refs.dice);h.ctx.__bgTest.pointHTML(12,false);assert.equal(JSON.stringify(s),values);assert.equal(s.points,refs.points);assert.equal(s.dice,refs.dice)});
test('point rendering reflects occupied point and native button markup remains available',()=>{const {h,g}=fresh('school','window.__bgTest={pointHTML,render};');board(g,'w',[[12,'w',1],[23,'b',1]],[1,2]);g.state.off={w:6,b:6};g.state.selected=12;const html=h.ctx.__bgTest.pointHTML(12,false);assert.match(html,/class="bg-count"[^>]*>1<\/span>/);assert.match(html,/<button[^>]*data-point="12"/);h.ctx.__bgTest.render();const markup=h.ids.get('backgammon').querySelector('.qopts').innerHTML;assert.match(markup,/<button[^>]*data-act="roll"/);assert.match(markup,/<button[^>]*data-act="new"/)});
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
test('deterministic realistic full games: 7/15 checker conservation and exact turn progress',()=>{for(const profile of ['school','teen'])for(let seed=1;seed<=2;seed++){const {h,g}=fresh(profile),random=rng(seed);vm.runInContext('Math.random=()=>window.__random()',h.ctx);h.ctx.__random=random;let turns=0;for(;turns<1500&&Math.max(g.state.off.w,g.state.off.b)<g.state.checkerCount;turns++){const player=g.state.turn;g.roll();if(g.state.turn!==player){assert.equal(g.state.dice.length,0);continue}while(g.state.dice.length){const s=g.state,opts=s.bar[player]>0?g.barDestinations():s.points.flatMap((p,i)=>p.includes(player)?g.legalDestinations(i):[]);assert.ok(opts.length,'remaining dice must have a legal move');const m=opts[Math.floor(random()*opts.length)],before=s.dice.length;g.move(m.from,m.to,m.d);conservation(s);assert.ok(s.dice.length<before);if(s.off[player]===s.checkerCount){assert.equal(s.turn,player);assert.equal(s.dice.length,0);break}if(s.dice.length)assert.equal(s.turn,player);else assert.equal(s.turn,player==='w'?'b':'w')}}assert.ok(Math.max(g.state.off.w,g.state.off.b)===g.state.checkerCount,'game did not finish')}});
let failures=0;for(const [name,fn] of tests){try{fn();console.log('PASS '+name)}catch(e){failures++;console.error('FAIL '+name+'\n'+e.stack)}}console.log(`SUMMARY ${tests.length-failures}/${tests.length} passed`);if(failures)process.exitCode=1;
