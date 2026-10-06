/**
 * FunWorld Strategy Module
 * - Cosmic Tic-Tac-Toe (3x3 & 4x4 Constellation Strategy)
 */

'use strict';

(function () {
    const CosmicTicTacToe = {
        id: 'cosmic-ttt',
        title: 'تيك تاك تو الكونية',
        category: 'board',
        categoryTitle: 'لوحية',
        icon: '♟️',
        col: '#B993E6',
        description: 'رتب نجومك في صف أو عمود للتغلب على حارس النجوم الفضائي',
        educationalObjective: 'التفكير الاستراتيجي والحيطة وتقدير تحركات المنافس',
        maxLevels: 5,
        currentLevel: 1,
        gridSize: 3,
        board: [],
        playerSymbol: '🌟',
        aiSymbol: '👾',
        isPlayerTurn: true,
        timeoutId: null,
        hintTimeoutId: null,
        sessionToken: 0,

        startLevel: function (level, container) {
            this.stop();
            this.sessionToken += 1;
            this.currentLevel = level;
            this.ageDifficulty = window.FunWorldAge ? window.FunWorldAge.difficulty(this.id, level) : null;
            this.gridSize = this.ageDifficulty ? (this.ageDifficulty.board <= 3 ? 3 : 4) : (level <= 3 ? 3 : 4);
            this.aiDepth = this.ageDifficulty ? this.ageDifficulty.strategyDepth : (level <= 2 ? 1 : level <= 4 ? 2 : 3);
            this.board = Array(this.gridSize * this.gridSize).fill('');
            this.isPlayerTurn = true;
            this.renderLayout(container);
        },

        stop: function () {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
            if (this.hintTimeoutId) {
                clearTimeout(this.hintTimeoutId);
                this.hintTimeoutId = null;
            }
            this.sessionToken += 1;
        },

        renderLayout: function (container) {
            const size = this.gridSize;
            container.innerHTML = `
                <style>
                    .ttt-grid {
                        display: grid;
                        grid-template-columns: repeat(${size}, 1fr);
                        gap: 8px;
                        max-width: 320px;
                        margin: 0 auto 18px;
                        direction: ltr;
                    }
                    .ttt-cell {
                        aspect-ratio: 1;
                        background: #ffffff;
                        border: 3.5px solid #33305A;
                        border-radius: 18px;
                        display: grid;
                        place-items: center;
                        font-size: ${size === 3 ? '40px' : '30px'};
                        cursor: pointer;
                        box-shadow: 0 4px 0 #33305A;
                    }
                    .ttt-cell:active { transform: translateY(3px); box-shadow: 0 1px 0 #33305A; }
                </style>
                <div class="ttt-grid" id="ttt-grid">
                    ${this.board.map((cell, idx) => `<div class="ttt-cell" data-idx="${idx}">${cell}</div>`).join('')}
                </div>
            `;

            container.querySelector('#ttt-grid').onclick = (e) => {
                const cell = e.target.closest('.ttt-cell');
                if (!cell || !this.isPlayerTurn) return;
                const idx = parseInt(cell.dataset.idx, 10);
                if (this.board[idx] === '') {
                    this.makeMove(idx, this.playerSymbol);
                    if (!this.checkWinner()) {
                        this.isPlayerTurn = false;
                        const token = this.sessionToken;
                        this.timeoutId = setTimeout(() => { if (token !== this.sessionToken) return; this.aiTurn(); }, 400);
                    }
                }
            };
        },

        makeMove: function (idx, symbol) {
            this.board[idx] = symbol;
            const cell = document.querySelector(`.ttt-cell[data-idx="${idx}"]`);
            if (cell) cell.textContent = symbol;
            FunWorld.sounds.tap();
        },

        aiTurn: function () {
            const emptyIndices = this.board.map((val, i) => val === '' ? i : null).filter(val => val !== null);
            if (emptyIndices.length === 0) return;

            const depth = Math.max(1, Math.min(6, Number(this.aiDepth) || 1));
            const evaluate = (board, maximizing, d) => {
                const winner = this.findWinnerOnBoard(board);
                if (winner === this.aiSymbol) return 10000 + d;
                if (winner === this.playerSymbol) return -10000 - d;
                if (board.every(cell => cell !== '') || d <= 0) return 0;
                const empties = board.map((v,i)=>v===''?i:null).filter(i=>i!==null);
                if (maximizing) {
                    let best=-Infinity;
                    for (const i of empties) { board[i]=this.aiSymbol; best=Math.max(best,evaluate(board,false,d-1)); board[i]=''; }
                    return best;
                }
                let best=Infinity;
                for (const i of empties) { board[i]=this.playerSymbol; best=Math.min(best,evaluate(board,true,d-1)); board[i]=''; }
                return best;
            };
            let bestScore=-Infinity, bestMoves=[];
            for (const idx of emptyIndices) {
                this.board[idx]=this.aiSymbol;
                const score=evaluate(this.board,false,depth-1);
                this.board[idx]='';
                if (score>bestScore) { bestScore=score; bestMoves=[idx]; }
                else if (score===bestScore) bestMoves.push(idx);
            }
            const chosen=bestMoves[Math.floor(Math.random()*bestMoves.length)];
            this.makeMove(chosen, this.aiSymbol);
            if (!this.checkWinner()) {
                this.isPlayerTurn = true;
            }
        },

        findWinnerOnBoard: function (board) {
            const size = this.gridSize;
            const lines=[];
            for(let i=0;i<size;i++){const row=[],col=[];for(let j=0;j<size;j++){row.push(i*size+j);col.push(j*size+i);}lines.push(row,col);}
            const d1=[],d2=[];for(let i=0;i<size;i++){d1.push(i*size+i);d2.push(i*size+(size-1-i));}lines.push(d1,d2);
            for(const line of lines){const first=board[line[0]];if(first!==''&&line.every(i=>board[i]===first))return first;}
            return null;
        },

        checkWinner: function () {
            const size = this.gridSize;
            const lines = [];

            for (let i = 0; i < size; i++) {
                const row = [], col = [];
                for (let j = 0; j < size; j++) {
                    row.push(i * size + j);
                    col.push(j * size + i);
                }
                lines.push(row, col);
            }

            const diag1 = [], diag2 = [];
            for (let i = 0; i < size; i++) {
                diag1.push(i * size + i);
                diag2.push(i * size + (size - 1 - i));
            }
            lines.push(diag1, diag2);

            for (let line of lines) {
                const first = this.board[line[0]];
                if (first !== '' && line.every(idx => this.board[idx] === first)) {
                    if (first === this.playerSymbol) {
                        FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);
                        const token = this.sessionToken;
                        this.timeoutId = setTimeout(() => {
                            if (token !== this.sessionToken) return;
                            FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'انتصرت في المعركة الكونية!');
                        }, 300);
                    } else {
                        FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
                        this.isPlayerTurn = false;
                        if (typeof showWin === 'function') showWin('انتهت الجولة', 'تغلب حارس النجوم الفضائي عليك هذه المرة. حاول مرة أخرى!', (typeof CHARS !== 'undefined' && CHARS.length) ? CHARS[0] : null, FunWorld.ui&&FunWorld.ui.getAttemptStars ? FunWorld.ui.getAttemptStars() : 0);
                    }
                    return true;
                }
            }

            if (this.board.every(cell => cell !== '')) {
                this.isPlayerTurn = false;
                if (typeof showWin === 'function') showWin('تعادل', 'تعادل ممتاز! جرّب مرة أخرى.', (typeof CHARS !== 'undefined' && CHARS.length) ? CHARS[0] : null, 0);
                return true;
            }

            return false;
        },

        provideHint: function () {
            const emptyIdx = this.board.findIndex(cell => cell === '');
            if (emptyIdx !== -1) {
                const cell = document.querySelector(`.ttt-cell[data-idx="${emptyIdx}"]`);
                if (cell) {
                    cell.style.borderColor = '#FFC93C';
                    const token = this.sessionToken;
                    this.hintTimeoutId = setTimeout(() => { if (token !== this.sessionToken) return; cell.style.borderColor = '#33305A'; }, 2000);
                }
            }
        }
    };

    FunWorld.registry.register(CosmicTicTacToe);
})();
