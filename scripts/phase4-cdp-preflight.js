'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const outputDir = path.resolve('artifacts/phase4/preflight');

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, response => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { body += chunk; });
      response.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (error) {
          reject(error);
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  const targets = await getJson('http://127.0.0.1:9222/json');
  const page = targets.find(target => target.type === 'page' && target.url === 'file:///android_asset/index.html');
  if (!page) throw new Error('FunWorld page target not found');

  const socket = new WebSocket(page.webSocketDebuggerUrl);
  let nextId = 0;
  const pending = new Map();
  const consoleErrors = [];
  const exceptions = [];
  const failedRequests = [];
  const requestUrls = new Map();

  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
      return;
    }

    if (message.method === 'Runtime.exceptionThrown') {
      exceptions.push({
        text: message.params.exceptionDetails.text || 'Runtime exception',
        timestamp: new Date().toISOString()
      });
    } else if (message.method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(message.params.type)) {
      consoleErrors.push({
        type: message.params.type,
        text: message.params.args.map(arg => arg.value || arg.description || '').join(' '),
        timestamp: new Date().toISOString()
      });
    } else if (message.method === 'Log.entryAdded' && ['error', 'warning'].includes(message.params.entry.level)) {
      consoleErrors.push({
        level: message.params.entry.level,
        text: message.params.entry.text,
        timestamp: new Date().toISOString()
      });
    } else if (message.method === 'Network.requestWillBeSent') {
      requestUrls.set(message.params.requestId, message.params.request.url);
    } else if (message.method === 'Network.loadingFailed') {
      failedRequests.push({
        requestId: message.params.requestId,
        url: requestUrls.get(message.params.requestId) || null,
        errorText: message.params.errorText,
        canceled: message.params.canceled,
        timestamp: new Date().toISOString()
      });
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
    const response = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  }

  try {
    await send('Runtime.enable');
    await send('Log.enable');
    await send('Network.enable');
    await send('Page.enable');

    const pageState = await evaluate(`(() => {
      const activities = window.FunWorld && FunWorld.registry && FunWorld.registry.getAll
        ? FunWorld.registry.getAll().map(activity => ({
            id: activity.id,
            title: activity.title,
            category: activity.category
          }))
        : [];
      const catalogCards = [...document.querySelectorAll('.mcard')].map(card => ({
        id: card.dataset.gameId || card.getAttribute('data-game-id') || card.id || null,
        title: (card.innerText || '').trim().slice(0, 160)
      }));
      const visible = element => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return rect.width > 0 && rect.height > 0 && style.display !== 'none' &&
          style.visibility !== 'hidden' && Number(style.opacity) > 0;
      };
      return {
        title: document.title,
        href: location.href,
        readyState: document.readyState,
        registryCount: activities.length,
        activities,
        catalogCardCount: catalogCards.length,
        catalogCards,
        activeScreen: document.querySelector('.screen.active')?.id || null,
        visibleControls: [...document.querySelectorAll('.screen.active button, .screen.active [role="button"], .screen.active input, .screen.active select')]
          .filter(visible)
          .slice(0, 100)
          .map(element => ({
            tag: element.tagName,
            type: element.type || null,
            text: (element.innerText || element.value || element.getAttribute('aria-label') || '').trim().slice(0, 160),
            disabled: !!element.disabled
          }))
      };
    })()`);

    const screenshot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false
    });
    await new Promise(resolve => setTimeout(resolve, 1500));
    const passiveNetworkFailures = failedRequests.slice();
    const passiveConsoleErrors = consoleErrors.slice();
    const passiveExceptions = exceptions.slice();

    const probeStart = failedRequests.length;
    const probeResult = await evaluate(`new Promise(resolve => {
      const image = new Image();
      const timer = setTimeout(() => resolve('timed out'), 3000);
      image.onload = () => { clearTimeout(timer); resolve('unexpectedly loaded'); };
      image.onerror = () => { clearTimeout(timer); resolve('failed as expected'); };
      image.src = 'file:///android_asset/__phase4_cdp_missing_asset_probe__.png';
    })`);
    await new Promise(resolve => setTimeout(resolve, 300));
    const probeFailures = failedRequests.slice(probeStart);

    const device = await getJson('http://127.0.0.1:9222/json/version');
    const result = {
      testedAt: new Date().toISOString(),
      target: {
        title: page.title,
        url: page.url,
        type: page.type,
        attached: JSON.parse(page.description || '{}').attached === true,
        viewport: {
          width: JSON.parse(page.description || '{}').width || null,
          height: JSON.parse(page.description || '{}').height || null
        }
      },
      browser: device.Browser,
      androidUserAgent: device['User-Agent'],
      pageState,
      passiveObservations: {
        consoleErrors: passiveConsoleErrors,
        exceptions: passiveExceptions,
        failedRequests: passiveNetworkFailures
      },
      networkObserverProbe: {
        method: 'Detached Image() request for a deliberately nonexistent bundled asset; no DOM insertion or app data changes.',
        result: probeResult,
        capturedFailures: probeFailures
      }
    };

    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(path.join(outputDir, 'baseline.png'), Buffer.from(screenshot.data, 'base64'));
    fs.writeFileSync(path.join(outputDir, 'preflight.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
    console.log(`Baseline screenshot: ${path.join(outputDir, 'baseline.png')}`);
    console.log(`Preflight metadata: ${path.join(outputDir, 'preflight.json')}`);
    console.log('Read-only preflight: no clicks, navigation, or application data changes performed.');
  } finally {
    socket.close();
  }
}

main().catch(error => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
