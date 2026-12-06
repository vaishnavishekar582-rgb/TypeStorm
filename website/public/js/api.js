(function (global) {
    'use strict';

    const LB_KEY = 'typestorm_static_leaderboard_v1';
    const PROFILES_KEY = 'typestorm_static_profiles_v1';

    const ACHIEVEMENTS_CATALOG = [
        { id: 'speed_master', title: 'Speed Master', description: 'Reach 60 WPM or higher in a completed race.', requirement: '60+ WPM', icon: '⚡' },
        { id: 'accuracy_champion', title: 'Accuracy Champion', description: 'Achieve 100% accuracy on at least 15 typed characters.', requirement: '100% Accuracy', icon: '🎯' },
        { id: 'streak_starter', title: 'Streak Starter', description: 'Complete 3 qualifying races consecutively (90%+ accuracy).', requirement: '3-Race Streak', icon: '🔥' },
        { id: 'consistency_king', title: 'Consistency King', description: 'Complete 5 qualifying races consecutively (90%+ accuracy).', requirement: '5-Race Streak', icon: '👑' },
        { id: 'typing_legend', title: 'Typing Legend', description: 'Reach a personal best milestone of 85 WPM or higher.', requirement: '85+ Best WPM', icon: '🚀' },
        { id: 'racing_champion', title: 'Racing Champion', description: 'Reach the #1 position on the TypeStorm Championship leaderboard.', requirement: 'Rank #1', icon: '🏆' }
    ];

    const TROPHIES_CATALOG = [
        { id: 'first_lap', title: 'Rookie Cup', description: 'Complete your very first TypeStorm race.', requirement: '1 Completed Race', tier: 'bronze' },
        { id: 'free_endurance', title: 'Endurance Cup', description: 'Complete a Free Practice session typing 100+ characters.', requirement: 'Free Practice (100+ chars)', tier: 'silver' },
        { id: 'daily_victor', title: 'Daily Sprint Trophy', description: 'Beat the Daily Racing Challenge target.', requirement: 'Complete Daily Challenge', tier: 'gold' },
        { id: 'garage_master', title: 'All-Terrain Driver', description: 'Complete races with at least 3 different racing vehicles.', requirement: 'Race 3+ Vehicles', tier: 'silver' },
        { id: 'hardcore_racer', title: 'Apex Master Cup', description: 'Complete a Hard difficulty race with 90%+ accuracy.', requirement: 'Hard Mode (90%+ Acc)', tier: 'gold' },
        { id: 'podium_legend', title: 'Grand Prix Gold', description: 'Unlock 4 or more achievements on your profile.', requirement: '4+ Achievements', tier: 'gold' }
    ];

    function shouldFallbackToLocal(err, res) {
        if (global.location.protocol === 'file:') return true;
        if (res && (res.status === 404 || res.status === 405)) return true;
        if (err && !res) return true;
        return false;
    }

    function readLocalJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function writeLocalJson(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {}
    }

    function sortEntries(entries) {
        return [...entries].sort((a, b) => {
            if (b.wpm !== a.wpm) return b.wpm - a.wpm;
            if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
            if (a.timeTaken !== b.timeTaken) return a.timeTaken - b.timeTaken;
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });
    }

    function normKey(name) {
        return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
    }

    function getLocalDailySpec() {
        const today = new Date().toISOString().slice(0, 10);
        let hash = 0;
        for (let i = 0; i < today.length; i++) hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
        const vehicles = ['supercar', 'speedboat', 'motorcycle', 'formula', 'aircraft', 'spaceship'];
        const diffs = ['medium', 'hard'];
        const durs = [60, 90];
        const difficulty = diffs[(hash >> 3) % diffs.length];
        return {
            dateKey: today,
            title: `Daily Circuit • ${today}`,
            vehicleId: vehicles[hash % vehicles.length],
            contentType: 'paragraph',
            difficulty,
            mode: 'timed',
            duration: durs[(hash >> 5) % durs.length],
            targetWpm: difficulty === 'hard' ? 45 + (hash % 16) : 50 + (hash % 18),
            targetAccuracy: 92,
            seed: hash
        };
    }

    function formatLocalProfile(raw) {
        if (!raw) return null;
        const totalRaces = Number(raw.totalRaces) || 0;
        const avgAccuracy = totalRaces > 0 ? Math.round(((Number(raw.totalAccuracySum) || 0) / totalRaces) * 10) / 10 : 0;
        const achMap = new Map((raw.achievements || []).map((a) => [a.id, a]));
        const trMap = new Map((raw.trophies || []).map((t) => [t.id, t]));
        return {
            playerName: raw.playerName,
            currentStreak: Number(raw.currentStreak) || 0,
            bestStreak: Number(raw.bestStreak) || 0,
            personalBestWpm: Number(raw.personalBestWpm) || 0,
            averageAccuracy: avgAccuracy,
            totalRaces,
            totalAchievements: achMap.size,
            totalTrophies: trMap.size,
            vehiclesUsed: raw.vehiclesUsed || [],
            dailyChallengesCompleted: raw.dailyChallengesCompleted || [],
            achievements: ACHIEVEMENTS_CATALOG.map((b) => ({ ...b, unlocked: achMap.has(b.id), unlockedAt: achMap.get(b.id)?.unlockedAt || null })),
            trophies: TROPHIES_CATALOG.map((t) => ({ ...t, unlocked: trMap.has(t.id), unlockedAt: trMap.get(t.id)?.unlockedAt || null })),
            history: raw.history || []
        };
    }

    async function fetchLeaderboard() {
        let res = null;
        try {
            res = await fetch('api/leaderboard', { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                return { entries: Array.isArray(data.entries) ? data.entries : [] };
            }
            if (!shouldFallbackToLocal(null, res)) throw new Error('Server returned HTTP ' + res.status);
        } catch (err) {
            if (!shouldFallbackToLocal(err, res)) throw err;
        }
        return { entries: sortEntries(readLocalJson(LB_KEY, [])) };
    }

    async function fetchDailyChallenge(playerName) {
        let res = null;
        const url = playerName ? `api/daily-challenge?playerName=${encodeURIComponent(playerName)}` : 'api/daily-challenge';
        try {
            res = await fetch(url, { cache: 'no-store' });
            if (res.ok) return res.json();
            if (!shouldFallbackToLocal(null, res)) throw new Error('Failed to load Daily Challenge.');
        } catch (err) {
            if (!shouldFallbackToLocal(err, res)) throw err;
        }
        const challenge = getLocalDailySpec();
        const profiles = readLocalJson(PROFILES_KEY, {});
        const prof = profiles[normKey(playerName)];
        const completedToday = Boolean(prof && (prof.dailyChallengesCompleted || []).includes(challenge.dateKey));
        return { challenge, completedToday };
    }

    async function fetchProfile(playerName) {
        const clean = String(playerName || '').trim();
        if (!clean) return { exists: false, profile: null, achievementsCatalog: ACHIEVEMENTS_CATALOG, trophiesCatalog: TROPHIES_CATALOG };

        let res = null;
        try {
            res = await fetch(`api/profile?playerName=${encodeURIComponent(clean)}`, { cache: 'no-store' });
            if (res.ok) return res.json();
            if (!shouldFallbackToLocal(null, res)) throw new Error('Failed to load profile.');
        } catch (err) {
            if (!shouldFallbackToLocal(err, res)) throw err;
        }
        const profiles = readLocalJson(PROFILES_KEY, {});
        const found = profiles[normKey(clean)];
        return {
            exists: Boolean(found),
            profile: formatLocalProfile(found),
            achievementsCatalog: ACHIEVEMENTS_CATALOG,
            trophiesCatalog: TROPHIES_CATALOG
        };
    }

    async function resetProfile(playerName) {
        let res = null;
        try {
            res = await fetch(`api/profile?playerName=${encodeURIComponent(playerName)}`, { method: 'DELETE' });
            if (res.ok) return res.json();
            if (!shouldFallbackToLocal(null, res)) {
                const d = await res.json().catch(() => ({}));
                throw new Error(d.error || 'Failed to reset profile.');
            }
        } catch (err) {
            if (!shouldFallbackToLocal(err, res)) throw err;
        }
        const key = normKey(playerName);
        const profiles = readLocalJson(PROFILES_KEY, {});
        delete profiles[key];
        const lb = readLocalJson(LB_KEY, []).filter((e) => normKey(e.playerName) !== key);
        writeLocalJson(PROFILES_KEY, profiles);
        writeLocalJson(LB_KEY, lb);
        return { reset: true, playerName };
    }

    async function fetchAllProfiles() {
        let res = null;
        try {
            res = await fetch('api/profiles', { cache: 'no-store' });
            if (res.ok) return res.json();
            if (!shouldFallbackToLocal(null, res)) throw new Error('Failed to load profiles.');
        } catch (err) {
            if (!shouldFallbackToLocal(err, res)) throw err;
        }
        const profiles = readLocalJson(PROFILES_KEY, {});
        const list = Object.values(profiles)
            .filter((p) => (Number(p.totalRaces) || 0) > 0)
            .map((p) => ({
                playerName: p.playerName,
                currentStreak: Number(p.currentStreak) || 0,
                bestStreak: Number(p.bestStreak) || 0,
                personalBestWpm: Number(p.personalBestWpm) || 0,
                totalRaces: Number(p.totalRaces) || 0,
                totalAchievements: (p.achievements || []).length,
                totalTrophies: (p.trophies || []).length
            }))
            .sort((a, b) => b.personalBestWpm - a.personalBestWpm);
        return { profiles: list, achievementsCatalog: ACHIEVEMENTS_CATALOG, trophiesCatalog: TROPHIES_CATALOG };
    }

    async function loginRacer(playerName) {
        let res = null;
        try {
            res = await fetch('api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ playerName })
            });
            if (res.ok) return res.json();
            if (!shouldFallbackToLocal(null, res)) {
                const d = await res.json().catch(() => ({}));
                throw new Error(d.error || 'Failed to log in racer.');
            }
        } catch (err) {
            if (!shouldFallbackToLocal(err, res)) throw err;
        }

        const clean = String(playerName || '').trim().replace(/\s+/g, ' ').slice(0, 28);
        const key = normKey(clean);
        const profiles = readLocalJson(PROFILES_KEY, {});
        const isNewUser = !profiles[key];
        if (isNewUser) {
            profiles[key] = {
                playerName: clean,
                currentStreak: 0,
                bestStreak: 0,
                personalBestWpm: 0,
                totalAccuracySum: 0,
                totalRaces: 0,
                vehiclesUsed: [],
                dailyChallengesCompleted: [],
                achievements: [],
                trophies: [],
                history: []
            };
            writeLocalJson(LB_KEY, []);
            writeLocalJson(PROFILES_KEY, profiles);
            return { isNewUser: true, leaderboardCleared: true, profile: formatLocalProfile(profiles[key]) };
        }
        return { isNewUser: false, leaderboardCleared: false, profile: formatLocalProfile(profiles[key]) };
    }

    async function submitRaceResult(payload) {
        let res = null;
        try {
            res = await fetch('api/races', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) return res.json();
            if (!shouldFallbackToLocal(null, res)) {
                const d = await res.json().catch(() => ({}));
                throw new Error(d.error || 'Failed to save race result.');
            }
        } catch (err) {
            if (!shouldFallbackToLocal(err, res)) throw err;
        }

        // Static / offline browser localStorage fallback
        const lb = sortEntries(readLocalJson(LB_KEY, []));
        const profiles = readLocalJson(PROFILES_KEY, {});
        const key = normKey(payload.playerName);
        const duplicate = lb.find((e) => e.raceId === payload.raceId);
        if (duplicate) {
            return {
                entry: duplicate,
                rank: lb.findIndex((e) => e.raceId === payload.raceId) + 1,
                isNewPersonalBest: false,
                streakExtended: false,
                streakReset: false,
                dailyChallengeCompleted: false,
                newlyUnlockedAchievements: [],
                newlyUnlockedTrophies: [],
                profile: formatLocalProfile(profiles[key]),
                entries: lb
            };
        }

        let prof = profiles[key] || {
            playerName: payload.playerName,
            currentStreak: 0,
            bestStreak: 0,
            personalBestWpm: 0,
            totalAccuracySum: 0,
            totalRaces: 0,
            vehiclesUsed: [],
            dailyChallengesCompleted: [],
            achievements: [],
            trophies: [],
            history: []
        };
        const prevBest = prof.personalBestWpm || 0;
        const isNewPb = (prof.totalRaces === 0 && payload.wpm > 0) || payload.wpm > prevBest;
        const qualifying = payload.accuracy >= 90 && (payload.typedChars || 0) > 0;
        const hadStreak = prof.currentStreak > 0;

        if (qualifying) {
            prof.currentStreak += 1;
            prof.bestStreak = Math.max(prof.bestStreak, prof.currentStreak);
        } else {
            prof.currentStreak = 0;
        }
        prof.totalRaces += 1;
        prof.totalAccuracySum += payload.accuracy;
        prof.personalBestWpm = Math.max(prof.personalBestWpm, payload.wpm);
        if (!prof.vehiclesUsed.includes(payload.vehicleId)) prof.vehiclesUsed.push(payload.vehicleId);

        let dailyDone = false;
        if (payload.isDailyChallenge && payload.dailyDate) {
            const spec = getLocalDailySpec();
            if (payload.wpm >= spec.targetWpm && payload.accuracy >= spec.targetAccuracy) {
                dailyDone = true;
                if (!prof.dailyChallengesCompleted.includes(payload.dailyDate)) {
                    prof.dailyChallengesCompleted.push(payload.dailyDate);
                }
            }
        }

        const nowIso = new Date().toISOString();
        const entry = { ...payload, id: String(Date.now()), streak: prof.currentStreak, createdAt: nowIso };
        const updatedLb = sortEntries([...lb, entry]);
        const rank = updatedLb.findIndex((e) => e.id === entry.id) + 1;

        const achSet = new Set(prof.achievements.map((a) => a.id));
        const trSet = new Set(prof.trophies.map((t) => t.id));
        const newAch = [];
        const newTr = [];

        const achRules = {
            speed_master: payload.wpm >= 60,
            accuracy_champion: payload.accuracy >= 100 && (payload.typedChars || 0) >= 15,
            streak_starter: prof.bestStreak >= 3,
            consistency_king: prof.bestStreak >= 5,
            typing_legend: prof.personalBestWpm >= 85,
            racing_champion: rank === 1 && payload.wpm > 0
        };
        ACHIEVEMENTS_CATALOG.forEach((b) => {
            if (achRules[b.id] && !achSet.has(b.id)) {
                prof.achievements.push({ id: b.id, unlockedAt: nowIso });
                achSet.add(b.id);
                newAch.push({ ...b, unlocked: true, unlockedAt: nowIso });
            }
        });

        const trRules = {
            first_lap: prof.totalRaces >= 1,
            free_endurance: payload.mode === 'free' && (payload.typedChars || 0) >= 100,
            daily_victor: dailyDone,
            garage_master: prof.vehiclesUsed.length >= 3,
            hardcore_racer: payload.difficulty === 'hard' && payload.accuracy >= 90 && payload.wpm > 0,
            podium_legend: achSet.size >= 4
        };
        TROPHIES_CATALOG.forEach((t) => {
            if (trRules[t.id] && !trSet.has(t.id)) {
                prof.trophies.push({ id: t.id, unlockedAt: nowIso });
                trSet.add(t.id);
                newTr.push({ ...t, unlocked: true, unlockedAt: nowIso });
            }
        });

        prof.history.unshift({ ...entry, streakAfter: prof.currentStreak, qualifying });
        prof.history = prof.history.slice(0, 60);
        profiles[key] = prof;

        writeLocalJson(LB_KEY, updatedLb);
        writeLocalJson(PROFILES_KEY, profiles);

        return {
            entry,
            rank,
            isNewPersonalBest: isNewPb,
            streakExtended: qualifying,
            streakReset: !qualifying && hadStreak,
            dailyChallengeCompleted: dailyDone,
            newlyUnlockedAchievements: newAch,
            newlyUnlockedTrophies: newTr,
            profile: formatLocalProfile(prof),
            entries: updatedLb
        };
    }

    async function exportLeaderboardCsv() {
        try {
            const res = await fetch('api/leaderboard/csv');
            if (res.ok) {
                const blob = await res.blob();
                triggerBlobDownload(blob, 'typestorm-leaderboard.csv');
                return;
            }
        } catch (e) {}

        const { entries } = await fetchLeaderboard();
        const escapeCell = (v) => {
            const s = String(v ?? '');
            return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        };
        const header = ['Rank', 'Player Name', 'Vehicle', 'Mode', 'Difficulty', 'WPM', 'Accuracy (%)', 'Time Taken (s)', 'Streak', 'Date'];
        const rows = entries.map((e, i) => [
            i + 1,
            e.playerName,
            e.vehicleId,
            e.mode || 'timed',
            e.difficulty || 'medium',
            e.wpm,
            Number(e.accuracy).toFixed(1),
            e.timeTaken,
            Number(e.streak) || 0,
            e.createdAt || ''
        ]);
        const csv = [header, ...rows].map((r) => r.map(escapeCell).join(',')).join('\r\n') + '\r\n';
        triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'typestorm-leaderboard.csv');
    }

    function triggerBlobDownload(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    async function resetAllParticipants() {
        let res = null;
        try {
            res = await fetch('api/reset-all', { method: 'DELETE' });
            if (res.ok) {
                writeLocalJson(LB_KEY, []);
                writeLocalJson(PROFILES_KEY, {});
                return res.json();
            }
            if (!shouldFallbackToLocal(null, res)) {
                const d = await res.json().catch(() => ({}));
                throw new Error(d.error || 'Failed to delete all participant data.');
            }
        } catch (err) {
            if (!shouldFallbackToLocal(err, res)) throw err;
        }
        writeLocalJson(LB_KEY, []);
        writeLocalJson(PROFILES_KEY, {});
        return { resetAll: true };
    }

    global.TypeStormApi = {
        fetchLeaderboard,
        fetchDailyChallenge,
        fetchProfile,
        resetProfile,
        resetAllParticipants,
        fetchAllProfiles,
        loginRacer,
        submitRaceResult,
        exportLeaderboardCsv
    };
})(window);
