import {
    AVATAR_OPTIONS,
    AVATAR_COLORS,
    getAvatarIcon,
    isConfigured,
    getSupabase,
    getCurrentUserAndProfile,
    registerRacer,
    loginRacer,
    signOutRacer
} from './global-auth.js';

const THEME_KEY = 'typestorm_theme';

const state = {
    theme: 'dark',
    section: 'leaderboard',
    activeTab: 'global', // 'global' | 'timed' | 'free'
    timedDuration: 30,   // 30 | 60 | 90 | 120
    searchQuery: '',
    authMode: 'login',   // 'login' | 'register'
    selectedAvatar: 'supercar',
    selectedColor: '#00F0FF',
    user: null,
    profile: null,
    allRows: [],
    realtimeChannel: null
};

const dom = {
    confettiCanvas: document.getElementById('global-confetti-canvas'),
    btnThemeToggle: document.getElementById('btn-theme-toggle'),
    themeIcon: document.getElementById('theme-icon'),
    themeLabel: document.getElementById('theme-label'),
    navSectionBtns: document.querySelectorAll('[data-section]'),
    sections: {
        leaderboard: document.getElementById('section-leaderboard'),
        profile: document.getElementById('section-profile')
    },

    setupBanner: document.getElementById('supabase-setup-banner'),
    celebrationBanner: document.getElementById('celebration-banner'),
    celebrationText: document.getElementById('celebration-text'),
    btnCloseCelebration: document.getElementById('btn-close-celebration'),

    headerAuthGuest: document.getElementById('header-auth-guest'),
    headerAuthUser: document.getElementById('header-auth-user'),
    headerUserAvatar: document.getElementById('header-user-avatar'),
    headerUsername: document.getElementById('header-username'),
    headerUserRank: document.getElementById('header-user-rank'),
    btnOpenAuth: document.getElementById('btn-open-auth'),
    btnSignOut: document.getElementById('btn-sign-out'),

    tabBtns: document.querySelectorAll('.tab-btn'),
    timedDurationFilters: document.getElementById('timed-duration-filters'),
    durPills: document.querySelectorAll('.dur-pill'),
    searchInput: document.getElementById('search-username-input'),
    btnRefreshLb: document.getElementById('btn-refresh-lb'),
    myRankHighlight: document.getElementById('my-rank-highlight'),
    myRankVal: document.getElementById('my-rank-val'),

    podiumSection: document.getElementById('podium-section'),
    lbErrorAlert: document.getElementById('lb-error-alert'),
    lbLoading: document.getElementById('lb-loading'),
    lbEmpty: document.getElementById('lb-empty'),
    lbEmptyTitle: document.getElementById('lb-empty-title'),
    lbEmptyDesc: document.getElementById('lb-empty-desc'),
    lbTableWrap: document.getElementById('lb-table-wrap'),
    lbTableHead: document.getElementById('lb-table-head'),
    lbTableBody: document.getElementById('lb-table-body'),

    profileGuestPrompt: document.getElementById('profile-guest-prompt'),
    profileStatsBody: document.getElementById('profile-stats-body'),
    btnProfileSignin: document.getElementById('btn-profile-signin'),
    profileAvatarLg: document.getElementById('profile-avatar-lg'),
    profileUsernameTitle: document.getElementById('profile-username-title'),
    profileMemberSince: document.getElementById('profile-member-since'),
    statGlobalRank: document.getElementById('stat-global-rank'),
    statBestWpm: document.getElementById('stat-best-wpm'),
    statBestAccuracy: document.getElementById('stat-best-accuracy'),
    statTotalRaces: document.getElementById('stat-total-races'),
    statAvgWpm: document.getElementById('stat-avg-wpm'),
    statAvgAccuracy: document.getElementById('stat-avg-accuracy'),
    statTotalTime: document.getElementById('stat-total-time'),
    categoryPbsGrid: document.getElementById('category-pbs-grid'),
    statsWpmChart: document.getElementById('stats-wpm-chart'),
    profileHistoryEmpty: document.getElementById('profile-history-empty'),
    profileHistoryWrap: document.getElementById('profile-history-wrap'),
    profileHistoryBody: document.getElementById('profile-history-body'),

    authModal: document.getElementById('auth-modal'),
    btnCloseAuth: document.getElementById('btn-close-auth'),
    tabLogin: document.getElementById('tab-login'),
    tabRegister: document.getElementById('tab-register'),
    registerFields: document.getElementById('register-fields'),
    authErrorMsg: document.getElementById('auth-error-msg'),
    authForm: document.getElementById('auth-form'),
    authUsername: document.getElementById('auth-username'),
    authEmail: document.getElementById('auth-email'),
    authPassword: document.getElementById('auth-password'),
    avatarVehiclePicker: document.getElementById('avatar-vehicle-picker'),
    avatarColorPicker: document.getElementById('avatar-color-picker'),
    btnAuthSubmit: document.getElementById('btn-auth-submit')
};

