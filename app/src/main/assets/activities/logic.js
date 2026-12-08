/**
 * FunWorld Logic Module
 * - Maze Pathfinder (Procedural maze solver)
 * - Pattern Detective (Sequence completion decoder)
 */

'use strict';

(function () {
    /* ==========================================================================
       1. MAZE PATHFINDER
       ========================================================================== */
    const MazePathfinder = {
        id: 'maze-explorer',
        title: 'مستكشف المتاهة',
        category: 'puzzles',
        categoryTitle: 'ألغاز',
        icon: '🧭',
        col: '#58C9E8',
        description: 'قُد المركبة عبر المتاهة للوصول إلى النجمة',
        educationalObjective: 'التخطيط المكاني والتفكير التتابعي ومهارات توجيه الاتجاهات',
        maxLevels: 8,
        currentLevel: 1,
        gridSize: 7,
        maze: [],
        playerPos: { r: 0, c: 0 },
        goalPos: { r: 0, c: 0 },
        timeoutId: null,

        startLevel: function (level, container) {
            this.stop();
            this.currentLevel = level;
            const ageCfg = window.FunWorldAge ? window.FunWorldAge.difficulty(this.id, level) : null;
            this.ageDifficulty = ageCfg;
            this.challengeLevel = ageCfg && ageCfg.challengeLevel ||
                (window.FunWorldAge && window.FunWorldAge.challengeLevel ? window.FunWorldAge.challengeLevel(this.id, level) : level);
            const profile = ageCfg && ageCfg.profile;
            const tier = Math.max(1, Math.min(8, this.challengeLevel));
            const baseGrid = profile === 'preschool' ? 3 : tier >= 7 ? 9 : tier >= 4 ? 7 : 5;
            const requestedGrid = profile === 'preschool' ? 3 : Math.max(baseGrid, ageCfg ? ageCfg.logicGrid : baseGrid);
            // Maze generation moves in 2-cell steps, so the grid must stay odd.
            // Keep a reachable goal and a readable board (at most 9x9).
            this.gridSize = Math.max(
                3,
                Math.min(9, requestedGrid % 2 === 0 ? requestedGrid + 1 : requestedGrid)
            );
            this.playerPos = { r: 0, c: 0 };
            this.goalPos = { r: this.gridSize - 1, c: this.gridSize - 1 };
            this.generateMaze();
            this.renderLayout(container);
        },

        stop: function () {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
        },

        generateMaze: function () {
            const size = this.gridSize;
            this.maze = Array.from({ length: size }, () => Array(size).fill(1));

            const stack = [{ r: 0, c: 0 }];
            this.maze[0][0] = 0;

            while (stack.length > 0) {
                const current = stack[stack.length - 1];
                const neighbors = [];

                const dirs = [
                    { dr: -2, dc: 0, wallR: -1, wallC: 0 },
                    { dr: 2, dc: 0, wallR: 1, wallC: 0 },
                    { dr: 0, dc: -2, wallR: 0, wallC: -1 },
                    { dr: 0, dc: 2, wallR: 0, wallC: 1 }
                ];

                dirs.forEach(d => {
                    const nr = current.r + d.dr;
                    const nc = current.c + d.dc;
                    if (nr >= 0 && nr < size && nc >= 0 && nc < size && this.maze[nr][nc] === 1) {
                        neighbors.push({ nr, nc, wallR: current.r + d.wallR, wallC: current.c + d.wallC });
                    }
                });

                if (neighbors.length > 0) {
                    const next = neighbors[Math.floor(Math.random() * neighbors.length)];
                    this.maze[next.wallR][next.wallC] = 0;
                    this.maze[next.nr][next.nc] = 0;
                    stack.push({ r: next.nr, c: next.nc });
                } else {
                    stack.pop();
                }
            }

            this.maze[this.goalPos.r][this.goalPos.c] = 0;
        },

        renderLayout: function (container) {
            const size = this.gridSize;
            container.innerHTML = `
                <style>
                    .mz-grid {
                        display: grid;
                        grid-template-columns: repeat(${size}, 1fr);
                        gap: 2px;
                        max-width: 320px;
                        margin: 0 auto 16px;
                        background: #33305A;
                        padding: 4px;
                        border: 4px solid #33305A;
                        border-radius: 18px;
                        box-shadow: 0 6px 0 #33305A;
                        direction: ltr;
                    }
                    .mz-cell {
                        aspect-ratio: 1;
                        border-radius: 3px;
                        display: grid;
                        place-items: center;
                        font-size: ${size > 10 ? '11px' : '15px'};
                    }
                    .mz-cell.wall { background: #33305A; }
                    .mz-cell.path { background: #ffffff; }
                    .mz-cell.player { background: #FFD34D; border-radius: 50%; }
                    .mz-cell.goal { background: #7ED957; border-radius: 50%; }
                    .mz-dpad {
                        display: grid;
                        grid-template-columns: repeat(3, 52px);
                        gap: 6px;
                        justify-content: center;
                        margin: 0 auto;
                        direction: ltr;
                    }
                    .mz-btn {
                        width: 52px;
                        height: 52px;
                        border-radius: 16px;
                        background: #ffffff;
                        border: 3.5px solid #33305A;
                        font-size: 22px;
                        color: #33305A;
                        cursor: pointer;
                        display: grid;
                        place-items: center;
                        box-shadow: 0 4px 0 #33305A;
                    }
                    .mz-btn:active { transform: translateY(3px); box-shadow: 0 1px 0 #33305A; }
                </style>
                <div class="mz-grid" id="mz-grid">
                    ${this.renderCells()}
                </div>
                <div class="mz-dpad" id="mz-dpad">
                    <div></div><button class="mz-btn" data-dir="up">⬆️</button><div></div>
                    <button class="mz-btn" data-dir="left">⬅️</button><div></div><button class="mz-btn" data-dir="right">➡️</button>
                    <div></div><button class="mz-btn" data-dir="down">⬇️</button><div></div>
                </div>
            `;

            container.querySelector('#mz-dpad').onclick = (e) => {
                const btn = e.target.closest('.mz-btn');
                if (!btn) return;
                this.movePlayer(btn.dataset.dir);
            };
        },

        renderCells: function () {
            const size = this.gridSize;
            let html = '';
            for (let r = 0; r < size; r++) {
                for (let c = 0; c < size; c++) {
                    const isPlayer = r === this.playerPos.r && c === this.playerPos.c;
                    const isGoal = r === this.goalPos.r && c === this.goalPos.c;
                    const isWall = this.maze[r][c] === 1;

                    let typeClass = isWall ? 'wall' : 'path';
                    if (isPlayer) typeClass += ' player';
                    if (isGoal) typeClass += ' goal';

                    html += `<div class="mz-cell ${typeClass}">${isPlayer ? '🤖' : isGoal ? '⭐' : ''}</div>`;
                }
            }
            return html;
        },

        movePlayer: function (dir) {
            let { r, c } = this.playerPos;
            if (dir === 'up') r -= 1;
            if (dir === 'down') r += 1;
            if (dir === 'left') c -= 1;
            if (dir === 'right') c += 1;

            if (r >= 0 && r < this.gridSize && c >= 0 && c < this.gridSize && this.maze[r][c] === 0) {
                this.playerPos = { r, c };
                FunWorld.sounds.tap();
                const gridEl = document.getElementById('mz-grid');
                if (gridEl) gridEl.innerHTML = this.renderCells();

                if (r === this.goalPos.r && c === this.goalPos.c) {
                    this.timeoutId = setTimeout(() => {
                        FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'وصلت إلى نجمة الهدف وعبرت المتاهة بنجاح!');
                    }, 300);
                }
            } else {
                FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
            }
        },

        provideHint: function () {
            if (typeof say === 'function') say('اتبع الممرات الخالية للوصول إلى النجمة ⭐');
        }
    };

    /* ==========================================================================
       2. PATTERN DETECTIVE
       ========================================================================== */
    const PatternDetective = {
        id: 'pattern-detective',
        title: 'محقق الأنماط',
        category: 'puzzles',
        categoryTitle: 'ألغاز',
        icon: '🔍',
        col: '#FFD34D',
        description: 'اكتشف النمط السري واكمل التسلسل الصحيح',
        educationalObjective: 'إدراك العلاقات التسلسلية والأنماط البصرية والحسابية',
        maxLevels: 8,
        currentLevel: 1,
        ageDifficulty: null,
        sequence: [],
        answer: '',
        options: [],
        timeoutId: null,

        startLevel: function (level, container) {
            this.stop();
            this.currentLevel = level;
            this.ageDifficulty = window.FunWorldAge ? window.FunWorldAge.difficulty(this.id, level) : null;
            this.challengeLevel = this.ageDifficulty && this.ageDifficulty.challengeLevel ||
                (window.FunWorldAge && window.FunWorldAge.challengeLevel ? window.FunWorldAge.challengeLevel(this.id, level) : level);
            this.answered = false;
            this.generatePattern();
            this.renderLayout(container);
        },

        stop: function () {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
        },

        generatePattern: function () {
            const symbols = ['🔴', '🔵', '🟡', '🟢', '🟣', '⭐', '💎', '🍀'];
            const profile = this.ageDifficulty && this.ageDifficulty.profile;
            const tier = Math.max(1, Math.min(8, this.challengeLevel || this.currentLevel));
            const optionCount = Math.max(2, Math.min(6, this.ageDifficulty ? this.ageDifficulty.choices : 4));

            // Preschool keeps patterns purely visual and short.
            if (profile === 'preschool' || (!profile && tier <= 2)) {
                const shuffled = [...symbols].sort(() => Math.random() - 0.5);
                const cycle = tier === 1 ? shuffled.slice(0, 2) : [shuffled[0], shuffled[1], shuffled[1]];
                const visibleCount = tier === 1 ? 4 : 5;
                this.patternType = tier === 1 ? 'alternating-symbols' : 'repeating-symbols';
                this.sequence = Array.from({length: visibleCount}, (_, i) => cycle[i % cycle.length]);
                // The missing index, not the last visible index, determines the answer.
                this.answer = cycle[visibleCount % cycle.length];
                this.sequence.push('?');
                this.options = [this.answer, ...shuffled.filter(s => s !== this.answer).slice(0, optionCount - 1)]
                    .sort(() => Math.random() - 0.5);
                return;
            }

            // Shared school/teen levels use genuinely different sequence rules.
            const start = Math.floor(Math.random() * tier * 5) + 1;
            const step = Math.max(1, tier - 1);
            const length = tier >= 7 ? 7 : tier >= 5 ? 6 : 5;
            this.patternType = tier >= 7 ? 'growing-steps' : tier >= 5 ? 'alternating-steps' : 'arithmetic';
            const seq = [start];
            for (let i = 1; i < length; i++) {
                const increment = tier >= 7 ? step + (i - 1) * 2 : tier >= 5 ? step * (i % 2 === 1 ? 1 : 2) : step;
                seq.push(seq[i - 1] + increment);
            }
            const ansNum = seq.pop();
            this.answer = String(ansNum);
            this.sequence = [...seq.map(String), '?'];
            const offsets = [0, 1, -1, step, -step, step * 2, step * 2 + 1, 2];
            this.options = [...new Set(offsets.map(n => String(Math.max(0, ansNum + n))))]
                .slice(0, optionCount).sort(() => Math.random() - 0.5);
        },

        renderLayout: function (container) {
            container.innerHTML = `
                <style>
                    .pt-seq {
                        display: flex;
                        justify-content: center;
                        gap: 10px;
                        margin-bottom: 20px;
                        flex-wrap: wrap;
                        direction: ltr;
                    }
                    .pt-item {
                        min-width: 48px;
                        height: 56px;
                        padding: 0 10px;
                        background: #ffffff;
                        border: 3.5px solid #33305A;
                        border-radius: 16px;
                        display: grid;
                        place-items: center;
                        font-size: 24px;
                        font-weight: 800;
                        color: #33305A;
                        box-shadow: 0 4px 0 #33305A;
                    }
                    .pt-opts {
                        display: flex;
                        justify-content: center;
                        gap: 10px;
                        flex-wrap: wrap;
                        direction: ltr;
                    }
                    .pt-opt {
                        min-width: 56px;
                        height: 56px;
                        padding: 0 14px;
                        background: #ffffff;
                        border: 3.5px solid #33305A;
                        border-radius: 18px;
                        display: grid;
                        place-items: center;
                        font-size: 24px;
                        font-weight: 800;
                        color: #33305A;
                        cursor: pointer;
                        box-shadow: 0 4px 0 #33305A;
                    }
                    .pt-opt:active { transform: translateY(3px); box-shadow: 0 1px 0 #33305A; }
                </style>
                <div class="pt-seq">
                    ${this.sequence.map(item => `<div class="pt-item">${item}</div>`).join('')}
                </div>
                <div class="pt-opts">
                    ${this.options.map(opt => `<div class="pt-opt" data-val="${opt}">${opt}</div>`).join('')}
                </div>
            `;

            container.querySelector('.pt-opts').onclick = (e) => {
                const opt = e.target.closest('.pt-opt');
                if (!opt || this.answered) return;
                const val = opt.dataset.val;

                if (val === this.answer) {
                    this.answered = true;
                    FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);
                    this.timeoutId = setTimeout(() => {
                        FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'فككت رمز النمط بنجاح!');
                    }, 400);
                } else {
                    FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
                    opt.style.borderColor = '#FF6B6B';
                    this.timeoutId = setTimeout(() => opt.style.borderColor = '#33305A', 600);
                }
            };
        },

        provideHint: function () {
            const correctOpt = document.querySelector(`.pt-opt[data-val="${this.answer}"]`);
            if (correctOpt) {
                correctOpt.style.borderColor = '#FFC93C';
                this.timeoutId = setTimeout(() => correctOpt.style.borderColor = '#33305A', 2000);
            }
        }
    };

    FunWorld.registry.register(MazePathfinder);
    FunWorld.registry.register(PatternDetective);
})();
