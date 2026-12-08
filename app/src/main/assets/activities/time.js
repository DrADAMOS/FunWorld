/**
 * FunWorld Time Module
 * - Clock Master (Analog & Digital clock setting)
 */

'use strict';

(function () {
    const ClockMaster = {
        id: 'clock-master',
        title: 'سيد الوقت',
        category: 'time',
        categoryTitle: 'وقت',
        icon: '⏰',
        col: '#FF6B6B',
        description: 'اضبط الساعة لمطابقة جدول انطلاق قطار المسافرين',
        educationalObjective: 'قراءة الساعة العقربية والرقيمة وحساب الوقت',
        maxLevels: 8,
        currentLevel: 1,
        targetHour: 3,
        targetMinute: 0,
        currentHour: 12,
        currentMinute: 0,
        timeoutId: null,
        sessionToken: 0,

        startLevel: function (level, container) {
            this.stop();
            this.sessionToken += 1;
            this.currentLevel = level;
            this.ageDifficulty = window.FunWorldAge ? window.FunWorldAge.difficulty(this.id, level) : null;
            this.challengeLevel = this.ageDifficulty && this.ageDifficulty.challengeLevel ||
                (window.FunWorldAge && window.FunWorldAge.challengeLevel ? window.FunWorldAge.challengeLevel(this.id, level) : level);
            this.completed = false;
            this.currentHour = 12;
            this.currentMinute = 0;

            this.targetHour = Math.floor(Math.random() * 12) + 1;
            const tier = Math.max(1, Math.min(8, this.challengeLevel));
            if (this.ageDifficulty && this.ageDifficulty.timeGranularity === 'hour-half-hour') {
                this.targetMinute = tier === 1 ? 0 : (Math.random() < 0.5 ? 0 : 30);
            } else if (this.ageDifficulty && this.ageDifficulty.timeGranularity === '5-minutes') {
                this.targetMinute = Math.floor(Math.random() * 12) * 5;
            } else if (this.ageDifficulty && this.ageDifficulty.timeGranularity === 'minute') {
                this.targetMinute = Math.floor(Math.random() * 60);
            } else if (tier === 1) this.targetMinute = 0;
            else if (tier === 2) this.targetMinute = Math.random() < 0.5 ? 0 : 30;
            else this.targetMinute = [0, 15, 30, 45][Math.floor(Math.random() * 4)];
            const gran = this.ageDifficulty && this.ageDifficulty.timeGranularity;
            this.minuteStep = gran === 'minute' ? 1 : gran === '5-minutes' ? 5 : gran === 'hour-half-hour' ? 30 : 15;
            const profile = this.ageDifficulty && this.ageDifficulty.profile;
            this.elapsedMinutes = profile === 'teen' && tier >= 6 ? 17 + Math.floor(Math.random() * 151) :
                profile === 'school' && tier >= 5 ? (3 + Math.floor(Math.random() * 16)) * 5 : 0;
            const departure = ((this.targetHour % 12) * 60 + this.targetMinute - this.elapsedMinutes + 720) % 720;
            this.departureHour = Math.floor(departure / 60) || 12;
            this.departureMinute = departure % 60;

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
            const hour = this.elapsedMinutes ? this.departureHour : this.targetHour;
            const minute = this.elapsedMinutes ? this.departureMinute : this.targetMinute;
            const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

            container.innerHTML = `
                <style>
                    .clk-card {
                        background: #FFF6E5;
                        border: 4px solid #33305A;
                        border-radius: 22px;
                        padding: 12px;
                        text-align: center;
                        margin-bottom: 18px;
                        box-shadow: 0 6px 0 #33305A;
                        color: #33305A;
                    }
                    .clk-face {
                        width: 200px;
                        height: 200px;
                        border: 6px solid #33305A;
                        border-radius: 50%;
                        margin: 0 auto 18px;
                        position: relative;
                        background: #ffffff;
                        box-shadow: 0 6px 0 #33305A;
                    }
                    .clk-hand {
                        position: absolute;
                        bottom: 50%;
                        left: 50%;
                        transform-origin: bottom center;
                        border-radius: 4px;
                        transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .clk-hand-hour {
                        width: 6px;
                        height: 44px;
                        background: #33305A;
                        z-index: 2;
                    }
                    .clk-hand-minute {
                        width: 4px;
                        height: 64px;
                        background: #FF6B6B;
                        z-index: 1;
                    }
                    .clk-center {
                        width: 12px;
                        height: 12px;
                        background: #FFD34D;
                        border: 3px solid #33305A;
                        border-radius: 50%;
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        z-index: 3;
                    }
                    .clk-controls {
                        display: flex;
                        justify-content: center;
                        gap: 10px;
                        flex-wrap: wrap;
                    }
                </style>
                <div class="clk-card">
                    <div style="font-size:15px;font-weight:700;">موعد انطلاق القطار 🚂</div>
                    <div style="font-size:34px;font-weight:900;color:#E8483F;">${timeStr}</div>
                    ${this.elapsedMinutes ? `<div style="font-size:18px;font-weight:700;">تستغرق الرحلة ${this.elapsedMinutes} دقيقة. اضبط وقت الوصول (ساعة 12 ساعة).</div>` : ''}
                </div>
                <div class="clk-face">
                    <div class="clk-center"></div>
                    <div class="clk-hand clk-hand-hour" id="clk-h-hand"></div>
                    <div class="clk-hand clk-hand-minute" id="clk-m-hand"></div>
                </div>
                <div class="clk-controls">
                    <button class="g2-btn" id="clk-add-h">+1 ساعة</button>
                    <button class="g2-btn" id="clk-add-m">+15 دقيقة</button>
                    ${this.minuteStep === 1 ? '<button class="g2-btn" id="clk-add-fast">+5 دقائق</button>' : ''}
                    <button class="g2-btn active" id="clk-check-btn">تأكيد الوقت ⏱️</button>
                </div>
            `;

            this.updateClockHands();

            const hBtn = document.getElementById('clk-add-h');
            const mBtn = document.getElementById('clk-add-m');
            const cBtn = document.getElementById('clk-check-btn');

            if (hBtn) hBtn.onclick = () => {
                if (this.completed) return;
                this.currentHour = (this.currentHour % 12) + 1;
                FunWorld.sounds.tap();
                this.updateClockHands();
            };

            if (mBtn) {
                const minuteStep = this.minuteStep;
                const label = minuteStep === 1 ? '+1 دقيقة' : minuteStep === 5 ? '+5 دقائق' : minuteStep === 30 ? '+30 دقيقة' : '+15 دقيقة';
                mBtn.textContent = (window.FunWorldI18n && FunWorldI18n.translateText)
                    ? FunWorldI18n.translateText(label) : label;
                mBtn.onclick = () => {
                    if (this.completed) return;
                    this.currentMinute = (this.currentMinute + minuteStep) % 60;
                    FunWorld.sounds.tap();
                    this.updateClockHands();
                };
            }
            const fastBtn = document.getElementById('clk-add-fast');
            if (fastBtn && this.minuteStep === 1) fastBtn.onclick = () => {
                if (this.completed) return;
                this.currentMinute = (this.currentMinute + 5) % 60;
                FunWorld.sounds.tap();
                this.updateClockHands();
            };

            if (cBtn) cBtn.onclick = () => {
                if (this.completed) return;
                if (this.currentHour === this.targetHour && this.currentMinute === this.targetMinute) {
                    this.completed = true;
                    FunWorld.sounds.correct();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(true);
                    const token = this.sessionToken;
                    this.timeoutId = setTimeout(() => {
                        if (token !== this.sessionToken) return;
                        FunWorld.ui.showVictoryModal(this.id, this.currentLevel, 3, 'ضُبطت الساعة وانطلق القطار في موعده!');
                    }, 400);
                } else {
                    FunWorld.sounds.wrong();if(FunWorld.ui&&FunWorld.ui.recordAnswer)FunWorld.ui.recordAnswer(false);
                    if (typeof say === 'function') say('تأكد من عقارب الساعة وحاول مجدداً!');
                }
            };
        },

        updateClockHands: function () {
            const hDeg = (this.currentHour % 12) * 30 + (this.currentMinute / 60) * 30;
            const mDeg = this.currentMinute * 6;

            const hHand = document.getElementById('clk-h-hand');
            const mHand = document.getElementById('clk-m-hand');

            if (hHand) hHand.style.transform = `translateX(-50%) rotate(${hDeg}deg)`;
            if (mHand) mHand.style.transform = `translateX(-50%) rotate(${mDeg}deg)`;
        },

        provideHint: function () {
            this.currentHour = this.targetHour;
            this.currentMinute = this.targetMinute;
            this.updateClockHands();
            if (typeof say === 'function') say('تم ضبط العقارب لك للتلميح!');
        }
    };

    FunWorld.registry.register(ClockMaster);
})();