/* =========================================================
   Helpers
   ========================================================= */

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatDurationHuman(totalSeconds) {
    const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
}

function formatShortDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    try {
        localStorage.setItem(THEME_KEY, state.theme);
    } catch (e) {}
    dom.themeIcon.textContent = state.theme === 'dark' ? '🌙' : '☀️';
    dom.themeLabel.textContent = state.theme === 'dark' ? 'Dark' : 'Light';
}

function getActiveBucket() {
    if (state.activeTab === 'global') return 'global';
    if (state.activeTab === 'free') return 'free';
    return `timed_${state.timedDuration}`;
}

/* =========================================================
   Celebration & Confetti
   ========================================================= */

function launchConfetti() {
    const canvas = dom.confettiCanvas;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.classList.remove('hidden');

    const ctx = canvas.getContext('2d');
    const colors = ['#00F0FF', '#A855F7', '#FACC15', '#FF6B00', '#10B981'];
    const pieces = Array.from({ length: 100 }, (_, i) => ({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 200,
        vx: (Math.random() - 0.5) * 200,
        vy: 150 + Math.random() * 220,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        size: 6 + (i % 5),
        color: colors[i % colors.length]
    }));

    const start = performance.now();
    let last = start;

    function tick(now) {
        const elapsed = now - start;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const alpha = elapsed > 2100 ? Math.max(0, 1 - (elapsed - 2100) / 700) : 1;
        pieces.forEach((p) => {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 80 * dt;
            p.rot += p.vRot * dt;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
            ctx.restore();
        });

        if (elapsed < 2800) {
            requestAnimationFrame(tick);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            canvas.classList.add('hidden');
        }
    }
    requestAnimationFrame(tick);
}

function checkPendingCelebration() {
    try {
        const raw = sessionStorage.getItem('typestorm_global_celebration');
        if (!raw) return;
        sessionStorage.removeItem('typestorm_global_celebration');
        const info = JSON.parse(raw);
        if (!info) return;

        const parts = [];
        if (info.is_new_global_pb) parts.push('New Global Personal Best!');
        else if (info.is_new_category_pb) parts.push('New Category Personal Best!');
        if (info.global_rank) parts.push(`Global Rank: #${info.global_rank}`);
        if (parts.length > 0) {
            dom.celebrationText.textContent = parts.join(' • ');
            dom.celebrationBanner.classList.remove('hidden');
            launchConfetti();
        }
    } catch (e) {}
}

/* =========================================================
   Leaderboard Fetching, Sorting & Rendering
   ========================================================= */

function sortRankings(rows) {
    return [...rows].sort((a, b) => {
        if (b.best_wpm !== a.best_wpm) return b.best_wpm - a.best_wpm;
        if (Number(b.best_accuracy) !== Number(a.best_accuracy)) {
            return Number(b.best_accuracy) - Number(a.best_accuracy);
        }
        return new Date(a.achieved_at).getTime() - new Date(b.achieved_at).getTime();
    });
}

