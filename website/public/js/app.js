(function () {
    'use strict';

    const {
        VEHICLES,
        VEHICLE_COLORS,
        CONTENT_TYPES,
        DIFFICULTIES,
        DURATIONS,
        pickPassage,
        pickDailyPassage,
        getVehicleById,
        getVehicleColors,
        getContentTypeById,
        getDifficultyById
    } = window.TypeStormData;

    const {
        getVehicleSvg,
        getTrophySvg,
        createHeroTrackRenderer,
        drawCountdownPreview,
        createRaceTrackRenderer,
        createResultsFinishRenderer,
        launchConfetti,
        drawProfileProgressChart
    } = window.TypeStormVisuals;

    const AudioFX = window.TypeStormAudio;
    const Api = window.TypeStormApi;

    const THEME_KEY = 'typestorm_theme';
    const PREFS_KEY = 'typestorm_prefs';

    const state = {
        currentView: 'welcome',
        theme: 'dark',
        setup: {
            playerName: '',
            vehicleId: null,
            vehicleColor: 'default',
            mode: 'timed',
            duration: null,
            contentType: null,
            difficulty: 'medium'
        },
        loggedInKey: '',
        activeProfile: null,
        dailyChallenge: null,
        pendingDailyRun: null,
        currentProfileName: '',
        race: {
            raceId: '',
            isDailyChallenge: false,
            dailyDate: '',
            mode: 'timed',
            difficulty: 'medium',
            vehicleId: 'supercar',
            vehicleColor: 'default',
            contentType: 'sentence',
            duration: 60,
            passage: '',
            initialPassage: '',
            previousPassage: '',
            typedText: '',
            lapNumber: 1,
            completedLapsCorrect: 0,
            completedLapsChars: 0,
            started: false,
            finished: false,
            submitted: false,
            startTimeMs: 0,
            totalKeystrokes: 0,
            correctKeystrokes: 0,
            lastFrameTimeMs: -1,
            replayFrames: [],
            timerInterval: null,
            charSpans: []
        },
        replay: {
            active: false,
            playing: false,
            speed: 1,
            rafId: 0,
            raceData: null,
            simTimeMs: 0,
            lastTickMs: 0,
            renderer: null
        },
        renderers: {
            hero: null,
            race: null,
            results: null
        },
        countdownTimers: []
    };

    const dom = {
        confettiCanvas: document.getElementById('confetti-canvas'),
        views: {
            welcome: document.getElementById('view-welcome'),
            setup: document.getElementById('view-setup'),
            countdown: document.getElementById('view-countdown'),
            race: document.getElementById('view-race'),
            results: document.getElementById('view-results'),
            profile: document.getElementById('view-profile'),
            leaderboard: document.getElementById('view-leaderboard')
        },
        navLinks: document.querySelectorAll('.nav-link'),
        themeToggleBtn: document.getElementById('theme-toggle-btn'),
        themeIcon: document.getElementById('theme-icon'),
        themeLabel: document.getElementById('theme-label'),
        soundToggleBtn: document.getElementById('sound-toggle-btn'),
        soundIcon: document.getElementById('sound-icon'),
        soundLabel: document.getElementById('sound-label'),
        btnSoundSettings: document.getElementById('btn-sound-settings'),
        countdownMuteBtn: document.getElementById('countdown-mute-btn'),

        // Welcome
        heroCanvas: document.getElementById('hero-track-canvas'),
        welcomeVehicleStrip: document.getElementById('welcome-vehicle-strip'),
        btnStartRacing: document.getElementById('btn-start-racing'),
        btnSeeLeaderboard: document.getElementById('btn-see-leaderboard'),

        // Daily Challenge
        dailyChallengeTitle: document.getElementById('daily-challenge-title'),
        dailyChallengeMeta: document.getElementById('daily-challenge-meta'),
        dailyStatusBadge: document.getElementById('daily-status-badge'),
        btnPlayDaily: document.getElementById('btn-play-daily'),

        // Setup
        setupErrorBanner: document.getElementById('setup-error-banner'),
        playerNameInput: document.getElementById('player-name-input'),
        btnRacerLogin: document.getElementById('btn-racer-login'),
        btnSetupClearAll: document.getElementById('btn-setup-clear-all'),
        setupLoginStatus: document.getElementById('setup-login-status'),
        btnOpenRacerProfile: document.getElementById('btn-open-racer-profile'),
        setupStreakCard: document.getElementById('setup-streak-card'),
        streakGreetingTitle: document.getElementById('streak-greeting-title'),
        streakRuleNote: document.getElementById('streak-rule-note'),
        setupCurrentStreak: document.getElementById('setup-current-streak'),
        setupBestStreak: document.getElementById('setup-best-streak'),
        setupPersonalBest: document.getElementById('setup-personal-best'),
        setupTotalRacesBox: document.getElementById('setup-total-races-box'),
        setupTotalRaces: document.getElementById('setup-total-races'),
        setupAchievementsPreview: document.getElementById('setup-achievements-preview'),
        vehicleGrid: document.getElementById('vehicle-grid'),
        vehicleColorRow: document.getElementById('vehicle-color-row'),
        practiceModeGrid: document.getElementById('practice-mode-grid'),
        durationSection: document.getElementById('duration-section'),
        durationGrid: document.getElementById('duration-grid'),
        freeModeBanner: document.getElementById('free-mode-banner'),
        contentTypeGrid: document.getElementById('content-type-grid'),
        selectedContentLabel: document.getElementById('selected-content-label'),
        difficultyGrid: document.getElementById('difficulty-grid'),
        selectedDifficultyLabel: document.getElementById('selected-difficulty-label'),
        btnStartTheRace: document.getElementById('btn-start-the-race'),

        // Countdown
        countdownMeta: document.getElementById('countdown-meta'),
        countdownNumber: document.getElementById('countdown-number'),
        countdownCanvas: document.getElementById('countdown-canvas'),
        gantryBulbs: document.querySelectorAll('.gantry-bulb'),

        // Race
        dashPlayerName: document.getElementById('dash-player-name'),
        dashVehicleName: document.getElementById('dash-vehicle-name'),
        dashPracticeMode: document.getElementById('dash-practice-mode'),
        dashTimerCard: document.getElementById('dash-timer-card'),
        dashTimerLabel: document.getElementById('dash-timer-label'),
        dashTimeLeft: document.getElementById('dash-time-left'),
        dashLiveWpm: document.getElementById('dash-live-wpm'),
        dashLiveAccuracy: document.getElementById('dash-live-accuracy'),
        dashLiveStreak: document.getElementById('dash-live-streak'),
        trackEnvBadge: document.getElementById('track-env-badge'),
        trackLapBadge: document.getElementById('track-lap-badge'),
        trackProgressPct: document.getElementById('track-progress-pct'),
        raceTrackCanvas: document.getElementById('race-track-canvas'),
        racePromptHint: document.getElementById('race-prompt-hint'),
        raceCharCounter: document.getElementById('race-char-counter'),
        racePassageBox: document.getElementById('race-passage-box'),
        raceInput: document.getElementById('race-input'),
        btnSubmitRace: document.getElementById('btn-submit-race'),

        // Results
        resultsModeKicker: document.getElementById('results-mode-kicker'),
        resultsPlayerLabel: document.getElementById('results-player-label'),
        resultsMotivation: document.getElementById('results-motivation'),
        resultsPbBadge: document.getElementById('results-pb-badge'),
        resultsFinishCanvas: document.getElementById('results-finish-canvas'),
        resultsVehicleBanner: document.getElementById('results-vehicle-banner'),
        resultWpm: document.getElementById('result-wpm'),
        resultAccuracy: document.getElementById('result-accuracy'),
        resultTime: document.getElementById('result-time'),
        resultCorrectChars: document.getElementById('result-correct-chars'),
        resultErrorChars: document.getElementById('result-error-chars'),
        resultsCurrentStreak: document.getElementById('results-current-streak'),
        resultsBestStreak: document.getElementById('results-best-streak'),
        resultsStreakNote: document.getElementById('results-streak-note'),
        resultsAchievementsBox: document.getElementById('results-achievements-box'),
        resultsUnlocksList: document.getElementById('results-unlocks-list'),
        resultsSaveStatus: document.getElementById('results-save-status'),
        btnResultsLeaderboard: document.getElementById('btn-results-leaderboard'),
        btnResultsRaceAgain: document.getElementById('btn-results-race-again'),
        btnResultsHome: document.getElementById('btn-results-home'),

        // Profile
        profileSearchInput: document.getElementById('profile-search-input'),
        btnProfileLookup: document.getElementById('btn-profile-lookup'),
        profileRacerPills: document.getElementById('profile-racer-pills'),
        profileEmptyState: document.getElementById('profile-empty-state'),
        profileEmptyTitle: document.getElementById('profile-empty-title'),
        profileEmptyDesc: document.getElementById('profile-empty-desc'),
        profileContent: document.getElementById('profile-content'),
        profilePlayerName: document.getElementById('profile-player-name'),
        profileFlameSummary: document.getElementById('profile-flame-summary'),
        btnResetProfile: document.getElementById('btn-reset-profile'),
        profCurrentStreak: document.getElementById('prof-current-streak'),
        profBestStreak: document.getElementById('prof-best-streak'),
        profPbWpm: document.getElementById('prof-pb-wpm'),
        profAvgAccuracy: document.getElementById('prof-avg-accuracy'),
        profTotalRaces: document.getElementById('prof-total-races'),
        profTotalAchievements: document.getElementById('prof-total-achievements'),
        profTrophyCount: document.getElementById('prof-trophy-count'),
        profileProgressCanvas: document.getElementById('profile-progress-canvas'),
        profileTrophiesGrid: document.getElementById('profile-trophies-grid'),
        profileAchievementsGrid: document.getElementById('profile-achievements-grid'),
        profileHistoryTbody: document.getElementById('profile-history-tbody'),
        btnProfileRace: document.getElementById('btn-profile-race'),
        btnProfileEmptyRace: document.getElementById('btn-profile-empty-race'),

        // Leaderboard
        leaderboardLoading: document.getElementById('leaderboard-loading'),
        leaderboardError: document.getElementById('leaderboard-error'),
        leaderboardEmpty: document.getElementById('leaderboard-empty'),
        leaderboardTableWrap: document.getElementById('leaderboard-table-wrap'),
        leaderboardTbody: document.getElementById('leaderboard-tbody'),
        btnExportCsv: document.getElementById('btn-export-csv'),
        btnLbClearAll: document.getElementById('btn-lb-clear-all'),
        btnLbRaceAgain: document.getElementById('btn-lb-race-again'),
        btnLbHome: document.getElementById('btn-lb-home'),
        btnEmptyStart: document.getElementById('btn-empty-start'),

        // Modals
        soundSettingsModal: document.getElementById('sound-settings-modal'),
        btnCloseSoundModal: document.getElementById('btn-close-sound-modal'),
        chkSoundMaster: document.getElementById('chk-sound-master'),
        chkSoundCountdown: document.getElementById('chk-sound-countdown'),
        chkSoundTyping: document.getElementById('chk-sound-typing'),
        chkSoundEngine: document.getElementById('chk-sound-engine'),
        chkSoundFinish: document.getElementById('chk-sound-finish'),

        resetConfirmModal: document.getElementById('reset-confirm-modal'),
        resetConfirmText: document.getElementById('reset-confirm-text'),
        btnCancelResetX: document.getElementById('btn-cancel-reset-x'),
        btnCancelReset: document.getElementById('btn-cancel-reset'),
        btnConfirmReset: document.getElementById('btn-confirm-reset'),

        clearAllConfirmModal: document.getElementById('clear-all-confirm-modal'),
        btnCancelClearAllX: document.getElementById('btn-cancel-clear-all-x'),
        btnCancelClearAll: document.getElementById('btn-cancel-clear-all'),
        btnConfirmClearAll: document.getElementById('btn-confirm-clear-all'),

        replayModal: document.getElementById('replay-modal'),
        btnCloseReplay: document.getElementById('btn-close-replay'),
        replayMetaRow: document.getElementById('replay-meta-row'),
        replayCanvas: document.getElementById('replay-canvas'),
        replayPassagePreview: document.getElementById('replay-passage-preview'),
        btnReplayToggle: document.getElementById('btn-replay-toggle'),
        btnReplayRestart: document.getElementById('btn-replay-restart'),
        btnReplaySpeed: document.getElementById('btn-replay-speed'),
        replayTimeReadout: document.getElementById('replay-time-readout')
    };

    /* =========================================================
       Formatting Utilities
       ========================================================= */

    function formatMinutesSeconds(totalSeconds) {
        const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
        const mins = Math.floor(sec / 60);
        const rem = sec % 60;
        if (mins === 0) return `${rem}s`;
        return `${mins}m ${rem}s`;
    }

    function formatClockMMSS(totalSeconds) {
        const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
        const mins = Math.floor(sec / 60);
        const rem = sec % 60;
        return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /* =========================================================
       Theme & Sound Settings
       ========================================================= */

    function initTheme() {
        let saved = 'dark';
        try {
            const raw = localStorage.getItem(THEME_KEY);
            if (raw === 'light' || raw === 'dark') saved = raw;
        } catch (e) {}
        applyTheme(saved);
    }

    function applyTheme(theme) {
        state.theme = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', state.theme);
        try {
            localStorage.setItem(THEME_KEY, state.theme);
        } catch (e) {}

        const isDark = state.theme === 'dark';
        dom.themeLabel.textContent = isDark ? 'Dark' : 'Light';
        dom.themeIcon.innerHTML = isDark
            ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
               </svg>`
            : `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="5" />
                    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
               </svg>`;
    }

    function refreshSoundUi() {
        const s = AudioFX.getSettings();
        const muted = !s.master;
        dom.soundLabel.textContent = muted ? 'Muted' : 'Sound On';
        dom.countdownMuteBtn.textContent = muted ? 'Unmute Sound' : 'Mute Sound';
        dom.soundIcon.innerHTML = muted
            ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
               </svg>`
            : `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
               </svg>`;

        dom.chkSoundMaster.checked = s.master;
        dom.chkSoundCountdown.checked = s.countdown;
        dom.chkSoundTyping.checked = s.typing;
        dom.chkSoundEngine.checked = s.engine;
        dom.chkSoundFinish.checked = s.finish;
    }

    /* =========================================================
       Navigation & Lifecycle Cleanup
       ========================================================= */

    function cleanupActiveProcesses() {
        AudioFX.stopEngine();

        if (state.race.timerInterval) {
            clearInterval(state.race.timerInterval);
            state.race.timerInterval = null;
        }
        state.countdownTimers.forEach((id) => clearTimeout(id));
        state.countdownTimers = [];

        if (state.renderers.hero) {
            state.renderers.hero.destroy();
            state.renderers.hero = null;
        }
        if (state.renderers.race) {
            state.renderers.race.destroy();
            state.renderers.race = null;
        }
        if (state.renderers.results) {
            state.renderers.results.destroy();
            state.renderers.results = null;
        }
    }

    function navigateTo(viewName, options = {}) {
        cleanupActiveProcesses();
        closeReplayModal();
        state.currentView = viewName;

        Object.keys(dom.views).forEach((key) => {
            dom.views[key].classList.toggle('active', key === viewName);
        });

        dom.navLinks.forEach((link) => {
            const target = link.getAttribute('data-nav');
            const isActive =
                target === viewName ||
                (target === 'setup' && (viewName === 'countdown' || viewName === 'race' || viewName === 'results'));
            link.classList.toggle('active', isActive);
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (viewName === 'welcome') {
            state.renderers.hero = createHeroTrackRenderer(dom.heroCanvas);
        } else if (viewName === 'setup') {
            clearSetupError();
            syncSetupUi();
            lookupAndRenderSetupProfile(state.setup.playerName);
            refreshDailyChallenge(state.setup.playerName);
        } else if (viewName === 'profile') {
            openProfilePage(options.playerName || state.setup.playerName);
        } else if (viewName === 'leaderboard') {
            loadAndRenderLeaderboard();
        }
    }

    /* =========================================================
       Preferences, Setup & Daily Challenge
       ========================================================= */

    function loadSavedPreferences() {
        try {
            const raw = localStorage.getItem(PREFS_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (typeof parsed.playerName === 'string') state.setup.playerName = parsed.playerName;
            if (typeof parsed.vehicleId === 'string') state.setup.vehicleId = parsed.vehicleId;
            if (typeof parsed.vehicleColor === 'string') state.setup.vehicleColor = parsed.vehicleColor;
            if (parsed.mode === 'timed' || parsed.mode === 'free') state.setup.mode = parsed.mode;
            if (typeof parsed.contentType === 'string') state.setup.contentType = parsed.contentType;
            if (typeof parsed.difficulty === 'string') state.setup.difficulty = parsed.difficulty;
            if ([30, 60, 90, 120].includes(Number(parsed.duration))) state.setup.duration = Number(parsed.duration);
        } catch (e) {}
    }

    function savePreferences() {
        try {
            localStorage.setItem(PREFS_KEY, JSON.stringify(state.setup));
        } catch (e) {}
    }

    function renderWelcomeStrip() {
        dom.welcomeVehicleStrip.innerHTML = VEHICLES.map(
            (v) => `<span class="mini-vehicle-badge">${getVehicleSvg(v.id, 'mini')}<span>${escapeHtml(v.shortName)}</span></span>`
        ).join('');
    }

    function renderSetupVehicles() {
        const colorId = state.setup.vehicleColor || 'default';
        dom.vehicleGrid.innerHTML = VEHICLES.map((v) => {
            return `
                <button type="button" class="vehicle-card" data-vehicle-id="${v.id}">
                    <div class="vehicle-stage-banner" style="background: ${v.bannerGradient}">
                        <span class="vehicle-env-tag">${escapeHtml(v.envTag)}</span>
                        <span class="selected-indicator">SELECTED</span>
                        ${getVehicleSvg(v.id, 'card', colorId)}
                    </div>
                    <div class="vehicle-card-body">
                        <span class="vehicle-card-title">${escapeHtml(v.name)}</span>
                        <p class="vehicle-card-desc">${escapeHtml(v.description)}</p>
                    </div>
                </button>
            `;
        }).join('');

        dom.vehicleGrid.querySelectorAll('.vehicle-card').forEach((card) => {
            card.addEventListener('click', () => {
                state.setup.vehicleId = card.getAttribute('data-vehicle-id');
                clearSetupError();
                savePreferences();
                syncSetupUi();
            });
        });

        dom.vehicleGrid.querySelectorAll('.vehicle-card').forEach((card) => {
            card.classList.toggle('selected', card.getAttribute('data-vehicle-id') === state.setup.vehicleId);
        });
    }

    function renderSetupOptions() {
        renderSetupVehicles();

        // Paint Livery Swatches
        dom.vehicleColorRow.innerHTML = VEHICLE_COLORS.map((c) => {
            return `
                <button type="button" class="livery-swatch" data-color-id="${c.id}">
                    <span class="swatch-dot" style="background: ${c.swatch}"></span>
                    <span>${escapeHtml(c.label)}</span>
                </button>
            `;
        }).join('');

        dom.vehicleColorRow.querySelectorAll('.livery-swatch').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.setup.vehicleColor = btn.getAttribute('data-color-id');
                savePreferences();
                renderSetupVehicles();
                syncSetupUi();
            });
        });

        // Practice Mode Toggle (Timed vs Free Practice)
        dom.practiceModeGrid.querySelectorAll('.choice-card').forEach((card) => {
            card.addEventListener('click', () => {
                state.setup.mode = card.getAttribute('data-mode');
                clearSetupError();
                savePreferences();
                syncSetupUi();
            });
        });

        // Timed Durations
        dom.durationGrid.innerHTML = DURATIONS.map((d) => {
            return `
                <button type="button" class="choice-card" data-duration="${d.seconds}">
                    <span class="choice-check" aria-hidden="true">✓</span>
                    <span class="choice-title">${escapeHtml(d.label)}</span>
                    <span class="choice-sub">${escapeHtml(d.tag)}</span>
                </button>
            `;
        }).join('');

        dom.durationGrid.querySelectorAll('.choice-card').forEach((card) => {
            card.addEventListener('click', () => {
                state.setup.duration = Number(card.getAttribute('data-duration'));
                clearSetupError();
                savePreferences();
                syncSetupUi();
            });
        });

        // Content Types
        dom.contentTypeGrid.innerHTML = CONTENT_TYPES.map((c) => {
            return `
                <button type="button" class="choice-card" data-content-id="${c.id}">
                    <span class="choice-check" aria-hidden="true">✓</span>
                    <span class="choice-title">${escapeHtml(c.label)}</span>
                    <span class="choice-sub">${escapeHtml(c.description)}</span>
                </button>
            `;
        }).join('');

        dom.contentTypeGrid.querySelectorAll('.choice-card').forEach((card) => {
            card.addEventListener('click', () => {
                state.setup.contentType = card.getAttribute('data-content-id');
                clearSetupError();
                savePreferences();
                syncSetupUi();
            });
        });

        // Difficulty Levels
        dom.difficultyGrid.innerHTML = DIFFICULTIES.map((diff) => {
            return `
                <button type="button" class="choice-card" data-difficulty="${diff.id}">
                    <span class="choice-check" aria-hidden="true">✓</span>
                    <span class="choice-title">${escapeHtml(diff.label)}</span>
                    <span class="choice-sub">${escapeHtml(diff.description)}</span>
                </button>
            `;
        }).join('');

        dom.difficultyGrid.querySelectorAll('.choice-card').forEach((card) => {
            card.addEventListener('click', () => {
                state.setup.difficulty = card.getAttribute('data-difficulty');
                clearSetupError();
                savePreferences();
                syncSetupUi();
            });
        });
    }

    function syncSetupUi() {
        dom.playerNameInput.value = state.setup.playerName || '';

        dom.vehicleGrid.querySelectorAll('.vehicle-card').forEach((card) => {
            card.classList.toggle('selected', card.getAttribute('data-vehicle-id') === state.setup.vehicleId);
        });

        dom.vehicleColorRow.querySelectorAll('.livery-swatch').forEach((btn) => {
            btn.classList.toggle('selected', btn.getAttribute('data-color-id') === (state.setup.vehicleColor || 'default'));
        });

        dom.practiceModeGrid.querySelectorAll('.choice-card').forEach((card) => {
            card.classList.toggle('selected', card.getAttribute('data-mode') === state.setup.mode);
        });

        const isFree = state.setup.mode === 'free';
        dom.durationSection.classList.toggle('hidden', isFree);
        dom.freeModeBanner.classList.toggle('hidden', !isFree);

        dom.durationGrid.querySelectorAll('.choice-card').forEach((card) => {
            card.classList.toggle('selected', Number(card.getAttribute('data-duration')) === state.setup.duration);
        });

        dom.contentTypeGrid.querySelectorAll('.choice-card').forEach((card) => {
            card.classList.toggle('selected', card.getAttribute('data-content-id') === state.setup.contentType);
        });
        dom.selectedContentLabel.textContent = state.setup.contentType
            ? getContentTypeById(state.setup.contentType).label
            : 'None selected';

        dom.difficultyGrid.querySelectorAll('.choice-card').forEach((card) => {
            card.classList.toggle('selected', card.getAttribute('data-difficulty') === state.setup.difficulty);
        });
        dom.selectedDifficultyLabel.textContent = getDifficultyById(state.setup.difficulty).label;
    }

    async function refreshDailyChallenge(playerName) {
        try {
            const data = await Api.fetchDailyChallenge(playerName);
            if (!data || !data.challenge) return;
            state.dailyChallenge = data.challenge;
            const c = data.challenge;
            const veh = getVehicleById(c.vehicleId);
            const diff = getDifficultyById(c.difficulty);
            dom.dailyChallengeTitle.textContent = c.title;
            dom.dailyChallengeMeta.textContent =
                `${veh.name} • ${diff.label} Paragraph • ${c.duration}s • Target: ${c.targetWpm}+ WPM & ${c.targetAccuracy}%+ Acc`;
            dom.dailyStatusBadge.classList.toggle('hidden', !data.completedToday);
        } catch (e) {}
    }

    let profileLookupTimer = null;
    function scheduleSetupProfileLookup(name) {
        clearTimeout(profileLookupTimer);
        profileLookupTimer = setTimeout(() => {
            lookupAndRenderSetupProfile(name);
            refreshDailyChallenge(name);
        }, 200);
    }

    function renderNewRacerCard() {
        state.activeProfile = null;
        dom.setupStreakCard.classList.remove('has-streak');
        dom.streakGreetingTitle.textContent = 'Welcome, New Racer!';
        dom.streakRuleNote.textContent = 'Complete races with at least 90% accuracy to start your typing streak.';
        dom.setupCurrentStreak.textContent = '0';
        dom.setupBestStreak.textContent = '0';
        dom.setupPersonalBest.textContent = 'Not yet available';
        dom.setupTotalRacesBox.classList.add('hidden');
        dom.setupAchievementsPreview.classList.add('hidden');
        dom.setupAchievementsPreview.innerHTML = '';
        dom.btnOpenRacerProfile.classList.add('hidden');
    }

    async function lookupAndRenderSetupProfile(rawName) {
        const trimmed = String(rawName || '').trim();
        if (!trimmed) {
            renderNewRacerCard();
            return;
        }

        try {
            const data = await Api.fetchProfile(trimmed);
            if (dom.playerNameInput.value.trim().toLowerCase() !== trimmed.toLowerCase()) {
                return;
            }
            if (!data.exists || !data.profile || data.profile.totalRaces === 0) {
                renderNewRacerCard();
                return;
            }

            const p = data.profile;
            state.activeProfile = p;

            dom.setupStreakCard.classList.toggle('has-streak', p.currentStreak > 0);
            dom.streakGreetingTitle.textContent = `WELCOME BACK, ${p.playerName.toUpperCase()}!`;
            dom.streakRuleNote.textContent = 'Keep 90%+ accuracy in completed races to extend your active streak.';
            dom.setupCurrentStreak.textContent = String(p.currentStreak);
            dom.setupBestStreak.textContent = String(p.bestStreak);
            dom.setupPersonalBest.textContent = p.personalBestWpm > 0 ? `${p.personalBestWpm} WPM` : 'Not yet available';

            dom.setupTotalRacesBox.classList.remove('hidden');
            dom.setupTotalRaces.textContent = String(p.totalRaces);
            dom.btnOpenRacerProfile.classList.remove('hidden');

            const unlocked = (p.achievements || []).filter((a) => a.unlocked);
            if (unlocked.length > 0) {
                dom.setupAchievementsPreview.classList.remove('hidden');
                dom.setupAchievementsPreview.innerHTML = unlocked
                    .map((a) => `<span class="mini-badge-pill">${a.icon} ${escapeHtml(a.title)}</span>`)
                    .join('');
            } else {
                dom.setupAchievementsPreview.classList.add('hidden');
                dom.setupAchievementsPreview.innerHTML = '';
            }
        } catch (err) {
            renderNewRacerCard();
        }
    }

    function showSetupError(msg) {
        dom.setupErrorBanner.textContent = msg;
        dom.setupErrorBanner.classList.remove('hidden');
        dom.setupErrorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function clearSetupError() {
        dom.setupErrorBanner.textContent = '';
        dom.setupErrorBanner.classList.add('hidden');
    }

    function showLoginStatus(msg) {
        dom.setupLoginStatus.textContent = msg;
        dom.setupLoginStatus.classList.remove('hidden');
    }

    function clearLoginStatus() {
        dom.setupLoginStatus.textContent = '';
        dom.setupLoginStatus.classList.add('hidden');
    }

    async function performRacerLogin(rawName) {
        const clean = String(rawName || '').trim().replace(/\s+/g, ' ');
        if (!clean) {
            showSetupError('Please enter your racer name to log in.');
            dom.playerNameInput.focus();
            return null;
        }
        clearSetupError();
        state.setup.playerName = clean;
        dom.playerNameInput.value = clean;
        savePreferences();

        try {
            const res = await Api.loginRacer(clean);
            state.loggedInKey = clean.toLowerCase();

            if (res.leaderboardCleared) {
                showLoginStatus(`New racer "${clean}" logged in — Championship Leaderboard has been cleared!`);
            } else if (res.isNewUser) {
                showLoginStatus(`Logged in as new racer "${clean}".`);
            } else {
                showLoginStatus(`Welcome back, ${res.profile.playerName}! Existing streak and leaderboard loaded.`);
            }

            await lookupAndRenderSetupProfile(clean);
            await refreshDailyChallenge(clean);
            return res;
        } catch (err) {
            showSetupError(err.message || 'Unable to log in racer.');
            return null;
        }
    }

    async function startDailyChallengeRace() {
        const name = dom.playerNameInput.value.trim().replace(/\s+/g, ' ');
        if (!name) {
            showSetupError('Please enter your racer name before starting the Daily Racing Challenge.');
            dom.playerNameInput.focus();
            return;
        }
        if (!state.dailyChallenge) {
            await refreshDailyChallenge(name);
        }
        if (!state.dailyChallenge) {
            showSetupError('Daily Challenge is currently unavailable.');
            return;
        }
        if (state.loggedInKey !== name.toLowerCase()) {
            const loginRes = await performRacerLogin(name);
            if (!loginRes) return;
        }

        const c = state.dailyChallenge;
        state.pendingDailyRun = {
            isDailyChallenge: true,
            dailyDate: c.dateKey,
            vehicleId: c.vehicleId,
            vehicleColor: state.setup.vehicleColor || 'default',
            contentType: c.contentType,
            difficulty: c.difficulty,
            mode: 'timed',
            duration: c.duration,
            passage: pickDailyPassage(c.seed, c.contentType, c.difficulty)
        };
        clearSetupError();
        startCountdownSequence(state.pendingDailyRun);
    }

    async function validateAndStartRace() {
        const name = dom.playerNameInput.value.trim().replace(/\s+/g, ' ');
        state.setup.playerName = name;
        savePreferences();

        if (!name) {
            showSetupError('Please enter your racer name before starting the race.');
            dom.playerNameInput.focus();
            return;
        }
        if (!state.setup.vehicleId) {
            showSetupError('Please select one of the 6 racing vehicles.');
            return;
        }
        if (state.setup.mode === 'timed' && ![30, 60, 90, 120].includes(state.setup.duration)) {
            showSetupError('Please choose a timed race duration (30s, 60s, 90s, or 120s).');
            return;
        }
        if (!state.setup.contentType) {
            showSetupError('Please choose a typing content mode (Sentence, Paragraph, or Random Text).');
            return;
        }

        if (state.loggedInKey !== name.toLowerCase()) {
            const loginRes = await performRacerLogin(name);
            if (!loginRes) return;
        }

        clearSetupError();
        state.pendingDailyRun = null;

        const config = {
            isDailyChallenge: false,
            dailyDate: '',
            vehicleId: state.setup.vehicleId,
            vehicleColor: state.setup.vehicleColor || 'default',
            contentType: state.setup.contentType,
            difficulty: state.setup.difficulty || 'medium',
            mode: state.setup.mode,
            duration: state.setup.mode === 'free' ? 0 : state.setup.duration
        };

        if (config.mode === 'timed') {
            startCountdownSequence(config);
        } else {
            // Free Practice skips countdown and displays elapsed-time counter directly
            beginTypingRace(config);
        }
    }

    /* =========================================================
       Countdown Screen (Timed Practice Only: 3 -> 2 -> 1 -> GO!)
       ========================================================= */

    function startCountdownSequence(raceConfig) {
        navigateTo('countdown');

        const vehicle = getVehicleById(raceConfig.vehicleId);
        const content = getContentTypeById(raceConfig.contentType);
        const diff = getDifficultyById(raceConfig.difficulty);

        dom.countdownMeta.innerHTML = `
            <span class="meta-pill">Racer: ${escapeHtml(state.setup.playerName)}</span>
            <span class="meta-pill">${escapeHtml(vehicle.name)}</span>
            <span class="meta-pill">${raceConfig.isDailyChallenge ? 'Daily Challenge • ' : ''}${escapeHtml(content.label)} (${escapeHtml(diff.label)}) • ${raceConfig.duration}s</span>
        `;

        drawCountdownPreview(dom.countdownCanvas, vehicle.id, raceConfig.vehicleColor);

        const steps = [
            { text: '3', delay: 0, sound: 3, lightIndex: 0, lightClass: 'lit-red', isGo: false },
            { text: '2', delay: 850, sound: 2, lightIndex: 1, lightClass: 'lit-red', isGo: false },
            { text: '1', delay: 1700, sound: 1, lightIndex: 2, lightClass: 'lit-yellow', isGo: false },
            { text: 'GO!', delay: 2550, sound: 'go', lightIndex: 3, lightClass: 'lit-green', isGo: true }
        ];

        dom.gantryBulbs.forEach((b) => {
            b.className = 'gantry-bulb';
        });

        steps.forEach((step) => {
            const id = setTimeout(() => {
                if (state.currentView !== 'countdown') return;

                dom.countdownNumber.textContent = step.text;
                dom.countdownNumber.classList.remove('pop', 'is-go');
                void dom.countdownNumber.offsetWidth;
                dom.countdownNumber.classList.add('pop');
                if (step.isGo) {
                    dom.countdownNumber.classList.add('is-go');
                    dom.gantryBulbs.forEach((b, idx) => {
                        if (idx < 3) b.className = 'gantry-bulb';
                    });
                }

                if (dom.gantryBulbs[step.lightIndex]) {
                    dom.gantryBulbs[step.lightIndex].classList.add(step.lightClass);
                }

                AudioFX.playCountdownTick(step.sound);
            }, step.delay);
            state.countdownTimers.push(id);
        });

        const launchTimer = setTimeout(() => {
            if (state.currentView === 'countdown') {
                beginTypingRace(raceConfig);
            }
        }, 3200);
        state.countdownTimers.push(launchTimer);
    }

    /* =========================================================
       Live Typing Race Engine (Timed & Free Practice)
       ========================================================= */

    function createRaceId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID();
        }
        return 'race-' + Date.now() + '-' + Math.random().toString(16).slice(2);
    }

    function renderPassageIntoBox(passage) {
        dom.racePassageBox.innerHTML = '';
        const frag = document.createDocumentFragment();
        const spans = [];
        for (let i = 0; i < passage.length; i++) {
            const span = document.createElement('span');
            span.textContent = passage[i];
            span.className = i === 0 ? 'passage-char char-current' : 'passage-char char-pending';
            frag.appendChild(span);
            spans.push(span);
        }
        dom.racePassageBox.appendChild(frag);
        dom.racePassageBox.scrollTop = 0;
        return spans;
    }

    function beginTypingRace(raceConfig) {
        navigateTo('race');

        const vehicle = getVehicleById(raceConfig.vehicleId);
        const content = getContentTypeById(raceConfig.contentType);
        const diff = getDifficultyById(raceConfig.difficulty);
        const passage = raceConfig.passage || pickPassage(raceConfig.contentType, state.race.previousPassage, raceConfig.difficulty);
        const currentStreak = state.activeProfile ? state.activeProfile.currentStreak : 0;
        const isFree = raceConfig.mode === 'free';

        state.race = {
            raceId: createRaceId(),
            isDailyChallenge: Boolean(raceConfig.isDailyChallenge),
            dailyDate: raceConfig.dailyDate || '',
            mode: raceConfig.mode,
            difficulty: raceConfig.difficulty,
            vehicleId: raceConfig.vehicleId,
            vehicleColor: raceConfig.vehicleColor || 'default',
            contentType: raceConfig.contentType,
            duration: isFree ? 0 : raceConfig.duration,
            passage,
            initialPassage: passage,
            previousPassage: passage,
            typedText: '',
            lapNumber: 1,
            completedLapsCorrect: 0,
            completedLapsChars: 0,
            started: false,
            finished: false,
            submitted: false,
            startTimeMs: 0,
            totalKeystrokes: 0,
            correctKeystrokes: 0,
            lastFrameTimeMs: -1,
            replayFrames: [],
            timerInterval: null,
            charSpans: []
        };

        dom.dashPlayerName.textContent = state.setup.playerName;
        dom.dashVehicleName.textContent = vehicle.shortName;
        dom.dashPracticeMode.textContent = isFree
            ? `Free (${diff.label})`
            : raceConfig.isDailyChallenge
                ? `Daily (${raceConfig.duration}s)`
                : `Timed ${raceConfig.duration}s`;

        dom.dashTimerLabel.textContent = isFree ? 'ELAPSED TIME' : 'TIME LEFT';
        dom.dashTimeLeft.textContent = isFree ? '00:00' : `${raceConfig.duration}s`;
        dom.dashTimerCard.classList.remove('urgent');
        dom.dashLiveWpm.textContent = '0';
        dom.dashLiveAccuracy.textContent = '100%';
        dom.dashLiveStreak.textContent = `🔥 ${currentStreak}`;
        dom.trackEnvBadge.textContent = vehicle.envLabel;
        dom.trackLapBadge.classList.toggle('hidden', !isFree);
        dom.trackLapBadge.textContent = 'LAP 1';
        dom.trackProgressPct.textContent = '0%';

        dom.racePromptHint.textContent = isFree
            ? 'Free Practice: No time limit — start typing and click SUBMIT RACE whenever you wish!'
            : 'Start typing below to ignite the countdown clock!';
        dom.raceCharCounter.textContent = `0 / ${passage.length} chars`;

        state.race.charSpans = renderPassageIntoBox(passage);

        dom.raceInput.value = '';
        dom.raceInput.disabled = false;
        dom.btnSubmitRace.disabled = false;

        state.renderers.race = createRaceTrackRenderer(dom.raceTrackCanvas, vehicle.id, state.race.vehicleColor);
        state.renderers.race.updateState(0, 0);

        requestAnimationFrame(() => dom.raceInput.focus());
    }

    function computeLiveMetrics() {
        const r = state.race;
        const target = r.passage;
        const typed = r.typedText;
        const isFree = r.mode === 'free';

        let currentCorrect = 0;
        const limit = Math.min(typed.length, target.length);
        for (let i = 0; i < limit; i++) {
            if (typed[i] === target[i]) {
                currentCorrect++;
            }
        }

        const totalCorrectChars = r.completedLapsCorrect + currentCorrect;
        const totalTypedChars = r.completedLapsChars + typed.length;

        const rawElapsedMs = r.started ? Math.max(0, Date.now() - r.startTimeMs) : 0;
        const maxDurationMs = r.duration * 1000;
        const elapsedMs = isFree ? rawElapsedMs : Math.min(rawElapsedMs, maxDurationMs);

        let wpm = 0;
        if (r.started && totalCorrectChars > 0) {
            const minutes = Math.max(elapsedMs, 1000) / 60000;
            wpm = Math.round((totalCorrectChars / 5) / minutes);
        }

        let accuracy = r.started ? 0 : 100;
        if (r.totalKeystrokes > 0) {
            accuracy = Math.round((r.correctKeystrokes / r.totalKeystrokes) * 1000) / 10;
        } else if (r.finished) {
            accuracy = 0;
        }

        const remainingSec = isFree
            ? 0
            : r.started
                ? Math.max(0, Math.ceil((maxDurationMs - elapsedMs) / 1000))
                : r.duration;

        const elapsedSec = r.started ? Math.floor(elapsedMs / 1000) : 0;
        const actualTimeTaken = r.started
            ? isFree
                ? Math.max(1, Math.round(elapsedMs / 1000))
                : Math.min(r.duration, Math.max(1, Math.round(elapsedMs / 1000)))
            : 0;

        const progress = target.length > 0 ? Math.min(1, typed.length / target.length) : 0;
        const totalErrors = Math.max(0, r.totalKeystrokes - r.correctKeystrokes);

        return {
            currentCorrect,
            totalCorrectChars,
            totalTypedChars,
            totalErrors,
            wpm,
            accuracy,
            remainingSec,
            elapsedSec,
            actualTimeTaken,
            progress,
            elapsedMs
        };
    }

    function recordReplayFrame(metrics, force = false) {
        const r = state.race;
        if (!r.started) return;
        const nowRel = Math.round(metrics.elapsedMs);
        if (!force && r.lastFrameTimeMs >= 0 && nowRel - r.lastFrameTimeMs < 140) {
            return;
        }
        if (r.replayFrames.length >= 340 && !force) {
            return;
        }
        r.lastFrameTimeMs = nowRel;
        r.replayFrames.push({
            t: nowRel,
            p: Number(metrics.progress.toFixed(3)),
            w: metrics.wpm,
            l: r.lapNumber === 1 ? r.typedText.length : r.initialPassage.length
        });
    }

    function updatePassageHighlights() {
        const r = state.race;
        const target = r.passage;
        const typed = r.typedText;
        const spans = r.charSpans;

        for (let i = 0; i < spans.length; i++) {
            const span = spans[i];
            if (i < typed.length) {
                span.className = typed[i] === target[i] ? 'passage-char char-correct' : 'passage-char char-wrong';
            } else if (i === typed.length) {
                span.className = 'passage-char char-current';
            } else {
                span.className = 'passage-char char-pending';
            }
        }

        if (typed.length < spans.length) {
            const activeSpan = spans[typed.length];
            const box = dom.racePassageBox;
            const spanTop = activeSpan.offsetTop - box.offsetTop;
            if (spanTop > box.scrollTop + box.clientHeight - 48 || spanTop < box.scrollTop) {
                box.scrollTop = Math.max(0, spanTop - 36);
            }
        }
    }

    function updateRaceUi() {
        const metrics = computeLiveMetrics();
        const isFree = state.race.mode === 'free';

        if (isFree) {
            dom.dashTimeLeft.textContent = formatClockMMSS(metrics.elapsedSec);
            dom.dashTimerCard.classList.remove('urgent');
        } else {
            dom.dashTimeLeft.textContent = `${metrics.remainingSec}s`;
            dom.dashTimerCard.classList.toggle('urgent', state.race.started && metrics.remainingSec <= 10);
        }

        dom.dashLiveWpm.textContent = String(metrics.wpm);
        dom.dashLiveAccuracy.textContent = `${metrics.accuracy}%`;

        const pct = Math.round(metrics.progress * 100);
        dom.trackProgressPct.textContent = `${pct}%`;
        dom.raceCharCounter.textContent = `${state.race.typedText.length} / ${state.race.passage.length} chars`;

        if (state.renderers.race) {
            state.renderers.race.updateState(metrics.progress, metrics.wpm);
        }
        AudioFX.updateEngineRpm(metrics.wpm);

        return metrics;
    }

    function startRaceClockIfNeeded() {
        if (state.race.started) return;
        state.race.started = true;
        state.race.startTimeMs = Date.now();
        dom.racePromptHint.textContent = state.race.mode === 'free'
            ? 'Free Practice elapsed clock running — click SUBMIT RACE whenever you finish!'
            : 'Clock running — keep your fingers moving!';
        AudioFX.startEngine();

        state.race.timerInterval = setInterval(() => {
            if (state.race.finished) return;
            const metrics = updateRaceUi();
            recordReplayFrame(metrics, false);
            // ONLY Timed Practice ends automatically on timeout
            if (state.race.mode === 'timed' && metrics.remainingSec <= 0) {
                finishRace(true);
            }
        }, 200);
    }

    function advanceFreePracticeLap() {
        const r = state.race;
        let currentCorrect = 0;
        for (let i = 0; i < r.passage.length; i++) {
            if (r.typedText[i] === r.passage[i]) currentCorrect++;
        }
        r.completedLapsCorrect += currentCorrect;
        r.completedLapsChars += r.passage.length;
        r.lapNumber += 1;

        const nextPassage = pickPassage(r.contentType, r.passage, r.difficulty);
        r.passage = nextPassage;
        r.previousPassage = nextPassage;
        r.typedText = '';

        dom.trackLapBadge.textContent = `LAP ${r.lapNumber}`;
        dom.raceInput.value = '';
        r.charSpans = renderPassageIntoBox(nextPassage);
        updateRaceUi();
    }

    function handleRaceInput() {
        if (state.currentView !== 'race' || state.race.finished) {
            return;
        }

        let raw = dom.raceInput.value.replace(/\r?\n/g, '');
        if (raw.length > state.race.passage.length) {
            raw = raw.slice(0, state.race.passage.length);
            dom.raceInput.value = raw;
        }

        const prev = state.race.typedText;
        if (!state.race.started && raw.length > 0) {
            startRaceClockIfNeeded();
        }

        if (raw.length > prev.length) {
            const addedSliceStart = prev.length;
            let lastCharCorrect = true;
            if (raw.startsWith(prev)) {
                for (let i = addedSliceStart; i < raw.length; i++) {
                    state.race.totalKeystrokes++;
                    const isMatch = raw[i] === state.race.passage[i];
                    if (isMatch) state.race.correctKeystrokes++;
                    lastCharCorrect = isMatch;
                }
            } else {
                const delta = raw.length - prev.length;
                state.race.totalKeystrokes += delta;
                for (let i = Math.max(0, raw.length - delta); i < raw.length; i++) {
                    const isMatch = raw[i] === state.race.passage[i];
                    if (isMatch) state.race.correctKeystrokes++;
                    lastCharCorrect = isMatch;
                }
            }
            AudioFX.playKeystroke(lastCharCorrect);
        } else if (raw !== prev && raw.length === prev.length) {
            for (let i = 0; i < raw.length; i++) {
                if (raw[i] !== prev[i]) {
                    state.race.totalKeystrokes++;
                    const isMatch = raw[i] === state.race.passage[i];
                    if (isMatch) state.race.correctKeystrokes++;
                    AudioFX.playKeystroke(isMatch);
                }
            }
        }

        state.race.typedText = raw;
        updatePassageHighlights();
        const metrics = updateRaceUi();
        recordReplayFrame(metrics, false);

        if (raw.length >= state.race.passage.length) {
            if (state.race.mode === 'free') {
                // Free Practice never ends automatically: chain to next lap seamlessly
                advanceFreePracticeLap();
            } else {
                finishRace(false);
            }
        }
    }

    async function finishRace(isTimeout) {
        if (state.race.finished || state.race.submitted) {
            return;
        }
        state.race.finished = true;
        state.race.submitted = true;
        AudioFX.stopEngine();

        if (state.race.timerInterval) {
            clearInterval(state.race.timerInterval);
            state.race.timerInterval = null;
        }

        dom.raceInput.disabled = true;
        dom.btnSubmitRace.disabled = true;

        const r = state.race;
        const isFree = r.mode === 'free';
        const finalMetrics = computeLiveMetrics();
        recordReplayFrame(finalMetrics, true);

        const finalTimeTaken = !r.started
            ? 0
            : isTimeout && !isFree
                ? r.duration
                : finalMetrics.actualTimeTaken;

        let finalWpm = 0;
        if (r.started && finalMetrics.totalCorrectChars > 0) {
            const exactSeconds = isTimeout && !isFree
                ? r.duration
                : Math.max(1, finalMetrics.elapsedMs / 1000);
            finalWpm = Math.round((finalMetrics.totalCorrectChars / 5) / (exactSeconds / 60));
        }

        const finalAccuracy = r.totalKeystrokes === 0
            ? 0
            : Math.round((r.correctKeystrokes / r.totalKeystrokes) * 1000) / 10;

        if (state.renderers.race) {
            state.renderers.race.updateState(
                !isFree && r.typedText.length >= r.passage.length ? 1 : finalMetrics.progress,
                finalWpm
            );
        }

        const payload = {
            raceId: r.raceId,
            playerName: state.setup.playerName,
            mode: r.mode,
            difficulty: r.difficulty,
            vehicleId: r.vehicleId,
            vehicleColor: r.vehicleColor,
            contentType: r.contentType,
            duration: r.duration,
            wpm: finalWpm,
            accuracy: finalAccuracy,
            timeTaken: finalTimeTaken,
            typedChars: finalMetrics.totalTypedChars,
            correctChars: finalMetrics.totalCorrectChars,
            errors: finalMetrics.totalErrors,
            isDailyChallenge: r.isDailyChallenge,
            dailyDate: r.dailyDate,
            passage: r.initialPassage,
            replayFrames: r.replayFrames
        };

        showResultsScreen(payload);
    }

    /* =========================================================
       Results Page
       ========================================================= */

    function pickMotivation({ wpm, accuracy, isNewPb, streakExtended, dailyCompleted }) {
        if (dailyCompleted) return 'Daily Challenge Conquered!';
        if (isNewPb && wpm > 0) return 'New Personal Best!';
        if (accuracy >= 100 && wpm > 0) return 'Accuracy Champion!';
        if (streakExtended) return 'Streak Extended!';
        if (wpm >= 70 && accuracy >= 90) return 'Amazing Speed!';
        return "You're a Rising Champion!";
    }

    function animateCounter(el, target, formatter) {
        const duration = 680;
        const start = performance.now();
        function step(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = formatter(target * eased);
            if (t < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = formatter(target);
            }
        }
        requestAnimationFrame(step);
    }

    async function showResultsScreen(resultPayload) {
        navigateTo('results');
        AudioFX.playRaceComplete();

        const vehicle = getVehicleById(resultPayload.vehicleId);
        const colorInfo = getVehicleColors(vehicle.id, resultPayload.vehicleColor);

        dom.resultsModeKicker.textContent = resultPayload.isDailyChallenge
            ? 'DAILY CHALLENGE COMPLETE'
            : resultPayload.mode === 'free'
                ? 'FREE PRACTICE COMPLETE'
                : `TIMED PRACTICE (${resultPayload.duration}s)`;
        dom.resultsPlayerLabel.textContent = `Racer: ${resultPayload.playerName}`;
        dom.resultsVehicleBanner.textContent = `${vehicle.name.toUpperCase()} • ${colorInfo.label.toUpperCase()}`;

        state.renderers.results = createResultsFinishRenderer(
            dom.resultsFinishCanvas,
            vehicle.id,
            resultPayload.vehicleColor
        );

        animateCounter(dom.resultWpm, resultPayload.wpm, (v) => String(Math.round(v)));
        animateCounter(dom.resultAccuracy, resultPayload.accuracy, (v) => `${v.toFixed(1)}%`);
        animateCounter(dom.resultTime, resultPayload.timeTaken, (v) => formatMinutesSeconds(v));

        dom.resultCorrectChars.textContent = `✓ Correct Characters: ${resultPayload.correctChars}`;
        dom.resultErrorChars.textContent = `✕ Errors: ${resultPayload.errors}`;

        dom.resultsPbBadge.classList.add('hidden');
        dom.resultsAchievementsBox.classList.add('hidden');
        dom.resultsUnlocksList.innerHTML = '';
        dom.resultsMotivation.textContent = pickMotivation({
            wpm: resultPayload.wpm,
            accuracy: resultPayload.accuracy,
            isNewPb: false,
            streakExtended: resultPayload.accuracy >= 90 && resultPayload.typedChars > 0,
            dailyCompleted: false
        });
        dom.resultsSaveStatus.textContent = 'Saving race telemetry, streak, and profile...';

        try {
            const response = await Api.submitRaceResult(resultPayload);
            if (response.profile) {
                state.activeProfile = response.profile;
                dom.resultsCurrentStreak.textContent = String(response.profile.currentStreak);
                dom.resultsBestStreak.textContent = String(response.profile.bestStreak);
            }

            dom.resultsStreakNote.classList.remove('reset');
            if (response.streakExtended) {
                dom.resultsStreakNote.textContent = 'Streak Extended (90%+ Accuracy)';
            } else {
                dom.resultsStreakNote.textContent = 'Streak Reset (<90% Accuracy)';
                dom.resultsStreakNote.classList.add('reset');
            }

            const isPb = Boolean(response.isNewPersonalBest && resultPayload.wpm > 0);
            if (isPb) {
                dom.resultsPbBadge.classList.remove('hidden');
                dom.resultsPbBadge.textContent = `⚡ New Personal Best: ${resultPayload.wpm} WPM!`;
            }

            dom.resultsMotivation.textContent = pickMotivation({
                wpm: resultPayload.wpm,
                accuracy: resultPayload.accuracy,
                isNewPb: isPb,
                streakExtended: Boolean(response.streakExtended),
                dailyCompleted: Boolean(response.dailyChallengeCompleted)
            });

            const achUnlocks = Array.isArray(response.newlyUnlockedAchievements) ? response.newlyUnlockedAchievements : [];
            const trophyUnlocks = Array.isArray(response.newlyUnlockedTrophies) ? response.newlyUnlockedTrophies : [];
            const allUnlocks = [
                ...achUnlocks.map((a) => `${a.icon} ${a.title}`),
                ...trophyUnlocks.map((t) => `🏆 ${t.title}`)
            ];

            if (allUnlocks.length > 0) {
                dom.resultsAchievementsBox.classList.remove('hidden');
                dom.resultsUnlocksList.innerHTML = allUnlocks
                    .map((label) => `<span class="unlock-pill">${escapeHtml(label)}</span>`)
                    .join('');
                AudioFX.playAchievementUnlock();
                launchConfetti(dom.confettiCanvas);
            } else if (isPb || response.dailyChallengeCompleted) {
                launchConfetti(dom.confettiCanvas);
            }

            const rankText = response.rank ? ` (Championship Rank #${response.rank})` : '';
            dom.resultsSaveStatus.textContent = `Saved persistently for ${resultPayload.playerName}${rankText}.`;
        } catch (err) {
            dom.resultsSaveStatus.textContent = `Could not save to server: ${err.message}`;
        }

        window.dispatchEvent(new CustomEvent('typestorm:raceCompleted', { detail: resultPayload }));
    }

    /* =========================================================
       Player Profile, Trophies, Achievements, History & Reset
       ========================================================= */

    async function openProfilePage(requestedName) {
        dom.profileEmptyState.classList.add('hidden');
        dom.profileContent.classList.add('hidden');

        let allProfiles = [];
        try {
            const listRes = await Api.fetchAllProfiles();
            allProfiles = Array.isArray(listRes.profiles) ? listRes.profiles : [];
        } catch (e) {}

        let targetName = String(requestedName || '').trim();
        if (!targetName && allProfiles.length > 0) {
            targetName = allProfiles[0].playerName;
        }

        renderProfileQuickPills(allProfiles, targetName);
        dom.profileSearchInput.value = targetName;

        if (!targetName) {
            state.currentProfileName = '';
            dom.profileEmptyTitle.textContent = 'No Racer Profiles Yet';
            dom.profileEmptyDesc.textContent =
                'Complete your first race to build your racer profile, unlock trophies, and watch replays.';
            dom.profileEmptyState.classList.remove('hidden');
            return;
        }

        await loadAndRenderProfile(targetName);
    }

    function renderProfileQuickPills(profiles, activeName) {
        if (!profiles || profiles.length === 0) {
            dom.profileRacerPills.innerHTML = '';
            return;
        }
        const normalizedActive = String(activeName || '').trim().toLowerCase();
        dom.profileRacerPills.innerHTML = profiles
            .slice(0, 10)
            .map((p) => {
                const isActive = p.playerName.toLowerCase() === normalizedActive;
                return `<button type="button" class="racer-switch-pill ${isActive ? 'active' : ''}" data-profile-name="${escapeHtml(p.playerName)}">
                    <span>${escapeHtml(p.playerName)}</span>
                    <span class="mono">(${p.personalBestWpm} WPM)</span>
                </button>`;
            })
            .join('');

        dom.profileRacerPills.querySelectorAll('.racer-switch-pill').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const chosen = btn.getAttribute('data-profile-name');
                dom.profileSearchInput.value = chosen;
                renderProfileQuickPills(profiles, chosen);
                await loadAndRenderProfile(chosen);
            });
        });
    }

    async function loadAndRenderProfile(playerName) {
        const clean = String(playerName || '').trim();
        if (!clean) {
            state.currentProfileName = '';
            dom.profileContent.classList.add('hidden');
            dom.profileEmptyTitle.textContent = 'Enter a Racer Name';
            dom.profileEmptyDesc.textContent = 'Type a racer name above to view streaks, trophies, and replays.';
            dom.profileEmptyState.classList.remove('hidden');
            return;
        }

        try {
            const data = await Api.fetchProfile(clean);
            if (!data.exists || !data.profile || data.profile.totalRaces === 0) {
                state.currentProfileName = '';
                dom.profileContent.classList.add('hidden');
                dom.profileEmptyTitle.textContent = `No Completed Races Found for "${clean}"`;
                dom.profileEmptyDesc.textContent = 'Complete a Timed or Free Practice race to unlock this profile!';
                dom.profileEmptyState.classList.remove('hidden');
                return;
            }

            const p = data.profile;
            state.currentProfileName = p.playerName;
            dom.profileEmptyState.classList.add('hidden');
            dom.profileContent.classList.remove('hidden');

            dom.profilePlayerName.textContent = p.playerName;
            dom.profileFlameSummary.textContent = `🔥 ${p.currentStreak} Active Streak`;

            dom.profCurrentStreak.textContent = String(p.currentStreak);
            dom.profBestStreak.textContent = String(p.bestStreak);
            dom.profPbWpm.textContent = `${p.personalBestWpm}`;
            dom.profAvgAccuracy.textContent = `${Number(p.averageAccuracy).toFixed(1)}%`;
            dom.profTotalRaces.textContent = String(p.totalRaces);
            dom.profTotalAchievements.textContent = `${p.totalAchievements} / ${p.achievements.length}`;

            drawProfileProgressChart(dom.profileProgressCanvas, p.history);

            // Trophy Collection
            const trophies = Array.isArray(p.trophies) ? p.trophies : [];
            dom.profTrophyCount.textContent = `${p.totalTrophies || 0} / ${trophies.length} Trophies`;
            dom.profileTrophiesGrid.innerHTML = trophies
                .map((tr) => {
                    const statusText = tr.unlocked
                        ? `EARNED • ${formatShortDate(tr.unlockedAt)}`
                        : `LOCKED • ${tr.requirement}`;
                    const tierClass = tr.unlocked ? `unlocked trophy-tier-${tr.tier}` : 'locked';
                    return `
                        <div class="achievement-card ${tierClass}">
                            <div class="ach-icon" aria-hidden="true">${getTrophySvg(tr.tier, tr.unlocked)}</div>
                            <div class="ach-body">
                                <span class="ach-title">${escapeHtml(tr.title)}</span>
                                <p class="ach-desc">${escapeHtml(tr.description)}</p>
                                <span class="ach-status">${escapeHtml(statusText)}</span>
                            </div>
                        </div>
                    `;
                })
                .join('');

            // Achievements
            dom.profileAchievementsGrid.innerHTML = p.achievements
                .map((badge) => {
                    const statusText = badge.unlocked
                        ? `UNLOCKED • ${formatShortDate(badge.unlockedAt)}`
                        : `LOCKED • ${badge.requirement}`;
                    return `
                        <div class="achievement-card ${badge.unlocked ? 'unlocked' : 'locked'}">
                            <div class="ach-icon" aria-hidden="true">${badge.unlocked ? badge.icon : '🔒'}</div>
                            <div class="ach-body">
                                <span class="ach-title">${escapeHtml(badge.title)}</span>
                                <p class="ach-desc">${escapeHtml(badge.description)}</p>
                                <span class="ach-status">${escapeHtml(statusText)}</span>
                            </div>
                        </div>
                    `;
                })
                .join('');

            // Race History + Replay Buttons
            dom.profileHistoryTbody.innerHTML = p.history
                .map((race, idx) => {
                    const vehicle = getVehicleById(race.vehicleId);
                    const raceNum = p.history.length - idx;
                    const modeLabel = race.mode === 'free'
                        ? `Free (${getDifficultyById(race.difficulty || 'medium').label})`
                        : `Timed ${race.duration}s`;
                    const hasReplay = Array.isArray(race.replayFrames) && race.replayFrames.length > 0 && race.passage;
                    const replayCell = hasReplay
                        ? `<button type="button" class="btn btn-secondary btn-sm btn-replay-row" data-history-idx="${idx}">▶ Replay</button>`
                        : `<span class="text-muted">—</span>`;

                    return `
                        <tr>
                            <td class="mono">#${raceNum}</td>
                            <td>
                                <span class="lb-vehicle-cell">
                                    ${getVehicleSvg(vehicle.id, 'mini', race.vehicleColor || 'default')}
                                    <span>${escapeHtml(vehicle.shortName)}</span>
                                </span>
                            </td>
                            <td>${escapeHtml(modeLabel)}</td>
                            <td class="lb-wpm">${race.wpm} WPM</td>
                            <td class="mono">${Number(race.accuracy).toFixed(1)}%</td>
                            <td class="mono">${formatMinutesSeconds(race.timeTaken)}</td>
                            <td>
                                <span class="streak-chip-cell">
                                    ${race.qualifying ? '🔥' : '↺'} ${race.streakAfter}
                                </span>
                            </td>
                            <td>${replayCell}</td>
                        </tr>
                    `;
                })
                .join('');

            dom.profileHistoryTbody.querySelectorAll('.btn-replay-row').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const idx = Number(btn.getAttribute('data-history-idx'));
                    const race = p.history[idx];
                    if (race) openReplayModal(p.playerName, race);
                });
            });
        } catch (err) {
            dom.profileContent.classList.add('hidden');
            dom.profileEmptyTitle.textContent = 'Profile Unavailable';
            dom.profileEmptyDesc.textContent = err.message;
            dom.profileEmptyState.classList.remove('hidden');
        }
    }

    function formatShortDate(iso) {
        if (!iso) return '';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '';
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    }

    /* =========================================================
       Race Replay Engine
       ========================================================= */

    function openReplayModal(playerName, raceData) {
        closeReplayModal();
        const vehicle = getVehicleById(raceData.vehicleId);

        dom.replayMetaRow.innerHTML = `
            <span class="meta-pill">Racer: ${escapeHtml(playerName)}</span>
            <span class="meta-pill">${escapeHtml(vehicle.name)}</span>
            <span class="meta-pill">${raceData.wpm} WPM • ${Number(raceData.accuracy).toFixed(1)}% • ${formatMinutesSeconds(raceData.timeTaken)}</span>
        `;

        state.replay = {
            active: true,
            playing: true,
            speed: 1,
            rafId: 0,
            raceData,
            simTimeMs: 0,
            lastTickMs: performance.now(),
            renderer: createRaceTrackRenderer(dom.replayCanvas, vehicle.id, raceData.vehicleColor || 'default')
        };

        dom.btnReplayToggle.textContent = 'Pause';
        dom.btnReplaySpeed.textContent = 'Speed: 1x';
        dom.replayModal.classList.remove('hidden');

        renderReplayFrame(0);
        state.replay.rafId = requestAnimationFrame(stepReplay);
    }

    function renderReplayFrame(simMs) {
        const data = state.replay.raceData;
        if (!data || !data.replayFrames || data.replayFrames.length === 0) return;

        const frames = data.replayFrames;
        const maxT = Math.max(1000, frames[frames.length - 1].t || (data.timeTaken * 1000));
        const clampedMs = Math.min(simMs, maxT);

        let active = frames[0];
        for (let i = 0; i < frames.length; i++) {
            if (frames[i].t <= clampedMs) {
                active = frames[i];
            } else {
                break;
            }
        }

        if (state.replay.renderer) {
            state.replay.renderer.updateState(active.p, active.w);
        }

        const passage = data.passage || '';
        const typedLen = Math.min(passage.length, active.l || Math.round(active.p * passage.length));
        const typedPart = escapeHtml(passage.slice(0, typedLen));
        const remainingPart = escapeHtml(passage.slice(typedLen));
        dom.replayPassagePreview.innerHTML = `<span class="passage-char char-correct">${typedPart}</span><span class="passage-char char-pending">${remainingPart}</span>`;

        dom.replayTimeReadout.textContent = `${formatMinutesSeconds(clampedMs / 1000)} / ${formatMinutesSeconds(maxT / 1000)} • ${active.w} WPM`;
    }

    function stepReplay(now) {
        if (!state.replay.active) return;
        const dtMs = Math.min(100, now - state.replay.lastTickMs);
        state.replay.lastTickMs = now;

        const frames = state.replay.raceData.replayFrames;
        const maxT = Math.max(1000, frames[frames.length - 1].t || (state.replay.raceData.timeTaken * 1000));

        if (state.replay.playing) {
            state.replay.simTimeMs += dtMs * state.replay.speed;
            if (state.replay.simTimeMs >= maxT) {
                state.replay.simTimeMs = maxT;
                state.replay.playing = false;
                dom.btnReplayToggle.textContent = 'Play';
            }
            renderReplayFrame(state.replay.simTimeMs);
        }

        state.replay.rafId = requestAnimationFrame(stepReplay);
    }

    function closeReplayModal() {
        if (state.replay.rafId) {
            cancelAnimationFrame(state.replay.rafId);
            state.replay.rafId = 0;
        }
        if (state.replay.renderer) {
            state.replay.renderer.destroy();
            state.replay.renderer = null;
        }
        state.replay.active = false;
        state.replay.playing = false;
        dom.replayModal.classList.add('hidden');
    }

    /* =========================================================
       Leaderboard Page & CSV Export
       ========================================================= */

    async function loadAndRenderLeaderboard() {
        dom.leaderboardLoading.classList.remove('hidden');
        dom.leaderboardError.classList.add('hidden');
        dom.leaderboardEmpty.classList.add('hidden');
        dom.leaderboardTableWrap.classList.add('hidden');
        dom.leaderboardTbody.innerHTML = '';

        try {
            const { entries } = await Api.fetchLeaderboard();
            dom.leaderboardLoading.classList.add('hidden');

            if (!entries || entries.length === 0) {
                dom.leaderboardEmpty.classList.remove('hidden');
                dom.btnExportCsv.disabled = true;
                return;
            }

            dom.btnExportCsv.disabled = false;
            dom.leaderboardTableWrap.classList.remove('hidden');
            dom.leaderboardTbody.innerHTML = entries
                .map((entry, idx) => {
                    const rank = idx + 1;
                    const vehicle = getVehicleById(entry.vehicleId);
                    const rowClass = rank <= 3 ? `rank-${rank}` : '';
                    const medal = rank === 1 ? '🏆' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '•';
                    const streakVal = Number.isFinite(Number(entry.streak)) ? Number(entry.streak) : 0;

                    return `
                        <tr class="${rowClass}">
                            <td>
                                <span class="rank-badge">
                                    <span>${medal}</span>
                                    <span>#${rank}</span>
                                </span>
                            </td>
                            <td>${escapeHtml(entry.playerName)}</td>
                            <td>
                                <span class="lb-vehicle-cell">
                                    ${getVehicleSvg(vehicle.id, 'mini', entry.vehicleColor || 'default')}
                                    <span>${escapeHtml(vehicle.name)}</span>
                                </span>
                            </td>
                            <td class="lb-wpm">${entry.wpm} WPM</td>
                            <td class="mono">${Number(entry.accuracy).toFixed(1)}%</td>
                            <td class="mono">${formatMinutesSeconds(entry.timeTaken)}</td>
                            <td>
                                <span class="streak-chip-cell">🔥 ${streakVal}</span>
                            </td>
                        </tr>
                    `;
                })
                .join('');
        } catch (err) {
            dom.leaderboardLoading.classList.add('hidden');
            dom.leaderboardError.textContent = `Unable to load leaderboard: ${err.message}`;
            dom.leaderboardError.classList.remove('hidden');
        }
    }

    function handleExportCsv() {
        Api.exportLeaderboardCsv();
    }

    /* =========================================================
       Event Wiring & Modals
       ========================================================= */

    function bindEvents() {
        document.querySelectorAll('[data-nav]').forEach((el) => {
            el.addEventListener('click', () => navigateTo(el.getAttribute('data-nav')));
        });

        dom.themeToggleBtn.addEventListener('click', () => {
            applyTheme(state.theme === 'dark' ? 'light' : 'dark');
        });

        const handleSoundToggle = () => {
            AudioFX.toggleMute();
            refreshSoundUi();
        };
        dom.soundToggleBtn.addEventListener('click', handleSoundToggle);
        dom.countdownMuteBtn.addEventListener('click', handleSoundToggle);

        // Sound Settings Modal
        dom.btnSoundSettings.addEventListener('click', () => {
            refreshSoundUi();
            dom.soundSettingsModal.classList.remove('hidden');
        });
        dom.btnCloseSoundModal.addEventListener('click', () => {
            dom.soundSettingsModal.classList.add('hidden');
        });
        dom.soundSettingsModal.addEventListener('click', (e) => {
            if (e.target === dom.soundSettingsModal) dom.soundSettingsModal.classList.add('hidden');
        });

        const bindSoundCheckbox = (checkbox, key) => {
            checkbox.addEventListener('change', () => {
                AudioFX.updateSettings({ [key]: checkbox.checked });
                refreshSoundUi();
            });
        };
        bindSoundCheckbox(dom.chkSoundMaster, 'master');
        bindSoundCheckbox(dom.chkSoundCountdown, 'countdown');
        bindSoundCheckbox(dom.chkSoundTyping, 'typing');
        bindSoundCheckbox(dom.chkSoundEngine, 'engine');
        bindSoundCheckbox(dom.chkSoundFinish, 'finish');

        // Welcome
        dom.btnStartRacing.addEventListener('click', () => navigateTo('setup'));
        dom.btnSeeLeaderboard.addEventListener('click', () => navigateTo('leaderboard'));

        // Setup
        dom.btnPlayDaily.addEventListener('click', startDailyChallengeRace);
        dom.playerNameInput.addEventListener('input', () => {
            state.setup.playerName = dom.playerNameInput.value;
            if (state.setup.playerName.trim().toLowerCase() !== state.loggedInKey) {
                clearLoginStatus();
            }
            clearSetupError();
            savePreferences();
            scheduleSetupProfileLookup(state.setup.playerName);
        });
        dom.playerNameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                performRacerLogin(dom.playerNameInput.value);
            }
        });
        dom.btnRacerLogin.addEventListener('click', () => {
            performRacerLogin(dom.playerNameInput.value);
        });
        dom.btnOpenRacerProfile.addEventListener('click', () => {
            navigateTo('profile', { playerName: dom.playerNameInput.value.trim() });
        });
        dom.btnStartTheRace.addEventListener('click', validateAndStartRace);

        // Race
        dom.raceInput.addEventListener('input', handleRaceInput);
        dom.raceInput.addEventListener('paste', (e) => e.preventDefault());
        dom.raceInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') e.preventDefault();
        });
        dom.btnSubmitRace.addEventListener('click', () => finishRace(false));

        // Results
        dom.btnResultsLeaderboard.addEventListener('click', () => navigateTo('leaderboard'));
        dom.btnResultsRaceAgain.addEventListener('click', () => navigateTo('setup'));
        dom.btnResultsHome.addEventListener('click', () => navigateTo('welcome'));

        // Profile & Reset Confirmation Modal
        dom.btnProfileLookup.addEventListener('click', () => {
            openProfilePage(dom.profileSearchInput.value.trim());
        });
        dom.profileSearchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                openProfilePage(dom.profileSearchInput.value.trim());
            }
        });
        dom.btnProfileRace.addEventListener('click', () => navigateTo('setup'));
        dom.btnProfileEmptyRace.addEventListener('click', () => navigateTo('setup'));

        dom.btnResetProfile.addEventListener('click', () => {
            if (!state.currentProfileName) return;
            dom.resetConfirmText.textContent =
                `Are you sure you want to permanently reset all stats, streaks, trophies, achievements, and race history for "${state.currentProfileName}"?`;
            dom.resetConfirmModal.classList.remove('hidden');
        });
        const closeResetModal = () => dom.resetConfirmModal.classList.add('hidden');
        dom.btnCancelReset.addEventListener('click', closeResetModal);
        dom.btnCancelResetX.addEventListener('click', closeResetModal);
        dom.resetConfirmModal.addEventListener('click', (e) => {
            if (e.target === dom.resetConfirmModal) closeResetModal();
        });
        dom.btnConfirmReset.addEventListener('click', async () => {
            if (!state.currentProfileName) return;
            const target = state.currentProfileName;
            try {
                await Api.resetProfile(target);
                closeResetModal();
                if (state.setup.playerName.trim().toLowerCase() === target.toLowerCase()) {
                    state.loggedInKey = '';
                    state.activeProfile = null;
                }
                await openProfilePage('');
            } catch (err) {
                closeResetModal();
                alert(err.message || 'Unable to reset profile.');
            }
        });

        // Replay Modal
        dom.btnCloseReplay.addEventListener('click', closeReplayModal);
        dom.replayModal.addEventListener('click', (e) => {
            if (e.target === dom.replayModal) closeReplayModal();
        });
        dom.btnReplayToggle.addEventListener('click', () => {
            if (!state.replay.active) return;
            const frames = state.replay.raceData.replayFrames;
            const maxT = Math.max(1000, frames[frames.length - 1].t || (state.replay.raceData.timeTaken * 1000));
            if (state.replay.simTimeMs >= maxT) {
                state.replay.simTimeMs = 0;
            }
            state.replay.playing = !state.replay.playing;
            state.replay.lastTickMs = performance.now();
            dom.btnReplayToggle.textContent = state.replay.playing ? 'Pause' : 'Play';
        });
        dom.btnReplayRestart.addEventListener('click', () => {
            if (!state.replay.active) return;
            state.replay.simTimeMs = 0;
            state.replay.playing = true;
            state.replay.lastTickMs = performance.now();
            dom.btnReplayToggle.textContent = 'Pause';
            renderReplayFrame(0);
        });
        dom.btnReplaySpeed.addEventListener('click', () => {
            state.replay.speed = state.replay.speed === 1 ? 2 : 1;
            dom.btnReplaySpeed.textContent = `Speed: ${state.replay.speed}x`;
        });

        // Leaderboard & CSV Export
        dom.btnExportCsv.addEventListener('click', handleExportCsv);
        dom.btnLbRaceAgain.addEventListener('click', () => navigateTo('setup'));
        dom.btnLbHome.addEventListener('click', () => navigateTo('welcome'));
        dom.btnEmptyStart.addEventListener('click', () => navigateTo('setup'));

        // Delete All Participants & Start Fresh Modal
        const openClearAllModal = () => dom.clearAllConfirmModal.classList.remove('hidden');
        const closeClearAllModal = () => dom.clearAllConfirmModal.classList.add('hidden');
        dom.btnSetupClearAll.addEventListener('click', openClearAllModal);
        dom.btnLbClearAll.addEventListener('click', openClearAllModal);
        dom.btnCancelClearAll.addEventListener('click', closeClearAllModal);
        dom.btnCancelClearAllX.addEventListener('click', closeClearAllModal);
        dom.clearAllConfirmModal.addEventListener('click', (e) => {
            if (e.target === dom.clearAllConfirmModal) closeClearAllModal();
        });
        dom.btnConfirmClearAll.addEventListener('click', async () => {
            try {
                await Api.resetAllParticipants();
                try {
                    localStorage.removeItem(PREFS_KEY);
                } catch (e) {}

                state.setup = {
                    playerName: '',
                    vehicleId: null,
                    vehicleColor: 'default',
                    mode: 'timed',
                    duration: null,
                    contentType: null,
                    difficulty: 'medium'
                };
                state.loggedInKey = '';
                state.activeProfile = null;
                state.currentProfileName = '';
                state.pendingDailyRun = null;

                dom.profileSearchInput.value = '';
                closeClearAllModal();

                if (state.currentView !== 'setup') {
                    navigateTo('setup');
                } else {
                    renderSetupVehicles();
                    syncSetupUi();
                    renderNewRacerCard();
                    refreshDailyChallenge('');
                }
                clearSetupError();
                showLoginStatus('All participant data deleted — ready for fresh typer inputs!');
                requestAnimationFrame(() => dom.playerNameInput.focus());
            } catch (err) {
                closeClearAllModal();
                showSetupError(err.message || 'Unable to clear participant data.');
            }
        });
    }

    function init() {
        initTheme();
        refreshSoundUi();
        loadSavedPreferences();
        renderWelcomeStrip();
        renderSetupOptions();
        syncSetupUi();
        bindEvents();

        const hash = window.location.hash;
        if (hash === '#practice' || hash === '#setup') {
            navigateTo('setup');
        } else if (hash === '#leaderboard') {
            navigateTo('leaderboard');
        } else if (hash === '#profile') {
            navigateTo('profile');
        } else {
            navigateTo('welcome');
        }
    }

    document.addEventListener('DOMContentLoaded', init);
})();
