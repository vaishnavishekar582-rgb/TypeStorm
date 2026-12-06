const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');
const PROFILES_FILE = path.join(DATA_DIR, 'profiles.json');

const VALID_VEHICLES = new Set([
    'supercar',
    'speedboat',
    'motorcycle',
    'formula',
    'aircraft',
    'spaceship'
]);
const VALID_COLORS = new Set(['default', 'cyan', 'orange', 'crimson', 'purple', 'yellow', 'emerald']);
const VALID_CONTENT_TYPES = new Set(['sentence', 'paragraph', 'random']);
const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);
const VALID_MODES = new Set(['timed', 'free']);
const VALID_TIMED_DURATIONS = new Set([30, 60, 90, 120]);

const ACHIEVEMENTS_CATALOG = [
    {
        id: 'speed_master',
        title: 'Speed Master',
        description: 'Reach 60 WPM or higher in a completed race.',
        requirement: '60+ WPM',
        icon: '⚡'
    },
    {
        id: 'accuracy_champion',
        title: 'Accuracy Champion',
        description: 'Achieve 100% accuracy on at least 15 typed characters.',
        requirement: '100% Accuracy',
        icon: '🎯'
    },
    {
        id: 'streak_starter',
        title: 'Streak Starter',
        description: 'Complete 3 qualifying races consecutively (90%+ accuracy).',
        requirement: '3-Race Streak',
        icon: '🔥'
    },
    {
        id: 'consistency_king',
        title: 'Consistency King',
        description: 'Complete 5 qualifying races consecutively (90%+ accuracy).',
        requirement: '5-Race Streak',
        icon: '👑'
    },
    {
        id: 'typing_legend',
        title: 'Typing Legend',
        description: 'Reach a personal best milestone of 85 WPM or higher.',
        requirement: '85+ Best WPM',
        icon: '🚀'
    },
    {
        id: 'racing_champion',
        title: 'Racing Champion',
        description: 'Reach the #1 position on the TypeStorm Championship leaderboard.',
        requirement: 'Rank #1',
        icon: '🏆'
    }
];

const TROPHIES_CATALOG = [
    {
        id: 'first_lap',
        title: 'Rookie Cup',
        description: 'Complete your very first TypeStorm race.',
        requirement: '1 Completed Race',
        tier: 'bronze'
    },
    {
        id: 'free_endurance',
        title: 'Endurance Cup',
        description: 'Complete a Free Practice session typing 100+ characters.',
        requirement: 'Free Practice (100+ chars)',
        tier: 'silver'
    },
    {
        id: 'daily_victor',
        title: 'Daily Sprint Trophy',
        description: 'Beat the Daily Racing Challenge target.',
        requirement: 'Complete Daily Challenge',
        tier: 'gold'
    },
    {
        id: 'garage_master',
        title: 'All-Terrain Driver',
        description: 'Complete races with at least 3 different racing vehicles.',
        requirement: 'Race 3+ Vehicles',
        tier: 'silver'
    },
    {
        id: 'hardcore_racer',
        title: 'Apex Master Cup',
        description: 'Complete a Hard difficulty race with 90%+ accuracy.',
        requirement: 'Hard Mode (90%+ Acc)',
        tier: 'gold'
    },
    {
        id: 'podium_legend',
        title: 'Grand Prix Gold',
        description: 'Unlock 4 or more achievements on your profile.',
        requirement: '4+ Achievements',
        tier: 'gold'
    }
];

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon'
};

function ensureStorageReady() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(LEADERBOARD_FILE)) {
        fs.writeFileSync(LEADERBOARD_FILE, '[]\n', 'utf8');
    }
    if (!fs.existsSync(PROFILES_FILE)) {
        fs.writeFileSync(PROFILES_FILE, '{}\n', 'utf8');
    }
}

function readJsonFile(filePath, fallback) {
    ensureStorageReady();
    try {
        const raw = fs.readFileSync(filePath, 'utf8');
        const parsed = JSON.parse(raw);
        return parsed ?? fallback;
    } catch (err) {
        console.error(`Failed to read ${filePath}:`, err);
        return fallback;
    }
}