async function loadLeaderboard() {
    dom.lbErrorAlert.classList.add('hidden');
    dom.podiumSection.classList.add('hidden');
    dom.lbTableWrap.classList.add('hidden');
    dom.lbEmpty.classList.add('hidden');

    if (!isConfigured()) {
        dom.setupBanner.classList.remove('hidden');
        dom.lbLoading.classList.add('hidden');
        dom.lbEmptyTitle.textContent = 'Global Leaderboard Awaits Backend Configuration';
        dom.lbEmptyDesc.textContent =
            'Connect your Supabase URL and public anon key in js/supabase-config.js to load live global rankings. No fake records are displayed.';
        dom.lbEmpty.classList.remove('hidden');
        return;
    }

    dom.setupBanner.classList.add('hidden');
    dom.lbLoading.classList.remove('hidden');

    try {
        const sb = await getSupabase();
        const bucket = getActiveBucket();

        const { data, error } = await sb
            .from('leaderboard_rankings')
            .select('*')
            .eq('bucket', bucket)
            .order('best_wpm', { ascending: false })
            .order('best_accuracy', { ascending: false })
            .order('achieved_at', { ascending: true });

        if (error) throw error;

        state.allRows = sortRankings(data || []);
        dom.lbLoading.classList.add('hidden');
        renderLeaderboardTable();
    } catch (err) {
        dom.lbLoading.classList.add('hidden');
        dom.lbErrorAlert.textContent = `Could not load leaderboard: ${err.message}`;
        dom.lbErrorAlert.classList.remove('hidden');
    }
}

function renderLeaderboardTable() {
    const query = state.searchQuery.trim().toLowerCase();
    const rankedWithPos = state.allRows.map((row, idx) => ({ ...row, rank: idx + 1 }));

    const currentUserRow = state.user
        ? rankedWithPos.find((r) => r.user_id === state.user.id)
        : null;

    if (state.user && currentUserRow) {
        dom.myRankHighlight.classList.remove('hidden');
        dom.myRankVal.textContent = `#${currentUserRow.rank}`;
    } else if (state.user) {
        dom.myRankHighlight.classList.remove('hidden');
        dom.myRankVal.textContent = 'Unranked (<90% or no run)';
    } else {
        dom.myRankHighlight.classList.add('hidden');
    }

    const filtered = query
        ? rankedWithPos.filter((r) => String(r.username || '').toLowerCase().includes(query))
        : rankedWithPos;

    if (filtered.length === 0) {
        dom.podiumSection.classList.add('hidden');
        dom.lbTableWrap.classList.add('hidden');
        dom.lbEmptyTitle.textContent = query ? `No Players Matching "${state.searchQuery.trim()}"` : 'No Qualifying Records Yet';
        dom.lbEmptyDesc.textContent = query
            ? 'Try a different username search or clear the filter.'
            : 'Complete a race in this category with at least 90% accuracy to claim #1!';
        dom.lbEmpty.classList.remove('hidden');
        return;
    }

    dom.lbEmpty.classList.add('hidden');
    dom.lbTableWrap.classList.remove('hidden');

    // Top 3 Podium on Global Championship tab when not filtering by search
    if (state.activeTab === 'global' && !query && rankedWithPos.length > 0) {
        const top3 = rankedWithPos.slice(0, 3);
        dom.podiumSection.classList.remove('hidden');
        dom.podiumSection.innerHTML = top3
            .map((p) => {
                const medal = p.rank === 1 ? '👑' : p.rank === 2 ? '🥈' : '🥉';
                return `
                    <div class="glass-card podium-card podium-${p.rank}">
                        <span class="podium-crown" aria-hidden="true">${medal}</span>
                        <div class="podium-avatar" style="border-color: ${escapeHtml(p.avatar_color || '#00F0FF')}">
                            ${getAvatarIcon(p.avatar_id)}
                        </div>
                        <div class="podium-name">#${p.rank} ${escapeHtml(p.username)}</div>
                        <div class="podium-wpm">${p.best_wpm} WPM</div>
                        <div class="podium-acc">${Number(p.best_accuracy).toFixed(1)}% Accuracy</div>
                    </div>
                `;
            })
            .join('');
    } else {
        dom.podiumSection.classList.add('hidden');
    }

    // Category-specific table headers
    if (state.activeTab === 'free') {
        dom.lbTableHead.innerHTML = `
            <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>WPM</th>
                <th>Accuracy</th>
                <th>Total Time Taken</th>
            </tr>
        `;
    } else if (state.activeTab === 'timed') {
        dom.lbTableHead.innerHTML = `
            <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Best WPM</th>
                <th>Accuracy</th>
                <th>Date</th>
            </tr>
        `;
    } else {
        dom.lbTableHead.innerHTML = `
            <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Best WPM</th>
                <th>Accuracy</th>
                <th>Achieved</th>
            </tr>
        `;
    }

    dom.lbTableBody.innerHTML = filtered
        .map((row) => {
            const isSelf = Boolean(state.user && row.user_id === state.user.id);
            const medal = row.rank === 1 ? '🏆' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : '';
            const lastCol =
                state.activeTab === 'free'
                    ? formatDurationHuman(row.time_taken_seconds)
                    : formatShortDate(row.achieved_at);

            return `
                <tr class="${isSelf ? 'row-self' : ''}">
                    <td class="mono">${medal ? medal + ' ' : ''}#${row.rank}</td>
                    <td>
                        <span class="player-cell">
                            <span class="avatar-dot" style="border-color: ${escapeHtml(row.avatar_color || '#00F0FF')}">
                                ${getAvatarIcon(row.avatar_id)}
                            </span>
                            <span>${escapeHtml(row.username)}</span>
                            ${isSelf ? '<span class="you-tag">YOU</span>' : ''}
                        </span>
                    </td>
                    <td class="mono cyan">${row.best_wpm} WPM</td>
                    <td class="mono green">${Number(row.best_accuracy).toFixed(1)}%</td>
                    <td class="mono">${escapeHtml(lastCol)}</td>
                </tr>
            `;
        })
        .join('');
}

