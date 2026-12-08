/**
 * FunWorld Memory Module
 * - Memory Expedition (Flip card matching)
 */

'use strict';

(function () {
    const MemoryExpedition = {
        id: 'memory-expedition',
        title: 'رحلة الذاكرة',
        category: 'brain',
        categoryTitle: 'ذكاء',
        icon: '🧠',
        col: '#F79AD3',
        description: 'اقلب البطاقات واعثر على الصور المتطابقة',
        educationalObjective: 'تعزيز الذاكرة البصرية القصيرة المدى وقوة الملاحظة والتركيز',
        maxLevels: 8,
        currentLevel: 1,
        cards: [],
        flippedCards: [],
        matchedPairs: 0,
        totalPairs: 3,
        timeoutId: null,
        sessionToken: 0,

        startLevel: function (level, container) {
            this.stop();
            this.sessionToken += 1;
            this.currentLevel = level;
            const ageCfg = window.FunWorldAge ? window.FunWorldAge.difficulty(this.id, level) : null;
            this.ageDifficulty = ageCfg;
            this.challengeLevel = ageCfg && ageCfg.challengeLevel ||
                (window.FunWorldAge && window.FunWorldAge.challengeLevel ? window.FunWorldAge.challengeLevel(this.id, level) : level);
            const profilePairs = ageCfg && ageCfg.memoryPairs ? ageCfg.memoryPairs : this.challengeLevel + 2;
            const profile = ageCfg && ageCfg.profile;
            const pairCap = profile === 'preschool' ? 5 : profile === 'school' ? 10 : 12;
            this.totalPairs = Math.max(2, Math.min(pairCap, profilePairs));
            this.matchedPairs = 0;
            this.flippedCards = [];
            this.generateCards();
            this.renderLayout(container);
        },

        stop: function () {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
            this.sessionToken += 1;
        },

        generateCards: function () {
            const iconsPool = ['🦁','🐘','🚀','⭐','🍎','🍓','🐸','🤖','👑','🎨','🐼','🦊','🐯','🐨','🐵','🦄','🐳','🐬','🦋','🌈','🍉','🍒','🥝','🍋','🚗','✈️','⚽','🎈','🌸','🌻'];
            const chosenIcons = iconsPool.sort(() => Math.random() - 0.5).slice(0, this.totalPairs);

            const pairedList = [...chosenIcons, ...chosenIcons].sort(() => Math.random() - 0.5);

            this.cards = pairedList.map((icon, id) => ({
                id,
                icon,
                isFlipped: false,
                isMatched: false
            }));
        },

        renderLayout: function (container) {
            const cols = this.totalPairs <= 4 ? 3 : 4;

            container.innerHTML = `
                <style>
                    .mem-grid {
                        display: grid;
                        grid-template-columns: repeat(${cols}, 1fr);
                        gap: 7px;
                        width: min(94vw, 390px);
                        max-width: 390px;
                        margin: 0 auto 18px;
                        direction: ltr;
                    }
                    .mem-card {
                        aspect-ratio: 1;
                        min-width:0;
                        perspective: 600px;
                        cursor: pointer;
                    }
                    .mem-card-inner {
                        position: relative;
                        width: 100%;
                        height: 100%;
                        transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
                        transform-style: preserve-3d;
                    }
                    .mem-card.flipped .mem-card-inner {
                        transform: rotateY(180deg);
                    }
                    .mem-card-face {
                        position: absolute;
                        inset: 0;
                        backface-visibility: hidden;
                        -webkit-backface-visibility: hidden;
                        border-radius: 16px;
                        display: grid;
                        place-items: center;
                        font-size: 30px;
                        border: 3px solid #33305A;
                        box-shadow: 0 3px 0 #33305A;
                        overflow:hidden;
                    }
                    .mem-card-front {
                        background: #45C4B0;
                    }
                    .mem-card-back {
                        background:#ffffff;
                        transform:rotateY(180deg);
                    }
                    .mem-card-back .fw-picture-svg{width:82%;height:82%;margin:auto}
                    .mem-card-back .fw-picture-svg > rect:first-child{display:none}
                </style>
                <div class="mem-grid" id="mem-grid">
                    ${this.cards.map(c => `
                        <div class="mem-card" data-id="${c.id}">
                            <div class="mem-card-inner">
                                <div class="mem-card-face mem-card-front">❓</div>
                                <div class="mem-card-face mem-card-back">${FunWorld.art.picture(c.icon,'')}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;

            container.querySelector('#mem-grid').onclick = (e) => {
                const cardEl = e.target.closest('.mem-card');
                if (!cardEl) return;
                const id = parseInt(cardEl.dataset.id, 10);
                this.flipCard(id, cardEl);
            };
        },

        flipCard: function (id, cardEl) {
            const card = this.cards.find(c => c.id === id);
            if (!card || card.isFlipped || card.isMatched || this.flippedCards.length >= 2) return;

            card.isFlipped = true;
            cardEl.classList.add('flipped');
            this.flippedCards.push({ card, el: cardEl });
            FunWorld.sounds.tap();

            if (this.flippedCards.length === 2) {
                const [c1, c2] = this.flippedCards;
                const token = this.sessionToken;

                if (c1.card.icon === c2.card.icon) {
                    FunWorld.sounds.correct();
                    if (FunWorld.ui && FunWorld.ui.recordAnswer) FunWorld.ui.recordAnswer(true);
                    c1.card.isMatched = true;
                    c2.card.isMatched = true;
                    this.flippedCards = [];
                    this.matchedPairs += 1;

                    if (this.matchedPairs === this.totalPairs) {
                        this.timeoutId = setTimeout(() => {
                            this.timeoutId = null;
                            if (token !== this.sessionToken) return;
                            FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'عثرت على جميع الأزواج المتطابقة!');
                        }, 500);
                    }
                } else {
                    FunWorld.sounds.wrong();
                    if (FunWorld.ui && FunWorld.ui.recordAnswer) FunWorld.ui.recordAnswer(false);
                    this.timeoutId = setTimeout(() => {
                        this.timeoutId = null;
                        if (token !== this.sessionToken) return;
                        c1.card.isFlipped = false;
                        c2.card.isFlipped = false;
                        c1.el.classList.remove('flipped');
                        c2.el.classList.remove('flipped');
                        this.flippedCards = [];
                    }, 800);
                }
            }
        },

        provideHint: function () {
            const grid = document.getElementById('mem-grid');
            if (!grid) return;

            const token = this.sessionToken;
            grid.querySelectorAll('.mem-card').forEach(el => el.classList.add('flipped'));
            this.timeoutId = setTimeout(() => {
                this.timeoutId = null;
                if (token !== this.sessionToken) return;

                this.cards.forEach(c => {
                    if (!c.isMatched) {
                        const el = grid.querySelector(`.mem-card[data-id="${c.id}"]`);
                        if (el) el.classList.remove('flipped');
                        c.isFlipped = false;
                    }
                });
            }, 1200);
        }
    };

    FunWorld.registry.register(MemoryExpedition);
})();
