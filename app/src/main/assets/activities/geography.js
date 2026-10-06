/**
 * FunWorld Geography Module
 * - World Explorer (Interactive globe map, continents, landmarks, and flags)
 */

'use strict';

(function () {
    const WorldExplorer = {
        id: 'world-explorer',
        title: 'مستكشف العالم',
        category: 'geography',
        categoryTitle: 'جغرافيا',
        icon: '🌍',
        col: '#45C4B0',
        description: 'سافر عبر خريطة العالم التفاعلية واكتشف القارات والمعالم',
        educationalObjective: 'التعرف على القارات والمحيطات وأعلام الدول والمعالم البارزة',
        maxLevels: 5,
        currentLevel: 1,
        continents: [
            { id: 'asia', name: 'آسيا', icon: '🌏', color: '#FFD34D' },
            { id: 'africa', name: 'أفريقيا', icon: '🦁', color: '#FF6B6B' },
            { id: 'europe', name: 'أوروبا', icon: '🏰', color: '#58C9E8' },
            { id: 'north-america', name: 'أمريكا الشمالية', icon: '🗽', color: '#B993E6' },
            { id: 'south-america', name: 'أمريكا الجنوبية', icon: '🌎', color: '#B993E6' },
            { id: 'oceania', name: 'أوقيانوسيا', icon: '🦘', color: '#7ED957' },
            { id: 'antarctica', name: 'القارة القطبية الجنوبية', icon: '🧊', color: '#7DD7EA' }
        ],
        targetItem: null,
        score: 0,
        requiredScore: 3,
        timeoutId: null,
        sessionToken: 0,

        startLevel: function (level, container) {
            this.stop();
            this.sessionToken += 1;
            this.currentLevel = level;
            this.ageDifficulty = window.FunWorldAge ? window.FunWorldAge.difficulty(this.id, level) : null;
            this.score = 0;
            this.requiredScore = 3 + level;
            this.nextTarget(container);
        },

        stop: function () {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
            this.sessionToken += 1;
        },

        nextTarget: function (container) {
            this.targetItem = this.continents[Math.floor(Math.random() * this.continents.length)];
            this.renderLayout(container);
        },

        renderLayout: function (container) {
            container.innerHTML = `
                <style>
                    .geo-target-card {
                        background: #ffffff;
                        border: 4px solid #33305A;
                        border-radius: 20px;
                        padding: 14px;
                        text-align: center;
                        font-size: 22px;
                        font-weight: 800;
                        color: #33305A;
                        margin-bottom: 18px;
                        box-shadow: 0 6px 0 #33305A;
                    }
                    .geo-map {
                        display: grid;
                        grid-template-columns: repeat(2, 1fr);
                        gap: 12px;
                        max-width: 360px;
                        margin: 0 auto;
                    }
                    .geo-tile {
                        background: #ffffff;
                        border: 3.5px solid #33305A;
                        border-radius: 18px;
                        padding: 16px 10px;
                        text-align: center;
                        font-size: 18px;
                        font-weight: 800;
                        color: #33305A;
                        cursor: pointer;
                        box-shadow: 0 4px 0 #33305A;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        gap: 6px;
                    }
                    .geo-tile:active { transform: translateY(3px); box-shadow: 0 1px 0 #33305A; }
                    .geo-tile-icon { font-size: 36px; }
                </style>
                <div class="geo-target-card">
                    اعثر على قارة: <span style="color:#FF6B6B;">${this.targetItem.name}</span>
                </div>
                <div class="geo-map" id="geo-map">
                    ${(() => {
                        const count = this.ageDifficulty ? this.ageDifficulty.choices : 4;
                        const pool = this.continents.filter(c => c.id !== this.targetItem.id).sort(() => Math.random() - 0.5);
                        const opts = [this.targetItem, ...pool.slice(0, Math.max(2, count - 1))].sort(() => Math.random() - 0.5);
                        return opts.map(c => `<div class="geo-tile" data-id="${c.id}"><div class="geo-tile-icon">${c.icon}</div><div>${c.name}</div></div>`).join('');
                    })()}
                </div>
            `;

            container.querySelector('#geo-map').onclick = (e) => {
                const tile = e.target.closest('.geo-tile');
                if (!tile) return;
                const id = tile.dataset.id;

                if (id === this.targetItem.id) {
                    FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);
                    this.score += 1;
                    if (this.score >= this.requiredScore) {
                        const token = this.sessionToken;
                        this.timeoutId = setTimeout(() => {
                            if (token !== this.sessionToken) return;
                            FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'استكشفت خريطة العالم بنجاح!');
                        }, 400);
                    } else {
                        const token = this.sessionToken;
                        this.timeoutId = setTimeout(() => { if (token !== this.sessionToken) return; this.nextTarget(container); }, 500);
                    }
                } else {
                    FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
                    tile.style.borderColor = '#FF6B6B';
                }
            };
        },

        provideHint: function () {
            const tile = document.querySelector(`.geo-tile[data-id="${this.targetItem.id}"]`);
            if (tile) {
                tile.style.borderColor = '#FFC93C';
                this.timeoutId = setTimeout(() => tile.style.borderColor = '#33305A', 2000);
            }
        }
    };

    FunWorld.registry.register(WorldExplorer);
})();