/* =========================================================
   Personal Statistics & WPM Improvement Graph
   ========================================================= */

async function loadPersonalProfileStats() {
    if (!state.user || !state.profile) {
        dom.profileGuestPrompt.classList.remove('hidden');
        dom.profileStatsBody.classList.add('hidden');
        return;
    }

    dom.profileGuestPrompt.classList.add('hidden');
    dom.profileStatsBody.classList.remove('hidden');

    dom.profileAvatarLg.textContent = getAvatarIcon(state.profile.avatar_id);
    dom.profileAvatarLg.style.borderColor = state.profile.avatar_color || '#00F0FF';
    dom.profileUsernameTitle.textContent = state.profile.username;
    dom.profileMemberSince.textContent = `Member since ${formatShortDate(state.profile.created_at)}`;

    const sb = await getSupabase();
    if (!sb) return;

    const [{ data: races }, { data: pbs }, { data: globalBoard }] = await Promise.all([
        sb.from('race_results').select('*').eq('user_id', state.user.id).order('achieved_at', { ascending: false }).limit(100),
        sb.from('personal_bests').select('*').eq('user_id', state.user.id),
        sb.from('leaderboard_rankings')
            .select('user_id')
            .eq('bucket', 'global')
            .order('best_wpm', { ascending: false })
            .order('best_accuracy', { ascending: false })
            .order('achieved_at', { ascending: true })
    ]);

    const raceList = races || [];
    const pbList = pbs || [];
    const globalIdx = (globalBoard || []).findIndex((r) => r.user_id === state.user.id);
    const globalRankStr = globalIdx >= 0 ? `#${globalIdx + 1}` : 'Unranked';

    dom.statGlobalRank.textContent = globalRankStr;
    dom.headerUserRank.textContent = `Global: ${globalRankStr}`;

    const totalRaces = raceList.length;
    const bestWpm = totalRaces > 0 ? Math.max(...raceList.map((r) => r.wpm)) : 0;
    const bestAcc = totalRaces > 0 ? Math.max(...raceList.map((r) => Number(r.accuracy))) : 0;
    const avgWpm = totalRaces > 0 ? Math.round(raceList.reduce((acc, r) => acc + r.wpm, 0) / totalRaces) : 0;
    const avgAcc =
        totalRaces > 0
            ? Math.round((raceList.reduce((acc, r) => acc + Number(r.accuracy), 0) / totalRaces) * 10) / 10
            : 0;
    const totalPracticeSec = raceList.reduce((acc, r) => acc + (Number(r.time_taken_seconds) || 0), 0);

    dom.statBestWpm.textContent = String(bestWpm);
    dom.statBestAccuracy.textContent = `${bestAcc.toFixed(1)}%`;
    dom.statTotalRaces.textContent = String(totalRaces);
    dom.statAvgWpm.textContent = String(avgWpm);
    dom.statAvgAccuracy.textContent = `${avgAcc.toFixed(1)}%`;
    dom.statTotalTime.textContent = formatDurationHuman(totalPracticeSec);

    // Category PBs
    const buckets = [
        { key: 'timed_30', label: 'Timed 30s' },
        { key: 'timed_60', label: 'Timed 60s' },
        { key: 'timed_90', label: 'Timed 90s' },
        { key: 'timed_120', label: 'Timed 120s' },
        { key: 'free', label: 'Free Practice' }
    ];
    dom.categoryPbsGrid.innerHTML = buckets
        .map((b) => {
            const match = pbList.find((p) => p.bucket === b.key);
            return `
                <div class="pb-mini-card">
                    <span class="pb-mini-title">${b.label}</span>
                    <span class="pb-mini-wpm">${match ? `${match.best_wpm} WPM` : '—'}</span>
                    <span class="pb-mini-acc">${match ? `${Number(match.best_accuracy).toFixed(1)}% Acc` : 'Need 90%+ Acc'}</span>
                </div>
            `;
        })
        .join('');

    drawWpmImprovementChart(raceList);

    if (raceList.length === 0) {
        dom.profileHistoryEmpty.classList.remove('hidden');
        dom.profileHistoryWrap.classList.add('hidden');
    } else {
        dom.profileHistoryEmpty.classList.add('hidden');
        dom.profileHistoryWrap.classList.remove('hidden');
        dom.profileHistoryBody.innerHTML = raceList
            .slice(0, 20)
            .map((r) => {
                const catLabel = r.category === 'free' ? 'Free Practice' : `Timed ${r.duration_seconds}s`;
                const badge = r.qualifying
                    ? '<span class="status-badge ok">Qualifying ✓</span>'
                    : '<span class="status-badge low">&lt;90% Non-Qualifying</span>';
                return `
                    <tr>
                        <td>${catLabel}</td>
                        <td>${escapeHtml(r.vehicle_id)}</td>
                        <td class="mono cyan">${r.wpm} WPM</td>
                        <td class="mono">${Number(r.accuracy).toFixed(1)}%</td>
                        <td class="mono">${formatDurationHuman(r.time_taken_seconds)}</td>
                        <td>${badge}</td>
                        <td class="mono">${formatShortDate(r.achieved_at)}</td>
                    </tr>
                `;
            })
            .join('');
    }
}

