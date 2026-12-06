(function (global) {
    'use strict';

    async function fetchLeaderboard() {
        const res = await fetch('/api/leaderboard', { cache: 'no-store' });
        if (!res.ok) {
            throw new Error('Server returned HTTP ' + res.status);
        }
        const data = await res.json();
        return { entries: Array.isArray(data.entries) ? data.entries : [] };
    }

    async function fetchDailyChallenge(playerName) {
        const url = playerName
            ? `/api/daily-challenge?playerName=${encodeURIComponent(playerName)}`
            : '/api/daily-challenge';
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) {
            throw new Error('Failed to load Daily Challenge.');
        }
        return res.json();
    }

    async function fetchProfile(playerName) {
        const clean = String(playerName || '').trim();
        if (!clean) {
            return { exists: false, profile: null, achievementsCatalog: [], trophiesCatalog: [] };
        }
        const res = await fetch(`/api/profile?playerName=${encodeURIComponent(clean)}`, {
            cache: 'no-store'
        });
        if (!res.ok) {
            throw new Error('Failed to load profile.');
        }
        return res.json();
    }

    async function resetProfile(playerName) {
        const res = await fetch(`/api/profile?playerName=${encodeURIComponent(playerName)}`, {
            method: 'DELETE'
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || 'Failed to reset profile.');
        }
        return data;
    }

    async function fetchAllProfiles() {
        const res = await fetch('/api/profiles', { cache: 'no-store' });
        if (!res.ok) {
            throw new Error('Failed to load profiles.');
        }
        return res.json();
    }

    async function loginRacer(playerName) {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ playerName })
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || 'Failed to log in racer.');
        }
        return data;
    }

    async function submitRaceResult(payload) {
        const res = await fetch('/api/races', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || 'Failed to save race result.');
        }
        return data;
    }

    global.TypeStormApi = {
        fetchLeaderboard,
        fetchDailyChallenge,
        fetchProfile,
        resetProfile,
        fetchAllProfiles,
        loginRacer,
        submitRaceResult
    };
})(window);
