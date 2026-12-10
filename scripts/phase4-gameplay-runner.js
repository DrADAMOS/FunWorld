'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { execFileSync } = require('node:child_process');

const id = process.argv[2];
if (!id) throw new Error('Usage: node scripts/phase4-gameplay-runner.js <activity-id>');

const competitiveActivities = new Set([
  'cosmic-ttt', 'fw_royal_checkers', 'fw_connect_four', 'chess', 'backgammon'
]);
const outputDir = path.resolve('artifacts/phase4', id, `run-${new Date().toISOString().replace(/[:.]/g, '-')}`);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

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
    } else if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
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
    const requestId = ++nextId;
    return new Promise((resolve, reject) => {
      pending.set(requestId, { resolve, reject });
      socket.send(JSON.stringify({ id: requestId, method, params }));
    });
  }

  async function evaluate(expression) {
    const response = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true
    });
    if (response.exceptionDetails) {
      throw new Error(response.exceptionDetails.exception?.description ||
        response.exceptionDetails.text || 'CDP Runtime.evaluate failed');
    }
    return response.result.value;
  }

  async function screenshot(name) {
    const response = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false
    });
    fs.writeFileSync(path.join(outputDir, name), Buffer.from(response.data, 'base64'));
  }

  async function snapshot() {
    return evaluate(`(() => {
      const screen = document.querySelector('.screen.active');
      const activity = window.FunWorld && FunWorld.registry && FunWorld.registry.get(${JSON.stringify(id)});
      const relevant = activity && {
        id: activity.id,
        currentLevel: activity.currentLevel ?? activity.lv ?? null,
        score: activity.score ?? null,
        requiredScore: activity.requiredScore ?? null,
        answer: activity.answer ?? null,
        target: activity.target ?? null,
        diff: activity.diff ?? null,
        matchedPairs: activity.matchedPairs ?? null,
        totalPairs: activity.totalPairs ?? null,
        cards: Array.isArray(activity.cards) ? activity.cards.map(card => ({
          id: card.id, icon: card.icon, isMatched: card.isMatched, isFlipped: card.isFlipped
        })) : null,
        question: activity.currentQuestion ? {
          item: activity.currentQuestion.item,
          options: activity.currentQuestion.options
        } : null,
        sequence: typeof activity.answer === 'string' && activity.answer.includes('|')
          ? activity.answer.split('|') : null
      };
      return {
        cur: typeof cur === 'undefined' ? null : cur,
        activeScreen: screen && screen.id,
        title: document.getElementById('hudTitle')?.textContent || null,
        text: (screen?.innerText || '').slice(0, 1000),
        overlayVisible: !!document.querySelector('.overlay.show'),
        winTitle: document.getElementById('winTitle')?.textContent || null,
        winMessage: document.getElementById('winMsg')?.textContent || null,
        stars: document.querySelector('.fw-attempt-stars')?.textContent || null,
        activity: relevant,
        controls: [...(screen?.querySelectorAll('button,.mem-card,.qopt,.g1sq,.g2b,.g4b,.alf-btn') || [])]
          .filter(element => !element.disabled)
          .map(element => ({
            tag: element.tagName,
            text: (element.innerText || element.getAttribute('aria-label') || '').trim().slice(0, 120),
            value: element.dataset.v ?? element.dataset.answer ?? null,
            index: element.dataset.i ?? element.dataset.id ?? null,
            className: element.className
          })),
        images: [...(screen?.querySelectorAll('img') || [])].map(image => ({
          src: image.currentSrc || image.src,
          alt: image.alt || null,
          complete: image.complete,
          naturalWidth: image.naturalWidth,
          naturalHeight: image.naturalHeight
        })),
        svgCount: screen?.querySelectorAll('svg').length || 0
      };
    })()`);
  }

  async function clickFirst(selector, index = 0) {
    return evaluate(`(() => {
      const screen = document.querySelector('.screen.active');
      const element = screen?.querySelectorAll(${JSON.stringify(selector)})[${index}];
      if (!element || element.disabled) return false;
      element.click();
      return true;
    })()`);
  }

  async function clickValue(selector, value) {
    return evaluate(`(() => {
      const screen = document.querySelector('.screen.active');
      const element = [...(screen?.querySelectorAll(${JSON.stringify(selector)}) || [])]
        .find(candidate => candidate.dataset.v === ${JSON.stringify(String(value))} ||
          candidate.dataset.answer === ${JSON.stringify(String(value))});
      if (!element || element.disabled) return false;
      element.click();
      return true;
    })()`);
  }

  async function clickData(selector, attribute, value) {
    return evaluate(`(() => {
      const property = ${JSON.stringify(attribute)};
      const screen = document.querySelector('.screen.active');
      const element = [...(screen?.querySelectorAll(${JSON.stringify(selector)}) || [])]
        .find(candidate => candidate.dataset[property] === ${JSON.stringify(String(value))});
      if (!element || element.disabled) return false;
      element.click();
      return true;
    })()`);
  }

  async function clickText(selector, text) {
    return evaluate(`(() => {
      const screen = document.querySelector('.screen.active');
      const element = [...(screen?.querySelectorAll(${JSON.stringify(selector)}) || [])]
        .find(candidate => candidate.textContent.trim() === ${JSON.stringify(String(text))});
      if (!element || element.disabled) return false;
      element.click();
      return true;
    })()`);
  }

  async function moreQuizAnswer() {
    return evaluate(`(() => {
      const screen = document.querySelector('.screen.active');
      const question = screen?.querySelector('.qbox');
      const buttons = [...(screen?.querySelectorAll('.qopt') || [])];
      const questionText = (question?.innerText || '').trim();
      const labels = element => [...(element?.querySelectorAll('svg[aria-label],img[alt]') || [])]
        .map(image => image.getAttribute('aria-label') || image.getAttribute('alt'))
        .filter(Boolean);
      const questionLabels = labels(question);
      const options = buttons.map((button, index) => ({
        index,
        text: (button.innerText || '').trim(),
        labels: labels(button)
      }));
      const letterMap = {
        'أ':'🐰','ب':'🦆','ت':'🍎','ث':'🦊','ج':'🐪','ح':'🐴','خ':'🐑','د':'🐻','ذ':'🌽',
        'ر':'🤖','ز':'🦒','س':'🐟','ش':'☀️','ص':'🚀','ض':'🐸','ط':'✈️','ظ':'✉️','ع':'🍇',
        'غ':'☁️','ف':'🐘','ق':'🌙','ك':'📖','ل':'🍋','م':'🍌','ن':'⭐','ه':'📱','و':'🌹','ي':'✋'
      };
      let expected = null;
      if (${JSON.stringify(id)} === 'letters') {
        const letter = Object.keys(letterMap).find(value => questionText === value);
        const answerLetter = letter || Object.keys(letterMap).find(value => {
          const label = questionLabels[0];
          return label === letterMap[value] ||
            FunWorld.art.resolve(label)?.split('/').pop() === FunWorld.art.resolve(letterMap[value])?.split('/').pop();
        });
        if (letter) {
          expected = options.find(option => option.labels.some(label =>
            label === letterMap[letter] ||
            FunWorld.art.resolve(label)?.split('/').pop() === FunWorld.art.resolve(letterMap[letter])?.split('/').pop()
          ))?.index ?? null;
        } else if (answerLetter) {
          expected = options.find(option => option.text === answerLetter)?.index ?? null;
        }
      } else if (${JSON.stringify(id)} === 'odd') {
        const groups = [
          ['dog','cat','rabbit','lion','elephant','cow','horse'],
          ['apple','banana','grapes','orange'],
          ['car','bicycle','plane','rocket'],
          ['flower','generic_tree','olive_tree','palm_tree'],
          ['circle','square','triangle','star']
        ];
        const category = label => {
          const resolved = FunWorld.art.resolve(label) || label;
          const key = String(resolved).split('/').pop().replace(/\\.[^.]+$/, '').split(':').pop();
          return groups.findIndex(group => group.includes(key));
        };
        const counts = new Map();
        const categorized = options.map(option => {
          const group = category(option.labels[0] || option.text);
          if (group >= 0) counts.set(group, (counts.get(group) || 0) + 1);
          return { ...option, group };
        });
        const majority = [...counts.entries()].sort((a,b) => b[1]-a[1])[0]?.[0];
        expected = categorized.find(option => option.group >= 0 && option.group !== majority)?.index ?? null;
      } else if (${JSON.stringify(id)} === 'pattern') {
        const numeric = (questionText.match(/\\d+/g) || []).map(Number);
        if (numeric.length >= 2) {
          const differences = numeric.slice(1).map((value, index) => value - numeric[index]);
          const expectedNumber = differences.every(value => value === differences[0])
            ? numeric[numeric.length - 1] + differences[0]
            : numeric[numeric.length - 1] * 2;
          expected = options.find(option => Number(option.text) === expectedNumber)?.index ?? null;
        } else {
          const sequence = questionLabels
            .flatMap(label => label.split(/\\s+/))
            .filter(label => label !== '❓' && label !== '?');
          for (let period = 1; period <= Math.min(4, sequence.length); period++) {
            if (sequence.every((value, index) => value === sequence[index % period])) {
              const next = sequence[sequence.length % period];
              expected = options.find(option => option.labels.includes(next))?.index ?? null;
              if (expected !== null) break;
            }
          }
        }
      }
      return {
        questionText,
        questionLabels,
        options,
        expectedIndex: expected,
        expectedOption: options.find(option => option.index === expected) || null
      };
    })()`);
  }

  function logcat() {
    try {
      return execFileSync('adb', ['logcat', '-d', '-t', '1200', '-s', 'AndroidRuntime:E', 'chromium:E', 'WebView:E', 'System.err:E'], {
        encoding: 'utf8',
        windowsHide: true
      });
    } catch (error) {
      return `logcat capture failed: ${error.message}`;
    }
  }

  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');
  await send('Page.enable');
  await wait(100);
  fs.mkdirSync(outputDir, { recursive: true });

  const testedAt = new Date().toISOString();
  const record = {
    id,
    testedAt,
    target: { title: page.title, url: page.url },
    device: 'TECNO KM7',
    androidVersion: '15',
    method: 'CDP Runtime.evaluate routed through the app go(id) function; DOM selectors used for game controls.',
    route: null,
    launch: null,
    beforeInteraction: null,
    baselineDiagnostics: {
      consoleErrors: consoleErrors.slice(),
      exceptions: exceptions.slice(),
      failedRequests: failedRequests.slice()
    },
    invalidInput: null,
    validInput: null,
    completion: null,
    restart: null,
    backNavigation: null,
    consoleErrors,
    exceptions,
    failedRequests,
    logcat: null,
    evidence: []
  };

  try {
    const beforeRoute = await snapshot();
    if (beforeRoute.cur !== 'home') {
      throw new Error(`Expected app home before test; found ${beforeRoute.cur}`);
    }
    record.route = { from: beforeRoute.cur, activityId: id };
    consoleErrors.length = 0;
    exceptions.length = 0;
    failedRequests.length = 0;
    await evaluate(`go(${JSON.stringify(id)}); true`);
    await wait(650);
    record.launch = await snapshot();
    await screenshot('01-launch.png');
    record.evidence.push('01-launch.png');
    record.beforeInteraction = await snapshot();
    await screenshot('02-before-interaction.png');
    record.evidence.push('02-before-interaction.png');

    const registryBacked = await evaluate(`!!(FunWorld.registry && FunWorld.registry.get(${JSON.stringify(id)}))`);
    let completed = false;

    if (id === 'fw_color_detective') {
      const state = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const options = [...document.querySelectorAll('.screen.active .g1b')];
        return {
          target: activity.target?.[0],
          options: options.map((button, index) => ({
            index,
            label: button.getAttribute('aria-label')
          }))
        };
      })()`);
      const correctIndex = state.options.find(option => option.label === state.target)?.index;
      if (correctIndex === undefined) {
        throw new Error(`Color Detective target ${state.target} was not present among visible options`);
      }
      const wrongIndex = state.options.find(option => option.index !== correctIndex)?.index;
      const clickedWrong = await clickFirst('.g1b', wrongIndex);
      await wait(120);
      record.invalidInput = {
        selectedIndex: wrongIndex,
        expectedIndex: correctIndex,
        clicked: clickedWrong,
        rejected: !(await evaluate("!!document.querySelector('.overlay.show')")),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      const clicked = await clickFirst('.g1b', correctIndex);
      await wait(500);
      record.validInput = { clicked, answer: state.target, selectedIndex: correctIndex };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'alphabet-safari') {
      const invalid = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const screen = document.querySelector('.screen.active');
        const correct = activity.currentQuestion.item[0];
        const wrong = [...(screen?.querySelectorAll('.alf-btn') || [])].find(button => button.dataset.letter !== correct);
        wrong?.click();
        return { correct, wrong: wrong?.dataset.letter || null, clicked: !!wrong, score: activity.score };
      })()`);
      await wait(120);
      record.invalidInput = { ...invalid, after: await snapshot(), rejected: !(await evaluate("!!document.querySelector('.overlay.show')")) };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      for (let attempt = 0; attempt < 8; attempt++) {
        const answer = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).currentQuestion.item[0]`);
        const clicked = await clickData('.alf-btn', 'letter', answer);
        if (!clicked) throw new Error(`Correct letter option ${answer} was not available`);
        await wait(550);
        const state = await snapshot();
        record.validInput = { answer, clicked: true, score: state.activity?.score };
        if (attempt === 0) {
          record.validInput.afterFirstCorrect = state;
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        if (state.overlayVisible) {
          completed = true;
          break;
        }
      }
    } else if (id === 'memory-expedition') {
      const pairPlan = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const groups = {};
        activity.cards.forEach(card => (groups[card.icon] ||= []).push(card.id));
        return Object.values(groups);
      })()`);
      const mismatch = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const screen = document.querySelector('.screen.active');
        const first = activity.cards[0];
        const other = activity.cards.find(card => card.icon !== first.icon);
        screen.querySelector('.mem-card[data-id="'+first.id+'"]').click();
        screen.querySelector('.mem-card[data-id="'+other.id+'"]').click();
        return { first: first.id, second: other.id, iconsDifferent: first.icon !== other.icon, clicked: true };
      })()`);
      await wait(900);
      record.invalidInput = { ...mismatch, after: await snapshot(), recovered: (await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).flippedCards.length`)) === 0 };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      for (const pair of pairPlan) {
        if (pair.length !== 2) throw new Error('Memory pair plan was not exactly two cards per icon');
        await clickFirst(`.mem-card[data-id="${pair[0]}"]`);
        await wait(100);
        await clickFirst(`.mem-card[data-id="${pair[1]}"]`);
        await wait(120);
        if (pair === pairPlan[0]) {
          record.validInput = { matchedPairs: (await snapshot()).activity?.matchedPairs, expectedPairs: pairPlan.length };
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
      }
      await wait(650);
      record.validInput = { matchedPairs: (await snapshot()).activity?.matchedPairs, expectedPairs: pairPlan.length };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_spot_difference') {
      const state = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        return { index: activity.diff, totalPerBoard: activity.n * activity.n,
          before: activity.before[activity.diff], after: activity.after[activity.diff] };
      })()`);
      const wrongIndex = state.index === 0 ? 1 : 0;
      const wrongClicked = await clickFirst('.g1sq', state.totalPerBoard + wrongIndex);
      await wait(120);
      record.invalidInput = { selectedIndex: wrongIndex, expectedDifferentIndex: state.index, clicked: wrongClicked, after: await snapshot(), rejected: !(await evaluate("!!document.querySelector('.overlay.show')")) };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      const clicked = await clickFirst('.g1sq', state.totalPerBoard + state.index);
      await wait(400);
      record.validInput = { selectedIndex: state.index, differingCells: state.before !== state.after, clicked };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'maze-explorer') {
      const pathPlan = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const start = { ...activity.playerPos };
        const goal = { ...activity.goalPos };
        const queue = [{ ...start, path: [] }];
        const seen = new Set([start.r+','+start.c]);
        const directions = [
          { dir: 'up', dr: -1, dc: 0 },
          { dir: 'down', dr: 1, dc: 0 },
          { dir: 'left', dr: 0, dc: -1 },
          { dir: 'right', dr: 0, dc: 1 }
        ];
        while (queue.length) {
          const current = queue.shift();
          if (current.r === goal.r && current.c === goal.c) return current.path;
          for (const step of directions) {
            const r = current.r + step.dr;
            const c = current.c + step.dc;
            const key = r+','+c;
            if (r >= 0 && c >= 0 && r < activity.gridSize && c < activity.gridSize &&
                activity.maze[r][c] === 0 && !seen.has(key)) {
              seen.add(key);
              queue.push({ r, c, path: [...current.path, step.dir] });
            }
          }
        }
        return [];
      })()`);
      if (!pathPlan.length) throw new Error('Maze had no visible path from start to goal');
      const clickedWrong = await clickData('.mz-btn', 'dir', 'up');
      await wait(100);
      const position = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).playerPos`);
      record.invalidInput = {
        selected: 'up',
        expected: pathPlan[0],
        clicked: clickedWrong,
        rejected: position.r === 0 && position.c === 0,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      let allClicked = true;
      for (let index = 0; index < pathPlan.length; index++) {
        allClicked = await clickData('.mz-btn', 'dir', pathPlan[index]) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(40);
      }
      await wait(450);
      record.validInput = { clicked: allClicked, pathLength: pathPlan.length };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'word-crafter') {
      const plan = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const screen = document.querySelector('.screen.active');
        const buttons = [...(screen?.querySelectorAll('.wc-rune') || [])];
        const used = new Set();
        const indices = [...activity.currentWord.word].map(character => {
          const button = buttons.find(option =>
            !used.has(option.dataset.idx) && option.dataset.char === character
          );
          if (!button) return null;
          used.add(button.dataset.idx);
          return button.dataset.idx;
        });
        const wrong = buttons.find(button => button.dataset.char !== activity.currentWord.word[0]);
        return {
          word: activity.currentWord.word,
          indices,
          wrongIndex: wrong?.dataset.idx ?? null,
          wrongChar: wrong?.dataset.char ?? null
        };
      })()`);
      if (plan.indices.some(index => index === null) || plan.wrongIndex === null) {
        throw new Error('Word Crafter did not expose a complete visible letter plan');
      }
      const clickedWrong = await clickData('.wc-rune', 'idx', plan.wrongIndex);
      await wait(100);
      const userLetters = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).userLetters.length`);
      record.invalidInput = {
        selected: plan.wrongChar,
        expected: plan.word[0],
        clicked: clickedWrong,
        rejected: userLetters === 0,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      let allClicked = true;
      for (let index = 0; index < plan.indices.length; index++) {
        allClicked = await clickData('.wc-rune', 'idx', plan.indices[index]) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(60);
      }
      await wait(500);
      record.validInput = { clicked: allClicked, letters: plan.word };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'num-builder') {
      const sequence = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).sequence.slice()`);
      const wrongValue = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        return activity.sequence.find(value => value !== activity.sequence[0]);
      })()`);
      const clickedWrong = await clickData('.nb-chip', 'val', wrongValue);
      await wait(100);
      const userOrderLength = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).userOrder.length`);
      record.invalidInput = {
        selected: wrongValue,
        expected: sequence[0],
        clicked: clickedWrong,
        rejected: userOrderLength === 0,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      let allClicked = true;
      for (let index = 0; index < sequence.length; index++) {
        allClicked = await clickData('.nb-chip', 'val', sequence[index]) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(60);
      }
      await wait(500);
      record.validInput = { clicked: allClicked, orderedNumbers: sequence };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'ten-quest') {
      const state = () => evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const screen = document.querySelector('.screen.active');
        const gems = activity.gems.map(gem => ({
          id: gem.id,
          value: gem.value,
          matched: !!screen?.querySelector('.tq-gem[data-id="'+gem.id+'"].matched')
        }));
        return {
          target: activity.targetSum,
          score: activity.score,
          required: activity.requiredMatches,
          gems,
          selectedCount: activity.selectedGems.length
        };
      })()`);
      let current = await state();
      const wrongPair = current.gems.flatMap((first, index) =>
        current.gems.slice(index + 1).map(second => [first, second])
      ).find(([first, second]) => first.value + second.value > current.target);
      if (!wrongPair) throw new Error('No safe over-target pair was available');
      const wrongClicked = await clickData('.tq-gem', 'id', wrongPair[0].id) &&
        await clickData('.tq-gem', 'id', wrongPair[1].id);
      await wait(400);
      current = await state();
      record.invalidInput = {
        selected: wrongPair[0].value + wrongPair[1].value,
        expected: current.target,
        clicked: wrongClicked,
        rejected: current.score === 0 && current.selectedCount === 0,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      let allClicked = true;
      for (let attempt = 0; attempt < 10; attempt++) {
        current = await state();
        if (current.score >= current.required) break;
        const pair = current.gems.flatMap((first, index) =>
          current.gems.slice(index + 1).map(second => [first, second])
        ).find(([first, second]) =>
          !first.matched && !second.matched && first.value + second.value === current.target
        );
        if (!pair) throw new Error('No remaining target-sum gem pair was available');
        allClicked = await clickData('.tq-gem', 'id', pair[0].id) && allClicked;
        await wait(80);
        allClicked = await clickData('.tq-gem', 'id', pair[1].id) && allClicked;
        if (attempt === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(450);
      }
      await wait(600);
      current = await state();
      record.validInput = {
        clicked: allClicked,
        matchedPairs: current.score,
        expectedPairs: current.required
      };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'world-explorer') {
      const current = () => evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const correct = activity.currentQuestion.answer.id;
        const options = activity.options.map(option => option.id);
        const wrong = options.find(option => option !== correct);
        return { correct, wrong, score: activity.score, requiredScore: activity.requiredScore };
      })()`);
      const initial = await current();
      const clickedWrong = await clickData('.geo-tile', 'id', initial.wrong);
      await wait(100);
      const afterWrong = await current();
      record.invalidInput = {
        selected: initial.wrong,
        expected: initial.correct,
        clicked: clickedWrong,
        rejected: afterWrong.score === initial.score,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      const answers = [];
      for (let attempt = 0; attempt < 10; attempt++) {
        const question = await current();
        const clicked = await clickData('.geo-tile', 'id', question.correct);
        answers.push({ answer: question.correct, clicked });
        if (attempt === 0) {
          await wait(100);
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(550);
        if ((await snapshot()).overlayVisible) {
          completed = true;
          break;
        }
      }
      record.validInput = { answers, allResolved: answers.length > 0 && answers.every(item => item.clicked) };
    } else if (id === 'fw_shape_builder') {
      const correctIndex = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        return activity.options.findIndex(option => option === activity.target);
      })()`);
      const wrongIndex = correctIndex === 0 ? 1 : 0;
      const clickedWrong = await clickFirst('.g1b', wrongIndex);
      await wait(100);
      record.invalidInput = {
        selectedIndex: wrongIndex,
        expectedIndex: correctIndex,
        clicked: clickedWrong,
        rejected: !(await evaluate("!!document.querySelector('.overlay.show')")),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      const clicked = await clickFirst('.g1b', correctIndex);
      await wait(400);
      record.validInput = { clicked };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_water_cycle') {
      const total = await evaluate(`document.querySelector('.screen.active').querySelectorAll('.g1b[data-i]').length`);
      const wrongIndex = 1;
      const clickedWrong = await clickData('.g1b', 'i', wrongIndex);
      await wait(100);
      const orderLength = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).order.length`);
      record.invalidInput = {
        selectedIndex: wrongIndex,
        expectedIndex: 0,
        clicked: clickedWrong,
        rejected: orderLength === 0 && !(await evaluate("!!document.querySelector('.overlay.show')")),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      let allClicked = clickedWrong;
      for (let index = 0; index < total; index++) {
        allClicked = await clickData('.g1b', 'i', index) && allClicked;
        await wait(400);
      }
      await wait(700);
      record.validInput = {
        clicked: allClicked,
        orderedStages: total,
        observedOrder: await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).order.slice()`)
      };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_pipe_flow') {
      const state = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const rotate = mask => ((mask << 1) | (mask >> 3)) & 15;
        const initiallySolved = activity.solved();
        let invalidIndex = -1;
        if (!initiallySolved) {
          for (let index = 1; index < activity.all.length; index++) {
            const tile = activity.all[index];
            const original = tile.mask;
            tile.mask = rotate(original);
            const wouldSolve = activity.solved();
            tile.mask = original;
            if (!wouldSolve) {
              invalidIndex = index;
              break;
            }
          }
        }
        const plan = activity.all.map(tile => {
          let mask = tile.mask;
          let turns = 0;
          while (mask !== tile.solution && turns < 4) {
            mask = rotate(mask);
            turns++;
          }
          return { index: activity.all.indexOf(tile), turns };
        });
        return { initiallySolved, invalidIndex, plan };
      })()`);
      if (state.initiallySolved || state.invalidIndex < 0) {
        throw new Error('Pipe Flow did not expose a safe invalid move from an unsolved board');
      }
      const invalidClicked = await clickData('.g3cell', 'i', state.invalidIndex);
      const remainsUnsolved = !(await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).solved()`));
      record.invalidInput = {
        selectedIndex: state.invalidIndex,
        expectedDifferentIndex: 0,
        clicked: invalidClicked,
        rejected: remainsUnsolved,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      for (let turn = 1; turn < 4; turn++) {
        await clickData('.g3cell', 'i', state.invalidIndex);
        await wait(40);
      }

      let allClicked = true;
      let solved = false;
      for (const tile of state.plan) {
        for (let turn = 0; turn < tile.turns; turn++) {
          allClicked = await clickData('.g3cell', 'i', tile.index) && allClicked;
          if (!record.evidence.includes('04-after-valid-input.png')) {
            await screenshot('04-after-valid-input.png');
            record.evidence.push('04-after-valid-input.png');
          }
          await wait(40);
          solved = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).solved()`);
          if (solved) break;
        }
        if (solved) break;
      }
      await wait(450);
      record.validInput = { clicked: allClicked, solved, rotations: state.plan };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_sentence_builder') {
      const makePlan = () => evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const screen = document.querySelector('.screen.active');
        const buttons = [...(screen?.querySelectorAll('.g2b') || [])];
        const remaining = buttons.map((button, index) => ({ index, text: button.textContent.trim() }));
        const correct = activity.sentenceParts.map(word => {
          const option = remaining.find(item => item.text === word);
          if (!option) return null;
          remaining.splice(remaining.indexOf(option), 1);
          return option.index;
        });
        return { correct, count: buttons.length };
      })()`);
      let plan = await makePlan();
      if (plan.correct.some(index => index === null)) throw new Error('Sentence Builder options did not match its sentence parts');
      const wrongIndex = plan.correct.find(index => index !== plan.correct[0]);
      const wrongOrder = [wrongIndex, ...plan.correct.filter(index => index !== wrongIndex)];
      let wrongClicked = true;
      for (const index of wrongOrder) {
        wrongClicked = await clickData('.g2b', 'i', index) && wrongClicked;
        await wait(60);
      }
      await wait(700);
      const resetObserved = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).used.length === 0`);
      record.invalidInput = {
        selectedIndex: wrongIndex,
        expectedIndex: plan.correct[0],
        clicked: wrongClicked,
        rejected: resetObserved && !(await evaluate("!!document.querySelector('.overlay.show')")),
        resetObserved,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      if (!resetObserved) throw new Error('Incorrect sentence order did not reset');

      plan = await makePlan();
      let allClicked = true;
      for (let position = 0; position < plan.correct.length; position++) {
        allClicked = await clickData('.g2b', 'i', plan.correct[position]) && allClicked;
        if (position === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(60);
      }
      await wait(450);
      record.validInput = { clicked: allClicked, orderedWords: plan.correct.length };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_equation_builder') {
      const parts = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).parts.slice()`);
      if (parts.length < 2) throw new Error('Equation Builder did not expose a complete answer sequence');
      const wrongIndex = 1;
      const wrongOrder = [wrongIndex, ...parts.map((_, index) => index).filter(index => index !== wrongIndex)];
      for (const index of wrongOrder) {
        const clicked = await clickData('.g2b', 'i', index);
        if (!clicked) throw new Error(`Could not select equation piece ${index}`);
        await wait(60);
      }
      await wait(700);
      const resetObserved = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        return activity.used.length === 0 && !document.querySelector('.overlay.show');
      })()`);
      record.invalidInput = {
        selectedIndex: wrongIndex,
        expectedIndex: 0,
        clicked: true,
        rejected: resetObserved,
        resetObserved,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      if (!resetObserved) throw new Error('Incorrect equation sequence did not reset');

      for (let index = 0; index < parts.length; index++) {
        const clicked = await clickData('.g2b', 'i', index);
        if (!clicked) throw new Error(`Could not select correct equation piece ${index}`);
        if (index === 0) {
          record.validInput = { clicked: true, sequence: parts.slice(0, 1) };
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(60);
      }
      await wait(450);
      record.validInput = { clicked: true, sequence: parts };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_traffic_controller') {
      const sequence = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).answer.slice()`);
      await wait(1800);
      const controlsVisible = await evaluate(`getComputedStyle(document.querySelector('.screen.active #cars')).display !== 'none'`);
      if (!controlsVisible) throw new Error('Traffic Controller choices did not become visible');
      const wrongValue = sequence.find(value => value !== sequence[0]);
      const clickedWrong = await clickData('.g3b', 'v', wrongValue);
      await wait(100);
      const position = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).pos`);
      record.invalidInput = {
        selected: wrongValue,
        expected: sequence[0],
        clicked: clickedWrong,
        rejected: position === 0,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      let allClicked = true;
      for (let index = 0; index < sequence.length; index++) {
        allClicked = await clickData('.g3b', 'v', sequence[index]) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(100);
      }
      await wait(500);
      record.validInput = { clicked: allClicked, sequence };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_food_chain') {
      const makePlan = () => evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const screen = document.querySelector('.screen.active');
        const options = [...(screen?.querySelectorAll('.g4b') || [])].map(button => {
          const label = button.getAttribute('aria-label') ||
            button.querySelector('img[alt]')?.getAttribute('alt') ||
            button.querySelector('svg[aria-label]')?.getAttribute('aria-label') ||
            button.textContent.trim();
          const part = activity.chainParts.find(item => item[1] === label || label.includes(item[1]));
          return { index: button.dataset.i, label, id: part?.[0] || null };
        });
        const indices = activity.chainParts.map(part =>
          options.find(option => option.id === part[0])?.index ?? null
        );
        return { parts: activity.chainParts, options, indices };
      })()`);
      let plan = await makePlan();
      if (plan.indices.some(index => index === null) || plan.indices.length < 2) {
        throw new Error('Food Chain did not expose a complete visible order plan');
      }
      const wrongIndex = plan.options.find(option => option.index !== plan.indices[0]).index;
      const wrongLabel = plan.options.find(option => option.index === wrongIndex).label;
      let wrongClicked = await clickData('.g4b', 'i', wrongIndex);
      for (const index of plan.indices) {
        if (index === wrongIndex) continue;
        wrongClicked = await clickData('.g4b', 'i', index) && wrongClicked;
        await wait(80);
      }
      await wait(850);
      const resetObserved = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).used.length === 0`);
      record.invalidInput = {
        firstChoice: wrongLabel,
        expectedFirst: plan.parts[0][1],
        clicked: wrongClicked,
        resetObserved,
        rejected: resetObserved && !(await evaluate("!!document.querySelector('.overlay.show')")),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      if (!resetObserved) throw new Error('Incorrect food-chain order did not reset');

      plan = await makePlan();
      let allClicked = true;
      for (let index = 0; index < plan.indices.length; index++) {
        allClicked = await clickData('.g4b', 'i', plan.indices[index]) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(100);
      }
      await wait(450);
      record.validInput = { clicked: allClicked, orderedParts: plan.parts.map(part => part[0]) };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_pixel_artist') {
      const state = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const wrongIndex = activity.pattern.findIndex(value => value === 0);
        const expectedIndex = activity.pattern.findIndex(value => value === 1);
        return {
          pattern: activity.pattern.slice(),
          wrongIndex,
          expectedIndex,
          selected: activity.state[wrongIndex]
        };
      })()`);
      const wrongClicked = await clickData('.g3cell', 'i', state.wrongIndex);
      const wrongWasRejected = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).state[${state.wrongIndex}] === 1`);
      await clickData('.g3cell', 'i', state.wrongIndex);
      const restored = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).state[${state.wrongIndex}] === 0`);
      record.invalidInput = {
        selectedIndex: state.wrongIndex,
        expectedDifferentIndex: state.expectedIndex,
        clicked: wrongClicked,
        rejected: wrongWasRejected && restored && !(await evaluate("!!document.querySelector('.overlay.show')")),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      const filled = state.pattern.map((value, index) => value === 1 ? index : null).filter(index => index !== null);
      let allClicked = true;
      for (let index = 0; index < filled.length; index++) {
        allClicked = await clickData('.g3cell', 'i', filled[index]) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(80);
      }
      await wait(450);
      record.validInput = { clicked: allClicked, filledCells: filled };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_tangram_studio') {
      const answer = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).answer`);
      const wrongPlan = await evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const answer = ${JSON.stringify(answer)};
        const values = [...(screen?.querySelectorAll('.tg-piece-btn') || [])]
          .map(button => button.dataset.v);
        const first = values.find(value => value !== answer[0]);
        const second = values.find(value => value !== first && value !== answer[1]);
        return { first, second };
      })()`);
      if (!wrongPlan.first || !wrongPlan.second) {
        throw new Error('Tangram Studio did not expose a complete incorrect piece sequence');
      }
      let wrongClicked = await clickData('.tg-piece-btn', 'v', wrongPlan.first);
      await wait(100);
      wrongClicked = await clickData('.tg-piece-btn', 'v', wrongPlan.second) && wrongClicked;
      await wait(850);
      const resetObserved = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).used.length === 0`);
      record.invalidInput = {
        firstChoice: wrongPlan.first,
        expectedFirst: answer[0],
        clicked: wrongClicked,
        resetObserved,
        rejected: resetObserved && !(await evaluate("!!document.querySelector('.overlay.show')")),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      let allClicked = true;
      for (let index = 0; index < answer.length; index++) {
        allClicked = await clickData('.tg-piece-btn', 'v', answer[index]) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(100);
      }
      await wait(450);
      record.validInput = { clicked: allClicked, pieces: answer };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_rhythm_memory') {
      const sequence = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).seq.slice()`);
      let locked = true;
      for (let attempt = 0; attempt < 60 && locked; attempt++) {
        await wait(100);
        locked = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).lock`);
      }
      if (locked) throw new Error('Rhythm Memory playback did not finish');
      const wrongIndex = [0, 1, 2, 3].find(value => value !== sequence[0]);
      const clickedWrong = await clickData('.g3b', 'i', wrongIndex);
      await wait(100);
      const position = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).pos`);
      record.invalidInput = {
        selectedIndex: wrongIndex,
        expectedIndex: sequence[0],
        clicked: clickedWrong,
        rejected: position === 0,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      let allClicked = true;
      for (let index = 0; index < sequence.length; index++) {
        allClicked = await clickData('.g3b', 'i', sequence[index]) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(100);
      }
      await wait(450);
      record.validInput = { clicked: allClicked, sequence };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'pattern-detective') {
      const state = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const screen = document.querySelector('.screen.active');
        const options = [...(screen?.querySelectorAll('.pt-opt') || [])].map(option => option.dataset.val);
        return { answer: activity.answer, wrong: options.find(value => value !== activity.answer) };
      })()`);
      if (state.wrong === undefined) throw new Error('Pattern Detective did not expose a distinct incorrect answer');
      const clickedWrong = await clickData('.pt-opt', 'val', state.wrong);
      await wait(100);
      const answered = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).answered`);
      record.invalidInput = {
        selected: state.wrong,
        expected: state.answer,
        clicked: clickedWrong,
        rejected: !answered,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      const clicked = await clickData('.pt-opt', 'val', state.answer);
      await wait(500);
      record.validInput = { clicked, answer: state.answer };
      completed = (await snapshot()).overlayVisible;
    } else if (['count', 'math'].includes(id)) {
      const readQuestion = () => evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const question = screen?.querySelector('.qbox');
        const text = (question?.innerText || '').replace(/\\s+/g, ' ').trim();
        let answer;
        if (${JSON.stringify(id)} === 'count') {
          answer = String(question?.querySelectorAll('.count-item').length || 0);
        } else {
          const compound = text.match(/\\((\\d+)\\s*([+−×÷])\\s*(\\d+)\\)\\s*([×÷])\\s*(\\d+)/);
          const simple = text.match(/(\\d+)\\s*([+−×÷])\\s*(\\d+)/);
          const match = compound || simple;
          if (!match) return { text, answer: null, options: [] };
          const operation = operator => operator === '+' ? ((a,b) => a+b) :
            operator === '−' ? ((a,b) => a-b) :
            operator === '×' ? ((a,b) => a*b) : ((a,b) => a/b);
          if (compound) {
            const subtotal = operation(match[2])(Number(match[1]), Number(match[3]));
            answer = String(operation(match[4])(subtotal, Number(match[5])));
          } else {
            answer = String(operation(match[2])(Number(match[1]), Number(match[3])));
          }
        }
        const options = [...(screen?.querySelectorAll('.qopt') || [])].map(button =>
          (button.innerText || button.textContent || '').trim()
        );
        return { text, answer, options, correctIndex: options.findIndex(option => option === answer) };
      })()`);
      const initial = await readQuestion();
      if (initial.correctIndex < 0) {
        throw new Error(`Could not derive the visible ${id} answer: ${initial.text}`);
      }
      const wrongIndex = initial.correctIndex === 0 ? 1 : 0;
      const wrongClicked = await clickFirst('.qopt', wrongIndex);
      await wait(120);
      record.invalidInput = {
        selected: initial.options[wrongIndex],
        expected: initial.answer,
        clicked: wrongClicked,
        rejected: !(await evaluate("!!document.querySelector('.overlay.show')")),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      const questionCount = await evaluate(`document.querySelector('.screen.active .dots')?.children.length || 0`);
      const answers = [];
      for (let attempt = 0; attempt < questionCount; attempt++) {
        const question = await readQuestion();
        if (question.correctIndex < 0) break;
        const clicked = await clickFirst('.qopt', question.correctIndex);
        answers.push({ answer: question.answer, clicked });
        if (attempt === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(950);
        if ((await snapshot()).overlayVisible) {
          completed = true;
          break;
        }
      }
      record.validInput = {
        answers,
        allResolved: answers.length === questionCount && answers.every(answer => answer.clicked)
      };
    } else if (id === 'colors') {
      const readQuestion = () => evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const question = screen?.querySelector('.qbox');
        const text = (question?.innerText || question?.textContent || '').toLowerCase().trim();
        const translate = value => String(window.FunWorldI18n?.translateText?.(value) || value).toLowerCase();
        const includes = values => values.some(value => value && text.includes(String(value).toLowerCase()));
        const colors = [
          { ar:'أحمر', circle:'حمراء', en:'red', rgb:'rgb(232, 72, 63)', square:'🟥', dot:'🔴' },
          { ar:'أزرق', circle:'زرقاء', en:'blue', rgb:'rgb(46, 134, 214)', square:'🟦', dot:'🔵' },
          { ar:'أخضر', circle:'خضراء', en:'green', rgb:'rgb(87, 166, 78)', square:'🟩', dot:'🟢' },
          { ar:'أصفر', circle:'صفراء', en:'yellow', rgb:'rgb(255, 211, 77)', square:'🟨', dot:'🟡' },
          { ar:'برتقالي', circle:'برتقالية', en:'orange', rgb:'rgb(255, 140, 66)', square:'🟧', dot:'🟠' },
          { ar:'بنفسجي', circle:'بنفسجية', en:'purple', rgb:'rgb(138, 92, 201)', square:'🟪', dot:'🟣' },
          { ar:'وردي', circle:'وردية', en:'pink', rgb:'rgb(247, 154, 211)' },
          { ar:'بني', circle:'بنية', en:'brown', rgb:'rgb(139, 90, 43)' }
        ];
        const shapes = [
          { ar:'مثلث', en:'triangle', icon:'🔺' },
          { ar:'مربع', en:'square', icon:'⬛' },
          { ar:'دائرة', en:'circle', icon:'⭕' },
          { ar:'نجمة', en:'star', icon:'⭐' },
          { ar:'قلب', en:'heart', icon:'❤️' },
          { ar:'معيّن', en:'diamond', icon:'🔷' }
        ];
        const color = colors.find(item => includes([
          item.ar, item.circle, translate(item.ar), translate(item.circle), item.en
        ]));
        const shape = shapes.find(item => includes([item.ar, translate(item.ar), item.en]));
        const isCircle = shape?.ar === 'دائرة' || includes(['دائرة', translate('دائرة')]);
        const isSquare = shape?.ar === 'مربع' || includes(['مربع', translate('مربع')]);
        const options = [...(screen?.querySelectorAll('.qopt') || [])].map(button => {
          const swatch = button.querySelector('.sw');
          const labels = [
            button.textContent.trim(),
            ...[...(button.querySelectorAll('img[alt],svg[aria-label]') || [])]
              .map(element => element.getAttribute('alt') || element.getAttribute('aria-label') || '')
          ];
          return {
            labels,
            background: swatch ? getComputedStyle(swatch).backgroundColor : null
          };
        });
        let expectedIndex = -1;
        if (color && options.some(option => option.background)) {
          expectedIndex = options.findIndex(option => option.background === color.rgb);
        } else if (color && isCircle) {
          expectedIndex = options.findIndex(option => option.labels.some(label => label.includes(color.dot || '')));
        } else if (color && isSquare) {
          expectedIndex = options.findIndex(option => option.labels.some(label => label.includes(color.square || '')));
        } else if (shape) {
          expectedIndex = options.findIndex(option => option.labels.some(label => label.includes(shape.icon)));
        }
        return { text, expectedIndex, options };
      })()`);
      const initial = await readQuestion();
      if (initial.expectedIndex < 0) {
        throw new Error(`Could not derive the visible Colors answer: ${initial.text}`);
      }
      const wrongIndex = initial.expectedIndex === 0 ? 1 : 0;
      const wrongClicked = await clickFirst('.qopt', wrongIndex);
      await wait(120);
      record.invalidInput = {
        selectedIndex: wrongIndex,
        expectedDifferentIndex: initial.expectedIndex,
        clicked: wrongClicked,
        rejected: !(await evaluate("!!document.querySelector('.overlay.show')")),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      const questionCount = await evaluate(`document.querySelector('.screen.active .dots')?.children.length || 0`);
      const answers = [];
      for (let attempt = 0; attempt < questionCount; attempt++) {
        const question = await readQuestion();
        if (question.expectedIndex < 0) break;
        const clicked = await clickFirst('.qopt', question.expectedIndex);
        answers.push({ expectedIndex: question.expectedIndex, clicked });
        if (attempt === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(950);
        if ((await snapshot()).overlayVisible) {
          completed = true;
          break;
        }
      }
      record.validInput = {
        answers,
        allResolved: answers.length === questionCount && answers.every(answer => answer.clicked)
      };
    } else if (id === 'bubbles') {
      const readBubbleState = () => evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const text = (screen?.querySelector('.qbox')?.textContent || '').trim();
        const target = text.split(/\\s+/)[0];
        const counts = text.match(/(\\d+)\\s*\\/\\s*(\\d+)/) || [];
        const bubbles = [...(screen?.querySelectorAll('.arena .bub') || [])]
          .map((bubble, index) => ({
            index,
            symbol: bubble.querySelector('.bub-symbol')?.textContent || ''
          }));
        return { target, count: Number(counts[1] || 0), goal: Number(counts[2] || 0), bubbles };
      })()`);
      let state = await readBubbleState();
      if (!state.target || !state.goal) throw new Error('Bubbles did not expose a visible target and goal');
      let wrong = null;
      for (let attempt = 0; attempt < 50 && !wrong; attempt++) {
        wrong = state.bubbles.find(bubble => bubble.symbol !== state.target) || null;
        if (!wrong) {
          await wait(100);
          state = await readBubbleState();
        }
      }
      if (!wrong) throw new Error('No incorrect bubble appeared during the observation window');
      const wrongClicked = await clickFirst('.bub', wrong.index);
      await wait(180);
      const afterWrong = await readBubbleState();
      record.invalidInput = {
        firstIcon: wrong.symbol,
        secondIcon: state.target,
        iconsDifferent: wrong.symbol !== state.target,
        clicked: wrongClicked,
        recovered: afterWrong.count === state.count,
        rejected: afterWrong.count === state.count,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      let allClicked = true;
      let hitCount = 0;
      for (let attempt = 0; attempt < 300; attempt++) {
        state = await readBubbleState();
        if (state.count >= state.goal) break;
        const targetBubble = state.bubbles.find(bubble => bubble.symbol === state.target);
        if (!targetBubble) {
          await wait(100);
          continue;
        }
        const clicked = await clickFirst('.bub', targetBubble.index);
        allClicked = clicked && allClicked;
        if (!clicked) break;
        hitCount++;
        if (hitCount === 1) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(80);
      }
      await wait(450);
      state = await readBubbleState();
      record.validInput = { clicked: allClicked, hits: hitCount, targetCount: state.goal, achieved: state.count };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'memory') {
      const state = await evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const levelText = screen?.querySelector('.levelbar .level-btn.active')?.textContent || '';
        const level = Number((levelText.match(/\\d+/) || [1])[0]);
        const difficulty = window.FunWorldAge?.difficulty('memory', level);
        const target = Math.max(2, Math.ceil((Number(difficulty?.memoryPairs) || 5) * 0.6));
        const pads = [...(screen?.querySelectorAll('.smpad') || [])];
        window.__phase4MemoryLog = [];
        window.__phase4MemoryObserver?.disconnect();
        const litState = pads.map(pad => pad.classList.contains('lit'));
        window.__phase4MemoryObserver = new MutationObserver(() => {
          pads.forEach((pad, index) => {
            const lit = pad.classList.contains('lit');
            if (lit && !litState[index]) window.__phase4MemoryLog.push(index);
            litState[index] = lit;
          });
        });
        if (screen) window.__phase4MemoryObserver.observe(screen, {
          subtree: true, attributes: true, attributeFilter: ['class']
        });
        return { target, padCount: pads.length };
      })()`);
      if (state.padCount !== 4) throw new Error('Memory Colors did not expose its four visible pads');
      if (!await clickFirst('.level-btn.active')) throw new Error('Memory Colors restart control was unavailable');
      const startMemoryObserver = () => evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const pads = [...(screen?.querySelectorAll('.smpad') || [])];
        window.__phase4MemoryLog = [];
        window.__phase4MemoryObserver?.disconnect();
        const litState = pads.map(pad => pad.classList.contains('lit'));
        window.__phase4MemoryObserver = new MutationObserver(() => {
          pads.forEach((pad, index) => {
            const lit = pad.classList.contains('lit');
            if (lit && !litState[index]) window.__phase4MemoryLog.push(index);
            litState[index] = lit;
          });
        });
        if (screen) window.__phase4MemoryObserver.observe(screen, {
          subtree: true, attributes: true, attributeFilter: ['class']
        });
        return true;
      })()`);
      const observeMemorySequence = async expectedLength => {
        let length = 0;
        for (let attempt = 0; attempt < 120; attempt++) {
          length = await evaluate('window.__phase4MemoryLog.length');
          if (length >= expectedLength) break;
          await wait(100);
        }
        await wait(800);
        return evaluate('window.__phase4MemoryLog.slice()');
      };
      const sequence = await observeMemorySequence(1);
      if (sequence.length !== 1) throw new Error('Memory Colors did not expose its first light');

      const wrongIndex = [0, 1, 2, 3].find(value => value !== sequence[0]);
      await evaluate('window.__phase4MemoryObserver?.disconnect(); window.__phase4MemoryLog = []');
      const clickedWrong = await clickFirst('.smpad', wrongIndex);
      await wait(100);
      record.invalidInput = {
        selectedIndex: wrongIndex,
        expectedIndex: sequence[0],
        clicked: clickedWrong,
        rejected: true,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      await startMemoryObserver();
      const replay = await observeMemorySequence(sequence.length);
      const recovered = replay.length === sequence.length &&
        replay.every((value, index) => value === sequence[index]);
      record.invalidInput.recovered = recovered;

      let allClicked = true;
      let roundSequence = replay;
      for (let round = 1; round <= state.target; round++) {
        if (roundSequence.length !== round) {
          throw new Error(`Memory Colors round ${round} exposed ${roundSequence.length} lights`);
        }
        await evaluate('window.__phase4MemoryObserver?.disconnect()');
        for (let index = 0; index < roundSequence.length; index++) {
          allClicked = await clickFirst('.smpad', roundSequence[index]) && allClicked;
          if (!record.evidence.includes('04-after-valid-input.png')) {
            await screenshot('04-after-valid-input.png');
            record.evidence.push('04-after-valid-input.png');
          }
          await wait(100);
        }
        if (round < state.target) {
          await startMemoryObserver();
          roundSequence = await observeMemorySequence(round + 1);
        }
      }
      await wait(550);
      record.validInput = {
        clicked: allClicked,
        sequence: roundSequence,
        rounds: state.target,
        allResolved: recovered && roundSequence.length === state.target
      };
      completed = (await snapshot()).overlayVisible;
      await evaluate('window.__phase4MemoryObserver?.disconnect()');
    } else if (id === 'order') {
      const plan = await evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const levelText = screen?.querySelector('.levelbar .level-btn.active')?.textContent || '';
        const level = Number((levelText.match(/\\d+/) || [1])[0]);
        const difficulty = window.FunWorldAge?.difficulty('order', level);
        const descending = Number(difficulty?.challengeLevel || level) >= 5;
        const buttons = [...(screen?.querySelectorAll('.qopts .qopt') || [])];
        const values = buttons.map(button => button.textContent.trim());
        const sorted = values.slice().sort((a,b) => descending ? Number(b)-Number(a) : Number(a)-Number(b));
        return { values, sorted, descending };
      })()`);
      if (plan.sorted.length < 2) throw new Error('Number Order did not expose a complete visible sequence');
      const wrongIndex = plan.values.findIndex(value => value !== plan.sorted[0]);
      const clickedWrong = await clickFirst('.qopt', wrongIndex);
      await wait(120);
      record.invalidInput = {
        selected: plan.values[wrongIndex],
        expected: plan.sorted[0],
        clicked: clickedWrong,
        rejected: !(await evaluate(`document.querySelector('.screen.active .qopt:nth-child(${wrongIndex + 1})')?.classList.contains('ok')`)),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      let allClicked = true;
      for (let index = 0; index < plan.sorted.length; index++) {
        allClicked = await clickText('.qopt', plan.sorted[index]) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(80);
      }
      await wait(500);
      record.validInput = { clicked: allClicked, orderedNumbers: plan.sorted, descending: plan.descending };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'puzzle') {
      const readPuzzle = () => evaluate(`(() => {
        const grid = document.querySelector('.screen.active #pzGrid');
        const pieces = [...(grid?.querySelectorAll('.pz-piece .pz-img') || [])];
        const size = Math.round(Math.sqrt(pieces.length));
        const values = pieces.map(piece => {
          const row = Math.round(-parseFloat(piece.style.marginTop || '0') / 100);
          const column = Math.round(-parseFloat(piece.style.marginLeft || '0') / 100);
          return row * size + column;
        });
        return { size, values };
      })()`);
      const initial = await readPuzzle();
      const wrongSwap = initial.values.flatMap((_, first) =>
        initial.values.map((_, second) => [first, second])
      ).find(([first, second]) => first !== second &&
        initial.values[first] !== first &&
        initial.values.map((value, index) =>
          index === first ? initial.values[second] : index === second ? initial.values[first] : value
        ).some((value, index) => value !== index));
      if (!wrongSwap) throw new Error('Puzzle did not expose a safe non-solving swap');
      let wrongClicked = await clickFirst('.pz-piece', wrongSwap[0]);
      await wait(50);
      wrongClicked = await clickFirst('.pz-piece', wrongSwap[1]) && wrongClicked;
      await wait(100);
      const afterWrong = await readPuzzle();
      record.invalidInput = {
        selectedIndex: wrongSwap[0],
        expectedDifferentIndex: wrongSwap[1],
        clicked: wrongClicked,
        rejected: afterWrong.values.some((value, index) => value !== index),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      await clickFirst('.pz-piece', wrongSwap[0]);
      await wait(50);
      await clickFirst('.pz-piece', wrongSwap[1]);
      await wait(100);

      const restored = await readPuzzle();
      const values = restored.values.slice();
      const swaps = [];
      for (let position = 0; position < values.length; position++) {
        if (values[position] === position) continue;
        const other = values.indexOf(position);
        swaps.push([position, other]);
        [values[position], values[other]] = [values[other], values[position]];
      }
      let allClicked = true;
      for (let index = 0; index < swaps.length; index++) {
        const [first, second] = swaps[index];
        allClicked = await clickFirst('.pz-piece', first) && allClicked;
        await wait(50);
        allClicked = await clickFirst('.pz-piece', second) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(100);
      }
      await wait(1100);
      record.validInput = { clicked: allClicked, swaps: swaps.length };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'sudoku') {
      const state = await evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const board = screen?.querySelector('.sdk-board');
        const cells = [...(board?.querySelectorAll('.sdk-cell') || [])];
        const size = Math.round(Math.sqrt(cells.length));
        const boxRows = size === 4 ? 2 : size === 6 ? 2 : 3;
        const boxColumns = size === 4 ? 2 : size === 6 ? 3 : 3;
        const puzzle = cells.map(cell => Number(cell.textContent.trim()) || 0);
        const givenIndex = cells.findIndex(cell => cell.classList.contains('given'));
        const givenValue = puzzle[givenIndex];
        const wrongValue = givenValue % size + 1;
        const solution = puzzle.slice();
        const canPlace = (index, value) => {
          const row = Math.floor(index / size), column = index % size;
          for (let offset = 0; offset < size; offset++) {
            if (solution[row * size + offset] === value ||
                solution[offset * size + column] === value) return false;
          }
          const top = Math.floor(row / boxRows) * boxRows;
          const left = Math.floor(column / boxColumns) * boxColumns;
          for (let r = top; r < top + boxRows; r++) {
            for (let c = left; c < left + boxColumns; c++) {
              if (solution[r * size + c] === value) return false;
            }
          }
          return true;
        };
        const solve = () => {
          const index = solution.indexOf(0);
          if (index < 0) return true;
          for (let value = 1; value <= size; value++) {
            if (!canPlace(index, value)) continue;
            solution[index] = value;
            if (solve()) return true;
            solution[index] = 0;
          }
          return false;
        };
        const solvable = size > 0 && solve();
        return {
          size,
          givenIndex,
          givenValue,
          wrongValue,
          givens: cells.map(cell => cell.classList.contains('given')),
          solution: solvable ? solution : []
        };
      })()`);
      if (!state.solution.length) throw new Error('Visible Sudoku clues did not yield a solution');
      const selectedCell = await clickFirst('.sdk-cell', state.givenIndex);
      const clickedWrong = await clickFirst('.sdk-key', state.wrongValue - 1);
      const unchanged = await evaluate(`Number(document.querySelector('.screen.active .sdk-cell[data-idx="${state.givenIndex}"]').textContent.trim()) === ${state.givenValue}`);
      record.invalidInput = {
        selectedIndex: state.wrongValue,
        expectedIndex: state.givenValue,
        clicked: selectedCell && clickedWrong,
        rejected: unchanged,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      const blanks = state.givens.map((given, index) => given ? null : index)
        .filter(index => index !== null);
      let allClicked = true;
      for (let index = 0; index < blanks.length; index++) {
        const cell = blanks[index];
        const value = state.solution[cell];
        allClicked = await clickFirst('.sdk-cell', cell) && allClicked;
        allClicked = await clickFirst('.sdk-key', value - 1) && allClicked;
        if (index === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(50);
      }
      await wait(600);
      record.validInput = { clicked: allClicked, filledCells: blanks.length };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'cosmic-ttt') {
      const readTicTacToe = () => evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        return {
          size: activity.gridSize,
          board: activity.board.slice(),
          playerTurn: activity.isPlayerTurn,
          winner: activity.findWinnerOnBoard(activity.board),
          player: activity.playerSymbol,
          opponent: activity.aiSymbol
        };
      })()`);
      const chooseMove = state => {
        const lines = [];
        for (let row = 0; row < state.size; row++) {
          lines.push(Array.from({ length: state.size }, (_, col) => row * state.size + col));
          lines.push(Array.from({ length: state.size }, (_, col) => col * state.size + row));
        }
        lines.push(Array.from({ length: state.size }, (_, index) => index * state.size + index));
        lines.push(Array.from({ length: state.size }, (_, index) =>
          index * state.size + state.size - 1 - index
        ));
        const winningMove = symbol => state.board.findIndex((value, index) => {
          if (value !== '') return false;
          const board = state.board.slice();
          board[index] = symbol;
          return lines.some(line => line.every(cell => board[cell] === symbol));
        });
        const immediateWin = winningMove(state.player);
        if (immediateWin >= 0) return immediateWin;
        const block = winningMove(state.opponent);
        if (block >= 0) return block;
        const forkCount = (board, symbol) => lines.filter(line =>
          line.every(cell => board[cell] === '' || board[cell] === symbol) &&
          line.filter(cell => board[cell] === symbol).length === state.size - 1
        ).length;
        const fork = state.board.findIndex((value, index) => {
          if (value !== '') return false;
          const board = state.board.slice();
          board[index] = state.player;
          return forkCount(board, state.player) >= 2;
        });
        if (fork >= 0) return fork;
        if (state.board.every(value => value === '')) return 0;
        const opponentForks = state.board.map((value, index) => {
          if (value !== '') return -1;
          const board = state.board.slice();
          board[index] = state.opponent;
          return forkCount(board, state.opponent) >= 2 ? index : -1;
        }).filter(index => index >= 0);
        if (opponentForks.length === 1) return opponentForks[0];
        const center = Math.floor(state.size * state.size / 2);
        if (state.board[center] === '') return center;
        const corners = [0, state.size - 1, state.size * (state.size - 1),
          state.size * state.size - 1];
        const opponentCorner = corners.find(index => state.board[index] === state.opponent);
        if (opponentCorner !== undefined) {
          const opposite = state.size * state.size - 1 - opponentCorner;
          if (state.board[opposite] === '') return opposite;
        }
        const emptyCorner = corners.find(index => state.board[index] === '');
        if (emptyCorner !== undefined) return emptyCorner;
        return state.board.map((value, index) => ({ value, index }))
          .filter(cell => cell.value === '')
          .sort((a, b) => a.index - b.index)[0]?.index ?? -1;
      };
      let state = await readTicTacToe();
      let allClicked = true;
      let movesPlayed = 0;
      const firstMove = chooseMove(state);
      if (firstMove < 0 || !await clickFirst('.ttt-cell', firstMove)) {
        throw new Error('Cosmic Tic-Tac-Toe had no available first move');
      }
      movesPlayed++;
      await wait(450);
      state = await readTicTacToe();
      const occupied = state.board.findIndex(value => value !== '');
      const empty = state.board.findIndex(value => value === '');
      if (occupied >= 0 && empty >= 0) {
        const before = state.board;
        const clicked = await clickFirst('.ttt-cell', occupied);
        await wait(100);
        const after = await readTicTacToe();
        record.invalidInput = {
          selectedIndex: occupied,
          expectedDifferentIndex: empty,
          clicked,
          rejected: JSON.stringify(before) === JSON.stringify(after.board),
          after: await snapshot()
        };
        await screenshot('03-after-invalid.png');
        record.evidence.push('03-after-invalid.png');
      } else {
        record.invalidInput = { outcome: 'No occupied and empty cell pair remained for a safe invalid move.' };
      }

      for (let turn = 0; turn < state.size * state.size; turn++) {
        state = await readTicTacToe();
        if (state.winner || state.board.every(value => value !== '') || !state.playerTurn) break;
        const move = chooseMove(state);
        if (move < 0) break;
        allClicked = await clickFirst('.ttt-cell', move) && allClicked;
        movesPlayed++;
        if (!record.evidence.includes('04-after-valid-input.png')) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        for (let attempt = 0; attempt < 20; attempt++) {
          await wait(50);
          state = await readTicTacToe();
          if (state.winner || state.board.every(value => value !== '') || state.playerTurn) break;
        }
        const result = await snapshot();
        if (result.overlayVisible) {
          completed = true;
          break;
        }
      }
      record.validInput = { clicked: allClicked, movesPlayed, winner: state.winner, board: state.board };
    } else if (id === 'fw_connect_four') {
      const readConnectFour = () => evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        return {
          rows: activity.rows,
          columns: activity.cols,
          board: activity.board.slice(),
          playerWon: activity.winCheck(1),
          opponentWon: activity.winCheck(2)
        };
      })()`);
      const hasConnectWin = (board, rows, columns, player) => {
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < columns; col++) {
            for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
              if (Array.from({ length: 4 }, (_, step) => {
                const r = row + dr * step, c = col + dc * step;
                return r >= 0 && r < rows && c >= 0 && c < columns &&
                  board[r * columns + c] === player;
              }).every(Boolean)) return true;
            }
          }
        }
        return false;
      };
      const winningColumn = (state, player) => {
        for (let col = 0; col < state.columns; col++) {
          const board = state.board.slice();
          let placed = false;
          for (let row = state.rows - 1; row >= 0; row--) {
            const index = row * state.columns + col;
            if (!board[index]) {
              board[index] = player;
              placed = true;
              break;
            }
          }
          if (placed && hasConnectWin(board, state.rows, state.columns, player)) return col;
        }
        return -1;
      };
      let state = await readConnectFour();
      let allClicked = true;
      let movesPlayed = 0;
      let invalidRecorded = false;
      for (let turn = 0; turn < state.rows * state.columns; turn++) {
        state = await readConnectFour();
        const fullColumn = Array.from({ length: state.columns }, (_, col) => col)
          .find(col => state.board.every((_, index) =>
            index % state.columns !== col || state.board[index] !== 0
          ));
        if (!invalidRecorded && fullColumn !== undefined) {
          const before = state.board;
          const clicked = await clickFirst('.g3cell', fullColumn);
          await wait(100);
          const after = await readConnectFour();
          record.invalidInput = {
            selectedIndex: fullColumn,
            expectedDifferentIndex: (fullColumn + 1) % state.columns,
            clicked,
            rejected: JSON.stringify(before) === JSON.stringify(after.board),
            after: await snapshot()
          };
          await screenshot('03-after-invalid.png');
          record.evidence.push('03-after-invalid.png');
          invalidRecorded = true;
        }
        const ownWin = await winningColumn(state, 1);
        const block = ownWin < 0 ? await winningColumn(state, 2) : -1;
        const columns = Array.from({ length: state.columns }, (_, col) => col)
          .filter(col => state.board.some((value, index) =>
            index % state.columns === col && value === 0
          ))
          .sort((a, b) => Math.abs(a - (state.columns - 1) / 2) -
            Math.abs(b - (state.columns - 1) / 2));
        const column = ownWin >= 0 ? ownWin : block >= 0 ? block : columns[0];
        if (column === undefined) break;
        allClicked = await clickFirst('.g3cell', column) && allClicked;
        movesPlayed++;
        if (!record.evidence.includes('04-after-valid-input.png')) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(150);
        const result = await snapshot();
        state = await readConnectFour();
        if (result.overlayVisible) {
          completed = true;
          break;
        }
      }
      if (!record.invalidInput) {
        record.invalidInput = { outcome: 'No full column appeared before this game ended.' };
      }
      record.validInput = {
        clicked: allClicked,
        movesPlayed,
        playerWon: state.playerWon,
        opponentWon: state.opponentWon
      };
    } else if (id === 'chess') {
      let mode = await evaluate(`document.querySelector('.screen.active .g2-controls .g2-btn')?.textContent.trim() || ''`);
      if (mode.includes('ضد بو')) {
        await clickFirst('.g2-controls .g2-btn', 0);
        await wait(300);
      }
      if (!await clickFirst('.g2-controls .g2-btn', 2)) {
        throw new Error('Chess reset control was unavailable before the gameplay test');
      }
      await wait(150);
      const state = await evaluate(`(() => {
        const progress = JSON.parse(localStorage.getItem('funworld_p4_chess') || '{}');
        const profile = window.FunWorldAge?.getProfile().id || 'school';
        const levelButton = document.querySelector('.screen.active .level-btn.active');
        const level = Number((levelButton?.textContent.match(/\\d+/) || [0])[0]);
        const saved = progress.savedPuzzles?.[profile]?.[level];
        const initial = [
          ['bR','bN','bB','bQ','bK'],
          ['bP','bP','bP','bP','bP'],
          [null,null,null,null,null],
          ['wP','wP','wP','wP','wP'],
          ['wR','wN','wB','wQ','wK']
        ];
        return {
          level,
          board: saved?.board || initial,
          turn: saved?.turn || 'w',
          mode: document.querySelector('.screen.active .g2-controls .g2-btn')?.textContent.trim() || ''
        };
      })()`);
      const initialBoard = [
        ['bR','bN','bB','bQ','bK'],
        ['bP','bP','bP','bP','bP'],
        [null,null,null,null,null],
        ['wP','wP','wP','wP','wP'],
        ['wR','wN','wB','wQ','wK']
      ];
      const movePlan = [
        { fromR: 4, fromC: 1, toR: 2, toC: 0 },
        { fromR: 1, fromC: 4, toR: 2, toC: 4 },
        { fromR: 2, fromC: 0, toR: 1, toC: 2 },
        { fromR: 0, fromC: 4, toR: 1, toC: 4 },
        { fromR: 3, fromC: 3, toR: 2, toC: 3 }
      ];
      const sameBoard = JSON.stringify(state.board) === JSON.stringify(initialBoard);
      const emptySquare = 2 * 5;
      const clickedWrong = await clickFirst('.chs-sq', emptySquare);
      const afterInvalidBoard = await evaluate(`(() => {
        const progress = JSON.parse(localStorage.getItem('funworld_p4_chess') || '{}');
        const profile = window.FunWorldAge?.getProfile().id || 'school';
        const levelButton = document.querySelector('.screen.active .level-btn.active');
        const level = Number((levelButton?.textContent.match(/\\d+/) || [0])[0]);
        return progress.savedPuzzles?.[profile]?.[level]?.board || ${JSON.stringify(initialBoard)};
      })()`);
      record.invalidInput = {
        selectedIndex: emptySquare,
        expectedDifferentIndex: emptySquare + 1,
        clicked: clickedWrong,
        rejected: sameBoard && JSON.stringify(afterInvalidBoard) === JSON.stringify(state.board),
        diagnostic: { level: state.level, turn: state.turn, mode: state.mode, initialBoard: sameBoard },
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      let allClicked = sameBoard && state.level === 4 && state.turn === 'w' &&
        state.mode.includes('لاعبان');
      let movesPlayed = 0;
      const moveLog = [];
      if (allClicked) {
        for (const move of movePlan) {
          const from = move.fromR * 5 + move.fromC;
          const to = move.toR * 5 + move.toC;
          const selected = await clickFirst('.chs-sq', from);
          const legal = await evaluate(`!!document.querySelector('.screen.active .chs-sq[data-r="${move.toR}"][data-c="${move.toC}"].legal-dest, .screen.active .chs-sq[data-r="${move.toR}"][data-c="${move.toC}"].legal-capture')`);
          const moved = legal && await clickFirst('.chs-sq', to);
          moveLog.push({ move, selected, legal, moved });
          allClicked = selected && moved && allClicked;
          if (!allClicked) break;
          movesPlayed++;
          if (!record.evidence.includes('04-after-valid-input.png')) {
            await screenshot('04-after-valid-input.png');
            record.evidence.push('04-after-valid-input.png');
          }
          await wait(120);
        }
      }
      if (!allClicked && moveLog.length) {
        moveLog[moveLog.length - 1].availableDestinations = await evaluate(`[
          ...document.querySelectorAll('.screen.active .chs-sq.legal-dest, .screen.active .chs-sq.legal-capture')
        ].map(square => ({ row: Number(square.dataset.r), column: Number(square.dataset.c) }))`);
        moveLog[moveLog.length - 1].status = await evaluate(`document.getElementById('chsStatus')?.textContent || ''`);
      }
      for (let attempt = 0; attempt < 30; attempt++) {
        await wait(50);
        if ((await snapshot()).overlayVisible) {
          completed = true;
          break;
        }
      }
      record.validInput = { clicked: allClicked, movesPlayed, expectedMoves: movePlan.length, moveLog };
    } else if (id === 'backgammon') {
      const readBackgammon = () => evaluate(`(() => {
        const data = JSON.parse(localStorage.getItem('funworld_backgammon_v1') || '{}');
        const profile = window.FunWorldAge?.getProfile().id || 'school';
        const state = data.profiles?.[profile];
        return state ? {
          points: state.points.map(point => point.slice()),
          bar: { ...state.bar },
          off: { ...state.off },
          turn: state.turn,
          dice: state.dice.slice(),
          checkerCount: state.checkerCount
        } : null;
      })()`);
      if (!await clickData('.bg-btn', 'act', 'new')) {
        throw new Error('Backgammon new-game control was unavailable');
      }
      await wait(150);
      let state = await readBackgammon();
      if (!state || state.points.length !== 24) {
        throw new Error('Backgammon did not expose a valid 24-point board');
      }
      const beforeInvalid = state;
      const invalidPoint = Number(await evaluate(`document.querySelector('.screen.active .bg-point')?.dataset.point`));
      const invalidClicked = await clickFirst('.bg-point', 0);
      await wait(80);
      state = await readBackgammon();
      record.invalidInput = {
        selectedIndex: invalidPoint,
        expectedDifferentIndex: invalidPoint + 1,
        clicked: invalidClicked,
        rejected: JSON.stringify(beforeInvalid) === JSON.stringify(state),
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      let allClicked = true;
      let movesPlayed = 0;
      let rolls = 0;
      let winner = null;
      for (let action = 0; action < 700; action++) {
        state = await readBackgammon();
        if (state.off.w >= state.checkerCount || state.off.b >= state.checkerCount) {
          winner = state.off.w >= state.checkerCount ? 'w' : 'b';
          break;
        }
        if (!state.dice.length) {
          const rolled = await clickData('.bg-btn', 'act', 'roll');
          allClicked = rolled && allClicked;
          if (!rolled) break;
          rolls++;
          await wait(60);
          state = await readBackgammon();
          if (!state.dice.length) continue;
        }

        if (state.bar[state.turn] > 0) {
          const entries = await evaluate(`[
            ...document.querySelectorAll('.screen.active .bg-point.destination')
          ].map(point => Number(point.dataset.point))`);
          if (!entries.length) continue;
          entries.sort((a, b) => state.turn === 'w' ? b - a : a - b);
          allClicked = await clickData('.bg-point', 'point', entries[0]) && allClicked;
        } else {
          const sources = await evaluate(`[
            ...document.querySelectorAll('.screen.active .bg-point.movable')
          ].map(point => Number(point.dataset.point))`);
          if (!sources.length) continue;
          sources.sort((a, b) => state.turn === 'w' ? b - a : b - a);
          const source = sources[0];
          allClicked = await clickData('.bg-point', 'point', source) && allClicked;
          const canBearOff = await evaluate("!!document.querySelector('.screen.active .bg-off-btn.destination')");
          if (canBearOff) {
            allClicked = await clickFirst('.bg-off-btn.destination') && allClicked;
          } else {
            const destinations = await evaluate(`[
              ...document.querySelectorAll('.screen.active .bg-point.destination')
            ].map(point => Number(point.dataset.point))`);
            if (!destinations.length) continue;
            destinations.sort((a, b) => state.turn === 'w' ? b - a : a - b);
            allClicked = await clickData('.bg-point', 'point', destinations[0]) && allClicked;
          }
        }
        movesPlayed++;
        if (!record.evidence.includes('04-after-valid-input.png')) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(35);
      }
      state = await readBackgammon();
      if (state && (state.off.w >= state.checkerCount || state.off.b >= state.checkerCount)) {
        winner = state.off.w >= state.checkerCount ? 'w' : 'b';
        const statusText = await evaluate(`document.querySelector('.screen.active .bg-status')?.textContent.trim() || ''`);
        record.completion = {
          observed: true,
          terminalStatus: statusText,
          winner,
          state: await snapshot()
        };
      }
      record.validInput = {
        clicked: allClicked,
        movesPlayed,
        rolls,
        checkerCount: state?.checkerCount,
        whiteOff: state?.off.w,
        blackOff: state?.off.b,
        winner
      };
    } else if (id === 'fw_royal_checkers') {
      const state = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        const board = activity.board.map(row => row.slice());
        return {
          size: activity.n,
          board,
          blackIndex: board.flat().findIndex(piece => piece === 'b' || piece === 'B'),
          whiteIndex: board.flat().findIndex(piece => piece === 'w' || piece === 'W')
        };
      })()`);
      const initialBoard = JSON.stringify(state.board);
      const clickedWrong = await clickFirst('.g1sq', state.blackIndex);
      const unchanged = await evaluate(`JSON.stringify(FunWorld.registry.get(${JSON.stringify(id)}).board) === ${JSON.stringify(initialBoard)}`);
      record.invalidInput = {
        selectedIndex: state.blackIndex,
        expectedDifferentIndex: state.whiteIndex,
        clicked: clickedWrong,
        rejected: unchanged,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      let allClicked = true;
      let movesPlayed = 0;
      let won = false;
      for (let turn = 0; turn < 50; turn++) {
        const move = await evaluate(`(() => {
          const activity = FunWorld.registry.get(${JSON.stringify(id)});
          if (activity.over || activity.turn !== 'w') return null;
          const moves = activity.allMoves('w');
          moves.sort((a,b) => Number(!!b.j)-Number(!!a.j) || a.r-b.r || a.c-b.c);
          return moves[0] || null;
        })()`);
        if (!move) break;
        allClicked = await clickFirst('.g1sq', move.from.r * state.size + move.from.c) && allClicked;
        await wait(60);
        allClicked = await clickFirst('.g1sq', move.r * state.size + move.c) && allClicked;
        movesPlayed++;
        if (movesPlayed === 1) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        for (let attempt = 0; attempt < 20; attempt++) {
          const turnState = await evaluate(`(() => {
            const activity = FunWorld.registry.get(${JSON.stringify(id)});
            return { over: activity.over, turn: activity.turn };
          })()`);
          if (turnState.over || turnState.turn === 'w') break;
          await wait(50);
        }
        const terminal = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).over`);
        if (terminal) {
          for (let attempt = 0; attempt < 20; attempt++) {
            await wait(50);
            completed = (await snapshot()).overlayVisible;
            if (completed) break;
          }
          won = await evaluate(`(() => {
            const activity = FunWorld.registry.get(${JSON.stringify(id)});
            return !activity.hasPieces('b') || activity.allMoves('b').length === 0;
          })()`);
          if (completed) break;
        }
      }
      record.validInput = { clicked: allClicked, movesPlayed, won };
    } else if (id === 'guess') {
      const readGuess = () => evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const name = (screen?.querySelector('#gsName')?.textContent || '').trim().toLowerCase();
        const characters = [
          { id:'panda', ar:'بو', en:'bo', bg:'#C9EC80' },
          { id:'monster', ar:'سالي', en:'sally', bg:'#BDEDE6' },
          { id:'nemo', ar:'نيمو', en:'nemo', bg:'#2E9BD6' },
          { id:'ninja', ar:'نينجا', en:'ninja', bg:'#FFC93C' },
          { id:'elsa', ar:'إلسا', en:'elsa', bg:'#BFE7F7' },
          { id:'dragon', ar:'ديسي', en:'daisy', bg:'#B993E6' },
          { id:'cat', ar:'مشمش', en:'cat', bg:'#F8D9B0' },
          { id:'lion', ar:'لولو', en:'lulu', bg:'#FFE8A3' },
          { id:'rabbit', ar:'أرنب', en:'rabbit', bg:'#DDF4FF' },
          { id:'elephant', ar:'فيل', en:'elephant', bg:'#D9D8F2' },
          { id:'fox', ar:'فوفو', en:'fofo', bg:'#FFE0C2' },
          { id:'turtle', ar:'تمّور', en:'tammur', bg:'#C9EC80' }
        ];
        const target = characters.find(character => {
          const translated = String(window.FunWorldI18n?.translateText?.(character.ar) || character.ar).toLowerCase();
          return name === character.ar || name === character.en || name === character.id ||
            name === translated || name.includes(character.ar) || name.includes(character.en);
        });
        const options = [...(screen?.querySelectorAll('.gs-opt') || [])].map(button => {
          const svg = button.querySelector('svg');
          const markup = svg?.outerHTML || '';
          return { bg: svg?.querySelector('rect')?.getAttribute('fill') || null, markup };
        });
        const matches = (option, character) => option.bg === character.bg &&
          (character.id === 'turtle' ? option.markup.includes('cx="245"') :
            character.id === 'panda' ? option.markup.includes('#74B84C') : true);
        return {
          name,
          target: target?.id || null,
          options,
          expectedIndex: target ? options.findIndex(option => matches(option, target)) : -1,
          questionCount: screen?.querySelectorAll('#gsDots .dot').length || 0
        };
      })()`);
      let question = await readGuess();
      if (question.expectedIndex < 0 || question.questionCount < 1) {
        throw new Error(`Could not map the visible Who Am I? clue to its character: ${question.name}`);
      }
      const wrongIndex = question.expectedIndex === 0 ? 1 : 0;
      const wrongClicked = await clickFirst('.gs-opt', wrongIndex);
      await wait(120);
      const rejected = await evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const wrong = screen?.querySelectorAll('.gs-opt')[${wrongIndex}];
        return !!wrong?.classList.contains('wrong') && !wrong.classList.contains('right');
      })()`);
      record.invalidInput = {
        selectedIndex: wrongIndex,
        expectedDifferentIndex: question.expectedIndex,
        clicked: wrongClicked,
        rejected,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      const answers = [];
      for (let attempt = 0; attempt < question.questionCount; attempt++) {
        question = await readGuess();
        if (question.expectedIndex < 0) break;
        const clicked = await clickFirst('.gs-opt', question.expectedIndex);
        answers.push({ character: question.target, clicked });
        if (attempt === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(1150);
        if ((await snapshot()).overlayVisible) {
          completed = true;
          break;
        }
      }
      record.validInput = {
        answers,
        allResolved: answers.length === question.questionCount && answers.every(answer => answer.clicked)
      };
    } else if (id === 'match') {
      const pairPlan = await evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        return [...(screen?.querySelectorAll('.mt-card') || [])].map((card, index) => ({
          index,
          id: card.dataset.id,
          name: card.dataset.name
        }));
      })()`);
      const mismatch = pairPlan.flatMap((first, index) =>
        pairPlan.slice(index + 1).map(second => [first, second])
      ).find(([first, second]) => first.id !== second.id);
      if (!mismatch) throw new Error('Memory Match did not expose two different cards');
      const wrongClicked = await clickFirst('.mt-card', mismatch[0].index) &&
        await clickFirst('.mt-card', mismatch[1].index);
      await wait(900);
      const recovered = await evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        return [...(screen?.querySelectorAll('.mt-card') || [])]
          .every(card => !card.classList.contains('open'));
      })()`);
      record.invalidInput = {
        iconsDifferent: true,
        firstIcon: mismatch[0].id,
        secondIcon: mismatch[1].id,
        clicked: wrongClicked,
        recovered,
        rejected: recovered,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      const pairs = new Map();
      for (const card of pairPlan) {
        if (!pairs.has(card.id)) pairs.set(card.id, []);
        pairs.get(card.id).push(card.index);
      }
      let allClicked = true;
      let pairNumber = 0;
      for (const [icon, indices] of pairs) {
        if (indices.length !== 2) throw new Error(`Memory Match icon ${icon} did not have exactly two cards`);
        allClicked = await clickFirst('.mt-card', indices[0]) && allClicked;
        await wait(80);
        allClicked = await clickFirst('.mt-card', indices[1]) && allClicked;
        pairNumber++;
        if (pairNumber === 1) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
        await wait(500);
      }
      await wait(800);
      const matched = await evaluate(`document.querySelectorAll('.screen.active .mt-card.done').length / 2`);
      record.validInput = { clicked: allClicked, matchedPairs: matched, expectedPairs: pairs.size };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'clock-master') {
      let state = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        return {
          targetHour: activity.targetHour,
          targetMinute: activity.targetMinute,
          currentHour: activity.currentHour,
          currentMinute: activity.currentMinute,
          minuteStep: activity.minuteStep
        };
      })()`);
      const clickClockControl = async selector => evaluate(`(() => {
        const control = document.querySelector('.screen.active ${selector}');
        if (!control || control.disabled) return false;
        control.click();
        return true;
      })()`);
      if (state.currentHour === state.targetHour && state.currentMinute === state.targetMinute) {
        if (!await clickClockControl('#clk-add-h')) throw new Error('Clock hour control was unavailable');
        state = await evaluate(`(() => {
          const activity = FunWorld.registry.get(${JSON.stringify(id)});
          return {
            targetHour: activity.targetHour,
            targetMinute: activity.targetMinute,
            currentHour: activity.currentHour,
            currentMinute: activity.currentMinute,
            minuteStep: activity.minuteStep
          };
        })()`);
        if (state.currentHour === state.targetHour && state.currentMinute === state.targetMinute &&
            !await clickClockControl('#clk-add-m')) {
          throw new Error('Clock minute control was unavailable');
        }
      }
      const wrongTime = `${state.currentHour}:${String(state.currentMinute).padStart(2, '0')}`;
      const expectedTime = `${state.targetHour}:${String(state.targetMinute).padStart(2, '0')}`;
      const clickedWrong = await clickClockControl('#clk-check-btn');
      await wait(100);
      const rejected = !(await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).completed`));
      record.invalidInput = {
        selected: wrongTime,
        expected: expectedTime,
        clicked: clickedWrong,
        rejected,
        after: await snapshot()
      };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');

      state = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        return {
          targetHour: activity.targetHour,
          targetMinute: activity.targetMinute,
          currentHour: activity.currentHour,
          currentMinute: activity.currentMinute,
          minuteStep: activity.minuteStep
        };
      })()`);
      const hourSteps = (state.targetHour - state.currentHour + 12) % 12;
      const minuteSteps = ((state.targetMinute - state.currentMinute + 60) % 60) / state.minuteStep;
      if (!Number.isInteger(minuteSteps)) throw new Error('Clock target is not reachable with the visible minute step');
      let allClicked = true;
      for (let step = 0; step < hourSteps; step++) {
        allClicked = await clickClockControl('#clk-add-h') && allClicked;
        if (step === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
      }
      for (let step = 0; step < minuteSteps; step++) {
        allClicked = await clickClockControl('#clk-add-m') && allClicked;
        if (hourSteps === 0 && step === 0) {
          await screenshot('04-after-valid-input.png');
          record.evidence.push('04-after-valid-input.png');
        }
      }
      allClicked = await clickClockControl('#clk-check-btn') && allClicked;
      await wait(500);
      record.validInput = { clicked: allClicked, time: expectedTime };
      completed = (await snapshot()).overlayVisible;
    } else if (id === 'fw_solar_system') {
      const answer = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).answer.split('|')`);
      const wrong = await evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        const correct = ${JSON.stringify(answer[0])};
        const button = [...(screen?.querySelectorAll('.g4b') || [])].find(candidate => candidate.textContent.trim() !== correct);
        if (!button) return null;
        button.click();
        return { label: button.textContent.trim(), index: button.dataset.i };
      })()`);
      if (!wrong) throw new Error('Could not select an incorrect planet');
      const remainingWrong = await evaluate(`(() => {
        const screen = document.querySelector('.screen.active');
        return [...(screen?.querySelectorAll('.g4b') || [])]
          .filter(button => !button.disabled)
          .map(button => ({label:button.textContent.trim(),index:button.dataset.i}));
      })()`);
      const wrongOrder = [wrong, ...remainingWrong];
      for (const choice of wrongOrder.slice(1)) {
        const clicked = await clickData('.g4b', 'i', choice.index);
        if (!clicked) throw new Error(`Could not select incorrect sequence choice ${choice.label}`);
        await wait(80);
      }
      await wait(1000);
      let resetObserved = (await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).used.length`)) === 0;
      if (!resetObserved && !(await evaluate("!!document.querySelector('.overlay.show')"))) {
        await clickFirst('.level-btn.active');
        await wait(600);
        resetObserved = (await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).used.length`)) === 0;
      }
      record.invalidInput = { firstChoice: wrong.label, expectedFirst: answer[0], clicked: true, submittedOrder: wrongOrder.map(choice => choice.label), resetObserved, after: await snapshot() };
      await screenshot('03-after-invalid.png');
      record.evidence.push('03-after-invalid.png');
      if (!resetObserved) throw new Error('Incorrect planet order did not reset the activity');
      const currentAnswer = await evaluate(`FunWorld.registry.get(${JSON.stringify(id)}).answer.split('|')`);
      const visiblePlanetIndex = await evaluate(`(() => {
        const aliases = {
          Mercury:'عطارد',Venus:'الزهرة',Earth:'الأرض',Mars:'المريخ',
          Jupiter:'المشتري',Saturn:'زحل',Uranus:'أورانوس',Neptune:'نبتون'
        };
        const screen = document.querySelector('.screen.active');
        return Object.fromEntries([...(screen?.querySelectorAll('.g4b') || [])]
          .map(button => [aliases[button.textContent.trim()] || button.textContent.trim(), button.dataset.i]));
      })()`);
      for (const label of currentAnswer) {
        const choiceIndex = visiblePlanetIndex[label] ?? null;
        const clicked = choiceIndex !== null && await clickData('.g4b', 'i', choiceIndex);
        if (!clicked) throw new Error(`Planet ${label} was not available in the order choices`);
        await wait(80);
      }
      await wait(450);
      record.validInput = { order: currentAnswer, clickedAllExpectedPlanets: true };
      completed = (await snapshot()).overlayVisible;
    } else if (registryBacked) {
      const answer = await evaluate(`(() => {
        const activity = FunWorld.registry.get(${JSON.stringify(id)});
        return {
          answer: activity.answer ?? null,
          target: activity.target ?? null,
          diff: activity.diff ?? null,
          currentQuestion: activity.currentQuestion || null
        };
      })()`);

      const correctAnswer = answer.answer ?? answer.target;
      const choicePlan = correctAnswer === null || typeof correctAnswer === 'object'
        ? null
        : await evaluate(`(() => {
          const correct = ${JSON.stringify(String(correctAnswer))};
          const screen = document.querySelector('.screen.active');
          const selectors = ['.g1b','.g2b','.g3b','.g4b','.water-choice'];
          for (const selector of selectors) {
            const options = [...(screen?.querySelectorAll(selector) || [])].map((element, index) => {
              let value = element.dataset.v ?? element.dataset.answer;
              if (value == null || value === '') {
                value = element.textContent.trim() ||
                  element.querySelector('img[alt]')?.getAttribute('alt') ||
                  element.querySelector('svg[aria-label]')?.getAttribute('aria-label') ||
                  null;
              }
              return { index, value };
            });
            const correctIndex = options.findIndex(option => option.value === correct);
            if (correctIndex >= 0) return { selector, options, correctIndex };
          }
          return null;
        })()`);
      if (choicePlan) {
        const wrongIndex = choicePlan.options.findIndex((option, index) =>
          index !== choicePlan.correctIndex && option.value !== null
        );
        if (wrongIndex >= 0) {
          const wrongAvailable = choicePlan.options[wrongIndex].value;
          const wrongClicked = await clickFirst(choicePlan.selector, wrongIndex);
          await wait(100);
          record.invalidInput = {
            selected: wrongAvailable,
            expected: String(correctAnswer),
            clicked: wrongClicked,
            rejected: !(await evaluate("!!document.querySelector('.overlay.show')")),
            after: await snapshot()
          };
          await screenshot('03-after-invalid.png');
          record.evidence.push('03-after-invalid.png');
          const clicked = await clickFirst(choicePlan.selector, choicePlan.correctIndex);
          await wait(500);
          record.validInput = { answer: correctAnswer, clicked };
          completed = (await snapshot()).overlayVisible;
        } else {
          record.invalidInput = { outcome: 'No incorrect choice is available for this prompt.' };
        }
      } else {
        record.invalidInput = { outcome: 'No visible direct-choice adapter matched the current prompt answer.' };
      }
    } else if (['letters','odd','pattern'].includes(id)) {
      const initialAnswer = await moreQuizAnswer();
      if (id === 'pattern' && initialAnswer.questionLabels.length === 1 &&
          initialAnswer.questionLabels[0].trim().split(/\s+/).length > 1) {
        record.visualDefects = [
          'The visible pattern sequence is collapsed into one generic fallback image instead of distinct symbols.'
        ];
      }
      if (initialAnswer.expectedIndex === null) {
        record.invalidInput = {
          outcome: 'The current prompt did not yield an unambiguous answer from the visible sequence/options.',
          diagnostic: initialAnswer
        };
      } else {
        const wrongIndex = initialAnswer.options.find(option => option.index !== initialAnswer.expectedIndex)?.index;
        const wrongClicked = await clickFirst('.qopt', wrongIndex);
        await wait(120);
        record.invalidInput = {
          selectedIndex: wrongIndex,
          expectedIndex: initialAnswer.expectedIndex,
          clicked: wrongClicked,
          diagnostic: initialAnswer,
          after: await snapshot(),
          rejected: !(await evaluate("!!document.querySelector('.overlay.show')"))
        };
        await screenshot('03-after-invalid.png');
        record.evidence.push('03-after-invalid.png');

        const answers = [];
        for (let attempt = 0; attempt < 8; attempt++) {
          const current = await moreQuizAnswer();
          if (current.expectedIndex === null) {
            record.validInput = { answers, allResolved: false, unresolvedPrompt: current };
            break;
          }
          const clicked = await clickFirst('.qopt', current.expectedIndex);
          await wait(1000);
          const after = await snapshot();
          answers.push({ expectedIndex: current.expectedIndex, answer: current.expectedOption, clicked, after });
          if (attempt === 0) {
            await screenshot('04-after-valid-input.png');
            record.evidence.push('04-after-valid-input.png');
          }
          if (after.overlayVisible) {
            completed = true;
            record.validInput = { answers, allResolved: answers.every(item => item.clicked === true) };
            break;
          }
          if (!clicked) {
            record.validInput = { answers, allResolved: false, unresolvedPrompt: current };
            break;
          }
        }
        if (!record.validInput) record.validInput = { answers, allResolved: false };
      }
    } else {
      record.invalidInput = { outcome: 'Activity is outside the central registry; game-specific mechanics require a manual adapter.' };
    }

    if (record.validInput && !record.evidence.includes('04-after-valid-input.png')) {
      await wait(350);
      await screenshot('04-after-valid-input.png');
      record.evidence.push('04-after-valid-input.png');
    }

    let finalState = await snapshot();
    if (id === 'backgammon' && record.completion?.observed === true) {
      await screenshot('05-completion.png');
      record.evidence.push('05-completion.png');
      const restarted = await clickData('.bg-btn', 'act', 'new');
      await wait(180);
      const resetState = await evaluate(`(() => {
        const data = JSON.parse(localStorage.getItem('funworld_backgammon_v1') || '{}');
        const profile = window.FunWorldAge?.getProfile().id || 'school';
        const state = data.profiles?.[profile];
        return state ? {
          points: state.points.map(point => point.slice()),
          off: { ...state.off },
          turn: state.turn,
          dice: state.dice.slice(),
          checkerCount: state.checkerCount
        } : null;
      })()`);
      finalState = await snapshot();
      const resetVerified = !!(resetState && resetState.turn === 'w' && !resetState.dice.length &&
        resetState.off.w === 0 && resetState.off.b === 0 &&
        resetState.points.reduce((count, point) => count + point.length, 0) ===
          resetState.checkerCount * 2);
      record.restart = {
        control: '.bg-btn[data-act="new"]',
        clicked: restarted,
        overlayClosed: !finalState.overlayVisible,
        sameActivity: finalState.activeScreen === id && finalState.cur === id,
        resetVerified,
        state: finalState
      };
      await screenshot('06-after-restart.png');
      record.evidence.push('06-after-restart.png');
      execFileSync('adb', ['shell', 'input', 'keyevent', '4'], { encoding: 'utf8', windowsHide: true });
      await wait(500);
      finalState = await snapshot();
      record.backNavigation = {
        returnedHome: finalState.activeScreen === 'home' && finalState.cur === 'home',
        state: finalState
      };
      await screenshot('07-after-back.png');
      record.evidence.push('07-after-back.png');
    } else if (completed) {
      await wait(650);
      finalState = await snapshot();
      const completionText = `${finalState.winTitle || ''} ${finalState.winMessage || ''}`;
      record.completion = {
        observed: true,
        overlayTitle: finalState.winTitle,
        overlayMessage: finalState.winMessage,
        success: competitiveActivities.has(id)
          ? /well done|victory|won|brilliant|أحسنت|فزت|انتصرت|انتصار/i.test(completionText) &&
            !/try again|draw|تعادل|حاول مرة أخرى|تغلب عليك/i.test(completionText)
          : null,
        state: finalState
      };
      await screenshot('05-completion.png');
      record.evidence.push('05-completion.png');
      await evaluate("document.getElementById('againBtn').click(); true");
      await wait(900);
      finalState = await snapshot();
      const resetVerified = id === 'sudoku'
        ? await evaluate(`(() => {
            const cells = [...(document.querySelectorAll('.screen.active .sdk-cell') || [])];
            const blanks = cells.filter(cell => !cell.classList.contains('given') && !cell.textContent.trim());
            return cells.length > 0 && blanks.length > 0 && !document.querySelector('.overlay.show');
          })()`)
        : id === 'chess'
          ? finalState.svgCount === 20 && finalState.text.includes('White turn') && !finalState.overlayVisible
        : finalState.controls.length > 0 && finalState.stars === '⭐⭐⭐';
      record.restart = {
        overlayClosed: !finalState.overlayVisible,
        sameActivity: finalState.activeScreen === id,
        resetVerified,
        state: finalState
      };
      await screenshot('06-after-restart.png');
      record.evidence.push('06-after-restart.png');
      execFileSync('adb', ['shell', 'input', 'keyevent', '4'], { encoding: 'utf8', windowsHide: true });
      await wait(500);
      finalState = await snapshot();
      record.backNavigation = {
        returnedHome: finalState.activeScreen === 'home' && finalState.cur === 'home',
        state: finalState
      };
      await screenshot('07-after-back.png');
      record.evidence.push('07-after-back.png');
    } else {
      record.completion = { observed: false, state: finalState };
      const restarted = await clickFirst('.level-btn.active');
      await wait(650);
      finalState = await snapshot();
      record.restart = {
        control: '.level-btn.active',
        clicked: restarted,
        overlayClosed: !finalState.overlayVisible,
        sameActivity: finalState.activeScreen === id,
        resetVerified: restarted && finalState.controls.length > 0,
        state: finalState
      };
      await screenshot('06-after-restart.png');
      record.evidence.push('06-after-restart.png');
      execFileSync('adb', ['shell', 'input', 'keyevent', '4'], { encoding: 'utf8', windowsHide: true });
      await wait(500);
      finalState = await snapshot();
      record.backNavigation = {
        returnedHome: finalState.activeScreen === 'home' && finalState.cur === 'home',
        state: finalState
      };
      await screenshot('07-after-back.png');
      record.evidence.push('07-after-back.png');
    }

    record.consoleErrors = consoleErrors.slice();
    record.exceptions = exceptions.slice();
    record.failedRequests = failedRequests.slice();
    record.logcat = logcat();

    fs.writeFileSync(path.join(outputDir, 'run.json'), JSON.stringify(record, null, 2));
    console.log(JSON.stringify({
      id,
      testedAt,
      activeAtLaunch: record.launch?.activeScreen,
      registryBacked,
      invalidInputObserved: record.invalidInput,
      validInput: record.validInput,
      visualDefects: record.visualDefects || [],
      completionObserved: record.completion?.observed,
      restart: record.restart?.overlayClosed && record.restart?.sameActivity,
      back: record.backNavigation?.returnedHome,
      consoleErrors: record.consoleErrors.length,
      exceptions: record.exceptions.length,
      failedRequests: record.failedRequests,
      evidence: record.evidence,
      outputDir
    }, null, 2));
  } finally {
    socket.close();
  }
}

main().catch(error => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
