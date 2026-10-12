/**
 * FunWorld Language Module
 * - Alphabet Safari (Letter & animal phonics matching)
 * - Word Crafter (Unscrambling letter rune blocks)
 */

'use strict';

(function () {
    /* ==========================================================================
       1. ALPHABET SAFARI
       ========================================================================== */
    const AlphabetSafari = {
        id: 'alphabet-safari',
        title: 'سفاري الحروف',
        category: 'language',
        categoryTitle: 'لغات',
        icon: '🔤',
        col: '#58C9E8',
        description: 'طابق الحرف مع الحيوان أو الكلمة المناسبة',
        educationalObjective: 'التعرف على شكل الحرف العربي والنطق والصور المرتبطة',
        maxLevels: 5,
        currentLevel: 1,
        // Semantic art IDs: never depend on emoji rendering/alias resolution.
        // This keeps Alphabet Safari tied to the approved FunWorld artwork.
        letterData: [
            ['أ', 'أرنب', 'rabbit'], ['ب', 'بطة', 'duck'], ['ت', 'تفاحة', 'apple'], ['ث', 'ثمرة', 'apple'],
            ['ج', 'جمل', 'camel'], ['ح', 'حصان', 'horse'], ['خ', 'خروف', 'sheep'], ['د', 'دب', 'bear'],
            ['ر', 'روبوت', 'robot'], ['ز', 'زرافة', 'giraffe'], ['س', 'سيارة', 'car'], ['ش', 'شمس', 'sun'],
            ['ص', 'صاروخ', 'rocket'], ['ض', 'ضفدع', 'frog'], ['ط', 'طاولة', 'table'], ['ع', 'عنب', 'grapes'],
            ['ف', 'فيل', 'elephant'], ['ق', 'قمر', 'moon'], ['ك', 'كتاب', 'book'], ['م', 'موز', 'banana']
        ],
        currentQuestion: null,
        score: 0,
        requiredScore: 4,
        timeoutId: null,
        sessionToken: 0,

        startLevel: function (level, container) {
            this.stop();
            this.sessionToken += 1;
            this.currentLevel = level;
            this.difficultyCfg = window.FunWorldAge ? window.FunWorldAge.difficulty(this.id, level) : null;
            this.score = 0;
            this.requiredScore = 3 + level;
            this.nextQuestion(container);
        },

        stop: function () {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
            this.sessionToken += 1;
        },

        nextQuestion: function (container) {
            const item = this.letterData[Math.floor(Math.random() * this.letterData.length)];
            const optionCount = this.difficultyCfg ? this.difficultyCfg.choices : 4;
            // Keep choices visually unique: different Arabic letters must not point to the same artwork.
            // This prevents duplicate cards such as two apples in the same question.
            const uniquePool = this.letterData.filter(x => x[0] !== item[0] && !this.letterData.some(y => y[0] !== x[0] && y[2] === x[2] && y[0] === item[0]));
            const shuffledPool = [...uniquePool].sort(() => Math.random() - 0.5);
            const options = [item];
            const usedArt = new Set([item[2]]);
            for (const candidate of shuffledPool) {
                if (options.length >= optionCount) break;
                if (usedArt.has(candidate[2])) continue;
                usedArt.add(candidate[2]);
                options.push(candidate);
            }

            // Fallback: fill any remaining slots with unused letters.
            while (options.length < optionCount) {
                const rnd = this.letterData[Math.floor(Math.random() * this.letterData.length)];
                if (!options.some(o => o[0] === rnd[0])) options.push(rnd);
            }

            options.sort(() => Math.random() - 0.5);
            this.currentQuestion = { item, options };

            this.renderLayout(container);
        },

        renderLayout: function (container) {
            const { item, options } = this.currentQuestion;

            container.innerHTML = `
                <style>
                    .fw-picture{display:inline-flex;width:160px;height:160px;align-items:center;justify-content:center;vertical-align:middle}.fw-picture svg{width:100%;height:100%;display:block}\n                    .alf-card {
                        display:block;
                        width:100%;
                        max-width:460px;
                        box-sizing:border-box;
                        clear:both;
                        position:relative;
                        z-index:1;
                        background:#ffffff;
                        border:4px solid #33305A;
                        border-radius:22px;
                        padding:16px;
                        text-align:center;
                        font-size:56px;
                        margin:0 auto 18px;
                        box-shadow:0 6px 0 #33305A;
                    }
                    .alf-opts {
                        display:grid !important;
                        width:100%;
                        max-width:460px;
                        box-sizing:border-box;
                        clear:both;
                        margin:0 auto;
                        grid-template-columns:repeat(2,minmax(0,1fr));
                        gap:12px;
                        direction:rtl;
                    }
                    .alf-btn .fw-picture,
                    .alf-btn .fw-picture-svg {
                        width:220px !important;
                        height:220px !important;
                        max-width:none;
                        max-height:none;
                        flex:0 0 220px;
                        margin:0;
                        object-fit:contain;
                        transform:scale(1.35);
                        transform-origin:center;
                    }
                    .alf-btn {
                        width:100%;
                        min-height:230px;
                        box-sizing:border-box;
                        background:#ffffff;
                        border:3.5px solid #33305A;
                        border-radius:20px;
                        padding:8px;
                        font-size:26px;
                        font-weight:800;
                        color:#33305A;
                        cursor:pointer;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        gap:8px;
                        box-shadow:0 4px 0 #33305A;
                        overflow:hidden;
                    }
                    .alf-btn:active { transform: translateY(3px); box-shadow: 0 1px 0 #33305A; }
                </style>
                <div class="alf-card">
                    <div>${this.currentLevel <= 2 ? item[0] : FunWorld.art.picture(item[2], item[1])}</div>
                    <div style="font-size:16px;color:#33305A;font-weight:700;margin-top:4px;">
                        ${this.currentLevel <= 2 ? 'اختر الصورة التي يبدأ اسمها بهذا الحرف' : 'اختر الحرف المناسب للصورة'}
                    </div>
                </div>
                <div class="alf-opts">
                    ${options.map(o => `
                        <button class="alf-btn" data-letter="${o[0]}" aria-label="${o[1]}">
                            ${this.currentLevel <= 2 ? FunWorld.art.picture(o[2], o[1]) : o[0]}
                        </button>
                    `).join('')}
                </div>
            `;

            container.querySelector('.alf-opts').onclick = (e) => {
                const btn = e.target.closest('.alf-btn');
                if (!btn) return;
                const letter = btn.dataset.letter;

                if (letter === item[0]) {
                    FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);
                    this.score += 1;
                    if (this.score >= this.requiredScore) {
                        const token = this.sessionToken;
                        this.timeoutId = setTimeout(() => {
                            if (token !== this.sessionToken) return;
                            FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'تعرفت على جميع الحروف المطلوبة!');
                        }, 400);
                    } else {
                        const token = this.sessionToken;
                        this.timeoutId = setTimeout(() => { if (token !== this.sessionToken) return; this.nextQuestion(container); }, 500);
                    }
                } else {
                    FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
                    btn.style.borderColor = '#FF6B6B';
                }
            };
        },

        provideHint: function () {
            const correctBtn = document.querySelector(`.alf-btn[data-letter="${this.currentQuestion.item[0]}"]`);
            if (correctBtn) {
                correctBtn.style.borderColor = '#FFC93C';
                this.timeoutId = setTimeout(() => correctBtn.style.borderColor = '#33305A', 2000);
            }
        }
    };

    /* ==========================================================================
       2. WORD CRAFTER
       ========================================================================== */
    const WordCrafter = {
        id: 'word-crafter',
        title: 'صانع الكلمات',
        category: 'language',
        categoryTitle: 'لغات',
        icon: '📝',
        col: '#FF6B6B',
        description: 'رتب الحروف لبناء الكلمة الصحيحة',
        educationalObjective: 'التهجئة والتركيب اللغوي وزيادة الحصيلة اللغوية',
        maxLevels: 5,
        currentLevel: 1,
        vocabulary: [
            { word: 'قمر', icon: '🌙' }, { word: 'شمس', icon: '☀️' },
            { word: 'كتاب', icon: '📖' }, { word: 'تفاحة', icon: '🍎' },
            { word: 'سمكة', icon: '🐟' }, { word: 'سيارة', icon: '🚗' },
            { word: 'مدرسة', icon: '🏫' }, { word: 'حاسوب', icon: '💻' },
            { word: 'مكتبة', icon: '📚' }, { word: 'مستشفى', icon: '🏥' },
            { word: 'مغامرة', icon: '🧭' }, { word: 'رياضيات', icon: '➗' },
            { word: 'جغرافيا', icon: '🌍' }, { word: 'برمجة', icon: '💻' },
            { word: 'معلومات', icon: 'ℹ️' }, { word: 'مستقبل', icon: '🚀' },
            { word: 'ابتكار', icon: '💡' }, { word: 'تكنولوجيا', icon: '⚙️' },
            { word: 'استراتيجية', icon: '♟️' }, { word: 'مسؤولية', icon: '🎯' },
            { word: 'احتمالات', icon: '🎲' }, { word: 'معادلات', icon: '🧮' },
            { word: 'خوارزمية', icon: '🧠' }
        ],
        currentWord: null,
        userLetters: [],
        timeoutId: null,
        sessionToken: 0,

        startLevel: function (level, container) {
            this.stop();
            this.sessionToken += 1;
            this.currentLevel = level;
            this.difficultyCfg = window.FunWorldAge ? window.FunWorldAge.difficulty(this.id, level) : null;
            this.userLetters = [];
            const maxLen = window.FunWorldAge ? window.FunWorldAge.getProfile().language.wordLength : 10;
            const minLen = level <= 2 ? 3 : level <= 4 ? 4 : 5;
            const eligible = this.vocabulary.filter(v => v.word.length >= minLen && v.word.length <= maxLen);
            const pool = eligible.length ? eligible : this.vocabulary.filter(v => v.word.length <= maxLen);
            this.currentWord = pool[(level - 1) % pool.length] || this.vocabulary[0];
            this.renderLayout(container);
        },

        stop: function () {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
            this.sessionToken += 1;
        },

        renderLayout: function (container) {
            const { word, icon } = this.currentWord;
            const letters = word.split('');
            const shuffled = [...letters].sort(() => Math.random() - 0.5);

            container.innerHTML = `
                <style>
                    .wc-target {
                        background: #ffffff;
                        border: 4px solid #33305A;
                        border-radius: 22px;
                        padding: 14px;
                        text-align: center;
                        font-size: 48px;
                        margin-bottom: 18px;
                        box-shadow: 0 6px 0 #33305A;
                    }
                    .wc-slots {
                        display: flex;
                        justify-content: center;
                        gap: 8px;
                        margin-bottom: 20px;
                        direction: rtl;
                    }
                    .wc-slot {
                        width: 48px;
                        height: 54px;
                        border: 3.5px dashed #33305A;
                        border-radius: 14px;
                        display: grid;
                        place-items: center;
                        font-size: 24px;
                        font-weight: 800;
                        color: #33305A;
                        background: #ffffff;
                    }
                    .wc-pool {
                        display: flex;
                        justify-content: center;
                        gap: 10px;
                        flex-wrap: wrap;
                        direction: ltr;
                    }
                    .wc-rune {
                        width: 48px;
                        height: 54px;
                        background: #ffffff;
                        border: 3.5px solid #33305A;
                        border-radius: 14px;
                        display: grid;
                        place-items: center;
                        font-size: 24px;
                        font-weight: 800;
                        color: #33305A;
                        cursor: pointer;
                        box-shadow: 0 4px 0 #33305A;
                    }
                    .wc-rune:active { transform: translateY(3px); box-shadow: 0 1px 0 #33305A; }
                    .wc-rune.used { opacity: 0.3; pointer-events: none; }
                </style>
                <div class="wc-target">
                    <div>${FunWorld.art.picture(icon, word)}</div>
                </div>
                <div class="wc-slots">
                    ${letters.map((_, i) => `<div class="wc-slot" id="wc-slot-${i}">?</div>`).join('')}
                </div>
                <div class="wc-pool">
                    ${shuffled.map((l, i) => `<div class="wc-rune" data-char="${l}" data-idx="${i}">${l}</div>`).join('')}
                </div>
            `;

            container.querySelector('.wc-pool').onclick = (e) => {
                const rune = e.target.closest('.wc-rune');
                if (!rune || rune.classList.contains('used')) return;
                this.handleRuneClick(rune);
            };
        },

        handleRuneClick: function (rune) {
            const char = rune.dataset.char;
            const expected = this.currentWord.word[this.userLetters.length];

            if (char === expected) {
                FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);
                rune.classList.add('used');
                const slot = document.getElementById(`wc-slot-${this.userLetters.length}`);
                if (slot) slot.textContent = char;
                this.userLetters.push(char);

                if (this.userLetters.length === this.currentWord.word.length) {
                    const token = this.sessionToken;
                    this.timeoutId = setTimeout(() => {
                        if (token !== this.sessionToken) return;
                        FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'صنعت الكلمة الصحيحة بنجاح!');
                    }, 400);
                }
            } else {
                FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
                rune.style.borderColor = '#FF6B6B';
                const token = this.sessionToken;
                this.timeoutId = setTimeout(() => { if (token !== this.sessionToken) return; rune.style.borderColor = '#33305A'; }, 600);
            }
        },

        provideHint: function () {
            const expected = this.currentWord.word[this.userLetters.length];
            const correctRune = document.querySelector(`.wc-rune[data-char="${expected}"]:not(.used)`);
            if (correctRune) {
                correctRune.style.borderColor = '#FFC93C';
                this.timeoutId = setTimeout(() => correctRune.style.borderColor = '#33305A', 2000);
            }
        }
    };

    FunWorld.registry.register(AlphabetSafari);
    FunWorld.registry.register(WordCrafter);
})();
