/**
 * FunWorld Core Engine Architecture
 * Unified Activity Registry, Progression Engine, Synthesized Audio, and UI Integration Adapter
 */

'use strict';

// Preserve the raster-first artwork bridge loaded immediately before the engine.
// The engine also has an internal SVG renderer; both APIs must coexist.
const rasterArtBridge = window.FunWorld && window.FunWorld.art ? window.FunWorld.art : null;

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
                            p1[id + 'Done'].forEach(l => { if (typeof act.stars[l - 1] !== 'number') act.stars[l - 1] = 3; });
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
                            p2[id].d.forEach(l => { if (typeof act.stars[l - 1] !== 'number') act.stars[l - 1] = 3; });
                        }
                    }
                });

                // 5. Sync from funworld_p3_sudoku
                const p3 = JSON.parse(localStorage.getItem('funworld_p3_sudoku') || '{}') || {};
                if (p3.u) {
                    const act = this.getActivityData('sudoku');
                    act.unlockedLevel = Math.max(act.unlockedLevel || 1, p3.u);
                    if (Array.isArray(p3.d)) {
                        p3.d.forEach(l => { if (typeof act.stars[l - 1] !== 'number') act.stars[l - 1] = 3; });
                    }
                }

                // 6. Sync from funworld_p4_chess
                const p4 = JSON.parse(localStorage.getItem('funworld_p4_chess') || '{}') || {};
                if (p4.u) {
                    const act = this.getActivityData('chess');
                    act.unlockedLevel = Math.max(act.unlockedLevel || 1, p4.u);
                    if (Array.isArray(p4.d)) {
                        p4.d.forEach(l => { if (typeof act.stars[l - 1] !== 'number') act.stars[l - 1] = 3; });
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
            const ageMax = window.FunWorldAge ? window.FunWorldAge.maxLevels(activityId, 8) : 8;
            // Keep progression as a permanent high-water mark. Age adaptation
            // limits what is playable/rendered, but must never erase progress.
            actData.unlockedLevel = Math.max(1, Number(actData.unlockedLevel) || 1);
            if (level >= actData.unlockedLevel && level < ageMax) {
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

    function setGuideGameplayHidden(hidden) {
        const guide = document.getElementById('guide');
        if (!guide) return;

        guide.classList.toggle('guide-hidden', !!hidden);
        guide.style.display = hidden ? 'none' : '';
        guide.setAttribute('aria-hidden', hidden ? 'true' : 'false');
    }



    function startAttempt(activityId, level) {
        if (!activityId) return;
        setGuideGameplayHidden(true);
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
        setGuideGameplayHidden(false);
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
            if (window.FunWorldAge && typeof window.FunWorldAge.bindActivity === 'function') {
                window.FunWorldAge.bindActivity(activityDef);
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
        { id: 'logic', title: 'منطق', icon: '🧩' },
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
            setGuideGameplayHidden(false);

            const resolvedLevel = currentAttempt && currentAttempt.activityId === activityId
                ? currentAttempt.level : level;
            const earnedStars = currentAttempt &&
                currentAttempt.activityId === activityId &&
                currentAttempt.level === resolvedLevel
                ? currentAttempt.stars
                : Math.max(0, Math.min(3, Number(stars) || 0));

            sounds.win();
            progression.recordLevelCompletion(activityId, resolvedLevel, earnedStars);

            if (typeof showWin === 'function') {
                const charObj = (typeof CHARS !== 'undefined' && CHARS.length > 0) ? CHARS[0] : null;
                const en=window.FunWorldI18n&&FunWorldI18n.language==='en';
                showWin(en ? 'Well done!' : 'أحسنت يا بطل!', message, charObj, earnedStars);
            }

            if (currentAttempt && currentAttempt.activityId === activityId &&
                currentAttempt.level === resolvedLevel) {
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
            const declaredMax = actDef && actDef.maxLevels ? actDef.maxLevels : 5;
            const bounds = window.FunWorldAge ? window.FunWorldAge.levelBounds(gameId, declaredMax) : {min:1,max:declaredMax};
            const maxLvl = bounds.max;
            const minLvl = bounds.min;
            const currentLvl = actDef && actDef._fwSelectedLevel ? actDef._fwSelectedLevel : (actDef && actDef.currentLevel ? actDef.currentLevel : 1);

            container.innerHTML = '';
            for (let l = minLvl; l <= maxLvl; l++) {
                const btn = document.createElement('button');
                const isDone = (actData.stars[l - 1] || 0) > 0;
                const isLocked = l > Math.max(Number(actData.unlockedLevel) || 1, minLvl);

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
                            if (window.FunWorldAge && !FunWorldAge.isActivityAvailable(gameId)) return;
                            if (actDef.stop) actDef.stop();
                            actDef._fwSelectedLevel = l;
                            this.startAttempt(gameId, l);
                            actDef.startLevel(l, document.querySelector(`#${gameId} .qopts`));
                            this.renderLevelBar(gameId, container);
                            if (window.FunWorldAge) FunWorldAge.renderActivityInfo(gameId, l);
                        }
                    };
                }
                container.appendChild(btn);
            }
        }
    }

    const ui = new FWUI();

    // Rebind the active activity when the age profile changes. This keeps an
    // already-open game inside the newly selected profile instead of leaving
    // stale level limits or difficulty state on screen.
    window.addEventListener('funworld:agechange', () => {
        const act = ui.currentActivity;
        if (!act) return;
        if (window.FunWorldAge && !FunWorldAge.isActivityAvailable(act.id)) {
            if (typeof go === 'function') go('home');
            return;
        }
        const sec = document.getElementById(act.id);
        if (!sec) return;
        const data = progression.getActivityData(act.id);
        const declaredMax = act.maxLevels || 5;
        const ageMax = window.FunWorldAge ? window.FunWorldAge.maxLevels(act.id, declaredMax) : declaredMax;
        const bounds = window.FunWorldAge ? window.FunWorldAge.levelBounds(act.id, declaredMax) : {min:1,max:ageMax};
        const selected = Number(act._fwSelectedLevel || act.currentLevel) || 1;
        const level = Math.max(bounds.min, Math.min(selected, Math.max(Number(data.unlockedLevel) || 1, bounds.min), bounds.max));
        act._fwSelectedLevel = level;
        const levelbar = sec.querySelector('.levelbar');
        try { if (act.stop) act.stop(); } catch (e) {}
        const qopts = sec.querySelector('.qopts');
        if (act.startLevel && qopts) {
            ui.startAttempt(act.id, level);
            act.startLevel(level, qopts);
        }
        if (levelbar) ui.renderLevelBar(act.id, levelbar);
        if (window.FunWorldAge) FunWorldAge.renderActivityInfo(act.id, level);
    });

    function localizeActivityMeta(act) {
        const i18n = window.FunWorldI18n;
        const meta = i18n && i18n.activityMeta ? i18n.activityMeta(act.id) : null;
        let out = meta || { title: act.title, description: act.description };
        const contentI18n = window.FunWorldContentI18n;
        if (contentI18n && typeof contentI18n.translate === 'function') {
            out = {
                title: contentI18n.translate(out.title || ''),
                description: contentI18n.translate(out.description || '')
            };
        }
        return out;
    }

    /* ==========================================================================
       6. INTEGRATION INITIALIZER
       ========================================================================== */
    let integrationBound = false;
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
                    <div class="instr">${act.educationalObjective || act.description}</div>
                    <div class="qopts"></div>
                `;
                main.appendChild(s);

                // Add Menu Card Button
                const b = document.createElement('button');
                b.className = 'mcard mc' + (idx % 3 + 1);
                b.dataset.gameId = act.id;
                b.dataset.cat = act.category || 'brain';
                b.dataset.ageVisible = 'true';
                b.style.background = act.col || (idx % 3 === 0 ? '#FF6B6B' : idx % 3 === 1 ? '#FFD34D' : '#45C4B0');
                const meta = localizeActivityMeta(act);
                // Keep the registry independent from optional legacy helpers.
                // childActivityIcon is not part of the unified engine contract.
                const iconMarkup = window.FunWorld && window.FunWorld.art &&
                    typeof window.FunWorld.art.activityPicture === 'function'
                    ? window.FunWorld.art.activityPicture(act.id, meta.title)
                    : (window.FunWorld && window.FunWorld.art &&
                        typeof window.FunWorld.art.picture === 'function'
                        ? window.FunWorld.art.picture(act.icon || '❓', meta.title)
                        : String(act.icon || '❓'));
                b.innerHTML = `
                    <span class="micon">${iconMarkup}</span>
                    <span class="mtxt"><b>${meta.title}</b><small>${meta.description}</small></span>
                `;
                b.onclick = () => {
                    sounds.tap();
                    if (typeof go === 'function') go(act.id);
                };
                menu.appendChild(b);
            }
        });

        if (integrationBound) {
            if (window.FunWorldAge) FunWorldAge.refreshCatalog();
            return;
        }
        integrationBound = true;
        function refreshAgeVisibility(){
            const age=window.FunWorldAge;
            if(!age) return;
            menu.querySelectorAll('.mcard[data-game-id]').forEach(card=>{
                const visible=age.isActivityAvailable(card.dataset.gameId);
                card.hidden=!visible;
                card.style.display=visible?'':'none';
            });
            if(typeof window.applyGameCategoryFilter==='function') window.applyGameCategoryFilter(window.activeGameCategory||'all');
        }
        refreshAgeVisibility();
        window.addEventListener('funworld:agechange',()=>{
            refreshAgeVisibility();
            if(ui.currentActivity && !window.FunWorldAge.isActivityAvailable(ui.currentActivity.id) && typeof go==='function') go('home');
        });

        // Hook global go() to manage engine activities
        if (typeof go === 'function') {
            const baseGo = go;
            go = function (id) {
                if (id !== 'home' && window.FunWorldAge && !FunWorldAge.isActivityAvailable(id)) {
                    return go('home');
                }
                // Stop active engine activity if leaving
                if (ui.currentActivity && ui.currentActivity.stop) {
                    try { ui.currentActivity.stop(); } catch (e) {}
                }

                if (currentAttempt && (currentAttempt.activityId !== id || id === 'home')) {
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
                        const declaredMax = actDef && actDef.maxLevels ? actDef.maxLevels : 5;
                        const bounds = window.FunWorldAge ? window.FunWorldAge.levelBounds(id, declaredMax) : {min:1,max:declaredMax};
                        const ageMax = bounds.max;
                        // Never start an activity above the active age profile's maximum,
                        // even when the same device previously unlocked higher levels.
                        const lvl = Math.max(bounds.min, Math.min(Number(actData.unlockedLevel) || 1, ageMax));

                        actDef._fwSelectedLevel = lvl;
                        if (actDef.startLevel && qopts) {
                            ui.startAttempt(id, lvl);
                            actDef.startLevel(lvl, qopts);
                        }
                        if (levelbar) ui.renderLevelBar(id, levelbar);
                        if (window.FunWorldAge) FunWorldAge.renderActivityInfo(id, lvl);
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

    /* ==========================================================================
       7. ORIGINAL CHILD-FRIENDLY PICTURE ARTWORK
       --------------------------------------------------------------------------
       No platform emoji are used for educational picture content. Activities
       pass their emoji/codepoint tokens as stable data identifiers, while this
       renderer supplies consistent inline SVG artwork.
       ========================================================================== */
    const art = (() => {
        const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, ch => ({
            '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'
        }[ch]));
        const key = token => {
            const s = String(token || '').trim();
            const aliases = {
                '🐫':'camel','🐪':'camel','🐇':'rabbit','🐰':'rabbit',
                '🐱':'cat','🐶':'dog','🐻':'bear','🐭':'mouse','🐹':'mouse',
                '🦊':'fox','🦉':'owl','🦁':'lion','🐯':'lion','🐺':'wolf',
                '🐴':'horse','🐎':'horse','🐑':'sheep','🐐':'goat',
                '🐄':'cow','🐮':'cow','🐦':'bird','🦅':'eagle','🐥':'bird',
                '🐤':'bird','🦆':'duck','🐟':'fish','🐠':'fish','🐡':'fish',
                '🐋':'whale','🐳':'whale','🐬':'dolphin','🦭':'seal',
                '🐸':'frog','🐧':'penguin','🐛':'bug','🦗':'grasshopper',
                '🦋':'butterfly','🦒':'giraffe','🐘':'elephant',
                '🐒':'monkey','🌿':'plant','🌱':'plant','🌾':'wheat',
                '🌳':'tree','🌸':'flower','🌹':'rose','🌷':'flower',
                '🌻':'flower','☀️':'sun','☀':'sun','🌙':'moon','⭐':'star',
                '❤️':'heart','❤':'heart','🔴':'red','🟡':'yellow','🔵':'blue',
                '🟢':'green','🟣':'purple','🟠':'orange','🔺':'triangle',
                '⬛':'square','⭕':'circle','🔷':'diamond','🍎':'apple',
                '🍐':'pear','🍊':'orangeFruit','🍋':'lemon','🍌':'banana',
                '🍓':'strawberry','🍇':'grapes','🍉':'watermelon',
                '🍕':'pizza','🥕':'carrot','🍌':'banana','🚗':'car',
                '🚌':'bus','🚲':'bike','✈️':'plane','✈':'plane','🚀':'rocket',
                '🚢':'boat','🎈':'balloon','📖':'book','📘':'book','📕':'book',
                '✏️':'pencil','✏':'pencil','📱':'phone','✉️':'envelope',
                '🪙':'coin','🛒':'cart','📏':'ruler','🧭':'compass',
                '🔎':'search','🧪':'flask','🎨':'palette','🪐':'planet','🔑':'key','🐜':'ant',
                '🥁':'drum','🎺':'trumpet','🎸':'guitar','🎻':'violin','🎹':'piano',
                '🐾':'paw','🧑':'person','🌊':'water','🏠':'house','🚪':'door','🌵':'cactus','❓':'question','☁️':'cloud','☁':'cloud',
                '🤖':'robot','🌽':'corn','🦓':'zebra','⚽':'ball','🏀':'ball',
                '🎾':'ball','🏈':'ball','🏐':'ball','🎱':'ball'
            };
            return aliases[s] || s.toLowerCase();
        };
        const wrap = (body, label, title='') => '<svg class="fw-picture-svg" viewBox="0 0 120 120" role="img" aria-label="'+esc(label)+'" xmlns="http://www.w3.org/2000/svg"><title>'+esc(title || label)+'</title><rect x="3" y="3" width="114" height="114" rx="28" fill="#FFF8EA" stroke="#33305A" stroke-width="5"/>'+body+'</svg>';
        const eye = (x,y) => '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#33305A"/>';
        const face = (eyes=true) => eyes ? eye(47,53)+eye(73,53)+'<path d="M52 70 Q60 78 68 70" fill="none" stroke="#33305A" stroke-width="4" stroke-linecap="round"/>' : '';
        const animal = (type, label) => {
            const bodies = {
                rabbit:'<ellipse cx="60" cy="99" rx="39" ry="7" fill="#B7D8A0" opacity=".55"/><ellipse cx="60" cy="72" rx="31" ry="24" fill="#F2EDE7" stroke="#9E8F86" stroke-width="3"/><ellipse cx="48" cy="27" rx="9" ry="25" fill="#F2EDE7" stroke="#9E8F86" stroke-width="3"/><ellipse cx="72" cy="27" rx="9" ry="25" fill="#F2EDE7" stroke="#9E8F86" stroke-width="3"/><ellipse cx="48" cy="27" rx="4" ry="16" fill="#F6B5C3"/><ellipse cx="72" cy="27" rx="4" ry="16" fill="#F6B5C3"/><ellipse cx="60" cy="67" rx="18" ry="14" fill="#FFF8EA"/>'+face()+'<circle cx="54" cy="67" r="2.5" fill="#33305A"/><circle cx="66" cy="67" r="2.5" fill="#33305A"/>',
                cat:'<path d="M29 42 L35 18 L52 33 Q60 29 68 33 L85 18 L91 42 Q96 78 60 88 Q24 78 29 42Z" fill="#F2A65A"/>'+face(),
                dog:'<path d="M27 39 Q21 20 37 25 L50 36 Q60 31 70 36 L83 25 Q99 20 93 39 L88 75 Q60 94 32 75Z" fill="#C88B5A"/>'+face(),
                bear:'<circle cx="60" cy="62" r="33" fill="#A97850"/><circle cx="37" cy="35" r="13" fill="#A97850"/><circle cx="83" cy="35" r="13" fill="#A97850"/>'+face(),
                mouse:'<circle cx="60" cy="64" r="30" fill="#B9B7C4"/><circle cx="38" cy="36" r="15" fill="#B9B7C4"/><circle cx="82" cy="36" r="15" fill="#B9B7C4"/>'+face(),
                fox:'<path d="M27 38 L34 18 L51 31 Q60 28 69 31 L86 18 L93 38 Q96 75 60 89 Q24 75 27 38Z" fill="#F28C28"/><path d="M37 67 Q60 91 83 67 Q72 73 60 73 Q48 73 37 67Z" fill="#FFF4DC"/>'+face(),
                owl:'<ellipse cx="60" cy="62" rx="37" ry="39" fill="#8B6F47"/><circle cx="45" cy="54" r="15" fill="#FFF8EA"/><circle cx="75" cy="54" r="15" fill="#FFF8EA"/>'+eye(45,54)+eye(75,54)+'<path d="M60 57 L67 66 L60 72 L53 66 Z" fill="#E8A33A"/>',
                lion:'<circle cx="60" cy="60" r="42" fill="#D18B2F"/><circle cx="60" cy="60" r="31" fill="#F6C85F"/>'+face(),
                wolf:'<path d="M27 40 L31 17 L50 31 Q60 27 70 31 L89 17 L93 40 Q94 76 60 89 Q26 76 27 40Z" fill="#7E8794"/>'+face(),
                camel:'<ellipse cx="60" cy="100" rx="42" ry="6" fill="#B7D8A0" opacity=".55"/><path d="M24 73 Q25 48 43 50 Q48 28 62 31 Q77 33 80 52 Q93 49 99 63 L94 75 Q84 76 77 70 L72 91 L59 91 L58 70 L45 70 L40 91 L27 91 L30 70Z" fill="#C9914B" stroke="#8A5B2E" stroke-width="3"/><path d="M43 50 Q42 30 55 24 Q68 19 76 29 L70 46" fill="#C9914B" stroke="#8A5B2E" stroke-width="3"/><path d="M53 25 L48 15 M67 24 L73 14" stroke="#8A5B2E" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="34" r="3" fill="#33305A"/><path d="M67 42 Q73 47 79 43" fill="none" stroke="#33305A" stroke-width="3" stroke-linecap="round"/>',
                horse:'<ellipse cx="60" cy="100" rx="41" ry="6" fill="#B7D8A0" opacity=".55"/><path d="M31 42 Q31 20 54 26 L72 21 L93 39 L83 55 L84 82 L69 82 L66 59 L49 59 L43 83 L28 83 L31 52Z" fill="#A66A48" stroke="#7C4B32" stroke-width="3"/><path d="M72 22 Q86 15 92 24" fill="none" stroke="#7C4B32" stroke-width="5" stroke-linecap="round"/><path d="M84 35 L96 28" stroke="#7C4B32" stroke-width="5" stroke-linecap="round"/>'+eye(63,39)+'<circle cx="64" cy="38" r="2" fill="#FFF"/><path d="M52 48 Q59 53 68 47" fill="none" stroke="#33305A" stroke-width="4" stroke-linecap="round"/>',
                sheep:'<circle cx="43" cy="60" r="22" fill="#F4F1EA"/><circle cx="63" cy="48" r="22" fill="#F4F1EA"/><circle cx="78" cy="63" r="21" fill="#F4F1EA"/><ellipse cx="64" cy="69" rx="24" ry="20" fill="#F4F1EA"/><circle cx="88" cy="60" r="15" fill="#555"/>'+eye(84,57),
                cow:'<path d="M27 44 Q32 27 51 31 Q60 25 69 31 Q88 27 93 44 L88 78 Q60 93 32 78Z" fill="#F4F1EA"/><circle cx="38" cy="37" r="9" fill="#33305A"/><circle cx="79" cy="43" r="10" fill="#33305A"/>'+face(),
                goat:'<path d="M29 42 L36 22 L49 34 Q60 29 71 34 L84 22 L91 42 L85 79 Q60 91 35 79Z" fill="#E8E0D2"/>'+face(),
                frog:'<ellipse cx="60" cy="67" rx="38" ry="29" fill="#6DBE45"/><circle cx="43" cy="42" r="13" fill="#6DBE45"/><circle cx="77" cy="42" r="13" fill="#6DBE45"/>'+eye(43,42)+eye(77,42)+'<path d="M42 70 Q60 83 78 70" fill="none" stroke="#33305A" stroke-width="4"/>',
                penguin:'<ellipse cx="60" cy="64" rx="30" ry="40" fill="#33305A"/><ellipse cx="60" cy="69" rx="20" ry="28" fill="#FFF8EA"/><circle cx="50" cy="50" r="4" fill="#FFF"/><circle cx="70" cy="50" r="4" fill="#FFF"/><path d="M53 58 L67 58 L60 68Z" fill="#F4A62A"/>',
                fish:'<ellipse cx="57" cy="60" rx="34" ry="24" fill="#45A7D8"/><path d="M25 60 L8 45 L8 75 Z" fill="#2E7FB0"/>'+eye(72,54)+'<path d="M43 69 Q55 75 67 69" fill="none" stroke="#33305A" stroke-width="3"/>',
                whale:'<ellipse cx="58" cy="63" rx="42" ry="27" fill="#5A9EC9"/><path d="M24 63 L8 48 L10 77Z" fill="#3C7FA7"/><path d="M58 35 Q60 18 68 14" fill="none" stroke="#5A9EC9" stroke-width="8" stroke-linecap="round"/>'+eye(78,57),
                dolphin:'<path d="M16 63 Q46 31 82 52 Q98 60 108 48 Q101 76 75 77 Q52 91 28 79Z" fill="#5AA4CF"/>'+eye(72,58),
                seal:'<ellipse cx="60" cy="68" rx="38" ry="27" fill="#9AA6B2"/><circle cx="60" cy="46" r="24" fill="#AAB4BF"/>'+face(),
                bird:'<ellipse cx="60" cy="62" rx="31" ry="25" fill="#5FA8D3"/><path d="M51 57 Q32 37 22 51 Q34 68 52 67" fill="#4C8DB5"/><path d="M69 57 Q88 37 98 51 Q86 68 68 67" fill="#4C8DB5"/><path d="M83 60 L101 66 L83 72Z" fill="#E5A33A"/>'+eye(73,53),
                eagle:'<path d="M15 62 Q36 33 58 54 Q84 31 105 62 Q87 72 67 68 L60 90 L53 68 Q33 72 15 62Z" fill="#6E543D"/><path d="M45 48 Q60 34 75 48 L67 72 L53 72Z" fill="#F2EEE8"/>'+eye(60,53),
                duck:'<ellipse cx="60" cy="100" rx="40" ry="6" fill="#B7D8A0" opacity=".55"/><ellipse cx="54" cy="69" rx="34" ry="24" fill="#F7D65C" stroke="#C69C28" stroke-width="3"/><circle cx="70" cy="43" r="22" fill="#F7D65C" stroke="#C69C28" stroke-width="3"/><path d="M87 45 L108 52 L87 60Z" fill="#E88922" stroke="#B86E18" stroke-width="2"/><path d="M36 62 Q21 52 19 39 Q34 41 46 53" fill="#EFC84E" stroke="#C69C28" stroke-width="3"/>'+eye(75,39)+'<circle cx="76" cy="38" r="2" fill="#FFF"/><path d="M43 88 Q60 96 78 88" fill="none" stroke="#C69C28" stroke-width="3"/>',
                grasshopper:'<ellipse cx="60" cy="61" rx="25" ry="14" fill="#67B34A"/><circle cx="60" cy="46" r="13" fill="#67B34A"/><path d="M45 66 L25 88 M72 65 L95 88 M46 56 L25 39 M74 56 L95 39" stroke="#4D8F3A" stroke-width="5" stroke-linecap="round"/>',
                bug:'<ellipse cx="60" cy="64" rx="25" ry="32" fill="#E35D6A"/><path d="M60 32 V96 M36 53 L17 42 M36 72 L14 75 M84 53 L103 42 M84 72 L106 75" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="51" r="5" fill="#33305A"/><circle cx="70" cy="51" r="5" fill="#33305A"/>',
                ant:'<ellipse cx="60" cy="66" rx="13" ry="22" fill="#33305A"/><circle cx="60" cy="38" r="13" fill="#33305A"/><circle cx="60" cy="92" r="10" fill="#33305A"/><path d="M51 50 L28 36 M51 61 L24 60 M51 72 L28 84 M69 50 L92 36 M69 61 L96 60 M69 72 L92 84" stroke="#33305A" stroke-width="4" stroke-linecap="round"/><path d="M53 28 L43 17 M67 28 L77 17" stroke="#33305A" stroke-width="3"/>',
                butterfly:'<path d="M58 61 Q20 22 20 55 Q20 80 58 69 Q20 98 45 102 Q58 91 60 70 Q62 91 75 102 Q100 98 62 69 Q100 80 100 55 Q100 22 62 61Z" fill="#B58AE8"/><rect x="57" y="45" width="6" height="37" rx="3" fill="#33305A"/>',
                giraffe:'<ellipse cx="60" cy="100" rx="40" ry="6" fill="#B7D8A0" opacity=".55"/><path d="M40 92 V52 Q39 33 53 25 Q67 17 81 28 L76 45 L91 54 L79 67 L74 93Z" fill="#E7B84B" stroke="#9A7426" stroke-width="3"/><path d="M45 55 Q57 42 72 48" fill="none" stroke="#9A7426" stroke-width="6" stroke-linecap="round"/><circle cx="56" cy="34" r="5" fill="#9A7426"/><circle cx="72" cy="29" r="5" fill="#9A7426"/><path d="M52 20 V11 M69 19 V9" stroke="#9A7426" stroke-width="4" stroke-linecap="round"/><circle cx="52" cy="10" r="4" fill="#E7B84B"/><circle cx="69" cy="8" r="4" fill="#E7B84B"/>'+eye(67,36)+'<circle cx="68" cy="35" r="2" fill="#FFF"/>',
                elephant:'<path d="M24 59 Q27 30 55 31 Q83 29 94 56 L88 84 L70 84 L67 67 L52 68 L45 88 L27 88 L31 65Z" fill="#9BA9B2"/><path d="M82 56 Q105 56 104 77 Q102 91 91 88" fill="none" stroke="#9BA9B2" stroke-width="10" stroke-linecap="round"/>'+eye(68,47),
                monkey:'<circle cx="60" cy="61" r="30" fill="#9A6B45"/><circle cx="34" cy="55" r="15" fill="#9A6B45"/><circle cx="86" cy="55" r="15" fill="#9A6B45"/><ellipse cx="60" cy="66" rx="20" ry="17" fill="#E7C29B"/>'+face(),
                zebra:'<ellipse cx="60" cy="100" rx="40" ry="6" fill="#B7D8A0" opacity=".55"/><path d="M27 43 Q34 24 55 31 Q74 24 93 43 L88 80 Q60 93 32 80Z" fill="#F4F1EA" stroke="#8C8C8C" stroke-width="3"/><path d="M39 33 L32 78 M53 30 L49 84 M68 31 L70 85 M82 37 L88 75" stroke="#33305A" stroke-width="6" stroke-linecap="round"/><path d="M28 45 L18 34 M92 45 L102 34" stroke="#33305A" stroke-width="5" stroke-linecap="round"/>'+face()
            };
            return wrap(bodies[type] || '<circle cx="60" cy="60" r="34" fill="#D8DEE7"/>'+face(), label);
        };
        const shape = (type,label) => {
            const bodies={
                triangle:'<path d="M60 17 L103 96 L17 96 Z" fill="#FF6B6B" stroke="#33305A" stroke-width="5"/>',
                square:'<rect x="22" y="22" width="76" height="76" rx="8" fill="#5B8DEF" stroke="#33305A" stroke-width="5"/>',
                circle:'<circle cx="60" cy="60" r="38" fill="#61C77A" stroke="#33305A" stroke-width="5"/>',
                diamond:'<path d="M60 14 L104 60 L60 106 L16 60 Z" fill="#9B7BFF" stroke="#33305A" stroke-width="5"/>',
                star:'<path d="M60 15 L70 46 L104 46 L77 65 L87 99 L60 79 L33 99 L43 65 L16 46 L50 46 Z" fill="#FFD34D" stroke="#33305A" stroke-width="5"/>',
                heart:'<path d="M60 96 L23 58 Q12 35 31 25 Q47 18 60 34 Q73 18 89 25 Q108 35 97 58 Z" fill="#F46B83" stroke="#33305A" stroke-width="5"/>'
            };
            return wrap(bodies[type] || bodies.circle,label);
        };
        const object = (type,label) => {
            const bodies={
                apple:'<circle cx="60" cy="65" r="31" fill="#E84C4C"/><path d="M60 35 Q58 18 72 14" stroke="#6B4A2D" stroke-width="6" fill="none"/><path d="M67 23 Q84 15 91 29 Q77 35 67 23Z" fill="#57A64E"/>',
                pear:'<path d="M60 17 Q75 18 72 38 Q92 55 87 77 Q81 101 60 101 Q39 101 33 77 Q28 55 48 38 Q45 18 60 17Z" fill="#A7C957"/><path d="M60 35 Q58 18 69 14" stroke="#6B4A2D" stroke-width="6"/>',
                orangeFruit:'<circle cx="60" cy="63" r="34" fill="#F28C28"/><circle cx="48" cy="51" r="4" fill="#FFD9A0"/><path d="M60 29 Q70 16 83 24" stroke="#57A64E" stroke-width="7" fill="none"/>',
                lemon:'<ellipse cx="60" cy="63" rx="39" ry="25" transform="rotate(-18 60 63)" fill="#FFD84A"/>',
                banana:'<path d="M23 48 Q47 86 91 36 Q90 77 55 86 Q30 85 23 48Z" fill="#FFD84A" stroke="#C99D1E" stroke-width="5"/>',
                strawberry:'<path d="M27 44 Q60 29 93 44 Q88 91 60 101 Q32 91 27 44Z" fill="#F05A63"/><path d="M39 40 L48 21 L60 33 L72 21 L81 40" fill="#57A64E"/><circle cx="45" cy="57" r="2.5" fill="#FFD34D"/><circle cx="60" cy="66" r="2.5" fill="#FFD34D"/><circle cx="75" cy="57" r="2.5" fill="#FFD34D"/>',
                grapes:'<path d="M57 29 Q49 15 62 10" stroke="#6B4A2D" stroke-width="5" fill="none"/><circle cx="49" cy="47" r="10" fill="#7E57C2"/><circle cx="70" cy="47" r="10" fill="#7E57C2"/><circle cx="39" cy="64" r="10" fill="#7E57C2"/><circle cx="60" cy="64" r="10" fill="#7E57C2"/><circle cx="81" cy="64" r="10" fill="#7E57C2"/><circle cx="50" cy="81" r="10" fill="#7E57C2"/><circle cx="70" cy="81" r="10" fill="#7E57C2"/>',
                watermelon:'<path d="M18 62 Q60 19 102 62 Q60 100 18 62Z" fill="#F4F1EA"/><path d="M18 62 Q60 25 102 62 Q60 93 18 62Z" fill="#69B85B"/><path d="M25 62 Q60 34 95 62 Q60 85 25 62Z" fill="#F05A63"/><circle cx="48" cy="61" r="3" fill="#33305A"/><circle cx="60" cy="55" r="3" fill="#33305A"/><circle cx="72" cy="61" r="3" fill="#33305A"/>',
                pizza:'<circle cx="60" cy="62" r="37" fill="#F6C453" stroke="#33305A" stroke-width="5"/><circle cx="47" cy="50" r="6" fill="#D95C4F"/><circle cx="70" cy="72" r="6" fill="#D95C4F"/><circle cx="73" cy="49" r="5" fill="#57A64E"/>',
                carrot:'<path d="M60 37 L84 88 Q60 102 36 88Z" fill="#F28C28"/><path d="M60 39 Q45 19 36 22 M60 39 Q60 15 71 10 M60 39 Q76 21 87 24" stroke="#57A64E" stroke-width="7" fill="none" stroke-linecap="round"/>',
                tree:'<ellipse cx="60" cy="101" rx="43" ry="6" fill="#B7D8A0" opacity=".55"/><path d="M52 98 V62 L42 70 M68 98 V60 L80 70" stroke="#7B4C2A" stroke-width="8" stroke-linecap="round"/><path d="M52 66 Q33 57 33 42 Q33 26 48 29 Q53 12 68 22 Q84 18 88 34 Q103 38 95 54 Q89 68 68 65Z" fill="#57A64E" stroke="#3F7F3D" stroke-width="3"/><circle cx="47" cy="42" r="5" fill="#FF8FB1"/><circle cx="70" cy="31" r="5" fill="#FFD34D"/><circle cx="82" cy="50" r="5" fill="#FF8FB1"/><path d="M57 63 Q60 45 63 29" stroke="#3F7F3D" stroke-width="3" opacity=".7"/>',
                flower:'<circle cx="60" cy="55" r="13" fill="#FFD34D"/><circle cx="60" cy="30" r="16" fill="#F79AD3"/><circle cx="85" cy="55" r="16" fill="#F79AD3"/><circle cx="60" cy="80" r="16" fill="#F79AD3"/><circle cx="35" cy="55" r="16" fill="#F79AD3"/><path d="M60 68 V103" stroke="#57A64E" stroke-width="8"/>',
                rose:'<circle cx="60" cy="49" r="24" fill="#E84C6A"/><path d="M39 51 Q60 31 81 51 Q60 68 39 51Z" fill="#F27C95"/><path d="M60 67 V102" stroke="#57A64E" stroke-width="8"/><path d="M60 82 Q43 70 37 82 Q49 91 60 82Z" fill="#57A64E"/>',
                plant:'<path d="M60 100 V58" stroke="#57A64E" stroke-width="7"/><path d="M60 75 Q37 57 26 68 Q42 84 60 75 M60 68 Q79 47 94 58 Q82 77 60 68" fill="#69B85B"/>',
                wheat:'<path d="M60 102 Q60 54 67 18" stroke="#C99D2C" stroke-width="5" fill="none"/><path d="M62 35 Q42 28 39 18 Q54 20 65 28 M61 47 Q42 42 36 31 Q52 34 65 40 M65 29 Q82 22 87 13 Q73 16 65 22 M63 43 Q82 37 89 28 Q74 31 63 37" fill="#F1C75B"/>',
                sun:'<circle cx="60" cy="60" r="25" fill="#FFD34D"/><path d="M60 10 V24 M60 96 V110 M10 60 H24 M96 60 H110 M24 24 L34 34 M86 86 L96 96 M96 24 L86 34 M34 86 L24 96" stroke="#F2A33A" stroke-width="6" stroke-linecap="round"/>',
                moon:'<path d="M78 21 Q47 28 47 60 Q47 91 78 99 Q52 106 31 87 Q12 69 21 44 Q30 18 56 15 Q69 14 78 21Z" fill="#FFD34D"/>',
                cloud:'<path d="M28 77 Q20 57 39 51 Q46 31 65 38 Q82 33 89 50 Q105 55 98 73 Q94 84 80 84 H39 Q30 84 28 77Z" fill="#BFD8EA" stroke="#5E7D93" stroke-width="4"/>',
                balloon:'<ellipse cx="60" cy="48" rx="30" ry="36" fill="#FF6B6B"/><path d="M60 84 V104" stroke="#33305A" stroke-width="3"/><path d="M54 84 L60 91 L66 84Z" fill="#FF6B6B"/>',
                car:'<path d="M22 70 L30 47 L46 35 H73 L90 48 L98 70 V82 H22Z" fill="#4B8FE8" stroke="#33305A" stroke-width="5"/><circle cx="38" cy="80" r="10" fill="#33305A"/><circle cx="82" cy="80" r="10" fill="#33305A"/><path d="M46 38 L43 58 H78 L73 38" fill="#BFE4F4"/>',
                bus:'<rect x="22" y="30" width="76" height="61" rx="12" fill="#F4B942" stroke="#33305A" stroke-width="5"/><rect x="31" y="40" width="17" height="17" fill="#BFE4F4"/><rect x="53" y="40" width="17" height="17" fill="#BFE4F4"/><rect x="75" y="40" width="14" height="17" fill="#BFE4F4"/><circle cx="39" cy="92" r="9" fill="#33305A"/><circle cx="81" cy="92" r="9" fill="#33305A"/>',
                bike:'<circle cx="34" cy="80" r="18" fill="none" stroke="#33305A" stroke-width="5"/><circle cx="86" cy="80" r="18" fill="none" stroke="#33305A" stroke-width="5"/><path d="M34 80 L52 52 L69 80 L34 80 M52 52 H72 L86 80 M52 52 L45 42" fill="none" stroke="#45A7D8" stroke-width="5"/>',
                plane:'<path d="M14 63 L50 56 L63 18 L72 18 L73 55 L105 63 L105 72 L73 69 L72 102 L63 102 L50 69 L14 72Z" fill="#DCE8F4" stroke="#33305A" stroke-width="4"/>',
                rocket:'<path d="M60 14 Q87 35 74 78 L60 101 L46 78 Q33 35 60 14Z" fill="#E85D5D" stroke="#33305A" stroke-width="5"/><circle cx="60" cy="45" r="10" fill="#BFE4F4"/><path d="M46 76 L29 87 L43 62 M74 76 L91 87 L77 62" fill="#F2B134"/><path d="M52 83 L60 108 L68 83Z" fill="#F2B134"/>',
                boat:'<path d="M20 72 H100 L83 94 H37Z" fill="#D86B5D" stroke="#33305A" stroke-width="5"/><path d="M60 70 V25 H84" stroke="#33305A" stroke-width="5"/><path d="M62 29 L84 29 L84 62 L62 52Z" fill="#FFD34D"/>',
                book:'<path d="M19 27 Q39 20 60 31 Q81 20 101 27 V91 Q80 84 60 96 Q40 84 19 91Z" fill="#5B8DEF" stroke="#33305A" stroke-width="5"/><path d="M60 31 V96" stroke="#33305A" stroke-width="4"/>',
                pencil:'<path d="M31 91 L25 72 L76 21 L95 40 L44 91Z" fill="#FFD34D" stroke="#33305A" stroke-width="5"/><path d="M25 72 L18 97 L44 91Z" fill="#F1D2B3" stroke="#33305A" stroke-width="4"/><path d="M76 21 L84 13 L102 31 L95 40Z" fill="#F26D6D" stroke="#33305A" stroke-width="4"/>',
                phone:'<rect x="35" y="13" width="50" height="94" rx="10" fill="#4A5568" stroke="#33305A" stroke-width="5"/><rect x="42" y="24" width="36" height="60" rx="4" fill="#BFE4F4"/><circle cx="60" cy="96" r="5" fill="#FFF8EA"/>',
                envelope:'<rect x="18" y="32" width="84" height="56" rx="8" fill="#FFF8EA" stroke="#33305A" stroke-width="5"/><path d="M20 38 L60 68 L100 38" fill="none" stroke="#5B8DEF" stroke-width="5"/>',
                coin:'<circle cx="60" cy="60" r="35" fill="#FFD34D" stroke="#B07B19" stroke-width="5"/><circle cx="60" cy="60" r="24" fill="none" stroke="#B07B19" stroke-width="3"/><path d="M60 42 V78 M50 50 H67 Q75 50 75 58 Q75 66 67 66 H50 H68 Q75 66 75 74 Q75 80 66 80 H50" fill="none" stroke="#B07B19" stroke-width="4"/>',
                cart:'<path d="M25 32 H35 L43 73 H89 L98 45 H40" fill="none" stroke="#33305A" stroke-width="6" stroke-linecap="round"/><circle cx="49" cy="91" r="8" fill="#33305A"/><circle cx="84" cy="91" r="8" fill="#33305A"/>',
                ruler:'<rect x="23" y="24" width="74" height="70" rx="8" fill="#FFD34D" stroke="#33305A" stroke-width="5"/><path d="M37 30 V48 M49 30 V42 M61 30 V48 M73 30 V42 M85 30 V48" stroke="#33305A" stroke-width="4"/>',
                compass:'<circle cx="60" cy="60" r="39" fill="#E8F4F8" stroke="#33305A" stroke-width="5"/><path d="M60 24 L73 60 L60 96 L47 60Z" fill="#F46B83" stroke="#33305A" stroke-width="4"/><circle cx="60" cy="60" r="7" fill="#FFD34D" stroke="#33305A" stroke-width="3"/>',
                search:'<circle cx="52" cy="52" r="27" fill="none" stroke="#4A78C2" stroke-width="9"/><path d="M72 72 L98 98" stroke="#33305A" stroke-width="10" stroke-linecap="round"/>',
                flask:'<path d="M45 18 H75 M52 18 V48 L27 88 Q60 105 93 88 L68 48 V18Z" fill="#BFE4F4" stroke="#33305A" stroke-width="5"/><path d="M39 72 H81" stroke="#45A7D8" stroke-width="6"/>',
                palette:'<path d="M60 20 Q100 22 98 61 Q96 77 81 76 Q68 74 68 84 Q66 101 47 96 Q20 90 20 60 Q20 22 60 20Z" fill="#FFD7E6" stroke="#33305A" stroke-width="5"/><circle cx="43" cy="47" r="7" fill="#E84C4C"/><circle cx="60" cy="39" r="7" fill="#5B8DEF"/><circle cx="77" cy="48" r="7" fill="#57A64E"/><circle cx="41" cy="65" r="7" fill="#FFD34D"/>',
                planet:'<circle cx="60" cy="60" r="31" fill="#B98BEA" stroke="#33305A" stroke-width="5"/><ellipse cx="60" cy="60" rx="48" ry="14" fill="none" stroke="#F1C75B" stroke-width="7" transform="rotate(-15 60 60)"/>',
                person:'<circle cx="60" cy="31" r="15" fill="#E7B48D"/><path d="M34 98 Q35 55 60 55 Q85 55 86 98Z" fill="#5B8DEF"/>',
                paw:'<ellipse cx="60" cy="73" rx="25" ry="19" fill="#D89B63"/><circle cx="35" cy="43" r="10" fill="#D89B63"/><circle cx="54" cy="34" r="10" fill="#D89B63"/><circle cx="73" cy="34" r="10" fill="#D89B63"/><circle cx="91" cy="44" r="10" fill="#D89B63"/>',
                house:'<path d="M18 55 L60 20 L102 55 V98 H18Z" fill="#F2A65A" stroke="#33305A" stroke-width="5"/><rect x="48" y="68" width="24" height="30" fill="#5B8DEF" stroke="#33305A" stroke-width="4"/><rect x="28" y="60" width="14" height="14" fill="#BFE4F4" stroke="#33305A" stroke-width="3"/><rect x="78" y="60" width="14" height="14" fill="#BFE4F4" stroke="#33305A" stroke-width="3"/>',
                door:'<rect x="29" y="20" width="62" height="80" rx="5" fill="#8B5A2B" stroke="#33305A" stroke-width="5"/><circle cx="76" cy="61" r="4" fill="#FFD34D"/>',
                cactus:'<path d="M47 98 V45 Q47 31 60 31 Q73 31 73 45 V57 H82 V47 Q82 38 91 38 Q100 38 100 47 V69 Q100 80 88 80 H73 V98Z" fill="#57A64E" stroke="#33305A" stroke-width="5"/>',
                question:'<circle cx="60" cy="60" r="37" fill="#E8EEF5" stroke="#33305A" stroke-width="5"/><path d="M45 48 Q46 34 60 34 Q76 34 77 48 Q77 58 67 63 Q60 66 60 76" fill="none" stroke="#5B8DEF" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="88" r="4" fill="#5B8DEF"/>',
                key:'<circle cx="35" cy="48" r="18" fill="#FFD34D" stroke="#33305A" stroke-width="5"/><circle cx="35" cy="48" r="7" fill="#FFF8EA" stroke="#33305A" stroke-width="3"/><path d="M50 48 H99 L91 57 H82 L75 65 L66 56 H50Z" fill="#FFD34D" stroke="#33305A" stroke-width="5" stroke-linejoin="round"/>',
                water:'<path d="M15 70 Q30 55 45 70 Q60 85 75 70 Q90 55 105 70 V95 H15Z" fill="#5AAFE3"/><path d="M15 53 Q30 38 45 53 Q60 68 75 53 Q90 38 105 53" fill="none" stroke="#5AAFE3" stroke-width="8"/>',
                red:'<circle cx="60" cy="60" r="36" fill="#E84C4C" stroke="#33305A" stroke-width="5"/>',
                yellow:'<circle cx="60" cy="60" r="36" fill="#FFD34D" stroke="#33305A" stroke-width="5"/>',
                blue:'<circle cx="60" cy="60" r="36" fill="#5B8DEF" stroke="#33305A" stroke-width="5"/>',
                green:'<circle cx="60" cy="60" r="36" fill="#57A64E" stroke="#33305A" stroke-width="5"/>',
                purple:'<circle cx="60" cy="60" r="36" fill="#8A5CC9" stroke="#33305A" stroke-width="5"/>',
                orange:'<circle cx="60" cy="60" r="36" fill="#F28C28" stroke="#33305A" stroke-width="5"/>',
                heart:'<path d="M60 97 L25 62 Q10 38 30 25 Q48 16 60 35 Q72 16 90 25 Q110 38 95 62Z" fill="#F46B83" stroke="#33305A" stroke-width="5"/>',
                ball:'<circle cx="60" cy="60" r="36" fill="#FFF8EA" stroke="#33305A" stroke-width="5"/><path d="M60 24 L72 45 L95 52 L81 72 L83 96 M60 24 L48 45 L25 52 L39 72 L37 96 M48 45 H72 M39 72 H81" fill="none" stroke="#5B8DEF" stroke-width="4"/>'
            };
            return wrap(bodies[type] || '<circle cx="60" cy="60" r="32" fill="#D8DEE7"/>'+face(), label);
        };
        const instrument = (type,label) => {
            const bodies={
                drum:'<ellipse cx="60" cy="70" rx="32" ry="20" fill="#E85D5D" stroke="#33305A" stroke-width="5"/><path d="M28 70 V45 Q60 28 92 45 V70" fill="#F2A65A" stroke="#33305A" stroke-width="5"/><path d="M28 45 Q60 62 92 45" fill="none" stroke="#FFF8EA" stroke-width="4"/>',
                trumpet:'<path d="M22 55 H73 Q88 55 98 66 H73 Q60 66 22 66Z" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><circle cx="85" cy="61" r="18" fill="none" stroke="#FFD34D" stroke-width="8"/><rect x="34" y="48" width="7" height="25" fill="#B07B19"/><rect x="48" y="48" width="7" height="25" fill="#B07B19"/>',
                guitar:'<ellipse cx="55" cy="70" rx="23" ry="30" fill="#D98B4A" stroke="#33305A" stroke-width="5"/><path d="M58 43 L92 18" stroke="#8B5A2B" stroke-width="8"/><path d="M53 45 L92 18" stroke="#F4F1EA" stroke-width="2"/><circle cx="55" cy="70" r="8" fill="#33305A"/>',
                violin:'<path d="M52 25 Q38 35 51 49 Q36 60 51 73 Q38 87 53 96 Q68 87 55 73 Q70 60 55 49 Q68 35 52 25Z" fill="#B86A3C" stroke="#33305A" stroke-width="4"/><path d="M57 26 L92 10" stroke="#8B5A2B" stroke-width="6"/>',
                piano:'<rect x="18" y="38" width="84" height="48" rx="6" fill="#33305A"/><path d="M25 45 H95 V79 H25Z" fill="#FFF8EA"/><path d="M39 45 V79 M53 45 V79 M67 45 V79 M81 45 V79" stroke="#33305A" stroke-width="3"/><path d="M34 45 V62 M48 45 V62 M62 45 V62 M76 45 V62 M90 45 V62" stroke="#33305A" stroke-width="6"/>'
            };
            return wrap(bodies[type] || '<circle cx="60" cy="60" r="34" fill="#D8DEE7"/>',label);
        };
        const special = (type, label) => {
            const B = {
                bakery:'<path d="M20 70 Q25 42 45 38 Q60 25 76 38 Q96 42 100 70Z" fill="#E8A34A" stroke="#33305A" stroke-width="5"/><path d="M30 65 Q45 48 60 65 Q75 48 90 65" fill="none" stroke="#FFF3D6" stroke-width="6"/>',
                letter:'<rect x="18" y="25" width="36" height="52" rx="9" fill="#FF6B6B" stroke="#33305A" stroke-width="5"/><rect x="66" y="25" width="36" height="52" rx="9" fill="#58C9E8" stroke="#33305A" stroke-width="5"/><text x="36" y="62" text-anchor="middle" font-size="32" font-weight="900" fill="#FFF">A</text><text x="84" y="62" text-anchor="middle" font-size="32" font-weight="900" fill="#FFF">ب</text>',
                tangram:'<path d="M60 16 L104 60 L60 104 L16 60Z" fill="#FFD34D" stroke="#33305A" stroke-width="5"/><path d="M60 16 L60 60 L16 60Z" fill="#58C9E8"/><path d="M60 60 L104 60 L60 104Z" fill="#FF6B6B"/>',
                globe:'<circle cx="60" cy="60" r="42" fill="#58C9E8" stroke="#33305A" stroke-width="5"/><path d="M18 60 H102 M60 18 Q35 60 60 102 M60 18 Q85 60 60 102" fill="none" stroke="#FFF8EA" stroke-width="4"/><path d="M30 37 Q60 48 90 37 M30 83 Q60 72 90 83" fill="none" stroke="#FFF8EA" stroke-width="4"/>',
                watercycle:'<path d="M60 18 Q42 42 42 57 Q42 77 60 77 Q78 77 78 57 Q78 42 60 18Z" fill="#58C9E8" stroke="#33305A" stroke-width="5"/><path d="M25 88 Q60 105 95 88" fill="none" stroke="#58C9E8" stroke-width="8"/><path d="M25 32 Q35 20 50 25" fill="none" stroke="#7E8794" stroke-width="6" stroke-linecap="round"/><path d="M88 28 L98 34 L88 40" fill="none" stroke="#FFB52E" stroke-width="5"/>',
                checkers:'<rect x="19" y="19" width="82" height="82" rx="8" fill="#FFF8EA" stroke="#33305A" stroke-width="5"/><path d="M19 39H101M19 59H101M19 79H101M39 19V101M59 19V101M79 19V101" stroke="#33305A" stroke-width="4"/><circle cx="39" cy="39" r="10" fill="#E8483F"/><circle cx="79" cy="79" r="10" fill="#58C9E8"/>',
                train:'<rect x="24" y="38" width="62" height="43" rx="9" fill="#E8483F" stroke="#33305A" stroke-width="5"/><rect x="33" y="47" width="18" height="15" fill="#BFE4F4"/><rect x="57" y="47" width="18" height="15" fill="#BFE4F4"/><path d="M86 55 H99 V75 H86" fill="#FFD34D" stroke="#33305A" stroke-width="5"/><circle cx="40" cy="86" r="10" fill="#33305A"/><circle cx="78" cy="86" r="10" fill="#33305A"/><path d="M15 92 H105" stroke="#33305A" stroke-width="5"/>',
                equation:'<rect x="15" y="28" width="27" height="48" rx="7" fill="#58C9E8" stroke="#33305A" stroke-width="4"/><rect x="47" y="28" width="27" height="48" rx="7" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><rect x="79" y="28" width="27" height="48" rx="7" fill="#FF8FB1" stroke="#33305A" stroke-width="4"/><text x="29" y="61" text-anchor="middle" font-size="24" font-weight="900">+</text><text x="60" y="61" text-anchor="middle" font-size="24" font-weight="900">=</text><text x="92" y="61" text-anchor="middle" font-size="22" font-weight="900">10</text>',
                lock:'<rect x="27" y="48" width="66" height="50" rx="10" fill="#FF6B6B" stroke="#33305A" stroke-width="5"/><path d="M40 50 V38 Q40 18 60 18 Q80 18 80 38 V50" fill="none" stroke="#33305A" stroke-width="9"/><circle cx="60" cy="72" r="8" fill="#FFD34D"/><path d="M60 72 V86" stroke="#33305A" stroke-width="4"/>',
                detective:'<circle cx="50" cy="50" r="27" fill="none" stroke="#4A78C2" stroke-width="8"/><path d="M70 70 L96 96" stroke="#33305A" stroke-width="9" stroke-linecap="round"/><path d="M27 34 Q50 15 73 34" fill="none" stroke="#33305A" stroke-width="8"/><path d="M30 34 H70" stroke="#FF6B6B" stroke-width="6"/>',
                note:'<path d="M25 18 H84 L98 32 V100 H25Z" fill="#FFF8EA" stroke="#33305A" stroke-width="5"/><path d="M84 18 V34 H98" fill="#FFD34D" stroke="#33305A" stroke-width="5"/><path d="M40 53 H82 M40 67 H82 M40 81 H70" stroke="#58C9E8" stroke-width="6" stroke-linecap="round"/>',
                energy:'<circle cx="39" cy="40" r="20" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><path d="M40 18 V8 M18 40 H8 M24 25 L16 17 M54 25 L62 17" stroke="#F2A33A" stroke-width="5"/><path d="M66 28 L51 60 H66 L55 96 L91 52 H74 L84 28Z" fill="#FFD34D" stroke="#33305A" stroke-width="5"/>',
                eco:'<path d="M88 20 Q38 24 28 63 Q25 89 60 91 Q92 88 88 20Z" fill="#69B85B" stroke="#33305A" stroke-width="5"/><path d="M33 82 Q58 61 82 34" fill="none" stroke="#FFF8EA" stroke-width="5"/><path d="M58 62 L46 50 M68 51 L57 39" stroke="#FFF8EA" stroke-width="4"/>',
                map:'<path d="M18 28 L43 18 L77 29 L102 19 V92 L77 102 L43 91 L18 101Z" fill="#FFD34D" stroke="#33305A" stroke-width="5"/><path d="M43 18 V91 M77 29 V102" stroke="#33305A" stroke-width="4"/><path d="M60 48 L70 67 L60 80 L50 67Z" fill="#FF6B6B" stroke="#33305A" stroke-width="4"/>',
                culture:'<path d="M25 92 H95" stroke="#33305A" stroke-width="7"/><path d="M34 88 V45 H47 V88 M54 88 V35 H67 V88 M74 88 V45 H87 V88" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><path d="M27 32 Q60 15 93 32" fill="#FF8FB1" stroke="#33305A" stroke-width="5"/>',
                pipe:'<path d="M25 25 H58 V58 H92 V92" fill="none" stroke="#58C9E8" stroke-width="18" stroke-linejoin="round"/><circle cx="25" cy="25" r="9" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><circle cx="92" cy="92" r="9" fill="#69B85B" stroke="#33305A" stroke-width="4"/>',
                shadow:'<circle cx="50" cy="38" r="15" fill="#33305A"/><path d="M24 94 Q25 55 50 55 Q75 55 76 94Z" fill="#33305A"/><path d="M78 45 Q98 55 88 75 Q82 87 68 82" fill="#BFD8EA" stroke="#33305A" stroke-width="5"/>',
                pixel:'<rect x="20" y="20" width="80" height="80" rx="5" fill="#FFF8EA" stroke="#33305A" stroke-width="5"/><path d="M36 20 V100 M52 20 V100 M68 20 V100 M84 20 V100 M20 36 H100 M20 52 H100 M20 68 H100 M20 84 H100" stroke="#B9C4D0" stroke-width="2"/><rect x="36" y="36" width="16" height="16" fill="#FF6B6B"/><rect x="52" y="52" width="16" height="16" fill="#58C9E8"/><rect x="68" y="68" width="16" height="16" fill="#FFD34D"/>',
                rhythm:'<path d="M45 25 V78 Q45 91 32 91 Q20 91 20 80 Q20 70 34 69 Q40 69 45 72" fill="#58C9E8" stroke="#33305A" stroke-width="5"/><path d="M77 18 V70 Q77 83 64 83 Q52 83 52 72 Q52 62 66 61 Q72 61 77 64" fill="#FF8FB1" stroke="#33305A" stroke-width="5"/>',
                traffic:'<rect x="37" y="14" width="46" height="92" rx="14" fill="#33305A"/><circle cx="60" cy="36" r="11" fill="#E8483F"/><circle cx="60" cy="60" r="11" fill="#FFD34D"/><circle cx="60" cy="84" r="11" fill="#69B85B"/>',
                bridge:'<path d="M15 82 Q60 28 105 82" fill="none" stroke="#8B5A2B" stroke-width="14"/><path d="M20 82 H100" stroke="#33305A" stroke-width="7"/><path d="M30 73 V89 M45 57 V82 M60 44 V82 M75 57 V82 M90 73 V89" stroke="#FFD34D" stroke-width="6"/>',
                magnet:'<path d="M30 30 V66 Q30 92 60 92 Q90 92 90 66 V30 H72 V66 Q72 74 60 74 Q48 74 48 66 V30Z" fill="#E8483F" stroke="#33305A" stroke-width="5"/><rect x="30" y="25" width="18" height="20" fill="#58C9E8" stroke="#33305A" stroke-width="4"/><rect x="72" y="25" width="18" height="20" fill="#58C9E8" stroke="#33305A" stroke-width="4"/>',
                faucet:'<path d="M25 42 H67 Q82 42 82 57 V66" fill="none" stroke="#58C9E8" stroke-width="13" stroke-linecap="round"/><path d="M43 42 V25 H67" stroke="#33305A" stroke-width="7"/><path d="M30 25 H56" stroke="#33305A" stroke-width="7"/><path d="M82 66 Q73 78 82 91 Q91 78 82 66Z" fill="#58C9E8" stroke="#33305A" stroke-width="4"/>',
                roman:'<circle cx="60" cy="60" r="40" fill="#FFD34D" stroke="#33305A" stroke-width="5"/><text x="60" y="76" text-anchor="middle" font-size="44" font-weight="900" fill="#33305A">IV</text>',
                connect:'<rect x="17" y="18" width="86" height="84" rx="12" fill="#58C9E8" stroke="#33305A" stroke-width="5"/><circle cx="36" cy="39" r="9" fill="#E8483F"/><circle cx="60" cy="39" r="9" fill="#FFD34D"/><circle cx="84" cy="39" r="9" fill="#E8483F"/><circle cx="36" cy="63" r="9" fill="#FFD34D"/><circle cx="60" cy="63" r="9" fill="#E8483F"/><circle cx="84" cy="63" r="9" fill="#FFD34D"/><circle cx="36" cy="87" r="9" fill="#E8483F"/><circle cx="60" cy="87" r="9" fill="#FFD34D"/><circle cx="84" cy="87" r="9" fill="#E8483F"/>',
                habitat:'<path d="M20 57 L60 24 L100 57 V96 H20Z" fill="#69B85B" stroke="#33305A" stroke-width="5"/><rect x="50" y="67" width="20" height="29" fill="#8B5A2B"/><circle cx="82" cy="40" r="15" fill="#FFD34D"/><path d="M60 24 L52 12 M60 24 L68 12" stroke="#57A64E" stroke-width="6"/>',
                foodchain:'<path d="M18 60 H102" stroke="#33305A" stroke-width="5"/><circle cx="27" cy="60" r="18" fill="#69B85B" stroke="#33305A" stroke-width="4"/><circle cx="60" cy="60" r="18" fill="#58C9E8" stroke="#33305A" stroke-width="4"/><circle cx="93" cy="60" r="18" fill="#FF8FB1" stroke="#33305A" stroke-width="4"/><path d="M43 53 L52 60 L43 67 M76 53 L85 60 L76 67" fill="none" stroke="#FFD34D" stroke-width="5"/>',
                solar:'<circle cx="60" cy="60" r="25" fill="#FFD34D" stroke="#33305A" stroke-width="5"/><ellipse cx="60" cy="60" rx="48" ry="18" fill="none" stroke="#58C9E8" stroke-width="7"/><circle cx="20" cy="60" r="6" fill="#FF8FB1"/><circle cx="98" cy="60" r="6" fill="#69B85B"/>',
                clock:'<circle cx="60" cy="60" r="42" fill="#FFF8EA" stroke="#33305A" stroke-width="6"/><path d="M60 60 L60 33 M60 60 L82 72" stroke="#33305A" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="60" r="7" fill="#FF6B6B"/>',
                pizza:'<circle cx="60" cy="60" r="38" fill="#F6C453" stroke="#33305A" stroke-width="5"/><path d="M60 60 L60 22 M60 60 L94 79 M60 60 L26 79" stroke="#FFF8EA" stroke-width="4"/><circle cx="49" cy="49" r="6" fill="#D95C4F"/><circle cx="70" cy="70" r="6" fill="#D95C4F"/>',
                direction:'<circle cx="60" cy="60" r="40" fill="#E8F4F8" stroke="#33305A" stroke-width="5"/><path d="M60 20 L73 60 L60 100 L47 60Z" fill="#FF6B6B" stroke="#33305A" stroke-width="4"/><text x="60" y="18" text-anchor="middle" font-size="15" font-weight="900">N</text>',
                animal:'<circle cx="60" cy="62" r="28" fill="#F2A65A" stroke="#33305A" stroke-width="5"/><circle cx="38" cy="38" r="13" fill="#F2A65A" stroke="#33305A" stroke-width="4"/><circle cx="82" cy="38" r="13" fill="#F2A65A" stroke="#33305A" stroke-width="4"/>'+face(),
                orchestra:'<circle cx="60" cy="60" r="38" fill="#FFF8EA" stroke="#33305A" stroke-width="5"/><path d="M48 75 V38 Q48 30 58 30 H88" fill="none" stroke="#33305A" stroke-width="7"/><circle cx="42" cy="78" r="10" fill="#58C9E8"/><circle cx="72" cy="78" r="10" fill="#FF8FB1"/><path d="M88 30 V48" stroke="#33305A" stroke-width="7"/>',
                alphabet:'<rect x="18" y="30" width="84" height="60" rx="14" fill="#FFD34D" stroke="#33305A" stroke-width="5"/><text x="60" y="72" text-anchor="middle" font-size="38" font-weight="900" fill="#33305A">ABC</text>',
                count:'<text x="60" y="78" text-anchor="middle" font-size="58" font-weight="900" fill="#58C9E8">123</text>',
                memory:'<path d="M28 30 H92 V90 H28Z" fill="#58C9E8" stroke="#33305A" stroke-width="5"/><circle cx="47" cy="52" r="8" fill="#E8483F"/><circle cx="73" cy="52" r="8" fill="#FFD34D"/><circle cx="47" cy="74" r="8" fill="#69B85B"/><circle cx="73" cy="74" r="8" fill="#FF8FB1"/>',
                order:'<path d="M25 30 H95 M25 60 H95 M25 90 H95" stroke="#33305A" stroke-width="8"/><circle cx="37" cy="30" r="10" fill="#58C9E8"/><circle cx="60" cy="60" r="10" fill="#FFD34D"/><circle cx="83" cy="90" r="10" fill="#FF6B6B"/>',
                bubbles:'<circle cx="38" cy="67" r="22" fill="#58C9E8" fill-opacity=".85" stroke="#33305A" stroke-width="4"/><circle cx="78" cy="47" r="27" fill="#FF8FB1" fill-opacity=".85" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="35" r="10" fill="#FFD34D" fill-opacity=".9" stroke="#33305A" stroke-width="3"/>',
                sudoku:'<rect x="18" y="18" width="84" height="84" fill="#FFF8EA" stroke="#33305A" stroke-width="5"/><path d="M46 18V102M74 18V102M18 46H102M18 74H102" stroke="#33305A" stroke-width="4"/><text x="32" y="42" font-size="17">1</text><text x="60" y="70" font-size="17">4</text><text x="78" y="94" font-size="17">9</text>',
                chess:'<path d="M36 92 H84 M43 92 L48 67 H72 L77 92 M50 60 V45 H70 V60 M43 45 H77" fill="#33305A" stroke="#33305A" stroke-width="5"/><path d="M43 45 L50 33 L57 45 L64 33 L71 45" fill="#FFF8EA" stroke="#33305A" stroke-width="5"/>'
            };
            return wrap(B[type] || B['alphabet'], label || type);
        };
        const activityTokens = {
            fw_math_factory:'bakery',fw_letter_catcher:'letter',fw_shape_builder:'tangram',fw_spot_difference:'search',fw_color_detective:'palette',fw_world_explorer_2:'globe',fw_water_cycle:'watercycle',fw_royal_checkers:'checkers',
            fw_math_bakery:'bakery',fw_number_train:'train',fw_equation_builder:'equation',fw_logic_locks:'lock',fw_word_detective:'detective',fw_sentence_builder:'note',fw_sound_letter:'letter',fw_energy_lab:'energy',fw_eco_builder:'eco',fw_science_sorter:'flask',fw_map_explorer:'map',fw_culture_quest:'culture',
            fw_pipe_flow:'pipe',fw_shadow_match:'shadow',fw_tangram_studio:'tangram',fw_pixel_artist:'pixel',fw_rhythm_memory:'rhythm',fw_traffic_controller:'traffic',fw_bridge_builder:'bridge',fw_magnet_lab:'magnet',fw_waterworks:'faucet',fw_space_landing:'rocket',fw_roman_numbers:'roman',fw_connect_four:'connect',
            fw_color_mixer:'palette',fw_animal_habitat:'habitat',fw_food_chain:'foodchain',fw_solar_system:'solar',fw_clock_workshop:'clock',fw_money_match:'coin',fw_fraction_pizza:'pizza',fw_measure_lab:'ruler',fw_direction_navigator:'direction',fw_find_intruder:'search',fw_animal_facts:'animal',fw_pattern_orchestra:'orchestra',
            count:'count',math:'equation',letters:'alphabet',odd:'detective',pattern:'tangram',colors:'palette',order:'order',memory:'memory',bubbles:'bubbles',sudoku:'sudoku',chess:'chess'
        };
        const activityPicture = (id,label) => {
            const token = activityTokens[id];
            if (token && ['bakery','letter','tangram','globe','watercycle','checkers','train','equation','lock','detective','note','energy','eco','map','culture','pipe','shadow','pixel','rhythm','traffic','bridge','magnet','faucet','roman','connect','habitat','foodchain','solar','clock','pizza','direction','animal','orchestra','alphabet','count','memory','order','bubbles','sudoku','chess'].includes(token)) return special(token,label);
            return picture(token || id,label);
        };

        const picture = (token,label) => {
            const k=key(token);
            let body;
            const animals=['rabbit','cat','dog','bear','mouse','fox','owl','lion','wolf','horse','camel','sheep','cow','goat','frog','penguin','fish','whale','dolphin','seal','bird','eagle','duck','grasshopper','bug','butterfly','giraffe','elephant','monkey','zebra'];
            const shapes=['triangle','square','circle','diamond','star','heart'];
            const instruments=['drum','trumpet','guitar','violin','piano'];
            if(animals.includes(k)) return animal(k,label||token);
            if(shapes.includes(k)) return shape(k,label||token);
            if(instruments.includes(k)) return instrument(k,label||token);
            const objectKey = k==='rose'?'rose':k;
            const objectBody = {
                apple:'apple',pear:'pear',orangeFruit:'orangeFruit',lemon:'lemon',banana:'banana',strawberry:'strawberry',
                grapes:'grapes',watermelon:'watermelon',pizza:'pizza',carrot:'carrot',tree:'tree',flower:'flower',rose:'rose',
                plant:'plant',wheat:'wheat',sun:'sun',moon:'moon',cloud:'cloud',balloon:'balloon',car:'car',bus:'bus',
                bike:'bike',plane:'plane',rocket:'rocket',boat:'boat',book:'book',pencil:'pencil',phone:'phone',
                envelope:'envelope',coin:'coin',cart:'cart',ruler:'ruler',compass:'compass',search:'search',flask:'flask',
                palette:'palette',planet:'planet',person:'person',paw:'paw',water:'water',house:'house',door:'door',cactus:'cactus',question:'question',red:'red',yellow:'yellow',
                blue:'blue',green:'green',purple:'purple',orange:'orange',heart:'heart',star:'star',ball:'ball'
            }[objectKey];
            if(objectBody) {
                const bodies = objectBody==='star' ? shape('star',label||token) : object(objectBody,label||token);
                return bodies;
            }
            return wrap('<rect x="22" y="22" width="76" height="76" rx="20" fill="#E8EEF5"/><path d="M42 70 Q60 48 78 70" fill="none" stroke="#7A8798" stroke-width="6"/>'+eye(60,52), label||token);
        };
        const css = '<style>.fw-picture-svg{display:block;width:82px;height:82px;max-width:100%;margin:auto}.g4b .fw-picture-svg{width:64px;height:64px}.qopt .fw-picture-svg{width:62px;height:62px}.fw-picture-svg+span{display:block}</style>';
        return { picture, activityPicture, css };
    })();


    return {
        progression,
        sounds,
        registry,
        ui,
        CATEGORIES,
        // Keep the installed raster artwork API (including .fallback) public.
        // Without this merge, the engine's legacy art object replaces it and
        // activities that call FunWorld.art.fallback() render an empty game.
        art: Object.assign({}, art, rasterArtBridge || {}, { picture: rasterArtBridge && rasterArtBridge.picture ? rasterArtBridge.picture : art.picture, fallback: rasterArtBridge && rasterArtBridge.fallback ? rasterArtBridge.fallback : art.fallback, activityPicture: art.activityPicture, css: art.css }),
        init: initEngineIntegration
    };
})();
