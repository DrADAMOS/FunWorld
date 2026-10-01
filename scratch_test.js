const fs = require('fs');
const path = require('path');

let games2Content = fs.readFileSync(
    path.join(__dirname, 'app/src/main/assets/games2.js'),
    'utf8'
);

// Minimal DOM mock
global.window = {
    location: { search: 'test=1' },
    addEventListener: () => {}
};
global.document = {
    createElement: () => ({
        style: {},
        classList: { add: () => {}, remove: () => {} },
        appendChild: () => {},
        addEventListener: () => {},
        dataset: {}
    }),
    getElementById: () => null,
    querySelector: () => ({
        appendChild: () => {},
        querySelectorAll: () => []
    }),
    querySelectorAll: () => [],
    head: { appendChild: () => {} },
    body: { appendChild: () => {} },
    readyState: 'complete'
};
global.localStorage = {
    getItem: () => null,
    setItem: () => {}
};
global.checkGuideCollision = () => {};
global.sPop = () => {};
global.sGood = () => {};
global.sBad = () => {};
global.sWin = () => {};
global.say = () => {};
global.showWin = () => {};
global.burst = () => {};
global.CHARS = [{ id: 'panda', name: 'Boo' }];

eval(games2Content);
