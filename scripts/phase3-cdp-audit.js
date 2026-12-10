'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, response => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { body += chunk; });
      response.on('end', () => {
        try { resolve(JSON.parse(body)); } catch (error) { reject(error); }
      });
    }).on('error', reject);
  });
}

async function main() {
  const targets = await getJson('http://127.0.0.1:9222/json');
  const page = targets.find(target => target.type === 'page');
  if (!page) throw new Error('No CDP page target');

  const socket = new WebSocket(page.webSocketDebuggerUrl);
  let nextId = 0;
  const pending = new Map();
  const runtimeErrors = [];

  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') {
      runtimeErrors.push(message.params.exceptionDetails.text || 'Runtime exception');
    }
    if (message.method === 'Log.entryAdded') {
      const entry = message.params.entry;
      if (entry.level === 'error' || entry.level === 'warning') runtimeErrors.push(entry.text);
    }
  };

  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = error => reject(error);
  });

  function send(method, params = {}) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  }

  async function wait(ms) {
    await evaluate(`new Promise(resolve=>setTimeout(resolve,${ms}))`);
  }

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Log.enable');

  await evaluate(`FunWorldAge && FunWorldAge.setAge(9); true`);
  await wait(400);

  const ids = [
    'puzzle','match','guess','world-explorer','alphabet-safari','word-crafter','maze-explorer','pattern-detective','ten-quest','num-builder','memory-expedition','cosmic-ttt','clock-master',
    'fw_math_factory','fw_letter_catcher','fw_shape_builder','fw_spot_difference','fw_color_detective','fw_world_explorer_2','fw_water_cycle','fw_royal_checkers',
    'fw_math_bakery','fw_number_train','fw_equation_builder','fw_logic_locks','fw_word_detective','fw_sentence_builder','fw_sound_letter','fw_energy_lab','fw_eco_builder','fw_science_sorter','fw_map_explorer','fw_culture_quest',
    'fw_pipe_flow','fw_shadow_match','fw_tangram_studio','fw_pixel_artist','fw_rhythm_memory','fw_traffic_controller','fw_bridge_builder','fw_magnet_lab','fw_waterworks','fw_space_landing','fw_roman_numbers','fw_connect_four',
    'fw_color_mixer','fw_animal_habitat','fw_food_chain','fw_solar_system','fw_clock_workshop','fw_money_match','fw_fraction_pizza','fw_measure_lab','fw_direction_navigator','fw_find_intruder','fw_animal_facts','fw_pattern_orchestra',
    'count','math','letters','odd','pattern','colors','order','memory','bubbles','sudoku','chess','backgammon'
  ];

  const artifactDir = path.resolve('artifacts/phase3');
  fs.mkdirSync(artifactDir, { recursive: true });
  const results = [];

  for (const id of ids) {
    runtimeErrors.length = 0;

    const launch = await evaluate(`(async()=>{try{if(typeof go==='function')go(${JSON.stringify(id)});await new Promise(r=>setTimeout(r,600));const active=document.querySelector('.screen.active');const section=document.getElementById(${JSON.stringify(id)});return {cur:typeof cur==='undefined'?null:cur,active:active?.id||null,section:!!section,buttons:[...(section?.querySelectorAll('button')||[])].filter(b=>!b.disabled).length,text:(active?.innerText||'').slice(0,500)}}catch(e){return {exception:String(e&&e.stack||e)}}})()`);

    const interaction = await evaluate(`(async()=>{try{const section=document.querySelector('.screen.active');if(!section)return {clicked:false,reason:'no active screen'};const def=window.FunWorld&&FunWorld.registry&&FunWorld.registry.get(${JSON.stringify(id)});const answer=def?.answer??def?.targetSum??def?.answerText??null;const candidates=[...section.querySelectorAll('button')].filter(b=>!b.disabled&&!b.classList.contains('level-btn')&&b.offsetParent!==null);let button=null;if(answer!==null){button=candidates.find(b=>String(b.dataset.v??b.dataset.answer??b.textContent).includes(String(answer)))||null;}button=button||candidates.find(b=>b.dataset.pit!==undefined||b.dataset.i!==undefined||b.dataset.v!==undefined||b.classList.contains('g4b')||b.classList.contains('g3b')||b.classList.contains('g2b')||b.classList.contains('qopt'))||candidates[0]||null;if(!button)return {clicked:false,reason:'no enabled gameplay button',answer:answer};button.click();await new Promise(r=>setTimeout(r,700));return {clicked:true,label:(button.textContent||button.dataset.answer||button.dataset.v||'').trim(),answer:answer,overlay:!!document.querySelector('.overlay.show'),active:document.querySelector('.screen.active')?.id||null,text:(document.querySelector('.screen.active')?.innerText||'').slice(0,500)}}catch(e){return {clicked:false,exception:String(e&&e.stack||e)}}})()`);

    const restartBack = await evaluate(`(async()=>{try{const again=document.getElementById('againBtn')||document.querySelector('button[data-restart],[data-reset]')||[...document.querySelectorAll('button')].find(b=>/again|restart|new|replay|إعادة|جديد|مرة أخرى|جدي/i.test(b.textContent||''));if(again)again.click();await new Promise(r=>setTimeout(r,250));if(typeof go==='function')go('home');await new Promise(r=>setTimeout(r,350));return {restart:!!again,backActive:(document.querySelector('.screen.active')?.id||null)==='home',home:document.querySelector('.screen.active')?.id||null}}catch(e){return {restart:false,backActive:false,exception:String(e&&e.stack||e)}}})()`);

    const errors = [...runtimeErrors];
    let status = 'NOT TESTED';
    if (launch.exception || interaction.exception || restartBack.exception || errors.length) status = 'FAIL';
    else if (launch.active === id || launch.cur === id || launch.section) {
      status = interaction.clicked && restartBack.restart && restartBack.backActive ? 'PASS' : 'NOT TESTED';
    }

    if (status !== 'PASS') {
      const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      fs.writeFileSync(path.join(artifactDir, `${id}.png`), Buffer.from(shot.data, 'base64'));
    }

    results.push({ id, status, launch, interaction, restartBack, errors });
    console.log(JSON.stringify(results.at(-1)));
  }

  fs.writeFileSync(path.resolve('artifacts/phase3-results.json'), JSON.stringify(results, null, 2));
  socket.close();
}

main().catch(error => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
