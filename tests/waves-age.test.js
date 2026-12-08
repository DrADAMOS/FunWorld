/* Run: node tests/waves-age.test.js — no browser/dependencies required. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
let seed=123456;
const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
class Element{
 constructor(tag='div'){this.tagName=tag;this.dataset={};this.style={};this.children=[];this.attributes={};this.className='';this.textContent='';this.disabled=false;this.removed=false;this.classList={add:()=>{},remove:()=>{},toggle:()=>{}}}
 set innerHTML(html){this.html=html;this.children=[];for(const m of html.matchAll(/<(button|div|span)\b([^>]*)>/g)){const e=new Element(m[1]);for(const a of m[2].matchAll(/([\w-]+)="([^"]*)"/g)){e.attributes[a[1]]=a[2];if(a[1]==='class')e.className=a[2];if(a[1]==='id')e.id=a[2];if(a[1].startsWith('data-'))e.dataset[a[1].slice(5)]=a[2]}this.children.push(e)}}
 get innerHTML(){return this.html||''}
 querySelectorAll(sel){return this.children.filter(e=>!e.removed&&(sel==='[data-v]'?e.dataset.v!==undefined:sel.startsWith('.')?e.className.split(' ').includes(sel.slice(1)):sel.startsWith('#')?e.id===sel.slice(1):sel.startsWith('[data-')?(()=>{const m=sel.match(/\[data-(\w+)="([^"]*)"\]/);return m&&e.dataset[m[1]]===m[2]})():false))}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 appendChild(e){this.children.push(e);return e}
 remove(){this.removed=true}
 getAttribute(n){return this.attributes[n]}
 insertAdjacentHTML(_,html){this.html=(this.html||'')+html}
 closest(){return this}
}
const games=new Map(),timers=new Map(),victories=[];
let tid=0;
const document={readyState:'loading',head:new Element(),documentElement:{dataset:{}},getElementById:()=>null,createElement:t=>new Element(t),addEventListener:()=>{},querySelector:()=>null,querySelectorAll:()=>[]};
const world={registry:{register:g=>games.set(g.id,g)},art:{picture:(token,label)=>`<span>${token} ${label||''}</span>`},sounds:{correct(){},wrong(){},tap(){}},ui:{recordAnswer(){},showVictoryModal:(...v)=>victories.push(v)}};
const context={window:null,document,FunWorld:world,console:{log(){}},Math:Object.assign(Object.create(Math),{random}),localStorage:{getItem:()=>null,setItem(){}},CustomEvent:function(){},setTimeout:fn=>{timers.set(++tid,fn);return tid},clearTimeout:id=>timers.delete(id)};
context.window=context;context.dispatchEvent=()=>{};context.addEventListener=()=>{};vm.createContext(context);
const publicDir=path.resolve(__dirname,'../app/src/main/assets');
vm.runInContext(fs.readFileSync(path.join(publicDir,'funworld-age.js'),'utf8'),context);
for(let i=1;i<=4;i++)vm.runInContext(fs.readFileSync(path.join(publicDir,`activities/g${i}-original.js`),'utf8'),context);
assert.equal(games.size,44);
function start(id,age,level=1){context.FunWorldAge.setAge(age);const g=games.get(id),c=new Element();g.startLevel(level,c);assert.equal(g.currentLevel,level,`${id}: logical level preserved`);assert.ok(g.challengeLevel>=1&&g.challengeLevel<=8);return {g,c}}
let samples=0;
for(const age of [4,9,16])for(const level of [1,context.FunWorldAge.profileForAge(age).maxLevels])for(let repetition=0;repetition<12;repetition++){
 for(const id of ['fw_math_factory','fw_math_bakery','fw_space_landing','fw_money_match']){const {g,c}=start(id,age,level);const a=g.fuel||g.a,b=g.reserve||g.b;const value=g.op==='−'?a-b:g.op==='×'?a*b:a+b;assert.equal(g.answer,value);assert.ok(g.answer>=0&&g.answer<=Math.max(3,g.ageDifficulty.mathMax));const answers=c.querySelectorAll('[data-v]').map(e=>e.dataset.v);assert.equal(answers.filter(x=>x===String(g.answer)).length,1);assert.equal(new Set(answers).size,answers.length);samples++}
 const {g:pipe}=start('fw_pipe_flow',age,level);assert.ok(pipe.n<=5);for(const cell of pipe.all){let mask=cell.mask,rotatable=false;for(let r=0;r<4;r++){if(mask===cell.solution)rotatable=true;mask=((mask<<1)|(mask>>3))&15}assert.ok(rotatable);cell.mask=cell.solution}assert.ok(pipe.solved(),'generated pipe solution must connect endpoints');
 const {g:spot}=start('fw_spot_difference',age,level);assert.equal(spot.before.filter((v,i)=>v!==spot.after[i]).length,1);
 const {g:train}=start('fw_number_train',age,level);assert.equal(train.answer,train.seq[train.missing]);assert.ok(train.seq.every((v,i)=>!i||v-train.seq[i-1]===train.step));
 const {g:orchestra}=start('fw_pattern_orchestra',age,level);assert.equal(orchestra.answer,orchestra.seq.at(-1));assert.equal(orchestra.shown.at(-1),'❓');assert.ok(orchestra.seq.every((v,i)=>v===orchestra.base[i%orchestra.base.length]));
 const {g:nav}=start('fw_direction_navigator',age,level);assert.ok(nav.target.every(v=>v>=0&&v<nav.n));assert.ok(nav.target[0]!==nav.start[0]||nav.target[1]!==nav.start[1]);
}
function complexities(id,get){return [4,9,16].map(age=>get(start(id,age).g))}
assert.deepEqual(complexities('fw_spot_difference',g=>g.n),[3,4,5]);
assert.deepEqual(complexities('fw_pipe_flow',g=>g.route.length),[5,7,25]);
assert.deepEqual(complexities('fw_number_train',g=>g.seq.length),[4,5,8]);
assert.deepEqual(complexities('fw_pattern_orchestra',g=>g.base.length),[2,3,5]);
assert.deepEqual(complexities('fw_connect_four',g=>`${g.rows}x${g.cols}`),['4x4','5x6','6x7']);
assert.deepEqual(complexities('fw_direction_navigator',g=>g.n),[3,5,7]);
assert.deepEqual(complexities('fw_sentence_builder',g=>g.sentenceParts.length),[2,3,6]);
assert.deepEqual(complexities('fw_food_chain',g=>g.chainParts.length),[2,3,5]);
assert.deepEqual(complexities('fw_rhythm_memory',g=>g.seq.length),[3,4,5]);
assert.deepEqual(complexities('fw_traffic_controller',g=>g.answer.length),[3,4,5]);
assert.deepEqual(complexities('fw_magnet_lab',g=>g.materialPool.length),[2,6,10]);
// Smoke every wave activity at each age and at its maximum logical level.
for(const age of [4,9,16])for(const level of [1,context.FunWorldAge.profileForAge(age).maxLevels])for(const id of games.keys()){start(id,age,level);games.get(id).stop()}
for(const id of ['fw_equation_builder','fw_tangram_studio','fw_food_chain']){
 const {g,c}=start(id,16,2),tier=g.challengeLevel;
 if(id==='fw_equation_builder')for(let i=g.parts.length-1;i>=0;i--)c.onclick({target:c.querySelector(`[data-i="${i}"]`)});
 else if(id==='fw_tangram_studio'){const b=c.querySelector('[data-v="●"]');for(let i=0;i<g.answer.length;i++)c.onclick({target:b})}
 else for(const part of g.chainParts.slice().reverse())c.onclick({target:c.querySelectorAll('.g4b').find(b=>b.getAttribute('aria-label')===part[1])});
 assert.ok(timers.has(g.timeoutId),`${id}: retry scheduled`);timers.get(g.timeoutId)();assert.equal(g.currentLevel,2);assert.equal(g.challengeLevel,tier);
}
// Input/victory callbacks must report the logical level, not the content tier.
const {g,c}=start('fw_math_factory',16,2);c.onclick({target:c.querySelector(`[data-v="${g.answer}"]`)});const winTimer=g.timeoutId;timers.get(winTimer)();assert.equal(victories.at(-1)[1],2);
console.log(`PASS: 44 activity smoke tests across three ages; ${samples} bounded arithmetic samples; pipe rotation-solvability, unique choices, sequence answers, board differences, logical progression/victory.`);
