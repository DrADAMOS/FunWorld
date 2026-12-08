/**
 * FunWorld Geography Module
 * - World Explorer: age-scaled continents, countries, capitals and landmarks.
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
        educationalObjective: 'التعرف على القارات والمحيطات وعواصم الدول والمعالم البارزة',
        maxLevels: 8,
        currentLevel: 1,
        continents: [
            { id: 'asia', name: 'آسيا', icon: '🌏' },
            { id: 'africa', name: 'أفريقيا', icon: '🦁' },
            { id: 'europe', name: 'أوروبا', icon: '🏰' },
            { id: 'north-america', name: 'أمريكا الشمالية', icon: '🗽' },
            { id: 'south-america', name: 'أمريكا الجنوبية', icon: '🌎' },
            { id: 'oceania', name: 'أوقيانوسيا', icon: '🦘' },
            { id: 'antarctica', name: 'القارة القطبية الجنوبية', icon: '🧊' }
        ],
        countries: [
            { id: 'saudi', name: 'السعودية', capital: 'الرياض', continent: 'asia', icon: '🇸🇦' },
            { id: 'egypt', name: 'مصر', capital: 'القاهرة', continent: 'africa', icon: '🇪🇬' },
            { id: 'morocco', name: 'المغرب', capital: 'الرباط', continent: 'africa', icon: '🇲🇦' },
            { id: 'algeria', name: 'الجزائر', capital: 'الجزائر العاصمة', continent: 'africa', icon: '🇩🇿' },
            { id: 'france', name: 'فرنسا', capital: 'باريس', continent: 'europe', icon: '🇫🇷' },
            { id: 'italy', name: 'إيطاليا', capital: 'روما', continent: 'europe', icon: '🇮🇹' },
            { id: 'germany', name: 'ألمانيا', capital: 'برلين', continent: 'europe', icon: '🇩🇪' },
            { id: 'uk', name: 'المملكة المتحدة', capital: 'لندن', continent: 'europe', icon: '🇬🇧' },
            { id: 'japan', name: 'اليابان', capital: 'طوكيو', continent: 'asia', icon: '🇯🇵' },
            { id: 'china', name: 'الصين', capital: 'بكين', continent: 'asia', icon: '🇨🇳' },
            { id: 'india', name: 'الهند', capital: 'نيودلهي', continent: 'asia', icon: '🇮🇳' },
            { id: 'australia', name: 'أستراليا', capital: 'كانبرا', continent: 'oceania', icon: '🇦🇺' },
            { id: 'brazil', name: 'البرازيل', capital: 'برازيليا', continent: 'south-america', icon: '🇧🇷' },
            { id: 'argentina', name: 'الأرجنتين', capital: 'بوينس آيرس', continent: 'south-america', icon: '🇦🇷' },
            { id: 'canada', name: 'كندا', capital: 'أوتاوا', continent: 'north-america', icon: '🇨🇦' },
            { id: 'mexico', name: 'المكسيك', capital: 'مكسيكو سيتي', continent: 'north-america', icon: '🇲🇽' }
        ],
        landmarks: [
            ['برج إيفل', 'france'], ['أهرامات الجيزة', 'egypt'], ['تاج محل', 'india'],
            ['سور الصين العظيم', 'china'], ['الكولوسيوم', 'italy'], ['جبل فوجي', 'japan'],
            ['دار أوبرا سيدني', 'australia'], ['ساعة بيغ بن', 'uk']
        ],
        oceans: [
            { id: 'pacific', name: 'المحيط الهادئ', icon: '🌊', clue: 'ما أكبر محيط على الأرض؟' },
            { id: 'atlantic', name: 'المحيط الأطلسي', icon: '🌊', clue: 'أي محيط يفصل الأمريكتين عن أوروبا وأفريقيا؟' },
            { id: 'indian', name: 'المحيط الهندي', icon: '🌊', clue: 'أي محيط يقع جنوب الهند؟' },
            { id: 'arctic', name: 'المحيط المتجمد الشمالي', icon: '🧊', clue: 'أي محيط يحيط بالقطب الشمالي؟' },
            { id: 'southern', name: 'المحيط الجنوبي', icon: '🧊', clue: 'أي محيط يحيط بالقارة القطبية الجنوبية؟' }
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
            this.challengeLevel = this.ageDifficulty && this.ageDifficulty.challengeLevel ||
                (window.FunWorldAge && window.FunWorldAge.challengeLevel ? window.FunWorldAge.challengeLevel(this.id, level) : level);
            const tier = Math.max(1, Math.min(8, this.challengeLevel));
            this.score = 0;
            this.requiredScore = this.ageDifficulty && this.ageDifficulty.profile === 'preschool' ? Math.min(4, 2 + tier) : Math.min(10, 3 + tier);
            this.buildQuestionPool();
            this.questionDeck = [];
            this.nextTarget(container);
        },

        stop: function () {
            if (this.timeoutId) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
            this.sessionToken += 1;
        },

        buildQuestionPool: function () {
            const profile = this.ageDifficulty && this.ageDifficulty.profile;
            const tier = Math.max(1, Math.min(8, this.challengeLevel));
            const continents = profile === 'preschool' && tier === 1 ? this.continents.slice(0, 3) : this.continents;
            const countries = this.countries.map(c => ({ id: c.id, name: c.name, icon: c.icon }));
            const capitals = this.countries.map(c => ({ id: 'capital-' + c.id, name: c.capital, icon: '🏙️' }));
            this.questionPool = [];
            if (profile === 'preschool' || tier <= 2) {
                this.questionPool = continents.map(c => ({ type: 'continent', prompt: 'اعثر على قارة: ' + c.name, answer: c, pool: continents }));
            } else if (tier <= 4) {
                this.questionPool = this.countries.map(c => ({ type: 'country-continent', prompt: 'في أي قارة تقع ' + c.name + '؟', answer: this.continents.find(x => x.id === c.continent), pool: this.continents }));
            } else {
                this.questionPool = this.countries.map(c => ({ type: 'capital', prompt: 'ما عاصمة ' + c.name + '؟', answer: capitals.find(x => x.id === 'capital-' + c.id), pool: capitals }));
                this.questionPool.push(...this.landmarks.map(([name, country]) => ({ type: 'landmark', prompt: 'في أي دولة يوجد ' + name + '؟', answer: countries.find(x => x.id === country), pool: countries })));
                if (tier >= 7) {
                    this.questionPool.push(...this.oceans.map(o => ({ type: 'ocean', prompt: o.clue, answer: o, pool: this.oceans })));
                }
            }
        },

        nextTarget: function (container) {
            this.questionAnswered = false;
            if (!this.questionDeck.length) {
                this.questionDeck = [...this.questionPool].sort(() => Math.random() - 0.5);
            }
            this.currentQuestion = this.questionDeck.pop();
            this.targetItem = this.currentQuestion.answer;
            const count = Math.max(2, Math.min(6, this.ageDifficulty ? this.ageDifficulty.geographyChoices || this.ageDifficulty.choices : 4));
            const distractors = this.currentQuestion.pool.filter(c => c.id !== this.targetItem.id).sort(() => Math.random() - 0.5);
            this.options = [this.targetItem, ...distractors.slice(0, count - 1)].sort(() => Math.random() - 0.5);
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
                    <span style="color:#FF6B6B;">${this.currentQuestion.prompt}</span>
                    <div style="font-size:16px;margin-top:6px;">${this.score}/${this.requiredScore}</div>
                </div>
                <div class="geo-map" id="geo-map">
                    ${this.options.map(c => `<div class="geo-tile" data-id="${c.id}"><div class="geo-tile-icon">${c.icon}</div><div>${c.name}</div></div>`).join('')}
                </div>
            `;

            container.querySelector('#geo-map').onclick = (e) => {
                const tile = e.target.closest('.geo-tile');
                if (!tile || this.questionAnswered) return;
                if (tile.dataset.id === this.targetItem.id) {
                    this.questionAnswered = true;
                    FunWorld.sounds.correct();
                    if (FunWorld.ui && FunWorld.ui.recordAnswer) FunWorld.ui.recordAnswer(true);
                    this.score += 1;
                    const token = this.sessionToken;
                    this.timeoutId = setTimeout(() => {
                        if (token !== this.sessionToken) return;
                        if (this.score >= this.requiredScore) {
                            FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'استكشفت خريطة العالم بنجاح!');
                        } else {
                            this.nextTarget(container);
                        }
                    }, this.score >= this.requiredScore ? 400 : 500);
                } else {
                    FunWorld.sounds.wrong();
                    if (FunWorld.ui && FunWorld.ui.recordAnswer) FunWorld.ui.recordAnswer(false);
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
