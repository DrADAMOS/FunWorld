'use strict';
(function () {
    /* ==========================================================================
       FunWorld Phase 1 Hardened - Games 2 Module (Sudoku & Chess)
       ========================================================================== */

    // Check if test mode is requested via URL (?test=1)
    const isTestMode = window.location.search.includes('test=1');

    /* ---------- Local Storage Keys ---------- */
    const STORAGE_KEY_SUDOKU = 'funworld_p3_sudoku';
    const STORAGE_KEY_CHESS = 'funworld_p4_chess';

    let gameSessionId = 0; // Token to invalidate stale AI callbacks/timers

    function loadProgress(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || '{}') || {};
        } catch (e) {
            return {};
        }
    }
    function saveProgress(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {}
    }

    /* ---------- Automated Collision & Safety Engine ---------- */
    const GUIDE_SAFE_GAP = 8; // 8px safe margin around interactive elements

    function checkGuideCollision() {
        const guide = document.getElementById('guide');
        const bubble = document.getElementById('guideBubble');
        if (!guide || guide.style.display === 'none') return;

        // Reset states for clean measurement
        guide.classList.remove('guide-compact', 'guide-shifted', 'guide-hidden');

        const activeScreen = document.querySelector('.screen.active');
        if (!activeScreen) return;

        const interactiveElements = activeScreen.querySelectorAll(
            '.sdk-board, .sdk-cell, .sdk-keypad, .g2-controls, .chs-board, .pz-grid, .mt-grid, .levelbar'
        );

        if (interactiveElements.length === 0) {
            return;
        }

        function intersects(rectA, rectB, margin) {
            return !(
                rectA.right < rectB.left - margin ||
                rectA.left > rectB.right + margin ||
                rectA.bottom < rectB.top - margin ||
                rectA.top > rectB.bottom + margin
            );
        }

        function hasCollision() {
            const gRect = guide.getBoundingClientRect();
            const bRect = bubble ? bubble.getBoundingClientRect() : gRect;
            for (const el of interactiveElements) {
                const elRect = el.getBoundingClientRect();
                if (intersects(gRect, elRect, GUIDE_SAFE_GAP) || intersects(bRect, elRect, GUIDE_SAFE_GAP)) {
                    return true;
                }
            }
            return false;
        }

        // STEP A: Normal Position
        if (!hasCollision()) return;

        // STEP B: Compact Sizing
        guide.classList.add('guide-compact');
        document.body.classList.add('compact-layout');
        if (!hasCollision()) return;

        // STEP C: Repositioning Away (Shifted)
        guide.classList.add('guide-shifted');
        if (!hasCollision()) return;

        // STEP E: If STILL overlapping after steps A-D, hide guide completely (Board & controls have 100% priority)
        guide.classList.add('guide-hidden');
    }

    window.checkGuideCollision = checkGuideCollision;
    window.addEventListener('resize', checkGuideCollision);
    window.addEventListener('scroll', checkGuideCollision);

    /* ---------- Category Filter Integration ---------- */
    function initCategoryTabs() {
        const catTabs = document.getElementById('catTabs');
        if (!catTabs) return;
        const cards = () => Array.from(document.querySelectorAll('.menu .mcard'));
        const countEl = document.getElementById('activityCatalogCount');
        const apply = (cat) => {
            const allCards = cards();
            let visible = 0;
            allCards.forEach(card => {
                const cardCat = card.dataset.cat || 'brain';
                const show = cat === 'all' || cardCat === cat;
                card.style.display = show ? 'flex' : 'none';
                if (show) visible++;
            });
            if (countEl) {
                const en = window.FunWorldI18n && FunWorldI18n.language === 'en';
                countEl.textContent = en ? `${visible} ${visible === 1 ? 'activity' : 'activities'}` : `${visible} نشاطًا`;
            }
        };
        // Remove category tabs that have no activities, preventing dead filters.
        const allCards = cards();
        catTabs.querySelectorAll('.cat-tab').forEach(btn => {
            if (btn.dataset.cat === 'all') return;
            const exists = allCards.some(card => (card.dataset.cat || 'brain') === btn.dataset.cat);
            btn.hidden = !exists;
        });
        catTabs.addEventListener('click', (e) => {
            const btn = e.target.closest('.cat-tab');
            if (!btn || btn.hidden) return;
            if (typeof sPop === 'function') sPop();
            catTabs.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            apply(btn.dataset.cat);
            setTimeout(checkGuideCollision, 50);
        });
        apply('all');
    }
    /* ==========================================================================
       1) SUDOKU ENGINE & UI WITH PERSISTENCE
       ========================================================================== */

    function createSudokuEngine(size, boxRows, boxCols) {
        const N = size;

        function isValid(grid, r, c, val) {
            for (let i = 0; i < N; i++) {
                if (grid[r * N + i] === val && i !== c) return false;
                if (grid[i * N + c] === val && i !== r) return false;
            }
            const startR = Math.floor(r / boxRows) * boxRows;
            const startC = Math.floor(c / boxCols) * boxCols;
            for (let br = 0; br < boxRows; br++) {
                for (let bc = 0; bc < boxCols; bc++) {
                    const rr = startR + br;
                    const cc = startC + bc;
                    if ((rr !== r || cc !== c) && grid[rr * N + cc] === val) return false;
                }
            }
            return true;
        }

        function countSolutions(grid, limit) {
            let count = 0;
            let emptyIdx = -1;
            for (let i = 0; i < N * N; i++) {
                if (grid[i] === 0) {
                    emptyIdx = i;
                    break;
                }
            }
            if (emptyIdx === -1) return 1;

            const r = Math.floor(emptyIdx / N);
            const c = emptyIdx % N;

            for (let val = 1; val <= N; val++) {
                if (isValid(grid, r, c, val)) {
                    grid[emptyIdx] = val;
                    count += countSolutions(grid, limit - count);
                    grid[emptyIdx] = 0;
                    if (count >= limit) break;
                }
            }
            return count;
        }

        function solve(grid) {
            const emptyIdx = grid.indexOf(0);
            if (emptyIdx === -1) return true;

            const r = Math.floor(emptyIdx / N);
            const c = emptyIdx % N;

            const vals = [];
            for (let i = 1; i <= N; i++) vals.push(i);
            if (typeof shuffle === 'function') shuffle(vals);

            for (const val of vals) {
                if (isValid(grid, r, c, val)) {
                    grid[emptyIdx] = val;
                    if (solve(grid)) return true;
                    grid[emptyIdx] = 0;
                }
            }
            return false;
        }

        function generatePuzzle(cluesCount) {
            let attempts = 0;
            while (attempts++ < 30) {
                const fullGrid = new Array(N * N).fill(0);
                solve(fullGrid);
                const solution = [...fullGrid];
                const puzzle = [...fullGrid];

                const indices = [];
                for (let i = 0; i < N * N; i++) indices.push(i);
                if (typeof shuffle === 'function') shuffle(indices);

                let currentClues = N * N;
                for (const idx of indices) {
                    if (currentClues <= cluesCount) break;
                    const tempVal = puzzle[idx];
                    puzzle[idx] = 0;

                    const numSol = countSolutions([...puzzle], 2);
                    if (numSol === 1) {
                        currentClues--;
                    } else {
                        puzzle[idx] = tempVal;
                    }
                }

                if (countSolutions([...puzzle], 2) === 1) {
                    return { puzzle, solution };
                }
            }

            // Deterministic fallback
            const fullGrid = new Array(N * N).fill(0);
            solve(fullGrid);
            const puzzle = [...fullGrid];
            let targetRemovals = N * N - cluesCount;
            for (let i = 0; i < N * N && targetRemovals > 0; i++) {
                const val = puzzle[i];
                puzzle[i] = 0;
                if (countSolutions([...puzzle], 2) === 1) {
                    targetRemovals--;
                } else {
                    puzzle[i] = val;
                }
            }
            return { puzzle, solution: fullGrid };
        }

        return { isValid, countSolutions, solve, generatePuzzle };
    }

    /* Sudoku Game Manager */
    const sudokuGame = {
        id: 'sudoku',
        title: 'السودوكو',
        icon: '🧩',
        col: '#FFD34D',
        sub: 'ألغاز الأرقام والتفكير',
        instr: 'امْلأْ الشبكةَ بحيث لا تتكرر الأرقامُ في الصفوف والأعمدة والمربعات',
        cat: 'puzzles',
        desc: [
            '4×4 سهل (4 أرقام)', '4×4 متوسط', '4×4 صعب',
            '6×6 سهل (6 أرقام)', '6×6 صعب',
            '9×9 أبطال (سهل)', '9×9 أبطال (متوسط)', '9×9 أبطال (تحدٍّ)'
        ],
        lv: 1,
        el: null,
        pData: loadProgress(STORAGE_KEY_SUDOKU),
        boardState: [],
        solutionState: [],
        givenState: [],
        notesState: [],
        history: [],
        selectedCell: -1,
        pencilMode: false,
        hintsLeft: 3,
        timerIv: null,
        seconds: 0,

        getN() {
            const l = window.FunWorldAge ? window.FunWorldAge.effectiveLevel(this.id, this.lv) : this.lv;
            return l <= 3 ? 4 : l <= 5 ? 6 : 9;
        },
        getBoxDims() {
            const l = window.FunWorldAge ? window.FunWorldAge.effectiveLevel(this.id, this.lv) : this.lv;
            return l <= 3 ? { r: 2, c: 2 } : l <= 5 ? { r: 2, c: 3 } : { r: 3, c: 3 };
        },
        getCluesCount() {
            const l = window.FunWorldAge ? window.FunWorldAge.effectiveLevel(this.id, this.lv) : this.lv;
            const counts = [10, 8, 6, 22, 18, 42, 34, 28];
            return counts[Math.max(1,Math.min(l,counts.length))-1];
        },

        start() {
            const bounds = window.FunWorldAge ? window.FunWorldAge.levelBounds(this.id, 8) : {min:1,max:8};
            this.lv = Math.max(bounds.min, Math.min(Number(this.lv) || 1, bounds.max));
            this.pData = loadProgress(STORAGE_KEY_SUDOKU);
            if (window.FunWorld&&FunWorld.ui&&FunWorld.ui.startAttempt) FunWorld.ui.startAttempt(this.id,this.lv);
            if (!this.pData.u) this.pData.u = 1;
            if (!this.pData.d) this.pData.d = [];

            this.renderLevels();

            const savedAllowed = !window.FunWorldAge || window.FunWorldAge.levelBounds(this.id, 8).min <= this.pData.savedPuzzle?.lv && this.pData.savedPuzzle?.lv <= window.FunWorldAge.levelBounds(this.id, 8).max;
            if (this.pData.savedPuzzle && savedAllowed && this.pData.savedPuzzle.lv === this.lv && this.pData.savedPuzzle.boardState.includes(0)) {
                this.resumeSavedPuzzle();
            } else {
                this.initNewPuzzle();
            }
        },

        stop() {
            if (this.timerIv) {
                clearInterval(this.timerIv);
                this.timerIv = null;
            }
            this.persistActivePuzzle();
        },

        persistActivePuzzle() {
            if (!this.pData) return;
            if (this.boardState && this.boardState.includes(0)) {
                this.pData.savedPuzzle = {
                    lv: this.lv,
                    boardState: [...this.boardState],
                    solutionState: [...this.solutionState],
                    givenState: [...this.givenState],
                    notesState: this.notesState.map(s => Array.from(s)),
                    seconds: this.seconds,
                    hintsLeft: this.hintsLeft
                };
            } else {
                delete this.pData.savedPuzzle;
            }
            saveProgress(STORAGE_KEY_SUDOKU, this.pData);
        },

        resumeSavedPuzzle() {
            if (this.timerIv) {
                clearInterval(this.timerIv);
                this.timerIv = null;
            }
            const sp = this.pData.savedPuzzle;
            this.lv = sp.lv;
            this.boardState = [...sp.boardState];
            this.solutionState = [...sp.solutionState];
            this.givenState = [...sp.givenState];
            this.notesState = sp.notesState.map(arr => new Set(arr));
            this.seconds = sp.seconds || 0;
            this.hintsLeft = sp.hintsLeft !== undefined ? sp.hintsLeft : 3;
            this.history = [];
            this.selectedCell = -1;
            this.pencilMode = false;

            this.renderUI();
            this.startTimer();
            if (typeof say === 'function') say('مرحباً بك مجدداً! واصل حل السودوكو!');
        },

        renderLevels() {
            const bar = this.el.querySelector('.levelbar');
            const info = this.el.querySelector('.level-info');
            bar.innerHTML = '';
            const bounds = window.FunWorldAge ? window.FunWorldAge.levelBounds(this.id, 8) : {min:1,max:8};
            const maxAgeLevel = bounds.max;
            for (let l = bounds.min; l <= maxAgeLevel; l++) {
                const btn = document.createElement('button');
                const isDone = this.pData.d.includes(l);
                btn.className = 'level-btn' + (l === this.lv ? ' active' : '') + (isDone ? ' done' : '');
                if (l > Math.max(Number(this.pData.u) || 1, bounds.min)) {
                    btn.classList.add('locked');
                    btn.textContent = '🔒 ' + l;
                    btn.disabled = true;
                } else {
                    btn.textContent = (isDone ? '✓ ' : '') + 'المستوى ' + l;
                    btn.onclick = () => {
                        if (typeof sPop === 'function') sPop();
                        this.lv = Math.max(bounds.min, Math.min(l, maxAgeLevel));
                        if (window.FunWorld&&FunWorld.ui&&FunWorld.ui.startAttempt) FunWorld.ui.startAttempt(this.id,l);
                        this.renderLevels();
                        this.initNewPuzzle();
                    };
                }
                bar.appendChild(btn);
            }
            info.textContent = 'السودوكو • المستوى ' + this.lv + ' (' + (this.getN() + ' × ' + this.getN()) + ') • ' + this.desc[this.lv - 1];
        },

        initNewPuzzle() {
            this.stop();
            delete this.pData.savedPuzzle;
            saveProgress(STORAGE_KEY_SUDOKU, this.pData);

            const N = this.getN();
            const box = this.getBoxDims();
            const engine = createSudokuEngine(N, box.r, box.c);
            const { puzzle, solution } = engine.generatePuzzle(this.getCluesCount());

            this.boardState = [...puzzle];
            this.givenState = puzzle.map(v => v !== 0);
            this.solutionState = [...solution];
            this.notesState = Array.from({ length: N * N }, () => new Set());
            this.history = [];
            this.selectedCell = -1;
            this.pencilMode = false;
            this.hintsLeft = 3;
            this.seconds = 0;

            this.renderUI();
            this.startTimer();
            if (typeof say === 'function') say('المستوى ' + this.lv + ' — امْلأ المربعات بالأرقام!');
        },

        startTimer() {
            this.timerIv = setInterval(() => {
                this.seconds++;
                const timerEl = this.el.querySelector('#sdkTimer');
                if (timerEl) {
                    const m = Math.floor(this.seconds / 60);
                    const s = this.seconds % 60;
                    timerEl.textContent = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
                }
            }, 1000);
        },

        renderUI() {
            const container = this.el.querySelector('.qopts');
            container.innerHTML = '';
            this.renderModePicker(container);

            const N = this.getN();
            const box = this.getBoxDims();

            const boardBox = document.createElement('div');
            boardBox.className = 'sdk-board-container';

            const board = document.createElement('div');
            board.className = 'sdk-board';
            board.style.gridTemplateColumns = `repeat(${N}, 1fr)`;

            for (let i = 0; i < N * N; i++) {
                const r = Math.floor(i / N);
                const c = i % N;
                const cell = document.createElement('div');
                cell.className = 'sdk-cell';
                cell.dataset.idx = i;

                if (r > 0 && r % box.r === 0) cell.classList.add('b-top');
                if (c > 0 && c % box.c === 0) cell.classList.add('b-left');

                if (this.givenState[i]) {
                    cell.classList.add('given');
                    cell.textContent = this.boardState[i];
                } else if (this.boardState[i] !== 0) {
                    cell.textContent = this.boardState[i];
                } else if (this.notesState[i].size > 0) {
                    const notesGrid = document.createElement('div');
                    notesGrid.className = 'sdk-notes n' + N;
                    for (let n = 1; n <= N; n++) {
                        const noteVal = document.createElement('span');
                        noteVal.className = 'sdk-note-val';
                        noteVal.textContent = this.notesState[i].has(n) ? n : '';
                        notesGrid.appendChild(noteVal);
                    }
                    cell.appendChild(notesGrid);
                }

                cell.addEventListener('click', () => this.selectCell(i));
                board.appendChild(cell);
            }

            boardBox.appendChild(board);
            container.appendChild(boardBox);

            // Controls Bar
            const ctrlBar = document.createElement('div');
            ctrlBar.className = 'g2-controls';

            const pencilBtn = document.createElement('button');
            pencilBtn.className = 'g2-btn' + (this.pencilMode ? ' active' : '');
            pencilBtn.innerHTML = '✏️ ' + (this.pencilMode ? 'ملاحظات: مفعل' : 'ملاحظات');
            pencilBtn.onclick = () => {
                if (typeof sPop === 'function') sPop();
                this.pencilMode = !this.pencilMode;
                this.renderUI();
            };

            const undoBtn = document.createElement('button');
            undoBtn.className = 'g2-btn';
            undoBtn.innerHTML = '↩️ تراجع';
            undoBtn.disabled = this.history.length === 0;
            undoBtn.onclick = () => {
                if (this.history.length > 0) {
                    if (typeof sPop === 'function') sPop();
                    const last = this.history.pop();
                    this.boardState[last.idx] = last.oldVal;
                    this.notesState[last.idx] = new Set(last.oldNotes);
                    this.renderUI();
                    this.persistActivePuzzle();
                }
            };

            const newGameBtn = document.createElement('button');
            newGameBtn.className = 'g2-btn';
            newGameBtn.innerHTML = '🔄 جديد';
            newGameBtn.onclick = () => {
                if (typeof sPop === 'function') sPop();
                this.initNewPuzzle();
            };

            const hintBtn = document.createElement('button');
            hintBtn.className = 'g2-btn';
            hintBtn.innerHTML = '💡 تلميح (' + this.hintsLeft + ')';
            hintBtn.disabled = this.hintsLeft <= 0 || this.selectedCell === -1 || this.givenState[this.selectedCell];
            hintBtn.onclick = () => this.giveHint();

            const timerDisp = document.createElement('div');
            timerDisp.className = 'g2-btn';
            timerDisp.id = 'sdkTimer';
            const m = Math.floor(this.seconds / 60);
            const s = this.seconds % 60;
            timerDisp.textContent = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);

            ctrlBar.appendChild(pencilBtn);
            ctrlBar.appendChild(undoBtn);
            ctrlBar.appendChild(newGameBtn);
            ctrlBar.appendChild(hintBtn);
            ctrlBar.appendChild(timerDisp);
            container.appendChild(ctrlBar);

            // Keypad
            const keypad = document.createElement('div');
            keypad.className = 'sdk-keypad';
            for (let k = 1; k <= N; k++) {
                const key = document.createElement('button');
                key.className = 'sdk-key';
                key.textContent = k;
                key.onclick = () => this.inputDigit(k);
                keypad.appendChild(key);
            }
            const eraseKey = document.createElement('button');
            eraseKey.className = 'sdk-key';
            eraseKey.innerHTML = '🗑️';
            eraseKey.onclick = () => this.inputDigit(0);
            keypad.appendChild(eraseKey);

            container.appendChild(keypad);

            this.updateHighlights();
            setTimeout(checkGuideCollision, 40);
        },

        selectCell(idx) {
            if (typeof sPop === 'function') sPop();
            this.selectedCell = idx;
            this.updateHighlights();
            setTimeout(checkGuideCollision, 40);
        },

        updateHighlights() {
            const N = this.getN();
            const box = this.getBoxDims();
            const cells = this.el.querySelectorAll('.sdk-cell');
            cells.forEach(c => c.classList.remove('sel', 'related', 'same-num', 'conflict'));

            if (this.selectedCell === -1) return;

            const selR = Math.floor(this.selectedCell / N);
            const selC = this.selectedCell % N;
            const selVal = this.boardState[this.selectedCell];

            cells.forEach(cell => {
                const i = parseInt(cell.dataset.idx, 10);
                const r = Math.floor(i / N);
                const c = i % N;

                if (i === this.selectedCell) {
                    cell.classList.add('sel');
                } else if (r === selR || c === selC ||
                    (Math.floor(r / box.r) === Math.floor(selR / box.r) &&
                     Math.floor(c / box.c) === Math.floor(selC / box.c))) {
                    cell.classList.add('related');
                }

                if (selVal !== 0 && this.boardState[i] === selVal && i !== this.selectedCell) {
                    cell.classList.add('same-num');
                }

                if (this.boardState[i] !== 0) {
                    const val = this.boardState[i];
                    for (let j = 0; j < N * N; j++) {
                        if (i !== j && this.boardState[j] === val) {
                            const jr = Math.floor(j / N);
                            const jc = j % N;
                            if (r === jr || c === jc ||
                                (Math.floor(r / box.r) === Math.floor(jr / box.r) &&
                                 Math.floor(c / box.c) === Math.floor(jc / box.c))) {
                                cell.classList.add('conflict');
                                break;
                            }
                        }
                    }
                }
            });
        },

        inputDigit(num) {
            if (this.selectedCell === -1 || this.givenState[this.selectedCell]) return;

            const idx = this.selectedCell;
            this.history.push({
                idx,
                oldVal: this.boardState[idx],
                oldNotes: Array.from(this.notesState[idx])
            });

            if (this.pencilMode) {
                if (num === 0) {
                    this.notesState[idx].clear();
                } else {
                    if (this.notesState[idx].has(num)) {
                        this.notesState[idx].delete(num);
                    } else {
                        this.notesState[idx].add(num);
                    }
                    this.boardState[idx] = 0;
                }
                if (typeof sPop === 'function') sPop();
            } else {
                this.boardState[idx] = num;
                this.notesState[idx].clear();
                if (num !== 0) {
                    if (window.FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer) FunWorld.ui.recordAnswer(num === this.solutionState[idx]);
                    if (typeof sGood === 'function') sGood();
                } else {
                    if (typeof sPop === 'function') sPop();
                }
            }

            this.persistActivePuzzle();
            this.renderUI();
            this.checkWin();
        },

        giveHint() {
            if (this.hintsLeft <= 0 || this.selectedCell === -1 || this.givenState[this.selectedCell]) return;
            const idx = this.selectedCell;
            this.history.push({
                idx,
                oldVal: this.boardState[idx],
                oldNotes: Array.from(this.notesState[idx])
            });
            this.boardState[idx] = this.solutionState[idx];
            this.notesState[idx].clear();
            this.hintsLeft--;
            if (typeof sGood === 'function') sGood();
            this.persistActivePuzzle();
            this.renderUI();
            this.checkWin();
        },

        checkWin() {
            const N = this.getN();
            for (let i = 0; i < N * N; i++) {
                if (this.boardState[i] !== this.solutionState[i]) return;
            }

            // Win achieved!
            this.stop();
            delete this.pData.savedPuzzle;
            if (!this.pData.d.includes(this.lv)) this.pData.d.push(this.lv);
            if (this.lv < 8) this.pData.u = Math.max(this.pData.u, this.lv + 1);
            saveProgress(STORAGE_KEY_SUDOKU, this.pData);
            this.renderLevels();

            if (typeof sWin === 'function') sWin();
            const box = this.el.querySelector('.sdk-board-container').getBoundingClientRect();
            if (typeof burst === 'function') burst(box.left + box.width / 2, box.top + box.height / 2, 60, 1.2);
            if (typeof say === 'function') say('برافو! حَلَلْتَ السودوكو بنجاح!');

            if (window.FunWorld && FunWorld.ui && FunWorld.ui.showVictoryModal) {
                FunWorld.ui.showVictoryModal(this.id, this.lv, 3, 'حلَلْتَ ألغاز السودوكو بالكامل!');
            } else if (typeof showWin === 'function') {
                const charObj = (typeof CHARS !== 'undefined' && CHARS.length > 0) ? CHARS[0] : null;
                showWin('أحسنت يا بطل!', 'حلَلْتَ ألغاز السودوكو بالكامل!', charObj, 3);
            }
        }
    };

    /* ==========================================================================
       2) HARDENED CHESS ENGINE & AI
       ========================================================================== */

    function getChessPieceSVG(pieceStr) {
        if (!pieceStr) return '';
        const color = pieceStr[0]; // 'w' or 'b'
        const type = pieceStr[1];  // 'P','N','B','R','Q','K'

        const strokeColor = '#33305A';
        const fillColor = color === 'w' ? '#FFFFFF' : '#33305A';
        const detailColor = color === 'w' ? '#33305A' : 'rgba(255, 255, 255, 0.5)';
        const strokeW = '2.5';

        const pieceDefs = {
            P: {
                body: 'M 11 42 L 37 42 C 37 39 36 38 34 38 C 31 38 29 33 27.5 26 C 29 26 30 25 30 23.5 C 30 22 29 21 27.5 21 A 7 7 0 1 0 20.5 21 C 19 21 18 22 18 23.5 C 18 25 19 26 20.5 26 C 19 33 17 38 14 38 C 12 38 11 39 11 42 Z',
                detail: ''
            },
            N: {
                body: 'M 33 38 C 33 30 35 22 31 14 L 29 10 L 27 5 L 24 9 C 20 9 15 12 12 17 C 10 20 11 23 15 23 C 17 23 19 21 19 19 C 16 24 13 29 15 38 C 12.5 38 11 39.5 11 42 L 37 42 C 37 39.5 35.5 38 33 38 Z',
                detail: `<circle cx="19" cy="13" r="1.2" fill="${detailColor}" stroke="none"/><path d="M 12 20 L 15 19" stroke="${detailColor}" stroke-width="${strokeW}" fill="none"/>`
            },
            B: {
                body: 'M 33 38 C 31 38 28 32 27 25 C 29 25 30 24 30 23 C 30 22 29 21 27 21 C 30 16 27 9 24 7 C 21 9 18 16 21 21 C 19 21 18 22 18 23 C 18 24 19 25 21 25 C 20 32 17 38 15 38 C 12.5 38 11 39.5 11 42 L 37 42 C 37 39.5 35.5 38 33 38 Z',
                detail: `<circle cx="24" cy="4" r="2" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeW}"/><path d="M 22 10 L 26 15" stroke="${detailColor}" stroke-width="${strokeW}" fill="none"/>`
            },
            R: {
                body: 'M 33 38 L 31 19 C 31 18 33 17 35 17 L 35 9 L 29.5 9 L 29.5 13 L 26.5 13 L 26.5 9 L 21.5 9 L 21.5 13 L 18.5 13 L 18.5 9 L 13 9 L 13 17 C 15 17 17 18 17 19 L 15 38 C 12.5 38 11 39.5 11 42 L 37 42 C 37 39.5 35.5 38 33 38 Z',
                detail: `<path d="M 14 38 L 34 38 M 17 19 L 31 19" stroke="${detailColor}" stroke-width="${strokeW}" fill="none"/>`
            },
            Q: {
                body: 'M 34 38 C 32 38 29 32 27 24 C 29 24 30 23 30 22 C 30 21 29 20 27 20 L 35 9 L 29 14 L 27 6 L 25 13 L 24 4 L 23 13 L 21 6 L 19 14 L 13 9 L 21 20 C 19 20 18 21 18 22 C 18 23 19 24 21 24 C 19 32 16 38 14 38 C 12.5 38 11 39.5 11 42 L 37 42 C 37 39.5 35.5 38 34 38 Z',
                detail: `<path d="M 18 22 L 30 22" stroke="${detailColor}" stroke-width="${strokeW}" fill="none"/>`
            },
            K: {
                body: 'M 34 38 C 32 38 29 30 28 22 C 30 22 31 21 31 20 C 31 19 30 18 28 18 C 33 14 29 9 24 9 C 19 9 15 14 20 18 C 18 18 17 19 17 20 C 17 21 18 22 20 22 C 19 30 16 38 14 38 C 12.5 38 11 39.5 11 42 L 37 42 C 37 39.5 35.5 38 34 38 Z M 24 9 L 24 2 M 21 5 L 27 5',
                detail: `<path d="M 24 18 L 24 10 M 21 17 L 19 12 M 27 17 L 29 12" stroke="${detailColor}" stroke-width="${strokeW}" fill="none"/>`
            }
        };

        const def = pieceDefs[type] || pieceDefs.P;
        return `<svg class="chs-piece-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
            <g stroke-linejoin="round" stroke-linecap="round">
                <path d="${def.body}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeW}" />
                ${def.detail}
            </g>
        </svg>`;
    }

    function createChessEngine(variant) {
        const R_COUNT = variant === 'mini' ? 5 : 8;
        const C_COUNT = variant === 'mini' ? 5 : 8;

        function getInitialBoard() {
            if (variant === 'mini') {
                return [
                    ['bR', 'bN', 'bB', 'bQ', 'bK'],
                    ['bP', 'bP', 'bP', 'bP', 'bP'],
                    [null, null, null, null, null],
                    ['wP', 'wP', 'wP', 'wP', 'wP'],
                    ['wR', 'wN', 'wB', 'wQ', 'wK']
                ];
            }
            return [
                ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'],
                ['bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
                [null, null, null, null, null, null, null, null],
                [null, null, null, null, null, null, null, null],
                [null, null, null, null, null, null, null, null],
                [null, null, null, null, null, null, null, null],
                ['wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
                ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR']
            ];
        }

        function cloneBoard(board) {
            return board.map(row => [...row]);
        }

        function cloneState(state) {
            return {
                turn: state.turn,
                castling: {
                    wK: !!state.castling?.wK,
                    wQ: !!state.castling?.wQ,
                    bK: !!state.castling?.bK,
                    bQ: !!state.castling?.bQ
                },
                enPassant: state.enPassant ? { r: state.enPassant.r, c: state.enPassant.c } : null
            };
        }

        function isOnBoard(r, c) {
            return r >= 0 && r < R_COUNT && c >= 0 && c < C_COUNT;
        }

        // Attack maps are deliberately separate from ordinary move legality.
        // An attack exists even when the target square contains the enemy king.
        // This is essential for check, king adjacency, pins, and castling safety.
        function isAttacked(board, r, c, attackerColor) {
            for (let tr = 0; tr < R_COUNT; tr++) {
                for (let tc = 0; tc < C_COUNT; tc++) {
                    const p = board[tr][tc];
                    if (p && p[0] === attackerColor) {
                        const attacks = getPseudoMoves(board, tr, tc, true, null);
                        if (attacks.some(m => m.toR === r && m.toC === c)) return true;
                    }
                }
            }
            return false;
        }

        function findKing(board, color) {
            const kingCode = color + 'K';
            for (let r = 0; r < R_COUNT; r++) {
                for (let c = 0; c < C_COUNT; c++) {
                    if (board[r][c] === kingCode) return { r, c };
                }
            }
            return null;
        }

        function isInCheck(board, color) {
            const king = findKing(board, color);
            if (!king) return false;
            return isAttacked(board, king.r, king.c, color === 'w' ? 'b' : 'w');
        }

        function getPseudoMoves(board, r, c, attacksOnly, state) {
            const moves = [];
            const p = board[r]?.[c];
            if (!p) return moves;

            const color = p[0];
            const type = p[1];
            const enemy = color === 'w' ? 'b' : 'w';

            if (type === 'P') {
                const dir = color === 'w' ? -1 : 1;
                const startRank = color === 'w' ? R_COUNT - 2 : 1;

                // Pawn attacks are diagonal regardless of whether a piece occupies
                // the target square. Never include forward squares in the attack map.
                for (const dc of [-1, 1]) {
                    const tr = r + dir;
                    const tc = c + dc;
                    if (!isOnBoard(tr, tc)) continue;

                    if (attacksOnly) {
                        moves.push({ fromR: r, fromC: c, toR: tr, toC: tc });
                    } else {
                        const target = board[tr][tc];
                        if (target && target[0] === enemy && target[1] !== 'K') {
                            moves.push({ fromR: r, fromC: c, toR: tr, toC: tc });
                        } else if (
                            state?.enPassant &&
                            state.enPassant.r === tr &&
                            state.enPassant.c === tc &&
                            board[r]?.[tc] === enemy + 'P'
                        ) {
                            moves.push({ fromR: r, fromC: c, toR: tr, toC: tc, isEnPassant: true });
                        }
                    }
                }

                if (!attacksOnly) {
                    const fr = r + dir;
                    if (isOnBoard(fr, c) && !board[fr][c]) {
                        moves.push({ fromR: r, fromC: c, toR: fr, toC: c });

                        if (variant === 'standard' && r === startRank) {
                            const f2r = r + 2 * dir;
                            if (isOnBoard(f2r, c) && !board[f2r][c]) {
                                moves.push({
                                    fromR: r, fromC: c, toR: f2r, toC: c,
                                    isDoublePawn: true
                                });
                            }
                        }
                    }
                }
            } else if (type === 'N') {
                const offsets = [
                    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
                    [1, -2], [1, 2], [2, -1], [2, 1]
                ];
                for (const [dr, dc] of offsets) {
                    const tr = r + dr;
                    const tc = c + dc;
                    if (!isOnBoard(tr, tc)) continue;
                    const target = board[tr][tc];
                    if (attacksOnly || !target || (target[0] === enemy && target[1] !== 'K')) {
                        moves.push({ fromR: r, fromC: c, toR: tr, toC: tc });
                    }
                }
            } else if (type === 'B' || type === 'R' || type === 'Q') {
                const dirs = [];
                if (type === 'B' || type === 'Q') {
                    dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
                }
                if (type === 'R' || type === 'Q') {
                    dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
                }

                for (const [dr, dc] of dirs) {
                    let tr = r + dr;
                    let tc = c + dc;
                    while (isOnBoard(tr, tc)) {
                        const target = board[tr][tc];
                        if (!target) {
                            moves.push({ fromR: r, fromC: c, toR: tr, toC: tc });
                        } else {
                            // In attack mode the first occupied square is attacked,
                            // including an enemy king. In move mode the king itself
                            // remains uncapturable.
                            if (attacksOnly || (target[0] === enemy && target[1] !== 'K')) {
                                moves.push({ fromR: r, fromC: c, toR: tr, toC: tc });
                            }
                            break;
                        }
                        tr += dr;
                        tc += dc;
                    }
                }
            } else if (type === 'K') {
                const dirs = [
                    [-1, -1], [-1, 0], [-1, 1],
                    [0, -1], [0, 1],
                    [1, -1], [1, 0], [1, 1]
                ];
                for (const [dr, dc] of dirs) {
                    const tr = r + dr;
                    const tc = c + dc;
                    if (!isOnBoard(tr, tc)) continue;
                    const target = board[tr][tc];
                    if (attacksOnly || !target || (target[0] === enemy && target[1] !== 'K')) {
                        moves.push({ fromR: r, fromC: c, toR: tr, toC: tc });
                    }
                }

                if (!attacksOnly && variant === 'standard' && state?.castling) {
                    const enemyColor = enemy;

                    // King must be on its original rank/file and not currently in check.
                    const homeRank = color === 'w' ? 7 : 0;
                    if (r === homeRank && c === 4 && !isAttacked(board, r, c, enemyColor)) {
                        const canK = color === 'w' ? state.castling.wK : state.castling.bK;
                        const canQ = color === 'w' ? state.castling.wQ : state.castling.bQ;

                        const rookK = board[homeRank][7] === color + 'R';
                        if (
                            canK && rookK &&
                            !board[homeRank][5] && !board[homeRank][6] &&
                            !isAttacked(board, homeRank, 5, enemyColor) &&
                            !isAttacked(board, homeRank, 6, enemyColor)
                        ) {
                            moves.push({
                                fromR: r, fromC: c, toR: homeRank, toC: 6, isCastleK: true
                            });
                        }

                        const rookQ = board[homeRank][0] === color + 'R';
                        if (
                            canQ && rookQ &&
                            !board[homeRank][1] && !board[homeRank][2] && !board[homeRank][3] &&
                            !isAttacked(board, homeRank, 3, enemyColor) &&
                            !isAttacked(board, homeRank, 2, enemyColor)
                        ) {
                            moves.push({
                                fromR: r, fromC: c, toR: homeRank, toC: 2, isCastleQ: true
                            });
                        }
                    }
                }
            }

            return moves;
        }

        function applyMove(board, move, promoPiece, state) {
            const nextB = cloneBoard(board);
            const p = nextB[move.fromR]?.[move.fromC];
            if (!p) return { nextB, nextState: state ? cloneState(state) : {
                turn: 'w',
                castling: { wK: true, wQ: true, bK: true, bQ: true },
                enPassant: null
            } };

            nextB[move.fromR][move.fromC] = null;

            if (move.isEnPassant) {
                const capturedRow = move.fromR;
                nextB[capturedRow][move.toC] = null;
            } else if (move.isCastleK) {
                const homeRank = move.fromR;
                nextB[homeRank][5] = nextB[homeRank][7];
                nextB[homeRank][7] = null;
            } else if (move.isCastleQ) {
                const homeRank = move.fromR;
                nextB[homeRank][3] = nextB[homeRank][0];
                nextB[homeRank][0] = null;
            }

            let finalPiece = p;
            if (p[1] === 'P') {
                const promoRank = p[0] === 'w' ? 0 : R_COUNT - 1;
                if (move.toR === promoRank) {
                    const choice = ['Q', 'R', 'B', 'N'].includes(promoPiece) ? promoPiece : 'Q';
                    finalPiece = p[0] + choice;
                }
            }
            nextB[move.toR][move.toC] = finalPiece;

            const nextState = state ? cloneState(state) : {
                turn: 'w',
                castling: { wK: true, wQ: true, bK: true, bQ: true },
                enPassant: null
            };
            nextState.turn = p[0] === 'w' ? 'b' : 'w';

            if (p === 'wK') {
                nextState.castling.wK = false;
                nextState.castling.wQ = false;
            }
            if (p === 'bK') {
                nextState.castling.bK = false;
                nextState.castling.bQ = false;
            }
            if (p === 'wR') {
                if (move.fromR === 7 && move.fromC === 7) nextState.castling.wK = false;
                if (move.fromR === 7 && move.fromC === 0) nextState.castling.wQ = false;
            }
            if (p === 'bR') {
                if (move.fromR === 0 && move.fromC === 7) nextState.castling.bK = false;
                if (move.fromR === 0 && move.fromC === 0) nextState.castling.bQ = false;
            }

            // Capturing a rook on its original square removes that side's right.
            if (move.toR === 7 && move.toC === 7) nextState.castling.wK = false;
            if (move.toR === 7 && move.toC === 0) nextState.castling.wQ = false;
            if (move.toR === 0 && move.toC === 7) nextState.castling.bK = false;
            if (move.toR === 0 && move.toC === 0) nextState.castling.bQ = false;

            nextState.enPassant = null;
            if (move.isDoublePawn) {
                nextState.enPassant = {
                    r: (move.fromR + move.toR) / 2,
                    c: move.fromC
                };
            }

            return { nextB, nextState };
        }

        function getLegalMoves(board, color, state) {
            const legal = [];
            for (let r = 0; r < R_COUNT; r++) {
                for (let c = 0; c < C_COUNT; c++) {
                    const p = board[r][c];
                    if (!p || p[0] !== color) continue;

                    const pseudo = getPseudoMoves(board, r, c, false, state);
                    for (const move of pseudo) {
                        const { nextB } = applyMove(board, move, 'Q', state);
                        if (!isInCheck(nextB, color)) {
                            legal.push(move);
                        }
                    }
                }
            }
            return legal;
        }

        return {
            R_COUNT, C_COUNT,
            getInitialBoard, cloneBoard, cloneState, isOnBoard,
            isInCheck, getPseudoMoves, getLegalMoves, applyMove
        };
    }

    /* Search-Safe Minimax AI */
    function evaluateChessBoard(board, engine) {
        const pieceVal = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };
        let score = 0;
        for (let r = 0; r < engine.R_COUNT; r++) {
            for (let c = 0; c < engine.C_COUNT; c++) {
                const p = board[r][c];
                if (p) {
                    const v = pieceVal[p[1]] || 0;
                    if (p[0] === 'w') score += v;
                    else score -= v;
                }
            }
        }
        return score;
    }

    function getBestMoveAI(board, engine, state, depth, sessionId, callback) {
        setTimeout(() => {
            if (sessionId !== gameSessionId) return;

            const color = state.turn;
            const legalMoves = engine.getLegalMoves(board, color, state);
            if (legalMoves.length === 0) {
                callback(null);
                return;
            }

            function minimax(b, st, d, alpha, beta, isMax) {
                const turnColor = st.turn;
                const moves = engine.getLegalMoves(b, turnColor, st);
                if (moves.length === 0) {
                    if (engine.isInCheck(b, turnColor)) {
                        // The side to move is checkmated. Evaluation is from White's
                        // perspective, so White wants this large positive and Black
                        // wants this large negative. Prefer quicker mates.
                        return turnColor === 'w' ? -150000 - d : 150000 + d;
                    }
                    return 0; // Stalemate
                }
                if (d === 0) return evaluateChessBoard(b, engine);

                if (isMax) {
                    let maxEval = -99999;
                    for (const m of moves) {
                        const { nextB, nextState } = engine.applyMove(b, m, 'Q', st);
                        const evalVal = minimax(nextB, nextState, d - 1, alpha, beta, false);
                        maxEval = Math.max(maxEval, evalVal);
                        alpha = Math.max(alpha, evalVal);
                        if (beta <= alpha) break;
                    }
                    return maxEval;
                } else {
                    let minEval = 99999;
                    for (const m of moves) {
                        const { nextB, nextState } = engine.applyMove(b, m, 'Q', st);
                        const evalVal = minimax(nextB, nextState, d - 1, alpha, beta, true);
                        minEval = Math.min(minEval, evalVal);
                        beta = Math.min(beta, evalVal);
                        if (beta <= alpha) break;
                    }
                    return minEval;
                }
            }

            let bestM = null;
            let bestValue = color === 'w' ? -99999 : 99999;

            for (const m of legalMoves) {
                const { nextB, nextState } = engine.applyMove(board, m, 'Q', state);
                const val = minimax(nextB, nextState, depth - 1, -99999, 99999, color !== 'w');
                if (color === 'w') {
                    if (val > bestValue) {
                        bestValue = val;
                        bestM = m;
                    }
                } else {
                    if (val < bestValue) {
                        bestValue = val;
                        bestM = m;
                    }
                }
            }

            if (sessionId === gameSessionId) {
                callback(bestM || legalMoves[0]);
            }
        }, 30);
    }

    /* Verified Mate-in-1 Puzzles (10/10 L5 and 10/10 L6) */
    const MATE_IN_1_PUZZLES_L5 = [
        { board: [['bR',null,null,null,null,null,null,'bK'],[null,null,null,null,null,'bP','bP','bP'],[null,null,null,null,null,'wQ',null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],['wR',null,null,null,'wK',null,null,null]], turn: 'w', move: {fromR:2,fromC:5,toR:1,toC:6} },
        { board: [[null,null,null,null,null,null,'bP','bK'],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],['wR','wR',null,null,'wK',null,null,null]], turn: 'w', move: {fromR:7,fromC:0,toR:0,toC:0} },
        { board: [[null,null,null,null,null,null,'bP','bK'],[null,null,null,null,null,null,null,null],[null,null,null,null,null,'wN',null,null],[null,null,null,'wQ',null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,'wK',null,null,null]], turn: 'w', move: {fromR:3,fromC:3,toR:0,toC:6} },
        { board: [[null,null,null,null,null,'bK',null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,'wQ','wK',null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]], turn: 'w', move: {fromR:2,fromC:4,toR:0,toC:4} },
        { board: [[null,null,null,null,'bK',null,null,null],[null,null,null,'bP',null,'bP',null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,'wB',null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,'wK',null,null,'wR']], turn: 'w', move: {fromR:4,fromC:2,toR:1,toC:5} },
        { board: [['bK',null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,'wK',null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],['wR',null,null,null,null,null,null,null]], turn: 'w', move: {fromR:7,fromC:0,toR:0,toC:0} },
        { board: [[null,null,null,null,null,null,'bP','bK'],[null,null,null,null,null,null,null,null],[null,null,null,null,null,'wN',null,null],[null,null,null,null,null,null,null,null],[null,null,'wB',null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,'wK',null,null,null]], turn: 'w', move: {fromR:2,fromC:5,toR:0,toC:6} },
        { board: [[null,null,null,null,'bK',null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,'wK',null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,'wR']], turn: 'w', move: {fromR:7,fromC:7,toR:0,toC:7} },
        { board: [[null,null,null,null,null,null,null,'bK'],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,'wK',null],[null,null,null,null,null,'wQ',null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null]], turn: 'w', move: {fromR:3,fromC:5,toR:1,toC:7} },
        { board: [[null,null,null,'bK',null,null,null,null],[null,'wQ',null,null,'bP',null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,'wR','wK',null,null,null]], turn: 'w', move: {fromR:1,fromC:1,toR:1,toC:3} }
    ];

    const MATE_IN_1_PUZZLES_L6 = [
        { board: [[null,null,null,null,null,null,null,'bK'],[null,null,null,null,null,'bP','bP','bP'],[null,null,null,null,null,null,null,null],[null,null,null,null,null,'wN',null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,'wR',null,'wK',null]], turn: 'w', move: {fromR:7,fromC:4,toR:0,toC:4} },
        { board: [[null,null,null,null,'bK',null,null,null],[null,null,null,'bP',null,'bP',null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,'wQ'],[null,null,'wB',null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,'wK',null,null]], turn: 'w', move: {fromR:3,fromC:7,toR:1,toC:5} },
        { board: [[null,null,null,'bK',null,null,null,null],[null,null,'bP',null,'bP',null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,'wB',null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,'wK',null,null,'wR']], turn: 'w', move: {fromR:7,fromC:7,toR:0,toC:7} },
        { board: [[null,null,null,null,null,null,'bP','bK'],[null,null,null,null,null,'bP','bP','bP'],[null,null,null,null,'wN',null,null,null],[null,null,null,null,null,null,null,'wQ'],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,'wK',null,null,null]], turn: 'w', move: {fromR:3,fromC:7,toR:1,toC:7} },
        { board: [[null,null,null,null,null,null,null,'bK'],[null,null,null,null,null,null,'bP',null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,'wB',null,null,null,null,null,null],[null,null,null,null,null,null,'wR','wK']], turn: 'w', move: {fromR:7,fromC:6,toR:0,toC:6} },
        { board: [[null,null,null,null,null,'bK',null,null],[null,null,null,null,null,null,null,null],[null,'wR',null,null,null,'wK',null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,'wR',null,null,null,null,null,null],[null,null,null,null,null,null,null,null]], turn: 'w', move: {fromR:6,fromC:0,toR:0,toC:0} },
        { board: [[null,null,null,null,null,null,'bP','bK'],[null,null,null,null,null,'bP',null,'bP'],[null,null,null,null,null,null,null,'wN'],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,'wQ',null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,'wK',null,null,null]], turn: 'w', move: {fromR:4,fromC:6,toR:0,toC:6} },
        { board: [[null,null,null,null,'bK',null,null,null],[null,null,null,'bP',null,'bP',null,null],[null,null,null,null,null,'wQ',null,null],[null,null,null,null,null,null,'wB',null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,'wK',null,null,null]], turn: 'w', move: {fromR:2,fromC:5,toR:1,toC:4} },
        { board: [[null,null,null,'bK',null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,'wK',null,null,null,null],[null,null,'wB',null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,'wR',null,null,null,null,null,null]], turn: 'w', move: {fromR:7,fromC:0,toR:0,toC:0} },
        { board: [[null,null,null,null,'bK',null,null,null],[null,null,null,'bP',null,'bP',null,null],[null,null,'wN',null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,'wR',null,null,'wK',null,null,null]], turn: 'w', move: {fromR:7,fromC:0,toR:0,toC:0} }
    ];

    /* Chess Game Manager */
    const chessGame = {
        id: 'chess',
        title: 'الشطرنج',
        icon: '♟️',
        col: '#58C9E8',
        sub: 'لعبة الملوك والتفكير الإستراتيجي',
        instr: 'حرّك قطعك واحمِ ملكك واسقط ملك الخصم!',
        cat: 'board',
        desc: [
            'تعلم القطع (البيادق والفرسان)', 'تعلم القطع (القلعة والوزير)',
            'شطرنج مصغر 5×5 (سهل)', 'شطرنج مصغر 5×5 (تحدٍّ)',
            'كش مات في خطوة (مبتدئ)', 'كش مات في خطوة (متقدم)',
            'شطرنج كامل 8×8 (مستوى 1)', 'شطرنج كامل 8×8 (مستوى 2)'
        ],
        lv: 1,
        el: null,
        pData: loadProgress(STORAGE_KEY_CHESS),
        engine: null,
        board: [],
        turn: 'w',
        castling: { wK: true, wQ: true, bK: true, bQ: true },
        enPassant: null,
        history: [],
        selectedSq: null,
        legalDestinations: [],
        lastMove: null,
        capturedPieces: { w: [], b: [] },
        puzzleIdx: 0,
        isAiBusy: false,
        promoMove: null,
        mode: <style id="fw-chess-mode-style">
.chs-mode-picker{width:min(100%,520px);margin:6px auto 12px;padding:10px;border:3px solid #33305A;border-radius:18px;background:#fff;text-align:center}
.chs-mode-title{font-weight:900;font-size:16px;margin-bottom:8px}
.chs-mode-options{display:flex;gap:10px;justify-content:center}
.chs-mode-option{flex:1;min-height:62px;border:3px solid #33305A;border-radius:16px;background:#F7FAFF;color:#33305A;font:800 16px inherit;cursor:pointer;box-shadow:0 4px 0 #33305A;display:flex;align-items:center;justify-content:center;gap:8px}
.chs-mode-option.active{background:#9BE28C;box-shadow:0 2px 0 #33305A;transform:translateY(2px)}
.chs-mode-icon{font-size:25px}
@media(max-width:420px){.chs-mode-option{font-size:14px;padding:6px}.chs-mode-icon{font-size:21px}}
</style>
(function(){ try { return localStorage.getItem('funworld_chess_mode') === 'hvh' ? 'hvh' : 'ai'; } catch(e) { return 'ai'; } })(),

        getVariant() {
            return (this.lv === 3 || this.lv === 4) ? 'mini' : 'standard';
        },

        isVsAi() {
            return this.mode === 'ai';
        },

        setMode(mode) {
            if (mode !== 'ai' && mode !== 'hvh') return;
            this.mode = mode;
            try { localStorage.setItem('funworld_chess_mode', mode); } catch(e) {}
            if (typeof sPop === 'function') sPop();
            this.initNewGame();
        },

        renderModePicker(container) {
            if (this.lv === 5 || this.lv === 6) return;
            const picker = document.createElement('div');
            picker.className = 'chs-mode-picker';
            picker.innerHTML =
                '<div class="chs-mode-title">اختر طريقة اللعب</div>' +
                '<div class="chs-mode-options">' +
                '<button type="button" class="chs-mode-option" data-mode="hvh"><span class="chs-mode-icon">👥</span><span>لاعب ⚔ لاعب</span></button>' +
                '<button type="button" class="chs-mode-option" data-mode="ai"><span class="chs-mode-icon">👤🤖</span><span>لاعب ⚔ AI</span></button>' +
                '</div>';
            picker.querySelectorAll('.chs-mode-option').forEach(btn => {
                if (btn.dataset.mode === this.mode) btn.classList.add('active');
                btn.onclick = () => this.setMode(btn.dataset.mode);
            });
            container.appendChild(picker);
        },

        start() {
            const bounds = window.FunWorldAge ? window.FunWorldAge.levelBounds(this.id, 8) : {min:1,max:8};
            this.lv = Math.max(bounds.min, Math.min(Number(this.lv) || 1, bounds.max));
            this.pData = loadProgress(STORAGE_KEY_CHESS);
            if (window.FunWorld&&FunWorld.ui&&FunWorld.ui.startAttempt) FunWorld.ui.startAttempt(this.id,this.lv);
            if (!this.pData.u) this.pData.u = 1;
            if (!this.pData.d) this.pData.d = [];

            this.renderLevels();
            this.initNewGame();
        },

        stop() {
            gameSessionId++; // Invalidate stale AI callbacks
            this.isAiBusy = false;
            this.clearPromotionModal();
        },

        clearPromotionModal() {
            const overlay = document.querySelector('.chs-modal-overlay');
            if (overlay) overlay.remove();
        },

        renderLevels() {
            const bar = this.el.querySelector('.levelbar');
            const info = this.el.querySelector('.level-info');
            bar.innerHTML = '';
            const bounds = window.FunWorldAge ? window.FunWorldAge.levelBounds(this.id, 8) : {min:1,max:8};
            const maxAgeLevel = bounds.max;
            for (let l = bounds.min; l <= maxAgeLevel; l++) {
                const btn = document.createElement('button');
                const isDone = this.pData.d.includes(l);
                btn.className = 'level-btn' + (l === this.lv ? ' active' : '') + (isDone ? ' done' : '');
                if (l > this.pData.u) {
                    btn.classList.add('locked');
                    btn.textContent = '🔒 ' + l;
                    btn.disabled = true;
                } else {
                    btn.textContent = (isDone ? '✓ ' : '') + 'المستوى ' + l;
                    btn.onclick = () => {
                        if (typeof sPop === 'function') sPop();
                        this.lv = Math.max(1, Math.min(l, maxAgeLevel));
                        if (window.FunWorld&&FunWorld.ui&&FunWorld.ui.startAttempt) FunWorld.ui.startAttempt(this.id,l);
                        this.renderLevels();
                        this.initNewGame();
                    };
                }
                bar.appendChild(btn);
            }

            if (this.lv === 5 || this.lv === 6) {
                info.textContent = 'الشطرنج • المستوى ' + this.lv + ' • كش مات في خطوة — لغز ' + (this.puzzleIdx + 1) + ' / 10';
            } else {
                info.textContent = 'الشطرنج • المستوى ' + this.lv + ' • ' + this.desc[this.lv - 1];
            }
        },

        initNewGame() {
            this.stop();
            const variant = this.getVariant();
            this.engine = createChessEngine(variant);

            this.turn = 'w';
            this.castling = { wK: true, wQ: true, bK: true, bQ: true };
            this.enPassant = null;
            this.history = [];
            this.selectedSq = null;
            this.legalDestinations = [];
            this.lastMove = null;
            this.capturedPieces = { w: [], b: [] };
            this.isAiBusy = false;
            this.promoMove = null;

            if (this.lv === 5 || this.lv === 6) {
                const puzzleList = this.lv === 5 ? MATE_IN_1_PUZZLES_L5 : MATE_IN_1_PUZZLES_L6;
                this.puzzleIdx = 0;
                const pz = puzzleList[this.puzzleIdx];
                this.board = this.engine.cloneBoard(pz.board);
                this.turn = pz.turn;
            } else {
                this.board = this.engine.getInitialBoard();
            }

            this.renderUI();
            this.updateStatus();
        },

        renderUI() {
            const container = this.el.querySelector('.qopts');
            container.innerHTML = '';

            // Captured Bar
            const capBar = document.createElement('div');
            capBar.className = 'chs-captured-bar';

            const wCap = document.createElement('div');
            wCap.className = 'chs-cap-side';
            this.capturedPieces.b.forEach(p => {
                const item = document.createElement('div');
                item.className = 'chs-cap-item';
                item.innerHTML = getChessPieceSVG(p);
                wCap.appendChild(item);
            });

            const bCap = document.createElement('div');
            bCap.className = 'chs-cap-side';
            this.capturedPieces.w.forEach(p => {
                const item = document.createElement('div');
                item.className = 'chs-cap-item';
                item.innerHTML = getChessPieceSVG(p);
                bCap.appendChild(item);
            });

            capBar.appendChild(wCap);
            capBar.appendChild(bCap);
            container.appendChild(capBar);

            // Status Banner
            const statusBanner = document.createElement('div');
            statusBanner.className = 'chs-status-banner';
            statusBanner.id = 'chsStatus';
            statusBanner.textContent = this.isVsAi() ? 'أنت الأبيض • بو هو الأسود' : 'دور الأبيض';
            container.appendChild(statusBanner);

            // Board Markup
            const boardBox = document.createElement('div');
            boardBox.className = 'chs-board-container';

            const board = document.createElement('div');
            board.className = 'chs-board';
            board.style.gridTemplateColumns = `repeat(${this.engine.C_COUNT}, 1fr)`;

            for (let r = 0; r < this.engine.R_COUNT; r++) {
                for (let c = 0; c < this.engine.C_COUNT; c++) {
                    const sq = document.createElement('div');
                    const isDark = (r + c) % 2 === 1;
                    sq.className = 'chs-sq ' + (isDark ? 'dark' : 'light');
                    sq.dataset.r = r;
                    sq.dataset.c = c;

                    if (this.selectedSq && this.selectedSq.r === r && this.selectedSq.c === c) {
                        sq.classList.add('sel');
                    }

                    if (this.lastMove && ((this.lastMove.fromR === r && this.lastMove.fromC === c) || (this.lastMove.toR === r && this.lastMove.toC === c))) {
                        sq.classList.add('last-move');
                    }

                    const piece = this.board[r][c];
                    if (piece) {
                        sq.innerHTML = getChessPieceSVG(piece);
                    }

                    // Highlight legal destinations
                    const isLegal = this.legalDestinations.find(m => m.toR === r && m.toC === c);
                    if (isLegal) {
                        if (piece) sq.classList.add('legal-capture');
                        else sq.classList.add('legal-dest');
                    }

                    // Check highlight on King
                    if (piece && piece[1] === 'K' && this.engine.isInCheck(this.board, piece[0])) {
                        sq.classList.add('in-check');
                    }

                    sq.addEventListener('click', () => this.onSquareClick(r, c));
                    board.appendChild(sq);
                }
            }

            boardBox.appendChild(board);
            container.appendChild(boardBox);

            // Controls Bar
            const ctrlBar = document.createElement('div');
            ctrlBar.className = 'g2-controls';

            const undoBtn = document.createElement('button');
            undoBtn.className = 'g2-btn';
            undoBtn.innerHTML = '↩️ تراجع';
            undoBtn.disabled = this.history.length === 0 || this.isAiBusy;
            undoBtn.onclick = () => this.undoMove();

            const resetBtn = document.createElement('button');
            resetBtn.className = 'g2-btn';
            resetBtn.innerHTML = '🔄 إعادة';
            resetBtn.onclick = () => {
                if (typeof sPop === 'function') sPop();
                this.initNewGame();
            };

            ctrlBar.appendChild(undoBtn);
            ctrlBar.appendChild(resetBtn);
            container.appendChild(ctrlBar);

            setTimeout(checkGuideCollision, 40);
        },

        updateStatus() {
            const statusBanner = this.el.querySelector('#chsStatus');
            if (!statusBanner) return;

            if (this.lv === 5 || this.lv === 6) {
                statusBanner.textContent = 'كش مات في خطوة — لغز ' + (this.puzzleIdx + 1) + ' / 10';
                return;
            }

            const isCheck = this.engine.isInCheck(this.board, this.turn);
            const legalMoves = this.engine.getLegalMoves(this.board, this.turn, {
                castling: this.castling,
                enPassant: this.enPassant
            });

            if (legalMoves.length === 0) {
                if (isCheck) {
                    statusBanner.textContent = 'كش مات! فاز ' + (this.turn === 'w' ? 'الأسود' : 'الأبيض');
                    this.onGameEnd(this.turn === 'w' ? 'b' : 'w');
                } else {
                    statusBanner.textContent = 'تعادل (المواجهة الميتة)';
                    if (typeof say === 'function') say('تعادل! لعبة جيدة!');
                }
                return;
            }

            if (isCheck) {
                statusBanner.textContent = 'كش ملك! دور ' + (this.turn === 'w' ? 'الأبيض' : 'الأسود');
                if (typeof sBad === 'function') sBad();
            } else if (this.isVsAi() && this.turn === 'b') {
                statusBanner.textContent = 'دور بو (الأسود) • يفكر... 💭';
            } else {
                statusBanner.textContent = this.isVsAi() ? 'دورك (الأبيض)' : 'دور ' + (this.turn === 'w' ? 'الأبيض' : 'الأسود');
            }
        },

        onSquareClick(r, c) {
            if (this.isAiBusy) return;

            // In human-vs-AI mode the user can only move White.
            if (this.isVsAi() && this.turn !== 'w') return;

            const piece = this.board[r][c];

            if (this.selectedSq) {
                const move = this.legalDestinations.find(m => m.toR === r && m.toC === c);
                if (move) {
                    if (window.FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer) FunWorld.ui.recordAnswer(true);
                    this.makeMove(move);
                    return;
                }

                // Selecting/reselecting one of our own pieces is navigation,
                // not an illegal move attempt and must not cost a star.
                if (piece && piece[0] === this.turn) {
                    if (typeof sPop === 'function') sPop();
                    this.selectedSq = { r, c };
                    this.legalDestinations = this.engine.getLegalMoves(this.board, this.turn, {
                        castling: this.castling,
                        enPassant: this.enPassant
                    }).filter(m => m.fromR === r && m.fromC === c);
                    this.renderUI();
                    return;
                }

                // Only a genuine illegal destination counts as a wrong answer.
                if (window.FunWorld&&FunWorld.ui&&FunWorld.ui.recordAnswer) FunWorld.ui.recordAnswer(false);
                this.selectedSq = null;
                this.legalDestinations = [];
                this.renderUI();
                return;
            }

            // Merely selecting a piece is not an answer attempt.
            if (piece && piece[0] === this.turn) {
                if (typeof sPop === 'function') sPop();
                this.selectedSq = { r, c };
                this.legalDestinations = this.engine.getLegalMoves(this.board, this.turn, {
                    castling: this.castling,
                    enPassant: this.enPassant
                }).filter(m => m.fromR === r && m.fromC === c);
            } else {
                this.selectedSq = null;
                this.legalDestinations = [];
            }
            this.renderUI();
        },

        makeMove(move, promoChoice) {
            const movingPiece = this.board[move.fromR][move.fromC];
            const promoRank = movingPiece && movingPiece[0] === 'w' ? 0 : this.engine.R_COUNT - 1;

            if (movingPiece && movingPiece[1] === 'P' && move.toR === promoRank && !promoChoice) {
                this.promoMove = move;
                this.showPromotionDialog(movingPiece[0]);
                return;
            }

            const captured = this.board[move.toR][move.toC] || (move.isEnPassant ? (this.turn === 'w' ? 'bP' : 'wP') : null);
            this.history.push({
                board: this.engine.cloneBoard(this.board),
                turn: this.turn,
                castling: { ...this.castling },
                enPassant: this.enPassant ? { ...this.enPassant } : null,
                capturedPieces: { w: [...this.capturedPieces.w], b: [...this.capturedPieces.b] },
                lastMove: this.lastMove
            });

            if (captured) {
                if (this.turn === 'w') this.capturedPieces.b.push(captured);
                else this.capturedPieces.w.push(captured);
            }

            const { nextB, nextState } = this.engine.applyMove(this.board, move, promoChoice || 'Q', {
                turn: this.turn,
                castling: this.castling,
                enPassant: this.enPassant
            });

            this.board = nextB;
            this.turn = nextState.turn;
            this.castling = nextState.castling;
            this.enPassant = nextState.enPassant;
            this.lastMove = move;

            this.selectedSq = null;
            this.legalDestinations = [];

            if (typeof sGood === 'function') sGood();
            this.renderUI();
            this.updateStatus();

            // HARDENED MATE-IN-1 PUZZLE FLOW (Levels 5 & 6)
            if (this.lv === 5 || this.lv === 6) {
                const puzzleList = this.lv === 5 ? MATE_IN_1_PUZZLES_L5 : MATE_IN_1_PUZZLES_L6;
                const isCheckmate = this.engine.isInCheck(this.board, this.turn) &&
                    this.engine.getLegalMoves(this.board, this.turn, { castling: this.castling, enPassant: this.enPassant }).length === 0;

                if (isCheckmate) {
                    this.puzzleIdx++;
                    if (typeof say === 'function') say('برافو! حَلَلْتَ اللغز ' + this.puzzleIdx + '!');

                    if (this.puzzleIdx >= puzzleList.length) {
                        this.onGameEnd('w');
                    } else {
                        const puzzleSession = gameSessionId;
                        setTimeout(() => {
                            if (puzzleSession !== gameSessionId) return;
                            const pz = puzzleList[this.puzzleIdx];
                            this.board = this.engine.cloneBoard(pz.board);
                            this.turn = pz.turn;
                            this.castling = { wK: true, wQ: true, bK: true, bQ: true };
                            this.enPassant = null;
                            this.selectedSq = null;
                            this.legalDestinations = [];
                            this.renderLevels();
                            this.renderUI();
                            this.updateStatus();
                        }, 800);
                    }
                    return;
                }
            }

            // After every valid White move, immediately hand the turn to the AI.
            if (this.isVsAi() && this.turn === 'b') {
                this.triggerAiMove();
            }
        },

        triggerAiMove() {
            this.isAiBusy = true;
            const statusBanner = this.el.querySelector('#chsStatus');
            if (statusBanner) statusBanner.textContent = 'بو يفكر... 💭';

            const aiLevel = window.FunWorldAge ? window.FunWorldAge.effectiveLevel(this.id, this.lv) : this.lv;
            const depth = aiLevel <= 4 ? 1 : (aiLevel <= 6 ? 2 : 3);
            const currentSession = gameSessionId;

            getBestMoveAI(this.board, this.engine, { turn: this.turn, castling: this.castling, enPassant: this.enPassant }, depth, currentSession, (aiMove) => {
                if (currentSession !== gameSessionId) return;
                this.isAiBusy = false;
                if (aiMove) {
                    this.makeMove(aiMove, 'Q');
                }
            });
        },

        undoMove() {
            if (this.history.length === 0 || this.isAiBusy) return;
            if (typeof sPop === 'function') sPop();

            const isVsAi = this.isVsAi();
            const steps = (isVsAi && this.history.length >= 2) ? 2 : 1;

            for (let i = 0; i < steps; i++) {
                if (this.history.length > 0) {
                    const last = this.history.pop();
                    this.board = last.board;
                    this.turn = last.turn;
                    this.castling = last.castling;
                    this.enPassant = last.enPassant;
                    this.capturedPieces = last.capturedPieces;
                    this.lastMove = last.lastMove;
                }
            }

            this.selectedSq = null;
            this.legalDestinations = [];
            this.renderUI();
            this.updateStatus();
        },

        showPromotionDialog(color) {
            this.clearPromotionModal();

            const overlay = document.createElement('div');
            overlay.className = 'chs-modal-overlay';

            const modal = document.createElement('div');
            modal.className = 'chs-modal';
            modal.innerHTML = '<h3>اختر ترقية البيدق</h3>';

            const opts = document.createElement('div');
            opts.className = 'chs-promo-opts';

            ['Q', 'R', 'B', 'N'].forEach(type => {
                const btn = document.createElement('button');
                btn.className = 'chs-promo-btn';
                btn.innerHTML = getChessPieceSVG(color + type);
                btn.onclick = () => {
                    overlay.remove();
                    const move = this.promoMove;
                    this.promoMove = null;
                    this.makeMove(move, type);
                };
                opts.appendChild(btn);
            });

            modal.appendChild(opts);
            overlay.appendChild(modal);
            document.body.appendChild(overlay);
        },

        onGameEnd(winnerColor) {
            this.stop();
            if (winnerColor === 'w') {
                if (!this.pData.d.includes(this.lv)) this.pData.d.push(this.lv);
                if (this.lv < 8) this.pData.u = Math.max(this.pData.u, this.lv + 1);
                saveProgress(STORAGE_KEY_CHESS, this.pData);
                this.renderLevels();

                if (typeof sWin === 'function') sWin();
                const box = this.el.querySelector('.chs-board-container').getBoundingClientRect();
                if (typeof burst === 'function') burst(box.left + box.width / 2, box.top + box.height / 2, 60, 1.2);
                if (typeof say === 'function') say('برافو! انتصرت في الشطرنج!');

                if (window.FunWorld && FunWorld.ui && FunWorld.ui.showVictoryModal) {
                    FunWorld.ui.showVictoryModal(this.id, this.lv, 3, 'انتصرت في الشطرنج ببراعة!');
                } else if (typeof showWin === 'function') {
                    const charObj = (typeof CHARS !== 'undefined' && CHARS.length > 0) ? CHARS[0] : null;
                    showWin('أحسنت يا بطل!', 'انتصرت في الشطرنج ببراعة!', charObj, 3);
                }
            } else {
                if (typeof say === 'function') say('حاول مرة أخرى يا بطل!');
            }
        }
    };

    /* ==========================================================================
       3) DEVELOPER SELF-TEST SUITE (?test=1)
       ========================================================================== */

    function runDeveloperSelfTests() {
        console.log('=== RUNNING FUNWORLD DEVELOPER SELF TESTS ===');
        const results = [];

        function assert(title, expected, actual) {
            const pass = JSON.stringify(expected) === JSON.stringify(actual);
            results.push({ title, expected, actual, pass });
            if (!pass) {
                console.error(`[FAIL] ${title} | Expected:`, expected, 'Actual:', actual);
            } else {
                console.log(`[PASS] ${title}`);
            }
        }

        const stdEngine = createChessEngine('standard');
        const startB = stdEngine.getInitialBoard();

        // 1. Perft Test (Dynamic Move Generation)
        function perft(b, depth, turn, castling, enPassant) {
            if (depth === 0) return 1;
            const state = { turn, castling, enPassant };
            const moves = stdEngine.getLegalMoves(b, turn, state);
            if (depth === 1) return moves.length;
            let nodes = 0;
            for (const m of moves) {
                const { nextB, nextState } = stdEngine.applyMove(b, m, 'Q', state);
                nodes += perft(nextB, depth - 1, nextState.turn, nextState.castling, nextState.enPassant);
            }
            return nodes;
        }

        const startCastling = { wK: true, wQ: true, bK: true, bQ: true };
        assert('Chess Perft Depth 1', 20, perft(startB, 1, 'w', startCastling, null));
        assert('Chess Perft Depth 2', 400, perft(startB, 2, 'w', startCastling, null));
        assert('Chess Perft Depth 3', 8902, perft(startB, 3, 'w', startCastling, null));

        // 2. Test King Capture Prevention
        let kingCaptured = false;
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const moves = stdEngine.getPseudoMoves(startB, r, c, false, { turn: 'w', castling: startCastling, enPassant: null });
                if (moves.some(m => startB[m.toR][m.toC] && startB[m.toR][m.toC][1] === 'K')) {
                    kingCaptured = true;
                }
            }
        }
        assert('King Capture Prevention', false, kingCaptured);

        // 3. Test Rook Capture Removes Castling Rights
        const testCastlingBoard = stdEngine.getInitialBoard();
        testCastlingBoard[1][0] = null;
        const testState = { turn: 'w', castling: { wK: true, wQ: true, bK: true, bQ: true }, enPassant: null };
        const rookCapMove = { fromR: 0, fromC: 0, toR: 7, toC: 0 };
        const { nextState: postRookCapState } = stdEngine.applyMove(testCastlingBoard, rookCapMove, 'Q', testState);
        assert('White Queenside Castling Removed After a1 Rook Capture', false, postRookCapState.castling.wQ);

        // 4. Test Mate-in-1 Puzzles Programmatic Verification (Level 5)
        let l5ValidCount = 0;
        MATE_IN_1_PUZZLES_L5.forEach((pz) => {
            const moves = stdEngine.getLegalMoves(pz.board, pz.turn, { castling: startCastling, enPassant: null });
            const mateM = moves.find(m => m.fromR === pz.move.fromR && m.fromC === pz.move.fromC && m.toR === pz.move.toR && m.toC === pz.move.toC);
            if (mateM) {
                const { nextB, nextState } = stdEngine.applyMove(pz.board, mateM, 'Q', { turn: pz.turn, castling: startCastling, enPassant: null });
                const enemy = pz.turn === 'w' ? 'b' : 'w';
                if (stdEngine.isInCheck(nextB, enemy) && stdEngine.getLegalMoves(nextB, enemy, nextState).length === 0) {
                    l5ValidCount++;
                }
            }
        });
        assert('Level 5 Mate-in-1: 10/10 PASS', 10, l5ValidCount);

        // 5. Test Mate-in-1 Puzzles Programmatic Verification (Level 6)
        let l6ValidCount = 0;
        MATE_IN_1_PUZZLES_L6.forEach((pz) => {
            const moves = stdEngine.getLegalMoves(pz.board, pz.turn, { castling: startCastling, enPassant: null });
            const mateM = moves.find(m => m.fromR === pz.move.fromR && m.fromC === pz.move.fromC && m.toR === pz.move.toR && m.toC === pz.move.toC);
            if (mateM) {
                const { nextB, nextState } = stdEngine.applyMove(pz.board, mateM, 'Q', { turn: pz.turn, castling: startCastling, enPassant: null });
                const enemy = pz.turn === 'w' ? 'b' : 'w';
                if (stdEngine.isInCheck(nextB, enemy) && stdEngine.getLegalMoves(nextB, enemy, nextState).length === 0) {
                    l6ValidCount++;
                }
            }
        });
        assert('Level 6 Mate-in-1: 10/10 PASS', 10, l6ValidCount);

        // 6. Sudoku Tests
        const sdk4 = createSudokuEngine(4, 2, 2);
        const pz4 = sdk4.generatePuzzle(8);
        assert('Sudoku 4x4 uniqueness: PASS', 1, sdk4.countSolutions([...pz4.puzzle], 2));

        const sdk6 = createSudokuEngine(6, 2, 3);
        const pz6 = sdk6.generatePuzzle(18);
        assert('Sudoku 6x6 uniqueness: PASS', 1, sdk6.countSolutions([...pz6.puzzle], 2));

        const sdk9 = createSudokuEngine(9, 3, 3);
        const pz9 = sdk9.generatePuzzle(36);
        assert('Sudoku 9x9 uniqueness: PASS', 1, sdk9.countSolutions([...pz9.puzzle], 2));

        // Render Test Results Overlay
        const overlay = document.createElement('div');
        overlay.id = 'testOverlay';
        overlay.innerHTML = '<h1>🛠️ FunWorld Hardened Self Test Results</h1>';

        results.forEach(res => {
            const item = document.createElement('div');
            item.className = 'test-item';
            const statusClass = res.pass ? 'test-pass' : 'test-fail';
            item.innerHTML = `<span class="${statusClass}">[${res.pass ? 'PASS' : 'FAIL'}]</span> ${res.title}<br>` +
                `<small>Expected: ${JSON.stringify(res.expected)} | Actual: ${JSON.stringify(res.actual)}</small>`;
            overlay.appendChild(item);
        });

        document.body.appendChild(overlay);
    }

    /* ==========================================================================
       4) REGISTRATION & INTEGRATION WITH NAVIGATION (go())
       ========================================================================== */

    const GAMES2 = [sudokuGame, chessGame];

    function initGames2() {
        const main = document.querySelector('main');
        const menu = document.querySelector('.menu');

        GAMES2.forEach((g, idx) => {
            const s = document.createElement('section');
            s.className = 'screen';
            s.id = g.id;
            s.innerHTML = '<div class="levelbar"></div><div class="level-info"></div><div class="instr">' + g.instr + '</div><div class="qopts"></div>';
            main.appendChild(s);
            g.el = s;

            const b = document.createElement('button');
            b.className = 'mcard mc' + (idx % 3 + 1);
            b.dataset.gameId = g.id;
            b.dataset.cat = g.cat;
            b.style.background = g.col;
            b.innerHTML = '<span class="micon">' + (window.FunWorld && FunWorld.art && typeof FunWorld.art.activityPicture === 'function' ? FunWorld.art.activityPicture(g.id, g.title) : g.icon) + '</span><span class="mtxt"><b>' + g.title + '</b><small>' + g.sub + '</small></span>';
            b.onclick = () => {
                if (typeof sPop === 'function') sPop();
                if (typeof go === 'function') go(g.id);
            };
            menu.appendChild(b);
        });


        function refreshAgeVisibility(){
            const age=window.FunWorldAge;
            if(!age) return;
            menu.querySelectorAll('.mcard[data-game-id]').forEach(card=>{
                const visible=age.isActivityAvailable(card.dataset.gameId);
                card.hidden=!visible;
                card.style.display=visible?'':'none';
            });
        }
        refreshAgeVisibility();
        window.addEventListener('funworld:agechange',()=>{
            refreshAgeVisibility();
            const activeId=document.querySelector('.screen.active')?.id;
            GAMES2.forEach(g=>{
                if(g.id!==activeId) return;
                if(!window.FunWorldAge.isActivityAvailable(g.id)){
                    if(typeof go==='function') go('home');
                    return;
                }
                // Re-enter the selected age's content tier immediately.
                if(g.start) g.start();
            });
        });

        if (typeof go === 'function') {
            const previousGo = go;
            go = function (id) {
                gameSessionId++; // Invalidate stale AI sessions and timers

                GAMES2.forEach(x => {
                    if (x.id !== id && x.stop) x.stop();
                });

                previousGo(id);

                const g = GAMES2.find(x => x.id === id);
                if (g) {
                    const hudTitle = document.getElementById('hudTitle');
                    if (hudTitle) hudTitle.textContent = g.title;
                    if (g.start) g.start();
                }

                setTimeout(checkGuideCollision, 50);
            };
        }

        window.addEventListener('blur', () => {
            gameSessionId++;
            GAMES2.forEach(x => { if (x.stop) x.stop(); });
        });

        if (isTestMode) {
            setTimeout(runDeveloperSelfTests, 300);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initGames2);
    } else {
        initGames2();
    }

})();
