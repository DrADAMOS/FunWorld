'use strict';
const fs = require('node:fs');
const http = require('node:http');

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, response => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { body += chunk; });
      response.on('end', () => resolve(JSON.parse(body)));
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
  const failures = [];

  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const handler = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) handler.reject(new Error(message.error.message));
      else handler.resolve(message.result);
    }
    if (message.method === 'Network.loadingFailed') {
      failures.push(message.params);
    }
  };

  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });

  function send(method, params = {}) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  }

  await send('Runtime.enable');
  await send('Network.enable');

  const ids = ['alphabet-safari','memory-expedition','fw_letter_catcher','fw_spot_difference','fw_word_detective','fw_sound_letter','fw_solar_system','fw_measure_lab','fw_direction_navigator','fw_find_intruder','fw_animal_facts','fw_pattern_orchestra','letters','odd','pattern'];
  const output = [];

  await evaluate(`FunWorldAge && FunWorldAge.setAge(9); true`);
  for (const id of ids) {
    failures.length = 0;
    await evaluate(`(async()=>{if(typeof go==='function')go(${JSON.stringify(id)});await new Promise(r=>setTimeout(r,900));return true})()`);
    const urlMap = new Map();
    for (const failure of failures) {
      urlMap.set(failure.requestId, failure.errorText);
    }
    output.push({ id, failures: failures.map(failure => ({ errorText: failure.errorText, canceled: failure.canceled, type: failure.type })) });
  }
  fs.writeFileSync('artifacts/phase3-network-failures.json', JSON.stringify(output, null, 2));
  console.log(JSON.stringify(output, null, 2));
  socket.close();
}

main().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
