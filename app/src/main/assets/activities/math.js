/**
 * FunWorld Mathematics Module
 * - Ten-Quest Expedition (Make 10/20/50 arithmetic gem grid)
 * - Number Builder (Ascending/Descending number sky bridge)
 */

'use strict';

(function () {
    /* ==========================================================================
       1. TEN-QUEST EXPEDITION
       ========================================================================== */
    const TenQuestExpedition = {
        id: 'ten-quest',
        title: 'رحلة المجموع 10',
        category: 'math',
        categoryTitle: 'الحساب',
        icon: '💎',
        col: '#FFD34D',
        description: 'اجمع مجوهرات الأرقام للوصول إلى المستهدف المطلوب',
        educationalObjective: 'تطوير الجمع الذهني وفهم مرادفات الأعداد والعمليات الحسابية',
        maxLevels: 8,
        currentLevel: 1,
        targetSum: 10,
        score: 0,
        requiredMatches: 5,
        selectedGems: [],
        gems: [],
        timeoutId: null,

        startLevel: function (level, container) {
            this.stop();
            this.currentLevel = level;
            this.score = 0;
            this.selectedGems = [];
            const ageCfg = window.FunWorldAge ? window.FunWorldAge.difficulty(this.id, level) : null;
            this.ageDifficulty = ageCfg;
            this.challengeLevel = ageCfg && ageCfg.challengeLevel ||
                (window.FunWorldAge && window.FunWorldAge.challengeLevel ? window.FunWorldAge.challengeLevel(this.id, level) : level);
            const tier = Math.max(1, Math.min(8, this.challengeLevel));
            const profile = ageCfg && ageCfg.profile;
            const scale = profile === 'teen' ? [100, 100, 100, 100, 100, 250, 1000, 5000][tier - 1] :
                profile === 'preschool' ? 10 : [10, 20, 50, 100, 250, 500, 750, 1000][tier - 1];
            this.targetSum = Math.max(5, Math.min(ageCfg ? ageCfg.mathMax : scale, scale));
            this.requiredMatches = profile === 'preschool' ? Math.min(4, 2 + tier) : Math.min(9, 3 + tier);
            this.totalCells = profile === 'preschool' ? (tier === 1 ? 6 : 8) : (tier >= 5 ? 16 : 12);

            this.renderLayout(container);
            this.generateGrid();
        },

        stop: function () {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
        },

        renderLayout: function (container) {
            container.innerHTML = `
                <style>
                    .tq-grid {
                        display: grid;
                        grid-template-columns: repeat(${this.totalCells <= 8 ? 3 : 4}, 1fr);
                        gap: 10px;
                        max-width: 360px;
                        margin: 0 auto 18px;
                    }
                    .tq-gem {
                        aspect-ratio: 1;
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
                        transition: transform 0.15s ease, background 0.15s ease;
                        min-width: 44px;
                        min-height: 44px;
                    }
                    .tq-gem:active { transform: translateY(3px); box-shadow: 0 1px 0 #33305A; }
                    .tq-gem.selected {
                        background: #FFD34D;
                        transform: scale(1.06);
                    }
                    .tq-gem.matched {
                        animation: gemPop 0.4s ease forwards;
                    }
                    @keyframes gemPop {
                        50% { transform: scale(1.15) rotate(8deg); opacity: 0.8; }
                        100% { transform: scale(0); opacity: 0; }
                    }
                    .tq-target-card {
                        background: #FFF6E5;
                        border: 3.5px solid #33305A;
                        border-radius: 18px;
                        padding: 10px 16px;
                        text-align: center;
                        font-size: 20px;
                        font-weight: 800;
                        color: #33305A;
                        margin-bottom: 14px;
                        box-shadow: 0 4px 0 #33305A;
                    }
                </style>
                <div class="tq-target-card">
                    الهدف: تكوين المجموع <span style="color:#FF6B6B;" id="tq-target-val">${this.targetSum}</span>
                    <span style="float:left;font-size:16px;" id="tq-score-val">✨ 0/${this.requiredMatches}</span>
                </div>
                <div class="tq-grid" id="tq-grid"></div>
            `;
        },

        generateGrid: function () {
            const gridEl = document.getElementById('tq-grid');
            if (!gridEl) return;

            const totalCells = this.totalCells || 12;
            this.gems = [];

            for (let i = 0; i < totalCells; i++) {
                let val;
                if (i % 2 === 0) {
                    val = Math.floor(Math.random() * (this.targetSum - 1)) + 1;
                } else {
                    val = this.targetSum - this.gems[i - 1].value;
                }
                this.gems.push({ id: i, value: val });
            }

            this.gems.sort(() => Math.random() - 0.5);

            gridEl.innerHTML = this.gems.map(g => `
                <div class="tq-gem" data-id="${g.id}">
                    ${g.value}
                </div>
            `).join('');

            gridEl.onclick = (e) => {
                const gemEl = e.target.closest('.tq-gem');
                if (!gemEl || gemEl.classList.contains('matched')) return;
                this.handleGemClick(gemEl);
            };
        },

        handleGemClick: function (gemEl) {
            const id = parseInt(gemEl.dataset.id, 10);
            const gemObj = this.gems.find(g => g.id === id);

            if (gemEl.classList.contains('selected')) {
                gemEl.classList.remove('selected');
                this.selectedGems = this.selectedGems.filter(g => g.id !== id);
                FunWorld.sounds.tap();
                return;
            }

            gemEl.classList.add('selected');
            this.selectedGems.push({ id, value: gemObj.value, el: gemEl });
            FunWorld.sounds.tap();

            const currentSum = this.selectedGems.reduce((acc, g) => acc + g.value, 0);

            if (currentSum === this.targetSum) {
                FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);
                this.score += 1;
                const scoreEl = document.getElementById('tq-score-val');
                if (scoreEl) scoreEl.textContent = `✨ ${this.score}/${this.requiredMatches}`;

                this.selectedGems.forEach(g => {
                    g.el.classList.remove('selected');
                    g.el.classList.add('matched');
                });
                this.selectedGems = [];

                if (this.score >= this.requiredMatches) {
                    this.timeoutId = setTimeout(() => {
                        FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'أكملت كل مجموعات الأرقام بنجاح!');
                    }, 500);
                } else {
                    this.timeoutId = setTimeout(() => this.replenishGrid(), 400);
                }
            } else if (currentSum > this.targetSum) {
                FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
                this.timeoutId = setTimeout(() => {
                    this.selectedGems.forEach(g => g.el.classList.remove('selected'));
                    this.selectedGems = [];
                }, 300);
            }
        },

        replenishGrid: function () {
            const replaced = this.gems.filter(g => {
                const el = document.querySelector(`.tq-gem[data-id="${g.id}"]`);
                return el && el.classList.contains('matched');
            });
            replaced.forEach(g => {
                g.value = Math.floor(Math.random() * (this.targetSum - 1)) + 1;
            });
            // Guarantee the refreshed board remains playable by forcing at least
            // one valid pair when matched cells are replenished.
            if (replaced.length >= 2) {
                const a = replaced[0];
                const b = replaced[1];
                const first = Math.floor(Math.random() * (this.targetSum - 1)) + 1;
                a.value = first;
                b.value = this.targetSum - first;
            } else if (replaced.length === 1) {
                const candidate = this.gems.find(g => g !== replaced[0] && g.value < this.targetSum);
                if (candidate) replaced[0].value = this.targetSum - candidate.value;
            }
            replaced.forEach(g => {
                const gemEl = document.querySelector(`.tq-gem[data-id="${g.id}"]`);
                if (gemEl) {
                    gemEl.textContent = g.value;
                    gemEl.classList.remove('matched');
                }
            });
        },

        provideHint: function () {
            for (let i = 0; i < this.gems.length; i++) {
                for (let j = i + 1; j < this.gems.length; j++) {
                    if (this.gems[i].value + this.gems[j].value === this.targetSum) {
                        const el1 = document.querySelector(`.tq-gem[data-id="${this.gems[i].id}"]`);
                        const el2 = document.querySelector(`.tq-gem[data-id="${this.gems[j].id}"]`);
                        if (el1 && el2) {
                            el1.style.borderColor = '#FFC93C';
                            el2.style.borderColor = '#FFC93C';
                            this.timeoutId = setTimeout(() => {
                                el1.style.borderColor = '#33305A';
                                el2.style.borderColor = '#33305A';
                            }, 2000);
                        }
                        return;
                    }
                }
            }
        }
    };

    /* ==========================================================================
       2. NUMBER BUILDER
       ========================================================================== */
    const NumberBuilder = {
        id: 'num-builder',
        title: 'بناء الأرقام',
        category: 'math',
        categoryTitle: 'الحساب',
        icon: '🔼',
        col: '#45C4B0',
        description: 'رتب الأرقام تصاعدياً لبناء جسر السماء',
        educationalObjective: 'فهم التسلسل العددي ومقارنة الأعداد',
        maxLevels: 8,
        currentLevel: 1,
        sequence: [],
        userOrder: [],
        timeoutId: null,

        startLevel: function (level, container) {
            this.stop();
            this.currentLevel = level;
            this.userOrder = [];
            const ageCfg = window.FunWorldAge ? window.FunWorldAge.difficulty(this.id, level) : null;
            this.ageDifficulty = ageCfg;
            this.challengeLevel = ageCfg && ageCfg.challengeLevel ||
                (window.FunWorldAge && window.FunWorldAge.challengeLevel ? window.FunWorldAge.challengeLevel(this.id, level) : level);
            this.ageMax = ageCfg ? ageCfg.mathMax : this.challengeLevel * 12 + 5;
            this.generateNumbers();
            this.renderLayout(container);
        },

        stop: function () {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
        },

        generateNumbers: function () {
            const tier = Math.max(1, Math.min(8, this.challengeLevel || this.currentLevel));
            const profile = this.ageDifficulty && this.ageDifficulty.profile;
            const cap = profile === 'preschool' ? 10 : profile === 'teen' ?
                [100, 100, 100, 100, 100, 500, 2000, 10000][tier - 1] :
                [10, 20, 50, 100, 250, 500, 750, 1000][tier - 1];
            const max = Math.max(3, Math.min(this.ageMax || cap, cap));
            const requestedCount = this.ageDifficulty && this.ageDifficulty.sequenceLength || 2 + tier;
            const count = Math.min(max, profile === 'preschool' ? Math.min(4, requestedCount) : Math.min(10, requestedCount));
            this.numberMax = max;
            const set = new Set();
            const min = 1;

            // Bounded sampling also remains safe with a deterministic/random stub.
            for (let attempts = 0; set.size < count && attempts < count * 20; attempts++) {
                const val = Math.floor(Math.random() * (max - min + 1)) + min;
                set.add(val);
            }
            for (let val = min; set.size < count; val++) set.add(val);

            this.sequence = Array.from(set).sort((a, b) => a - b);
        },

        renderLayout: function (container) {
            const shuffled = [...this.sequence].sort(() => Math.random() - 0.5);

            container.innerHTML = `
                <style>
                    .nb-slot-container {
                        display: flex;
                        justify-content: center;
                        gap: 8px;
                        margin-bottom: 24px;
                        flex-wrap: wrap;
                        direction: ltr;
                    }
                    .nb-slot {
                        width: 52px;
                        height: 58px;
                        border: 3.5px dashed #33305A;
                        border-radius: 16px;
                        display: grid;
                        place-items: center;
                        font-size: 22px;
                        font-weight: 800;
                        color: #33305A;
                        background: #ffffff;
                    }
                    .nb-options {
                        display: flex;
                        justify-content: center;
                        gap: 10px;
                        flex-wrap: wrap;
                        direction: ltr;
                    }
                    .nb-chip {
                        min-width: 52px;
                        height: 58px;
                        padding: 0 12px;
                        background: #ffffff;
                        border: 3.5px solid #33305A;
                        border-radius: 16px;
                        font-size: 22px;
                        font-weight: 800;
                        color: #33305A;
                        box-shadow: 0 4px 0 #33305A;
                        cursor: pointer;
                        display: grid;
                        place-items: center;
                    }
                    .nb-chip:active { transform: translateY(3px); box-shadow: 0 1px 0 #33305A; }
                    .nb-chip.used { opacity: 0.3; pointer-events: none; }
                </style>
                <div class="nb-slot-container">
                    ${this.sequence.map((_, idx) => `<div class="nb-slot" id="nb-slot-${idx}">?</div>`).join('')}
                </div>
                <div class="nb-options">
                    ${shuffled.map((num, idx) => `<div class="nb-chip" data-val="${num}" data-idx="${idx}">${num}</div>`).join('')}
                </div>
            `;

            container.querySelector('.nb-options').onclick = (e) => {
                const chip = e.target.closest('.nb-chip');
                if (!chip || chip.classList.contains('used')) return;
                this.handleChipClick(chip);
            };
        },

        handleChipClick: function (chip) {
            const val = parseInt(chip.dataset.val, 10);
            const expected = this.sequence[this.userOrder.length];

            if (val === expected) {
                FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);
                chip.classList.add('used');
                const slot = document.getElementById(`nb-slot-${this.userOrder.length}`);
                if (slot) slot.textContent = val;
                this.userOrder.push(val);

                if (this.userOrder.length === this.sequence.length) {
                    this.timeoutId = setTimeout(() => {
                        FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'رتبت الأعداد وبنيت الجسر بنجاح!');
                    }, 400);
                }
            } else {
                FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
                chip.style.borderColor = '#FF6B6B';
                this.timeoutId = setTimeout(() => chip.style.borderColor = '#33305A', 600);
            }
        },

        provideHint: function () {
            const expected = this.sequence[this.userOrder.length];
            const correctChip = document.querySelector(`.nb-chip[data-val="${expected}"]`);
            if (correctChip) {
                correctChip.style.borderColor = '#FFC93C';
                this.timeoutId = setTimeout(() => correctChip.style.borderColor = '#33305A', 2000);
            }
        }
    };

    FunWorld.registry.register(TenQuestExpedition);
    FunWorld.registry.register(NumberBuilder);
})();