function drawWpmImprovementChart(raceList) {
    const canvas = dom.statsWpmChart;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#060a1c';
    ctx.fillRect(0, 0, w, h);

    const pts = [...raceList].slice(0, 20).reverse();
    const padL = 50;
    const padR = 46;
    const padT = 26;
    const padB = 34;
    const cw = w - padL - padR;
    const ch = h - padT - padB;

    ctx.strokeStyle = 'rgba(148,163,184,0.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const gy = padT + (ch / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padL, gy);
        ctx.lineTo(w - padR, gy);
        ctx.stroke();
    }

    if (pts.length === 0) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 14px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Complete races while signed in to plot your global WPM improvement!', w / 2, h / 2);
        ctx.textAlign = 'left';
        return;
    }

    const maxWpm = Math.max(80, Math.ceil(Math.max(...pts.map((p) => p.wpm)) / 20) * 20);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    for (let i = 0; i <= 4; i++) {
        const gy = padT + (ch / 4) * i;
        ctx.textAlign = 'right';
        ctx.fillText(String(Math.round(maxWpm - (maxWpm / 4) * i)), padL - 8, gy + 4);
        ctx.textAlign = 'left';
        ctx.fillText(`${100 - 25 * i}%`, w - padR + 8, gy + 4);
    }

    const getX = (i) => (pts.length === 1 ? padL + cw / 2 : padL + (i / (pts.length - 1)) * cw);
    const getWY = (v) => padT + ch - (Math.min(v, maxWpm) / maxWpm) * ch;
    const getAY = (v) => padT + ch - (Math.min(100, Math.max(0, Number(v))) / 100) * ch;

    ctx.strokeStyle = '#A855F7';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(getX(i), getAY(p.accuracy)) : ctx.lineTo(getX(i), getAY(p.accuracy))));
    ctx.stroke();

    ctx.strokeStyle = '#00F0FF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(getX(i), getWY(p.wpm)) : ctx.lineTo(getX(i), getWY(p.wpm))));
    ctx.stroke();

    ctx.textAlign = 'center';
    pts.forEach((p, i) => {
        const x = getX(i);
        const wy = getWY(p.wpm);
        ctx.fillStyle = '#00F0FF';
        ctx.beginPath();
        ctx.arc(x, wy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(String(p.wpm), x, Math.max(14, wy - 9));
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`#${i + 1}`, x, h - 10);
    });
    ctx.textAlign = 'left';
}

