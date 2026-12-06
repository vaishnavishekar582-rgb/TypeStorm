(function (global) {
    'use strict';

    const STORAGE_KEY = 'typestorm_muted';
    let audioCtx = null;
    let muted = false;

    let engineOsc = null;
    let engineFilter = null;
    let engineGain = null;

    try {
        muted = localStorage.getItem(STORAGE_KEY) === 'true';
    } catch (e) {
        muted = false;
    }

    function ensureContext() {
        if (muted) return null;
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
        if (step === 'go') {
            playTone(784, 0.22, 'triangle', 0.14, 0);
            playTone(1046.5, 0.34, 'triangle', 0.14, 0.08);
        } else {
            playTone(440, 0.16, 'sine', 0.10, 0);
        }
    }

    function playKeystroke(isCorrect) {
        if (isCorrect) {
            playTone(680, 0.045, 'triangle', 0.032, 0);
        } else {
            playTone(210, 0.08, 'sawtooth', 0.042, 0);
        }
    }

    function playRaceComplete() {
        playTone(523.25, 0.16, 'triangle', 0.11, 0);
        playTone(659.25, 0.16, 'triangle', 0.11, 0.12);
        playTone(783.99, 0.18, 'triangle', 0.12, 0.24);
        playTone(1046.5, 0.38, 'triangle', 0.14, 0.38);
    }

    function playAchievementUnlock() {
        playTone(880, 0.14, 'sine', 0.10, 0.12);
        playTone(1174.66, 0.14, 'sine', 0.10, 0.24);
        playTone(1318.51, 0.28, 'triangle', 0.12, 0.36);
    }

    function startEngine() {
        if (muted || engineOsc) return;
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
        if (muted || !engineOsc || !audioCtx) return;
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
        return muted;
    }

    function setMuted(nextMuted) {
        muted = Boolean(nextMuted);
        if (muted) {
            stopEngine();
        }
        try {
            localStorage.setItem(STORAGE_KEY, String(muted));
        } catch (e) {}
        return muted;
    }

    function toggleMute() {
        return setMuted(!muted);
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
        toggleMute
    };
})(window);