function writeJsonAtomic(filePath, data) {
    ensureStorageReady();
    const tmpFile = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2) + '\n', 'utf8');
    fs.renameSync(tmpFile, filePath);
}

function sortLeaderboard(entries) {
    return [...entries].sort((a, b) => {
        if (b.wpm !== a.wpm) return b.wpm - a.wpm;
        if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
        if (a.timeTaken !== b.timeTaken) return a.timeTaken - b.timeTaken;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
}

function readLeaderboard() {
    const data = readJsonFile(LEADERBOARD_FILE, []);
    return Array.isArray(data) ? sortLeaderboard(data) : [];
}

function readProfiles() {
    const data = readJsonFile(PROFILES_FILE, {});
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

function sanitizePlayerName(name) {
    if (typeof name !== 'string') return '';
    return name.trim().replace(/\s+/g, ' ').slice(0, 28);
}

function normalizeKey(name) {
    return sanitizePlayerName(name).toLowerCase();
}

function getDailyChallengeForDate(dateStr) {
    const today = dateStr || new Date().toISOString().slice(0, 10);
    let hash = 0;
    for (let i = 0; i < today.length; i++) {
        hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
    }
    const vehicleList = Array.from(VALID_VEHICLES);
    const diffList = ['medium', 'hard'];
    const durationList = [60, 90];

    const vehicleId = vehicleList[hash % vehicleList.length];
    const difficulty = diffList[(hash >> 3) % diffList.length];
    const duration = durationList[(hash >> 5) % durationList.length];
    const targetWpm = difficulty === 'hard' ? 45 + (hash % 16) : 50 + (hash % 18);
    const targetAccuracy = 92;

    return {
        dateKey: today,
        title: `Daily Circuit • ${today}`,
        vehicleId,
        contentType: 'paragraph',
        difficulty,
        mode: 'timed',
        duration,
        targetWpm,
        targetAccuracy,
        seed: hash
    };
}

function backfillProfilesIfNeeded() {
    ensureStorageReady();
    const profiles = readProfiles();
    if (Object.keys(profiles).length > 0) return;

    const entries = readLeaderboard();
    if (entries.length === 0) return;

    const chronological = [...entries].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    for (const entry of chronological) {
        const key = normalizeKey(entry.playerName);
        if (!key) continue;
        if (!profiles[key]) {
            profiles[key] = createEmptyProfile(entry.playerName);
        }
        const prof = profiles[key];
        const qualifying = Number(entry.accuracy) >= 90;
        if (qualifying) {
            prof.currentStreak += 1;
            if (prof.currentStreak > prof.bestStreak) prof.bestStreak = prof.currentStreak;
        } else {
            prof.currentStreak = 0;
        }
        prof.totalRaces += 1;
        prof.totalAccuracySum += Number(entry.accuracy) || 0;
        prof.personalBestWpm = Math.max(prof.personalBestWpm, Number(entry.wpm) || 0);
        if (!prof.vehiclesUsed.includes(entry.vehicleId)) {
            prof.vehiclesUsed.push(entry.vehicleId);
        }
        prof.history.unshift({
            id: entry.id,
            raceId: entry.raceId,
            mode: entry.mode || 'timed',
            difficulty: entry.difficulty || 'medium',
            vehicleId: entry.vehicleId,
            vehicleColor: entry.vehicleColor || 'default',
            contentType: entry.contentType || 'sentence',
            duration: entry.duration || 60,
            wpm: entry.wpm,
            accuracy: entry.accuracy,
            timeTaken: entry.timeTaken,
            correctChars: entry.correctChars || 0,
            errors: entry.errors || 0,
            streakAfter: prof.currentStreak,
            qualifying,
            createdAt: entry.createdAt
        });
        entry.streak = prof.currentStreak;
    }

    const ranked = sortLeaderboard(entries);
    if (ranked[0] && ranked[0].wpm > 0) {
        const topProf = profiles[normalizeKey(ranked[0].playerName)];
        if (topProf) {
            evaluateUnlocks(
                topProf,
                {
                    mode: ranked[0].mode || 'timed',
                    difficulty: ranked[0].difficulty || 'medium',
                    wpm: ranked[0].wpm,
                    accuracy: ranked[0].accuracy,
                    typedChars: 20,
                    dailyCompleted: false
                },
                1
            );
        }
    }
    writeJsonAtomic(LEADERBOARD_FILE, ranked);
    writeJsonAtomic(PROFILES_FILE, profiles);
}

function createEmptyProfile(playerName) {
    return {
        playerName,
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
}

function formatProfileResponse(rawProfile) {
    if (!rawProfile) return null;

    const totalRaces = Number(rawProfile.totalRaces) || 0;
    const avgAccuracy =
        totalRaces > 0
            ? Math.round(((Number(rawProfile.totalAccuracySum) || 0) / totalRaces) * 10) / 10
            : 0;

    const unlockedAchMap = new Map(
        (Array.isArray(rawProfile.achievements) ? rawProfile.achievements : []).map((a) => [a.id, a])
    );
    const unlockedTrophyMap = new Map(
        (Array.isArray(rawProfile.trophies) ? rawProfile.trophies : []).map((t) => [t.id, t])
    );

    const achievements = ACHIEVEMENTS_CATALOG.map((badge) => {
        const unlocked = unlockedAchMap.get(badge.id);
        return {
            ...badge,
            unlocked: Boolean(unlocked),
            unlockedAt: unlocked ? unlocked.unlockedAt : null
        };
    });

    const trophies = TROPHIES_CATALOG.map((trophy) => {
        const unlocked = unlockedTrophyMap.get(trophy.id);
        return {
            ...trophy,
            unlocked: Boolean(unlocked),
            unlockedAt: unlocked ? unlocked.unlockedAt : null
        };
    });

    return {
        playerName: rawProfile.playerName,
        currentStreak: Number(rawProfile.currentStreak) || 0,
        bestStreak: Number(rawProfile.bestStreak) || 0,
        personalBestWpm: Number(rawProfile.personalBestWpm) || 0,
        averageAccuracy: avgAccuracy,
        totalRaces,
        totalAchievements: unlockedAchMap.size,
        totalTrophies: unlockedTrophyMap.size,
        vehiclesUsed: Array.isArray(rawProfile.vehiclesUsed) ? rawProfile.vehiclesUsed : [],
        dailyChallengesCompleted: Array.isArray(rawProfile.dailyChallengesCompleted)
            ? rawProfile.dailyChallengesCompleted
            : [],
        achievements,
        trophies,
        history: Array.isArray(rawProfile.history) ? rawProfile.history : []
    };
}

function evaluateUnlocks(profile, raceMetrics, leaderboardRank) {
    if (!Array.isArray(profile.achievements)) profile.achievements = [];
    if (!Array.isArray(profile.trophies)) profile.trophies = [];
    if (!Array.isArray(profile.vehiclesUsed)) profile.vehiclesUsed = [];
    if (!Array.isArray(profile.dailyChallengesCompleted)) profile.dailyChallengesCompleted = [];

    const unlockedAchIds = new Set(profile.achievements.map((a) => a.id));
    const unlockedTrophyIds = new Set(profile.trophies.map((t) => t.id));
    const newlyUnlockedAchievements = [];
    const newlyUnlockedTrophies = [];
    const nowIso = new Date().toISOString();

    const achConditions = {
        speed_master: raceMetrics.wpm >= 60,
        accuracy_champion: raceMetrics.accuracy >= 100 && raceMetrics.typedChars >= 15,
        streak_starter: profile.bestStreak >= 3,
        consistency_king: profile.bestStreak >= 5,
        typing_legend: profile.personalBestWpm >= 85,
        racing_champion: leaderboardRank === 1 && raceMetrics.wpm > 0
    };

    for (const badge of ACHIEVEMENTS_CATALOG) {
        if (achConditions[badge.id] && !unlockedAchIds.has(badge.id)) {
            profile.achievements.push({ id: badge.id, unlockedAt: nowIso });
            unlockedAchIds.add(badge.id);
            newlyUnlockedAchievements.push({ ...badge, unlocked: true, unlockedAt: nowIso });
        }
    }

    const trophyConditions = {
        first_lap: profile.totalRaces >= 1,
        free_endurance: raceMetrics.mode === 'free' && raceMetrics.typedChars >= 100,
        daily_victor: Boolean(raceMetrics.dailyCompleted),
        garage_master: profile.vehiclesUsed.length >= 3,
        hardcore_racer: raceMetrics.difficulty === 'hard' && raceMetrics.accuracy >= 90 && raceMetrics.wpm > 0,
        podium_legend: unlockedAchIds.size >= 4
    };

    for (const trophy of TROPHIES_CATALOG) {
        if (trophyConditions[trophy.id] && !unlockedTrophyIds.has(trophy.id)) {
            profile.trophies.push({ id: trophy.id, unlockedAt: nowIso });
            unlockedTrophyIds.add(trophy.id);
            newlyUnlockedTrophies.push({ ...trophy, unlocked: true, unlockedAt: nowIso });
        }
    }

    return { newlyUnlockedAchievements, newlyUnlockedTrophies };
}

function sendJson(res, statusCode, payload) {
    const body = JSON.stringify(payload);
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
    });
    res.end(body);
}

function escapeCsvCell(val) {
    const str = String(val ?? '');
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function readRequestBody(req, maxBytes = 128 * 1024) {
    return new Promise((resolve, reject) => {
        let total = 0;
        const chunks = [];
        req.on('data', (chunk) => {
            total += chunk.length;
            if (total > maxBytes) {
                reject(new Error('Request payload too large'));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
        req.on('error', reject);
    });
}

function sanitizeReplayFrames(frames) {
    if (!Array.isArray(frames)) return [];
    return frames
        .slice(0, 350)
        .filter((f) => f && typeof f === 'object')
        .map((f) => ({
            t: Math.max(0, Math.round(Number(f.t) || 0)),
            p: Math.max(0, Math.min(1, Number(f.p) || 0)),
            w: Math.max(0, Math.min(400, Math.round(Number(f.w) || 0))),
            l: Math.max(0, Math.round(Number(f.l) || 0))
        }));
}

async function handleApi(req, res, urlObj) {
    if (req.method === 'GET' && urlObj.pathname === '/api/leaderboard') {
        const entries = readLeaderboard();
        return sendJson(res, 200, { entries });
    }

    if (req.method === 'GET' && urlObj.pathname === '/api/leaderboard/csv') {
        const entries = readLeaderboard();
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
        const csvLines = [header, ...rows].map((row) => row.map(escapeCsvCell).join(','));
        res.writeHead(200, {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': 'attachment; filename="typestorm-leaderboard.csv"',
            'Cache-Control': 'no-store'
        });
        res.end(csvLines.join('\r\n') + '\r\n');
        return;
    }

    if (req.method === 'GET' && urlObj.pathname === '/api/daily-challenge') {
        const challenge = getDailyChallengeForDate();
        const key = normalizeKey(urlObj.searchParams.get('playerName') || '');
        const profiles = readProfiles();
        const prof = key ? profiles[key] : null;
        const completedToday = Boolean(
            prof &&
                Array.isArray(prof.dailyChallengesCompleted) &&
                prof.dailyChallengesCompleted.includes(challenge.dateKey)
        );
        return sendJson(res, 200, { challenge, completedToday });
    }

    if (req.method === 'GET' && urlObj.pathname === '/api/profile') {
        const rawName = urlObj.searchParams.get('playerName') || '';
        const key = normalizeKey(rawName);
        if (!key) {
            return sendJson(res, 200, {
                exists: false,
                profile: null,
                achievementsCatalog: ACHIEVEMENTS_CATALOG,
                trophiesCatalog: TROPHIES_CATALOG
            });
        }
        const profiles = readProfiles();
        const found = profiles[key];
        return sendJson(res, 200, {
            exists: Boolean(found),
            profile: formatProfileResponse(found),
            achievementsCatalog: ACHIEVEMENTS_CATALOG,
            trophiesCatalog: TROPHIES_CATALOG
        });
    }

    if (req.method === 'DELETE' && urlObj.pathname === '/api/profile') {
        const rawName = urlObj.searchParams.get('playerName') || '';
        const key = normalizeKey(rawName);
        if (!key) {
            return sendJson(res, 400, { error: 'Player name is required to reset profile.' });
        }
        const profiles = readProfiles();
        if (!profiles[key]) {
            return sendJson(res, 404, { error: 'Profile not found.' });
        }
        delete profiles[key];
        const filteredLb = readLeaderboard().filter((e) => normalizeKey(e.playerName) !== key);
        writeJsonAtomic(PROFILES_FILE, profiles);
        writeJsonAtomic(LEADERBOARD_FILE, filteredLb);
        return sendJson(res, 200, { reset: true, playerName: rawName.trim() });
    }

    if (req.method === 'DELETE' && urlObj.pathname === '/api/reset-all') {
        writeJsonAtomic(PROFILES_FILE, {});
        writeJsonAtomic(LEADERBOARD_FILE, []);
        return sendJson(res, 200, { resetAll: true });
    }

    if (req.method === 'GET' && urlObj.pathname === '/api/profiles') {
        const profiles = readProfiles();
        const list = Object.values(profiles)
            .filter((p) => (Number(p.totalRaces) || 0) > 0)
            .map((p) => ({
                playerName: p.playerName,
                currentStreak: Number(p.currentStreak) || 0,
                bestStreak: Number(p.bestStreak) || 0,
                personalBestWpm: Number(p.personalBestWpm) || 0,
                totalRaces: Number(p.totalRaces) || 0,
                totalAchievements: Array.isArray(p.achievements) ? p.achievements.length : 0,
                totalTrophies: Array.isArray(p.trophies) ? p.trophies.length : 0
            }))
            .sort((a, b) => b.personalBestWpm - a.personalBestWpm || b.totalRaces - a.totalRaces);
        return sendJson(res, 200, {
            profiles: list,
            achievementsCatalog: ACHIEVEMENTS_CATALOG,
            trophiesCatalog: TROPHIES_CATALOG
        });
    }

    if (req.method === 'GET' && urlObj.pathname === '/api/personal-best') {
        const key = normalizeKey(urlObj.searchParams.get('playerName') || '');
        const profiles = readProfiles();
        const found = key ? profiles[key] : null;
        return sendJson(res, 200, {
            personalBest: found && found.totalRaces > 0 ? { wpm: found.personalBestWpm } : null
        });
    }

    if (req.method === 'POST' && urlObj.pathname === '/api/login') {
        let body;
        try {
            const raw = await readRequestBody(req);
            body = JSON.parse(raw || '{}');
        } catch (err) {
            return sendJson(res, 400, { error: 'Invalid JSON request body.' });
        }

        const playerName = sanitizePlayerName(body.playerName);
        const key = normalizeKey(playerName);
        if (!playerName) {
            return sendJson(res, 400, { error: 'Player name is required to log in.' });
        }

        const profiles = readProfiles();
        const isNewUser = !profiles[key];

        if (isNewUser) {
            profiles[key] = createEmptyProfile(playerName);
            writeJsonAtomic(LEADERBOARD_FILE, []);
            writeJsonAtomic(PROFILES_FILE, profiles);
            return sendJson(res, 200, {
                isNewUser: true,
                leaderboardCleared: true,
                profile: formatProfileResponse(profiles[key])
            });
        }

        return sendJson(res, 200, {
            isNewUser: false,
            leaderboardCleared: false,
            profile: formatProfileResponse(profiles[key])
        });
    }

    if (req.method === 'POST' && (urlObj.pathname === '/api/leaderboard' || urlObj.pathname === '/api/races')) {
        let body;
        try {
            const raw = await readRequestBody(req);
            body = JSON.parse(raw || '{}');
        } catch (err) {
            return sendJson(res, 400, { error: 'Invalid JSON request body.' });
        }

        const playerName = sanitizePlayerName(body.playerName);
        const key = normalizeKey(playerName);
        const mode = VALID_MODES.has(String(body.mode || 'timed').toLowerCase())
            ? String(body.mode || 'timed').toLowerCase()
            : 'timed';
        const difficulty = VALID_DIFFICULTIES.has(String(body.difficulty || 'medium').toLowerCase())
            ? String(body.difficulty || 'medium').toLowerCase()
            : 'medium';
        const vehicleId = String(body.vehicleId || '').trim().toLowerCase();
        const vehicleColor = VALID_COLORS.has(String(body.vehicleColor || 'default').toLowerCase())
            ? String(body.vehicleColor || 'default').toLowerCase()
            : 'default';
        const contentType = String(body.contentType || 'sentence').trim().toLowerCase();
        const duration = mode === 'free' ? 0 : Number(body.duration);
        const wpm = Number(body.wpm);
        const accuracy = Number(body.accuracy);
        const timeTaken = Number(body.timeTaken);
        const typedChars =
            body.typedChars !== undefined
                ? Math.max(0, Number(body.typedChars) || 0)
                : wpm > 0
                    ? 20
                    : 0;
        const correctChars = Math.max(0, Number(body.correctChars) || 0);
        const errors = Math.max(0, Number(body.errors) || 0);
        const isDailyChallenge = Boolean(body.isDailyChallenge);
        const dailyDate = typeof body.dailyDate === 'string' ? body.dailyDate.slice(0, 16) : '';
        const passage = typeof body.passage === 'string' ? body.passage.slice(0, 1200) : '';
        const replayFrames = sanitizeReplayFrames(body.replayFrames);
        const raceId =
            typeof body.raceId === 'string' && body.raceId.trim()
                ? body.raceId.trim().slice(0, 64)
                : crypto.randomUUID();

        if (!playerName) {
            return sendJson(res, 400, { error: 'Player name is required.' });
        }
        if (!VALID_VEHICLES.has(vehicleId)) {
            return sendJson(res, 400, { error: 'Invalid vehicle selection.' });
        }
        if (!VALID_CONTENT_TYPES.has(contentType)) {
            return sendJson(res, 400, { error: 'Invalid typing content type.' });
        }
        if (mode === 'timed' && !VALID_TIMED_DURATIONS.has(duration)) {
            return sendJson(res, 400, { error: 'Timed duration must be 30, 60, 90, or 120 seconds.' });
        }
        if (!Number.isFinite(wpm) || wpm < 0 || wpm > 400) {
            return sendJson(res, 400, { error: 'Invalid WPM score.' });
        }
        if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) {
            return sendJson(res, 400, { error: 'Invalid accuracy percentage.' });
        }
        if (!Number.isFinite(timeTaken) || timeTaken < 0 || (mode === 'timed' && timeTaken > duration)) {
            return sendJson(res, 400, { error: 'Invalid time taken.' });
        }

        const existingLeaderboard = readLeaderboard();
        const profiles = readProfiles();

        const duplicateEntry = existingLeaderboard.find((e) => e.raceId === raceId);
        if (duplicateEntry) {
            const rank = existingLeaderboard.findIndex((e) => e.raceId === raceId) + 1;
            return sendJson(res, 200, {
                entry: duplicateEntry,
                rank,
                isNewPersonalBest: false,
                streakExtended: false,
                streakReset: false,
                dailyChallengeCompleted: false,
                newlyUnlockedAchievements: [],
                newlyUnlockedTrophies: [],
                profile: formatProfileResponse(profiles[key]),
                entries: existingLeaderboard
            });
        }

        const cleanWpm = Math.round(wpm);
        const cleanAccuracy = Math.round(accuracy * 10) / 10;
        const cleanTime = Math.round(timeTaken);

        let profile = profiles[key];
        if (!profile) {
            profile = createEmptyProfile(playerName);
        } else {
            profile.playerName = playerName;
            if (!Array.isArray(profile.achievements)) profile.achievements = [];
            if (!Array.isArray(profile.trophies)) profile.trophies = [];
            if (!Array.isArray(profile.vehiclesUsed)) profile.vehiclesUsed = [];
            if (!Array.isArray(profile.dailyChallengesCompleted)) profile.dailyChallengesCompleted = [];
            if (!Array.isArray(profile.history)) profile.history = [];
        }

        const previousBestWpm = Number(profile.personalBestWpm) || 0;
        const isFirstRace = profile.totalRaces === 0;
        const isNewPersonalBest = (isFirstRace && cleanWpm > 0) || cleanWpm > previousBestWpm;

        const qualifying = cleanAccuracy >= 90 && typedChars > 0;
        const hadStreakBefore = profile.currentStreak > 0;
        if (qualifying) {
            profile.currentStreak += 1;
            if (profile.currentStreak > profile.bestStreak) {
                profile.bestStreak = profile.currentStreak;
            }
        } else {
            profile.currentStreak = 0;
        }

        profile.totalRaces += 1;
        profile.totalAccuracySum = (Number(profile.totalAccuracySum) || 0) + cleanAccuracy;
        if (cleanWpm > profile.personalBestWpm) {
            profile.personalBestWpm = cleanWpm;
        }
        if (!profile.vehiclesUsed.includes(vehicleId)) {
            profile.vehiclesUsed.push(vehicleId);
        }

        let dailyChallengeCompleted = false;
        if (isDailyChallenge && dailyDate) {
            const dailySpec = getDailyChallengeForDate(dailyDate);
            if (cleanWpm >= dailySpec.targetWpm && cleanAccuracy >= dailySpec.targetAccuracy) {
                dailyChallengeCompleted = true;
                if (!profile.dailyChallengesCompleted.includes(dailyDate)) {
                    profile.dailyChallengesCompleted.push(dailyDate);
                }
            }
        }

        const nowIso = new Date().toISOString();
        const newEntry = {
            id: crypto.randomUUID(),
            raceId,
            playerName,
            mode,
            difficulty,
            vehicleId,
            vehicleColor,
            contentType,
            duration,
            wpm: cleanWpm,
            accuracy: cleanAccuracy,
            timeTaken: cleanTime,
            correctChars,
            errors,
            streak: profile.currentStreak,
            createdAt: nowIso
        };

        const updatedLeaderboard = sortLeaderboard([...existingLeaderboard, newEntry]);
        const rank = updatedLeaderboard.findIndex((e) => e.id === newEntry.id) + 1;

        const { newlyUnlockedAchievements, newlyUnlockedTrophies } = evaluateUnlocks(
            profile,
            {
                mode,
                difficulty,
                wpm: cleanWpm,
                accuracy: cleanAccuracy,
                typedChars,
                dailyCompleted: dailyChallengeCompleted
            },
            rank
        );

        profile.history.unshift({
            id: newEntry.id,
            raceId,
            mode,
            difficulty,
            vehicleId,
            vehicleColor,
            contentType,
            duration,
            wpm: cleanWpm,
            accuracy: cleanAccuracy,
            timeTaken: cleanTime,
            correctChars,
            errors,
            isDailyChallenge,
            passage,
            replayFrames,
            streakAfter: profile.currentStreak,
            qualifying,
            createdAt: nowIso
        });
        if (profile.history.length > 60) {
            profile.history = profile.history.slice(0, 60);
        }

        profiles[key] = profile;

        writeJsonAtomic(LEADERBOARD_FILE, updatedLeaderboard);
        writeJsonAtomic(PROFILES_FILE, profiles);

        return sendJson(res, 201, {
            entry: newEntry,
            rank,
            isNewPersonalBest,
            streakExtended: qualifying,
            streakReset: !qualifying && hadStreakBefore,
            dailyChallengeCompleted,
            newlyUnlockedAchievements,
            newlyUnlockedTrophies,
            profile: formatProfileResponse(profile),
            entries: updatedLeaderboard
        });
    }

    return sendJson(res, 404, { error: 'API endpoint not found.' });
}

function serveStatic(req, res, urlObj) {
    let reqPath = urlObj.pathname === '/' ? '/index.html' : decodeURIComponent(urlObj.pathname);
    const safeRelative = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
    let filePath = path.join(PUBLIC_DIR, safeRelative);

    if (!filePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(PUBLIC_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(500);
            res.end('Internal server error');
            return;
        }
        res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'no-cache'
        });
        res.end(content);
    });
}

ensureStorageReady();
backfillProfilesIfNeeded();

const server = http.createServer(async (req, res) => {
    try {
        const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        if (urlObj.pathname.startsWith('/api/')) {
            await handleApi(req, res, urlObj);
        } else {
            serveStatic(req, res, urlObj);
        }
    } catch (err) {
        console.error('Request handling error:', err);
        sendJson(res, 500, { error: 'Unexpected server error.' });
    }
});

server.listen(PORT, () => {
    console.log(`TypeStorm server running at http://localhost:${PORT}`);
});
