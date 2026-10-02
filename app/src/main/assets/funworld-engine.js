/**
 * FunWorld Core Engine Architecture
 * Unified Activity Registry, Progression Engine, Synthesized Audio, and UI Integration Adapter
 */

'use strict';

window.FunWorld = (function () {
    /* ==========================================================================
       1. PROGRESSION STORE WITH LOCALSTORAGE SYNC & MIGRATION
       ========================================================================== */
    const STORAGE_KEY = 'funworld_progression_v1';

    class ProgressionStore {
        constructor() {
            this.state = {
                xp: 0,
                level: 1,
                stars: 0,
                streak: 1,
                lastPlayedDate: new Date().toDateString(),
                coins: 50,
                hints: 10,
                activities: {}, // { [activityId]: { unlockedLevel: 1, stars: [3, 2, ...] } }
                achievements: []
            };
            this.loadAndMigrate();
        }

        loadAndMigrate() {
            try {
                // 1. Load native engine store
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    Object.assign(this.state, parsed);
                }

                // 2. Sync stars from kidsFunStars
                const starVal = +localStorage.getItem('kidsFunStars') || 0;
                if (starVal > this.state.stars) {
                    this.state.stars = starVal;
                }

                // 3. Sync from funworld_progress (index.html)
                const p1 = JSON.parse(localStorage.getItem('funworld_progress') || '{}') || {};
                ['puzzle', 'match', 'guess'].forEach(id => {
                    if (p1[id]) {
                        const act = this.getActivityData(id);
                        act.unlockedLevel = Math.max(act.unlockedLevel || 1, p1[id]);
                        if (Array.isArray(p1[id + 'Done'])) {
                            p1[id + 'Done'].forEach(l => { act.stars[l - 1] = Math.max(act.stars[l - 1] || 0, 3); });
                        }
                    }
                });

                // 4. Sync from funworld_p2 (more.js)
                const p2 = JSON.parse(localStorage.getItem('funworld_p2') || '{}') || {};
                Object.keys(p2).forEach(id => {
                    if (p2[id]) {
                        const act = this.getActivityData(id);
                        if (p2[id].u) act.unlockedLevel = Math.max(act.unlockedLevel || 1, p2[id].u);
                        if (Array.isArray(p2[id].d)) {
                            p2[id].d.forEach(l => { act.stars[l - 1] = Math.max(act.stars[l - 1] || 0, 3); });
                        }
                    }
                });

                // 5. Sync from funworld_p3_sudoku
                const p3 = JSON.parse(localStorage.getItem('funworld_p3_sudoku') || '{}') || {};
                if (p3.u) {
                    const act = this.getActivityData('sudoku');
                    act.unlockedLevel = Math.max(act.unlockedLevel || 1, p3.u);
                    if (Array.isArray(p3.d)) {
                        p3.d.forEach(l => { act.stars[l - 1] = Math.max(act.stars[l - 1] || 0, 3); });
                    }
                }

                // 6. Sync from funworld_p4_chess
                const p4 = JSON.parse(localStorage.getItem('funworld_p4_chess') || '{}') || {};
                if (p4.u) {
                    const act = this.getActivityData('chess');
                    act.unlockedLevel = Math.max(act.unlockedLevel || 1, p4.u);
                    if (Array.isArray(p4.d)) {
                        p4.d.forEach(l => { act.stars[l - 1] = Math.max(act.stars[l - 1] || 0, 3); });
                    }
                }

                this.checkStreak();
                this.save();
            } catch (e) {
                console.warn('ProgressionStore load/migrate failed', e);
            }
        }

        save() {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
                localStorage.setItem('kidsFunStars', this.state.stars);
            } catch (e) {
                console.warn('ProgressionStore save failed', e);
            }
        }

        checkStreak() {
            const today = new Date().toDateString();
            if (this.state.lastPlayedDate !== today) {
                const yesterday = new Date(Date.now() - 86400000).toDateString();
                if (this.state.lastPlayedDate === yesterday) {
                    this.state.streak += 1;
                } else {
                    this.state.streak = 1;
                }
                this.state.lastPlayedDate = today;
                this.save();
            }
        }

        addXP(amount) {
            this.state.xp += amount;
            const newLevel = Math.floor(Math.sqrt(this.state.xp / 40)) + 1;
            const leveledUp = newLevel > this.state.level;
            this.state.level = newLevel;
            this.save();
            return { leveledUp, level: newLevel };
        }

        getActivityData(activityId) {
            if (!this.state.activities[activityId]) {
                this.state.activities[activityId] = {
                    unlockedLevel: 1,
                    stars: []
                };
            }
            return this.state.activities[activityId];
        }

        recordLevelCompletion(activityId, level, starsEarned = 3, xpEarned = 25) {
            const actData = this.getActivityData(activityId);
            const prevStars = actData.stars[level - 1] || 0;
            if (starsEarned > prevStars) {
                this.state.stars += (starsEarned - prevStars);
                actData.stars[level - 1] = starsEarned;
            }
            if (level >= actData.unlockedLevel && level < 8) {
                actData.unlockedLevel = level + 1;
            }
            // Rewards are tied to a new personal best for this level.
            // Replaying an already-completed level must not farm coins/XP.
            const starDelta = Math.max(0, starsEarned - prevStars);
            this.state.coins += starDelta * 5;
            const xpRes = starDelta > 0 ? this.addXP(xpEarned) : { leveledUp: false, level: this.state.level };

            // Sync with global star display
            if (typeof addStars === 'function') {
                addStars(starsEarned > prevStars ? starsEarned - prevStars : 0);
            } else if (typeof updateStars === 'function') {
                updateStars();
            }

            this.save();
            return xpRes;
        }

        useHint() {
            if (this.state.hints > 0) {
                this.state.hints -= 1;
                this.save();
                return true;
            }
            return false;
        }

        addHints(count) {
            this.state.hints += count;
            this.save();
        }
    }

    const progression = new ProgressionStore();

    // Attempt-scoped star state. This is separate from ProgressionStore.state.stars,
    // which is a lifetime/progression total rather than the current attempt score.
    let currentAttempt = null;

    if (!document.getElementById('fw-attempt-stars-style')) {
        const style = document.createElement('style');
        style.id = 'fw-attempt-stars-style';
        style.textContent = '.fw-attempt-stars{display:flex;align-items:center;justify-content:center;gap:4px;margin:4px auto 10px;font-size:26px;line-height:1;min-height:32px;direction:ltr;user-select:none}';
        document.head.appendChild(style);
    }

    function ensureAttemptHud(activityId) {
        const screen = document.getElementById(activityId) || document.querySelector('.screen.active');
        if (!screen) return null;
        let hud = screen.querySelector('.fw-attempt-stars');
        if (!hud) {
            hud = document.createElement('div');
            hud.className = 'fw-attempt-stars';
            hud.setAttribute('aria-live', 'polite');
            hud.setAttribute('aria-label', 'Stars earned in this attempt');
            const levelbar = screen.querySelector('.levelbar');
            if (levelbar && levelbar.parentNode === screen) screen.insertBefore(hud, levelbar);
            else screen.insertBefore(hud, screen.firstChild);
        }
        return hud;
    }

    function renderAttemptStars(activityId, stars) {
        const hud = ensureAttemptHud(activityId);
        if (!hud) return;
        const value = Math.max(0, Math.min(3, Number(stars) || 0));
        hud.textContent = '⭐'.repeat(value) + '☆'.repeat(3 - value);
        hud.dataset.stars = String(value);
    }

    function startAttempt(activityId, level) {
        if (!activityId) return;
        currentAttempt = {
            activityId,
            level: Math.max(1, Number(level) || 1),
            stars: 3
        };
        renderAttemptStars(activityId, 3);
    }

    function recordAttemptAnswer(isCorrect) {
        if (!currentAttempt) {
            const screen = document.querySelector('.screen.active');
            if (!screen) return;
            const activityId = screen.id;
            const act = registry.get(activityId);
            const level = act && act.currentLevel ? act.currentLevel : 1;
            startAttempt(activityId, level);
        }
        if (!isCorrect) currentAttempt.stars = Math.max(0, currentAttempt.stars - 1);
        renderAttemptStars(currentAttempt.activityId, currentAttempt.stars);
        return currentAttempt.stars;
    }

    function getAttemptStars() {
        return currentAttempt ? currentAttempt.stars : 3;
    }

    function discardAttempt() {
        if (currentAttempt) {
            const screen = document.getElementById(currentAttempt.activityId);
            const hud = screen && screen.querySelector('.fw-attempt-stars');
            if (hud) hud.remove();
        }
        currentAttempt = null;
    }


    /* ==========================================================================
       2. SYNTHESIZED AUDIO MANAGER
       ========================================================================== */
    class SoundManager {
        constructor() {
            this.ctx = null;
        }

        init() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        }

        playTone(freq, type = 'sine', duration = 0.15, volume = 0.18) {
            if (typeof audioOn !== 'undefined' && !audioOn) return;
            try {
                this.init();
                if (!this.ctx) return;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
                gain.gain.setValueAtTime(volume, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + duration);
            } catch (e) {}
        }

        tap() {
            if (typeof sPop === 'function') sPop();
            else this.playTone(440, 'sine', 0.08, 0.15);
        }

        correct() {
            if (typeof sGood === 'function') sGood();
            else {
                this.playTone(523.25, 'triangle', 0.1, 0.2);
                setTimeout(() => this.playTone(659.25, 'triangle', 0.1, 0.2), 100);
                setTimeout(() => this.playTone(783.99, 'triangle', 0.2, 0.25), 200);
            }
        }

        wrong() {
            if (typeof sBad === 'function') sBad();
            else {
                this.playTone(220, 'sawtooth', 0.2, 0.2);
                setTimeout(() => this.playTone(180, 'sawtooth', 0.25, 0.2), 120);
            }
        }

        win() {
            if (typeof sWin === 'function') sWin();
            else {
                const notes = [523.25, 659.25, 783.99, 1046.50];
                notes.forEach((freq, idx) => {
                    setTimeout(() => this.playTone(freq, 'triangle', 0.25, 0.25), idx * 130);
                });
            }
        }

        hint() {
            this.playTone(880, 'sine', 0.15, 0.2);
            setTimeout(() => this.playTone(1174.66, 'sine', 0.2, 0.2), 120);
        }
    }

    const sounds = new SoundManager();

    /* ==========================================================================
       3. ACTIVITY REGISTRY
       ========================================================================== */
    class ActivityRegistry {
        constructor() {
            this.activities = new Map();
        }

        register(activityDef) {
            if (!activityDef.id || !activityDef.title || !activityDef.category) {
                console.error('Invalid activity definition', activityDef);
                return;
            }
            this.activities.set(activityDef.id, activityDef);
        }

        get(id) {
            return this.activities.get(id);
        }

        getAll() {
            return Array.from(this.activities.values());
        }

        getByCategory(category) {
            if (!category || category === 'all') return this.getAll();
            return this.getAll().filter(a => a.category === category);
        }
    }

    const registry = new ActivityRegistry();

    /* ==========================================================================
       4. CATEGORIES DEFINITION
       ========================================================================== */
    const CATEGORIES = [
        { id: 'all', title: 'الكل', icon: '🌟' },
        { id: 'puzzles', title: 'ألغاز', icon: '🧩' },
        { id: 'brain', title: 'ذكاء', icon: '🧠' },
        { id: 'board', title: 'لوحية', icon: '♟' },
        { id: 'math', title: 'حساب', icon: '🧮' },
        { id: 'language', title: 'لغات', icon: '🔤' },
        { id: 'geography', title: 'جغرافيا', icon: '🌍' },
        { id: 'time', title: 'وقت', icon: '⏰' },
        { id: 'action', title: 'حركة', icon: '⚡' },
        { id: 'science', title: 'علوم', icon: '🔬' },
        { id: 'strategy', title: 'استراتيجية', icon: '♟️' },
        { id: 'creative', title: 'إبداع', icon: '🎨' },
        { id: 'memory', title: 'ذاكرة', icon: '🧠' }
    ];

    /* ==========================================================================
       5. UI INTEGRATION ADAPTER
       ========================================================================== */
    class FWUI {
        constructor() {
            this.currentActivity = null;
        }

        showVictoryModal(activityId, level, stars = 3, message = 'عمل أسطوري يا بطل!') {
            const earnedStars = currentAttempt &&
                currentAttempt.activityId === activityId &&
                currentAttempt.level === level
                ? currentAttempt.stars
                : Math.max(0, Math.min(3, Number(stars) || 0));

            sounds.win();
            progression.recordLevelCompletion(activityId, level, earnedStars);

            if (typeof showWin === 'function') {
                const charObj = (typeof CHARS !== 'undefined' && CHARS.length > 0) ? CHARS[0] : null;
                const en=window.FunWorldI18n&&FunWorldI18n.language==='en';
                showWin(en ? 'Well done!' : 'أحسنت يا بطل!', message, charObj, earnedStars);
            }

            if (currentAttempt && currentAttempt.activityId === activityId &&
                currentAttempt.level === level) {
                currentAttempt = null;
            }
        }

        startAttempt(activityId, level) {
            startAttempt(activityId, level);
        }

        recordAnswer(isCorrect) {
            return recordAttemptAnswer(!!isCorrect);
        }

        getAttemptStars() {
            return getAttemptStars();
        }

        discardAttempt() {
            discardAttempt();
        }

        renderLevelBar(gameId, container) {
            const actDef = registry.get(gameId);
            const actData = progression.getActivityData(gameId);
            const maxLvl = actDef && actDef.maxLevels ? actDef.maxLevels : 5;
            const currentLvl = actDef && actDef.currentLevel ? actDef.currentLevel : 1;

            container.innerHTML = '';
            for (let l = 1; l <= maxLvl; l++) {
                const btn = document.createElement('button');
                const isDone = (actData.stars[l - 1] || 0) > 0;
                const isLocked = l > actData.unlockedLevel;

                btn.className = 'level-btn' + (l === currentLvl ? ' active' : '') + (isDone ? ' done' : '');
                if (isLocked) {
                    btn.classList.add('locked');
                    btn.textContent = '🔒 ' + l;
                    btn.disabled = true;
                } else {
                    const en=window.FunWorldI18n&&FunWorldI18n.language==='en';
                    btn.textContent = (isDone ? '✓ ' : '') + (en ? 'Level ' : 'المستوى ') + l;
                    btn.onclick = () => {
                        sounds.tap();
                        if (actDef && actDef.startLevel) {
                            this.startAttempt(gameId, l);
                            actDef.startLevel(l, document.querySelector(`#${gameId} .qopts`));
                            this.renderLevelBar(gameId, container);
                        }
                    };
                }
                container.appendChild(btn);
            }
        }
    }

    const ui = new FWUI();

    function localizeActivityMeta(act) {
        const i18n = window.FunWorldI18n;
        const meta = i18n && i18n.activityMeta ? i18n.activityMeta(act.id) : null;
        return meta || { title: act.title, description: act.description };
    }

    /* ==========================================================================
       6. INTEGRATION INITIALIZER
       ========================================================================== */
    function initEngineIntegration() {
        const main = document.querySelector('main');
        const menu = document.querySelector('.menu');
        if (!main || !menu) return;

        const registeredActs = registry.getAll();

        registeredActs.forEach((act, idx) => {
            // Check if section already exists
            if (!document.getElementById(act.id)) {
                const s = document.createElement('section');
                s.className = 'screen';
                s.id = act.id;
                s.innerHTML = `
                    <div class="levelbar"></div>
                    <div class="level-info">المستوى 1</div>
                    <div class="instr">${act.educationalObjective || act.description}</div>
                    <div class="qopts"></div>
                `;
                main.appendChild(s);

                // Add Menu Card Button
                const b = document.createElement('button');
                b.className = 'mcard mc' + (idx % 3 + 1);
                b.dataset.cat = act.category || 'brain';
                b.style.background = act.col || (idx % 3 === 0 ? '#FF6B6B' : idx % 3 === 1 ? '#FFD34D' : '#45C4B0');
                const meta = localizeActivityMeta(act);
                b.innerHTML = `
                    <span class="micon" style="font-size:34px">${act.icon}</span>
                    <span class="mtxt"><b>${meta.title}</b><small>${meta.description}</small></span>
                `;
                b.onclick = () => {
                    sounds.tap();
                    if (typeof go === 'function') go(act.id);
                };
                menu.appendChild(b);
            }
        });

        // Hook global go() to manage engine activities
        if (typeof go === 'function') {
            const baseGo = go;
            go = function (id) {
                // Stop active engine activity if leaving
                if (ui.currentActivity && ui.currentActivity.stop) {
                    try { ui.currentActivity.stop(); } catch (e) {}
                }

                if (ui.currentActivity && ui.currentActivity.id !== id) {
                    discardAttempt();
                }

                baseGo(id);

                const actDef = registry.get(id);
                if (actDef) {
                    ui.currentActivity = actDef;
                    const hudTitle = document.getElementById('hudTitle');
                    if (hudTitle) hudTitle.textContent = localizeActivityMeta(actDef).title;

                    const sec = document.getElementById(id);
                    if (sec) {
                        const levelbar = sec.querySelector('.levelbar');
                        const qopts = sec.querySelector('.qopts');
                        const actData = progression.getActivityData(id);
                        const lvl = actData.unlockedLevel || 1;

                        if (levelbar) ui.renderLevelBar(id, levelbar);
                        if (actDef.startLevel && qopts) {
                            ui.startAttempt(id, lvl);
                            actDef.startLevel(lvl, qopts);
                        }
                    }

                    if (typeof say === 'function') {
                        say(localizeActivityMeta(actDef).title + ' — ' + (window.FunWorldI18n && FunWorldI18n.language === 'en' ? 'Let’s start the challenge!' : 'هيا نبدأ التحدي!'));
                    }
                } else {
                    ui.currentActivity = null;
                }

                if (typeof checkGuideCollision === 'function') {
                    setTimeout(checkGuideCollision, 50);
                }
            };
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initEngineIntegration);
    } else {
        setTimeout(initEngineIntegration, 50);
    }

    return {
        progression,
        sounds,
        registry,
        ui,
        CATEGORIES,
        init: initEngineIntegration
    };
})();