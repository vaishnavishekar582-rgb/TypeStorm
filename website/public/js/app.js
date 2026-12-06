(function () {
    'use strict';

    const { VEHICLES, CONTENT_TYPES, DURATIONS, pickPassage, getVehicleById, getContentTypeById } = window.TypeStormData;
    const {
        getVehicleSvg,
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
            contentType: null,
            duration: null
        },
        loggedInKey: '',
        activeProfile: null,
        race: {
            raceId: '',
            passage: '',
            previousPassage: '',
            typedText: '',
            started: false,
            finished: false,
            submitted: false,
            startTimeMs: 0,
            totalKeystrokes: 0,
            correctKeystrokes: 0,
            timerInterval: null,
            charSpans: []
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
        countdownMuteBtn: document.getElementById('countdown-mute-btn'),

        // Welcome
        heroCanvas: document.getElementById('hero-track-canvas'),
        welcomeVehicleStrip: document.getElementById('welcome-vehicle-strip'),
        btnStartRacing: document.getElementById('btn-start-racing'),
        btnSeeLeaderboard: document.getElementById('btn-see-leaderboard'),

        // Setup & Streak Card
        setupErrorBanner: document.getElementById('setup-error-banner'),
        playerNameInput: document.getElementById('player-name-input'),
        btnRacerLogin: document.getElementById('btn-racer-login'),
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
        contentTypeGrid: document.getElementById('content-type-grid'),
        selectedContentLabel: document.getElementById('selected-content-label'),
        durationGrid: document.getElementById('duration-grid'),
        btnStartTheRace: document.getElementById('btn-start-the-race'),

        // Countdown
        countdownMeta: document.getElementById('countdown-meta'),
        countdownNumber: document.getElementById('countdown-number'),
        countdownCanvas: document.getElementById('countdown-canvas'),
        gantryBulbs: document.querySelectorAll('.gantry-bulb'),

        // Race
        dashPlayerName: document.getElementById('dash-player-name'),
        dashVehicleName: document.getElementById('dash-vehicle-name'),
        dashContentType: document.getElementById('dash-content-type'),
        dashTimerCard: document.getElementById('dash-timer-card'),
        dashTimeLeft: document.getElementById('dash-time-left'),
        dashLiveWpm: document.getElementById('dash-live-wpm'),
        dashLiveAccuracy: document.getElementById('dash-live-accuracy'),
        dashLiveStreak: document.getElementById('dash-live-streak'),
        trackEnvBadge: document.getElementById('track-env-badge'),
        trackProgressPct: document.getElementById('track-progress-pct'),
        raceTrackCanvas: document.getElementById('race-track-canvas'),
        racePromptHint: document.getElementById('race-prompt-hint'),
        raceCharCounter: document.getElementById('race-char-counter'),
        racePassageBox: document.getElementById('race-passage-box'),
        raceInput: document.getElementById('race-input'),
        btnSubmitRace: document.getElementById('btn-submit-race'),

        // Results
        resultsPlayerLabel: document.getElementById('results-player-label'),
        resultsMotivation: document.getElementById('results-motivation'),
        resultsPbBadge: document.getElementById('results-pb-badge'),
        resultsFinishCanvas: document.getElementById('results-finish-canvas'),
        resultsVehicleBanner: document.getElementById('results-vehicle-banner'),
        resultWpm: document.getElementById('result-wpm'),
        resultAccuracy: document.getElementById('result-accuracy'),
        resultTime: document.getElementById('result-time'),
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
        profCurrentStreak: document.getElementById('prof-current-streak'),
        profBestStreak: document.getElementById('prof-best-streak'),
        profPbWpm: document.getElementById('prof-pb-wpm'),
        profAvgAccuracy: document.getElementById('prof-avg-accuracy'),
        profTotalRaces: document.getElementById('prof-total-races'),
        profTotalAchievements: document.getElementById('prof-total-achievements'),
        profileProgressCanvas: document.getElementById('profile-progress-canvas'),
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
        btnLbRaceAgain: document.getElementById('btn-lb-race-again'),
        btnLbHome: document.getElementById('btn-lb-home'),
        btnEmptyStart: document.getElementById('btn-empty-start')
    };

    /* =========================================================
       Theme & Sound Controls
       ========================================================= */

    function initTheme() {
        let saved = 'dark';
        try {
            const raw = localStorage.getItem(THEME_KEY);
            if (raw === 'light' || raw === 'dark') {
                saved = raw;
            }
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
        const muted = AudioFX.isMuted();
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
    }

    /* =========================================================
       Navigation & Cleanup (Abandoning race never saves streak)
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
        } else if (viewName === 'profile') {
            openProfilePage(options.playerName || state.setup.playerName);
        } else if (viewName === 'leaderboard') {
            loadAndRenderLeaderboard();
        }
    }

    /* =========================================================
       Preferences & Setup Streak Profile Lookup
       ========================================================= */

    function loadSavedPreferences() {
        try {
            const raw = localStorage.getItem(PREFS_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (typeof parsed.playerName === 'string') {
                state.setup.playerName = parsed.playerName;
            }
            if (typeof parsed.vehicleId === 'string') {
                state.setup.vehicleId = parsed.vehicleId;
            }
            if (typeof parsed.contentType === 'string') {
                state.setup.contentType = parsed.contentType;
            }
            if ([30, 60, 90, 120].includes(Number(parsed.duration))) {
                state.setup.duration = Number(parsed.duration);
            }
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

    function renderSetupOptions() {
        dom.vehicleGrid.innerHTML = VEHICLES.map((v) => {
            return `
                <button type="button" class="vehicle-card" data-vehicle-id="${v.id}">
                    <div class="vehicle-stage-banner" style="background: ${v.bannerGradient}">
                        <span class="vehicle-env-tag">${escapeHtml(v.envTag)}</span>
                        <span class="selected-indicator">SELECTED</span>
                        ${getVehicleSvg(v.id, 'card')}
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
    }

    function syncSetupUi() {
        dom.playerNameInput.value = state.setup.playerName || '';

        dom.vehicleGrid.querySelectorAll('.vehicle-card').forEach((card) => {
            card.classList.toggle('selected', card.getAttribute('data-vehicle-id') === state.setup.vehicleId);
        });

        dom.contentTypeGrid.querySelectorAll('.choice-card').forEach((card) => {
            card.classList.toggle('selected', card.getAttribute('data-content-id') === state.setup.contentType);
        });

        if (state.setup.contentType) {
            dom.selectedContentLabel.textContent = getContentTypeById(state.setup.contentType).label;
        } else {
            dom.selectedContentLabel.textContent = 'None selected';
        }

        dom.durationGrid.querySelectorAll('.choice-card').forEach((card) => {
            card.classList.toggle('selected', Number(card.getAttribute('data-duration')) === state.setup.duration);
        });
    }

    let profileLookupTimer = null;
    function scheduleSetupProfileLookup(name) {
        clearTimeout(profileLookupTimer);
        profileLookupTimer = setTimeout(() => lookupAndRenderSetupProfile(name), 200);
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
            // Guard against stale async responses after further typing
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
            return res;
        } catch (err) {
            showSetupError(err.message || 'Unable to log in racer.');
            return null;
        }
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
        if (!state.setup.contentType) {
            showSetupError('Please choose a typing content mode (Sentence, Paragraph, or Random Text).');
            return;
        }
        if (![30, 60, 90, 120].includes(state.setup.duration)) {
            showSetupError('Please choose a race duration (30s, 60s, 90s, or 120s).');
            return;
        }

        if (state.loggedInKey !== name.toLowerCase()) {
            const loginRes = await performRacerLogin(name);
            if (!loginRes) return;
        }

        clearSetupError();
        startCountdownSequence();
    }

    /* =========================================================
       Countdown Screen (3 -> 2 -> 1 -> GO!)
       ========================================================= */

    function startCountdownSequence() {
        navigateTo('countdown');

        const vehicle = getVehicleById(state.setup.vehicleId);
        const content = getContentTypeById(state.setup.contentType);

        dom.countdownMeta.innerHTML = `
            <span class="meta-pill">Racer: ${escapeHtml(state.setup.playerName)}</span>
            <span class="meta-pill">${escapeHtml(vehicle.name)}</span>
            <span class="meta-pill">${escapeHtml(content.label)} • ${state.setup.duration}s</span>
        `;

        drawCountdownPreview(dom.countdownCanvas, vehicle.id);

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
                beginTypingRace();
            }
        }, 3200);
        state.countdownTimers.push(launchTimer);
    }

    /* =========================================================
       Live Typing Race Engine
       ========================================================= */

    function createRaceId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID();
        }
        return 'race-' + Date.now() + '-' + Math.random().toString(16).slice(2);
    }

    function beginTypingRace() {
        navigateTo('race');

        const vehicle = getVehicleById(state.setup.vehicleId);
        const content = getContentTypeById(state.setup.contentType);
        const passage = pickPassage(state.setup.contentType, state.race.previousPassage);
        const currentStreak = state.activeProfile ? state.activeProfile.currentStreak : 0;

        state.race = {
            raceId: createRaceId(),
            passage,
            previousPassage: passage,
            typedText: '',
            started: false,
            finished: false,
            submitted: false,
            startTimeMs: 0,
            totalKeystrokes: 0,
            correctKeystrokes: 0,
            timerInterval: null,
            charSpans: []
        };

        dom.dashPlayerName.textContent = state.setup.playerName;
        dom.dashVehicleName.textContent = vehicle.shortName;
        dom.dashContentType.textContent = content.label;
        dom.dashTimeLeft.textContent = `${state.setup.duration}s`;
        dom.dashTimerCard.classList.remove('urgent');
        dom.dashLiveWpm.textContent = '0';
        dom.dashLiveAccuracy.textContent = '100%';
        dom.dashLiveStreak.textContent = `🔥 ${currentStreak}`;
        dom.trackEnvBadge.textContent = vehicle.envLabel;
        dom.trackProgressPct.textContent = '0%';
        dom.racePromptHint.textContent = 'Start typing below to ignite the countdown clock!';
        dom.raceCharCounter.textContent = `0 / ${passage.length} chars`;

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
        state.race.charSpans = spans;

        dom.raceInput.value = '';
        dom.raceInput.disabled = false;
        dom.btnSubmitRace.disabled = false;
        dom.racePassageBox.scrollTop = 0;

        state.renderers.race = createRaceTrackRenderer(dom.raceTrackCanvas, vehicle.id);
        state.renderers.race.updateState(0, 0);

        requestAnimationFrame(() => dom.raceInput.focus());
    }

    function computeLiveMetrics() {
        const r = state.race;
        const target = r.passage;
        const typed = r.typedText;

        let correctCurrent = 0;
        const limit = Math.min(typed.length, target.length);
        for (let i = 0; i < limit; i++) {
            if (typed[i] === target[i]) {
                correctCurrent++;
            }
        }

        const elapsedMs = r.started ? Math.max(0, Date.now() - r.startTimeMs) : 0;
        const maxDurationMs = state.setup.duration * 1000;
        const clampedElapsedMs = Math.min(elapsedMs, maxDurationMs);

        let wpm = 0;
        if (r.started && correctCurrent > 0) {
            const minutes = Math.max(clampedElapsedMs, 1000) / 60000;
            wpm = Math.round((correctCurrent / 5) / minutes);
        }

        let accuracy = r.started ? 0 : 100;
        if (r.totalKeystrokes > 0) {
            accuracy = Math.round((r.correctKeystrokes / r.totalKeystrokes) * 1000) / 10;
        } else if (r.finished) {
            accuracy = 0;
        }

        const remainingSec = r.started
            ? Math.max(0, Math.ceil((maxDurationMs - clampedElapsedMs) / 1000))
            : state.setup.duration;

        const actualTimeTaken = r.started
            ? Math.min(state.setup.duration, Math.max(1, Math.round(clampedElapsedMs / 1000)))
            : 0;

        const progress = target.length > 0 ? Math.min(1, typed.length / target.length) : 0;

        return {
            correctCurrent,
            wpm,
            accuracy,
            remainingSec,
            actualTimeTaken,
            progress,
            elapsedMs: clampedElapsedMs
        };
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

        dom.dashTimeLeft.textContent = `${metrics.remainingSec}s`;
        dom.dashTimerCard.classList.toggle('urgent', state.race.started && metrics.remainingSec <= 10);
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
        dom.racePromptHint.textContent = 'Clock running — keep your fingers moving!';
        AudioFX.startEngine();

        state.race.timerInterval = setInterval(() => {
            if (state.race.finished) return;
            const metrics = updateRaceUi();
            if (metrics.remainingSec <= 0) {
                finishRace(true);
            }
        }, 200);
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
        updateRaceUi();

        if (raw.length >= state.race.passage.length) {
            finishRace(false);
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

        const finalMetrics = computeLiveMetrics();
        const finalTimeTaken = isTimeout
            ? state.setup.duration
            : finalMetrics.actualTimeTaken;

        let finalWpm = 0;
        if (state.race.started && finalMetrics.correctCurrent > 0) {
            const exactSeconds = isTimeout
                ? state.setup.duration
                : Math.max(1, finalMetrics.elapsedMs / 1000);
            finalWpm = Math.round((finalMetrics.correctCurrent / 5) / (exactSeconds / 60));
        }

        const finalAccuracy = state.race.totalKeystrokes === 0
            ? 0
            : Math.round((state.race.correctKeystrokes / state.race.totalKeystrokes) * 1000) / 10;

        if (state.renderers.race) {
            state.renderers.race.updateState(
                state.race.typedText.length >= state.race.passage.length ? 1 : finalMetrics.progress,
                finalWpm
            );
        }

        const payload = {
            raceId: state.race.raceId,
            playerName: state.setup.playerName,
            vehicleId: state.setup.vehicleId,
            contentType: state.setup.contentType,
            duration: state.setup.duration,
            wpm: finalWpm,
            accuracy: finalAccuracy,
            timeTaken: finalTimeTaken,
            typedChars: state.race.typedText.length
        };

        showResultsScreen(payload);
    }

    /* =========================================================
       Results Page & Achievement Celebration
       ========================================================= */

    function pickMotivation({ wpm, accuracy, isNewPb, streakExtended }) {
        if (isNewPb && wpm > 0) {
            return 'New Personal Best!';
        }
        if (accuracy >= 100 && wpm > 0) {
            return 'Accuracy Champion!';
        }
        if (streakExtended) {
            return 'Streak Extended!';
        }
        if (wpm >= 70 && accuracy >= 90) {
            return 'Amazing Speed!';
        }
        return "You're a Rising Champion!";
    }

    function animateCounter(el, target, suffix, decimals = 0) {
        const duration = 700;
        const start = performance.now();

        function step(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const value = target * eased;
            el.textContent = decimals > 0
                ? `${value.toFixed(decimals)}${suffix}`
                : `${Math.round(value)}${suffix}`;
            if (t < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = decimals > 0
                    ? `${target.toFixed(decimals)}${suffix}`
                    : `${Math.round(target)}${suffix}`;
            }
        }
        requestAnimationFrame(step);
    }

    async function showResultsScreen(resultPayload) {
        navigateTo('results');
        AudioFX.playRaceComplete();

        const vehicle = getVehicleById(resultPayload.vehicleId);
        dom.resultsPlayerLabel.textContent = `Racer: ${resultPayload.playerName}`;
        dom.resultsVehicleBanner.textContent = `${vehicle.name.toUpperCase()} • ${vehicle.envTag.toUpperCase()}`;
        state.renderers.results = createResultsFinishRenderer(dom.resultsFinishCanvas, vehicle.id);

        animateCounter(dom.resultWpm, resultPayload.wpm, '', 0);
        animateCounter(dom.resultAccuracy, resultPayload.accuracy, '%', 1);
        animateCounter(dom.resultTime, resultPayload.timeTaken, 's', 0);

        dom.resultsPbBadge.classList.add('hidden');
        dom.resultsAchievementsBox.classList.add('hidden');
        dom.resultsUnlocksList.innerHTML = '';
        dom.resultsMotivation.textContent = pickMotivation({
            wpm: resultPayload.wpm,
            accuracy: resultPayload.accuracy,
            isNewPb: false,
            streakExtended: resultPayload.accuracy >= 90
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
            }

            dom.resultsMotivation.textContent = pickMotivation({
                wpm: resultPayload.wpm,
                accuracy: resultPayload.accuracy,
                isNewPb: isPb,
                streakExtended: Boolean(response.streakExtended)
            });

            const unlocks = Array.isArray(response.newlyUnlockedAchievements)
                ? response.newlyUnlockedAchievements
                : [];
            if (unlocks.length > 0) {
                dom.resultsAchievementsBox.classList.remove('hidden');
                dom.resultsUnlocksList.innerHTML = unlocks
                    .map((a) => `<span class="unlock-pill">${a.icon} ${escapeHtml(a.title)}</span>`)
                    .join('');
                AudioFX.playAchievementUnlock();
                launchConfetti(dom.confettiCanvas);
            } else if (isPb) {
                launchConfetti(dom.confettiCanvas);
            }

            const rankText = response.rank ? ` (Championship Rank #${response.rank})` : '';
            dom.resultsSaveStatus.textContent = `Saved persistently for ${resultPayload.playerName}${rankText}.`;
        } catch (err) {
            dom.resultsSaveStatus.textContent = `Could not save to server: ${err.message}`;
        }
    }

    /* =========================================================
       Player Profile & Achievements Page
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
            dom.profileEmptyTitle.textContent = 'No Racer Profiles Yet';
            dom.profileEmptyDesc.textContent =
                'Complete your first timed typing race to build your racer profile, track streaks, and unlock badges.';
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
            dom.profileContent.classList.add('hidden');
            dom.profileEmptyTitle.textContent = 'Enter a Racer Name';
            dom.profileEmptyDesc.textContent = 'Type a racer name above to view their streak stats, progress chart, and achievements.';
            dom.profileEmptyState.classList.remove('hidden');
            return;
        }

        try {
            const data = await Api.fetchProfile(clean);
            if (!data.exists || !data.profile) {
                dom.profileContent.classList.add('hidden');
                dom.profileEmptyTitle.textContent = `No Races Found for "${clean}"`;
                dom.profileEmptyDesc.textContent =
                    'This racer has not completed a timed race yet. Start racing to unlock their profile and streak history!';
                dom.profileEmptyState.classList.remove('hidden');
                return;
            }

            const p = data.profile;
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

            dom.profileHistoryTbody.innerHTML = p.history
                .map((race, idx) => {
                    const vehicle = getVehicleById(race.vehicleId);
                    const content = getContentTypeById(race.contentType);
                    const raceNum = p.history.length - idx;
                    return `
                        <tr>
                            <td class="mono">#${raceNum}</td>
                            <td>
                                <span class="lb-vehicle-cell">
                                    ${getVehicleSvg(vehicle.id, 'mini')}
                                    <span>${escapeHtml(vehicle.shortName)}</span>
                                </span>
                            </td>
                            <td>${escapeHtml(content.label)} (${race.duration}s)</td>
                            <td class="lb-wpm">${race.wpm} WPM</td>
                            <td class="mono">${Number(race.accuracy).toFixed(1)}%</td>
                            <td class="mono">${race.timeTaken}s</td>
                            <td>
                                <span class="streak-chip-cell">
                                    ${race.qualifying ? '🔥' : '↺'} ${race.streakAfter}
                                </span>
                            </td>
                        </tr>
                    `;
                })
                .join('');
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
       Leaderboard Page (7 Columns incl. Streak)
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
                return;
            }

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
                                    ${getVehicleSvg(vehicle.id, 'mini')}
                                    <span>${escapeHtml(vehicle.name)}</span>
                                </span>
                            </td>
                            <td class="lb-wpm">${entry.wpm} WPM</td>
                            <td class="mono">${Number(entry.accuracy).toFixed(1)}%</td>
                            <td class="mono">${entry.timeTaken}s</td>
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

    /* =========================================================
       Event Wiring & Bootstrapping
       ========================================================= */

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function bindEvents() {
        document.querySelectorAll('[data-nav]').forEach((el) => {
            el.addEventListener('click', () => {
                const target = el.getAttribute('data-nav');
                navigateTo(target);
            });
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

        // Welcome
        dom.btnStartRacing.addEventListener('click', () => navigateTo('setup'));
        dom.btnSeeLeaderboard.addEventListener('click', () => navigateTo('leaderboard'));

        // Setup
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
            if (e.key === 'Enter') {
                e.preventDefault();
            }
        });
        dom.btnSubmitRace.addEventListener('click', () => finishRace(false));

        // Results
        dom.btnResultsLeaderboard.addEventListener('click', () => navigateTo('leaderboard'));
        dom.btnResultsRaceAgain.addEventListener('click', () => navigateTo('setup'));
        dom.btnResultsHome.addEventListener('click', () => navigateTo('welcome'));

        // Profile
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

        // Leaderboard
        dom.btnLbRaceAgain.addEventListener('click', () => navigateTo('setup'));
        dom.btnLbHome.addEventListener('click', () => navigateTo('welcome'));
        dom.btnEmptyStart.addEventListener('click', () => navigateTo('setup'));
    }

    function init() {
        initTheme();
        refreshSoundUi();
        loadSavedPreferences();
        renderWelcomeStrip();
        renderSetupOptions();
        syncSetupUi();
        bindEvents();
        navigateTo('welcome');
    }

    document.addEventListener('DOMContentLoaded', init);
})();