/* =========================================================
   Authentication UI & Realtime Sync
   ========================================================= */

function renderAvatarPickers() {
    dom.avatarVehiclePicker.innerHTML = AVATAR_OPTIONS.map(
        (a) => `<button type="button" class="avatar-opt ${a.id === state.selectedAvatar ? 'selected' : ''}" data-av="${a.id}">${a.label}</button>`
    ).join('');

    dom.avatarVehiclePicker.querySelectorAll('.avatar-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
            state.selectedAvatar = btn.getAttribute('data-av');
            renderAvatarPickers();
        });
    });

    dom.avatarColorPicker.innerHTML = AVATAR_COLORS.map(
        (c) => `<button type="button" class="color-opt ${c === state.selectedColor ? 'selected' : ''}" style="background:${c}" data-col="${c}" aria-label="Color ${c}"></button>`
    ).join('');

    dom.avatarColorPicker.querySelectorAll('.color-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
            state.selectedColor = btn.getAttribute('data-col');
            renderAvatarPickers();
        });
    });
}

function setAuthMode(mode) {
    state.authMode = mode;
    dom.tabLogin.classList.toggle('active', mode === 'login');
    dom.tabRegister.classList.toggle('active', mode === 'register');
    dom.registerFields.classList.toggle('hidden', mode === 'login');
    dom.authErrorMsg.classList.add('hidden');
    dom.btnAuthSubmit.textContent = mode === 'login' ? 'Login to Championship' : 'Create Racer Account';
}

function openAuthModal(mode = 'login') {
    if (!isConfigured()) {
        dom.setupBanner.scrollIntoView({ behavior: 'smooth' });
        dom.setupBanner.classList.remove('hidden');
        return;
    }
    setAuthMode(mode);
    renderAvatarPickers();
    dom.authModal.classList.remove('hidden');
}

function closeAuthModal() {
    dom.authModal.classList.add('hidden');
    dom.authErrorMsg.classList.add('hidden');
}

async function refreshAuthUi() {
    const { user, profile } = await getCurrentUserAndProfile();
    state.user = user;
    state.profile = profile;

    if (user && profile) {
        dom.headerAuthGuest.classList.add('hidden');
        dom.headerAuthUser.classList.remove('hidden');
        dom.headerUserAvatar.textContent = getAvatarIcon(profile.avatar_id);
        dom.headerUserAvatar.style.borderColor = profile.avatar_color || '#00F0FF';
        dom.headerUsername.textContent = profile.username;
    } else {
        dom.headerAuthGuest.classList.remove('hidden');
        dom.headerAuthUser.classList.add('hidden');
        dom.headerUserRank.textContent = 'Global: —';
    }

    if (state.section === 'profile') {
        await loadPersonalProfileStats();
    } else if (user && profile && isConfigured()) {
        const sb = await getSupabase();
        const { data: globalBoard } = await sb
            .from('leaderboard_rankings')
            .select('user_id')
            .eq('bucket', 'global')
            .order('best_wpm', { ascending: false })
            .order('best_accuracy', { ascending: false })
            .order('achieved_at', { ascending: true });
        const idx = (globalBoard || []).findIndex((r) => r.user_id === user.id);
        dom.headerUserRank.textContent = idx >= 0 ? `Global: #${idx + 1}` : 'Global: Unranked';
    }
}

