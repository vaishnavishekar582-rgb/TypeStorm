(function (global) {
    'use strict';

    const SETTINGS_KEY = 'typestorm_sound_settings';
    const LEGACY_MUTE_KEY = 'typestorm_muted';

    let audioCtx = null;
    let engineOsc = null;
    let engineFilter = null;
    let engineGain = null;

    let settings = {
        master: true,
        countdown: true,
        typing: true,
        engine: true,
        finish: true
    };

    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            settings = { ...settings, ...parsed };
        } else if (localStorage.getItem(LEGACY_MUTE_KEY) === 'true') {
            settings.master = false;
        }
    } catch (e) {}

    function saveSettings() {
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
            localStorage.setItem(LEGACY_MUTE_KEY, String(!settings.master));
        } catch (e) {}
    }

    function ensureContext() {
        if (!settings.master) return null;
        if (!audioCtx) {
            const Ctx = global.AudioContext || global.webkitAudioContext;
            if (!Ctx) return null;
            audioCtx = new Ctx();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    }

    function playTone(freq, durationSec, type = 'sine', gainAmount = 0.08, delaySec = 0) {
        const ctx = ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime + delaySec;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainAmount, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + durationSec + 0.02);
    }

    function playCountdownTick(step) {
        if (!settings.master || !settings.countdown) return;
        if (step === 'go') {
            playTone(784, 0.22, 'triangle', 0.14, 0);
            playTone(1046.5, 0.34, 'triangle', 0.14, 0.08);
        } else {
            playTone(440, 0.16, 'sine', 0.10, 0);
        }
    }

    function playKeystroke(isCorrect) {
        if (!settings.master || !settings.typing) return;
        if (isCorrect) {
            playTone(680, 0.045, 'triangle', 0.032, 0);
        } else {
            playTone(210, 0.08, 'sawtooth', 0.042, 0);
        }
    }

    function playRaceComplete() {
        if (!settings.master || !settings.finish) return;
        playTone(523.25, 0.16, 'triangle', 0.11, 0);
        playTone(659.25, 0.16, 'triangle', 0.11, 0.12);
        playTone(783.99, 0.18, 'triangle', 0.12, 0.24);
        playTone(1046.5, 0.38, 'triangle', 0.14, 0.38);
    }

    function playAchievementUnlock() {
        if (!settings.master || !settings.finish) return;
        playTone(880, 0.14, 'sine', 0.10, 0.12);
        playTone(1174.66, 0.14, 'sine', 0.10, 0.24);
        playTone(1318.51, 0.28, 'triangle', 0.12, 0.36);
    }

    function startEngine() {
        if (!settings.master || !settings.engine || engineOsc) return;
        const ctx = ensureContext();
        if (!ctx) return;

        try {
            engineOsc = ctx.createOscillator();
            engineFilter = ctx.createBiquadFilter();
            engineGain = ctx.createGain();

            engineOsc.type = 'sawtooth';
            engineOsc.frequency.setValueAtTime(68, ctx.currentTime);

            engineFilter.type = 'lowpass';
            engineFilter.frequency.setValueAtTime(220, ctx.currentTime);

            engineGain.gain.setValueAtTime(0.0001, ctx.currentTime);
            engineGain.gain.exponentialRampToValueAtTime(0.022, ctx.currentTime + 0.2);

            engineOsc.connect(engineFilter);
            engineFilter.connect(engineGain);
            engineGain.connect(ctx.destination);
            engineOsc.start();
        } catch (e) {
            stopEngine();
        }
    }

    function updateEngineRpm(wpm) {
        if (!settings.master || !settings.engine || !engineOsc || !audioCtx) return;
        const clamped = Math.max(0, Math.min(140, Number(wpm) || 0));
        const targetFreq = 68 + clamped * 1.15;
        const targetCutoff = 220 + clamped * 5.2;
        const now = audioCtx.currentTime;
        engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.12);
        engineFilter.frequency.setTargetAtTime(targetCutoff, now, 0.12);
    }

    function stopEngine() {
        if (engineOsc) {
            try {
                if (engineGain && audioCtx) {
                    engineGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.05);
                }
                engineOsc.stop(audioCtx ? audioCtx.currentTime + 0.08 : 0);
            } catch (e) {}
        }
        engineOsc = null;
        engineFilter = null;
        engineGain = null;
    }

    function isMuted() {
        return !settings.master;
    }

    function setMuted(nextMuted) {
        settings.master = !Boolean(nextMuted);
        if (!settings.master) {
            stopEngine();
        }
        saveSettings();
        return !settings.master;
    }

    function toggleMute() {
        return setMuted(settings.master);
    }

    function getSettings() {
        return { ...settings };
    }

    function updateSettings(partial) {
        settings = { ...settings, ...partial };
        if (!settings.master || !settings.engine) {
            stopEngine();
        }
        saveSettings();
        return { ...settings };
    }

    global.TypeStormAudio = {
        playCountdownTick,
        playKeystroke,
        playRaceComplete,
        playAchievementUnlock,
        startEngine,
        updateEngineRpm,
        stopEngine,
        isMuted,
        setMuted,
        toggleMute,
        getSettings,
        updateSettings
    };
})(window);