async function subscribeRealtime() {
    const sb = await getSupabase();
    if (!sb || state.realtimeChannel) return;

    state.realtimeChannel = sb
        .channel('global-leaderboard-sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'personal_bests' }, () => {
            loadLeaderboard();
            if (state.section === 'profile') {
                loadPersonalProfileStats();
            }
        })
        .subscribe();
}

function switchSection(sectionName) {
    state.section = sectionName;
    Object.keys(dom.sections).forEach((key) => {
        dom.sections[key].classList.toggle('active', key === sectionName);
    });
    dom.navSectionBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-section') === sectionName);
    });
    if (sectionName === 'profile') {
        loadPersonalProfileStats();
    } else {
        renderLeaderboardTable();
    }
}

/* =========================================================
   Event Binding & Bootstrapping
   ========================================================= */

function bindEvents() {
    dom.btnThemeToggle.addEventListener('click', () => {
        applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    dom.navSectionBtns.forEach((btn) => {
        btn.addEventListener('click', () => switchSection(btn.getAttribute('data-section')));
    });

    dom.btnCloseCelebration.addEventListener('click', () => {
        dom.celebrationBanner.classList.add('hidden');
    });

    dom.tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            state.activeTab = btn.getAttribute('data-tab');
            dom.tabBtns.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-selected', String(active));
            });
            dom.timedDurationFilters.classList.toggle('hidden', state.activeTab !== 'timed');
            loadLeaderboard();
        });
    });

    dom.durPills.forEach((pill) => {
        pill.addEventListener('click', () => {
            state.timedDuration = Number(pill.getAttribute('data-duration'));
            dom.durPills.forEach((p) => p.classList.toggle('active', p === pill));
            loadLeaderboard();
        });
    });

    dom.searchInput.addEventListener('input', () => {
        state.searchQuery = dom.searchInput.value;
        renderLeaderboardTable();
    });

    dom.btnRefreshLb.addEventListener('click', () => {
        loadLeaderboard();
        if (state.section === 'profile') loadPersonalProfileStats();
    });

    dom.btnOpenAuth.addEventListener('click', () => openAuthModal('login'));
    dom.btnProfileSignin.addEventListener('click', () => openAuthModal('login'));
    dom.btnCloseAuth.addEventListener('click', closeAuthModal);
    dom.authModal.addEventListener('click', (e) => {
        if (e.target === dom.authModal) closeAuthModal();
    });

    dom.tabLogin.addEventListener('click', () => setAuthMode('login'));
    dom.tabRegister.addEventListener('click', () => setAuthMode('register'));

    dom.authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        dom.authErrorMsg.classList.add('hidden');
        dom.btnAuthSubmit.disabled = true;

        try {
            const email = dom.authEmail.value.trim();
            const password = dom.authPassword.value;

            if (state.authMode === 'register') {
                await registerRacer({
                    email,
                    password,
                    username: dom.authUsername.value,
                    avatarId: state.selectedAvatar,
                    avatarColor: state.selectedColor
                });
            } else {
                await loginRacer({ email, password });
            }

            closeAuthModal();
            dom.authForm.reset();
            await refreshAuthUi();
            await loadLeaderboard();
        } catch (err) {
            dom.authErrorMsg.textContent = err.message || 'Authentication failed.';
            dom.authErrorMsg.classList.remove('hidden');
        } finally {
            dom.btnAuthSubmit.disabled = false;
        }
    });

    dom.btnSignOut.addEventListener('click', async () => {
        await signOutRacer();
        await refreshAuthUi();
        renderLeaderboardTable();
    });
}

async function init() {
    let savedTheme = 'dark';
    try {
        const t = localStorage.getItem(THEME_KEY);
        if (t === 'light' || t === 'dark') savedTheme = t;
    } catch (e) {}
    applyTheme(savedTheme);

    bindEvents();

    if (window.location.hash === '#profile') {
        switchSection('profile');
    }

    await refreshAuthUi();
    await loadLeaderboard();
    await subscribeRealtime();
    checkPendingCelebration();
}

document.addEventListener('DOMContentLoaded', init);
