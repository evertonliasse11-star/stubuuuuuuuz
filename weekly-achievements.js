/* ==============================================
   STUBUU - Weekly Rotating Achievements & Streak Effects
   - 36 distinct challenges tied to normal app actions
   - Always selects 6 unique-metric challenges per week (resets Monday)
   - 7 escalating celebration effects when all 6 weekly tasks are completed
   ============================================== */

const WEEKLY_ACHIEVEMENTS_PER_WEEK = 6;
const MAX_EFFECT_TIER = 7;

const WEEKLY_CHALLENGE_POOL = [
    // Focus Sessions & Time
    { id: 'focus_1', metric: 'sessions', target: 1, category: 'focus', icon: 'fa-bolt' },
    { id: 'focus_3', metric: 'sessions', target: 3, category: 'focus', icon: 'fa-star' },
    { id: 'focus_5', metric: 'sessions', target: 5, category: 'focus', icon: 'fa-fire' },
    { id: 'focus_8', metric: 'sessions', target: 8, category: 'focus', icon: 'fa-trophy' },
    { id: 'minutes_60', metric: 'focusMinutes', target: 60, unit: 'm', category: 'focus', icon: 'fa-clock' },
    { id: 'minutes_150', metric: 'focusMinutes', target: 150, unit: 'm', category: 'focus', icon: 'fa-hourglass-half' },
    { id: 'minutes_300', metric: 'focusMinutes', target: 300, unit: 'm', category: 'focus', icon: 'fa-award' },
    { id: 'deep_focus_45', metric: 'longSessions', target: 1, category: 'focus', icon: 'fa-bullseye' },
    { id: 'marathon_60', metric: 'marathonSessions', target: 1, category: 'focus', icon: 'fa-medal' },
    { id: 'early_bird', metric: 'earlyBirdSessions', target: 1, category: 'focus', icon: 'fa-sun' },
    { id: 'night_owl', metric: 'eveningSessions', target: 1, category: 'focus', icon: 'fa-moon' },

    // Subjects
    { id: 'subj_math', metric: 'mathSessions', target: 2, category: 'subjects', icon: 'fa-square-root-alt' },
    { id: 'subj_science', metric: 'scienceSessions', target: 2, category: 'subjects', icon: 'fa-flask' },
    { id: 'subj_english', metric: 'englishSessions', target: 2, category: 'subjects', icon: 'fa-book-open' },
    { id: 'subj_arts', metric: 'artsSessions', target: 1, category: 'subjects', icon: 'fa-palette' },
    { id: 'subj_variety_2', metric: 'subjectVariety', target: 2, category: 'subjects', icon: 'fa-layer-group' },
    { id: 'subj_variety_3', metric: 'subjectVariety', target: 3, category: 'subjects', icon: 'fa-shapes' },

    // Quick Tasks
    { id: 'task_add_3', metric: 'tasksCreated', target: 3, category: 'tasks', icon: 'fa-plus-circle' },
    { id: 'task_add_5', metric: 'tasksCreated', target: 5, category: 'tasks', icon: 'fa-list-ul' },
    { id: 'task_done_2', metric: 'tasksCompleted', target: 2, category: 'tasks', icon: 'fa-check' },
    { id: 'task_done_5', metric: 'tasksCompleted', target: 5, category: 'tasks', icon: 'fa-check-double' },
    { id: 'task_done_8', metric: 'tasksCompleted', target: 8, category: 'tasks', icon: 'fa-tasks' },
    { id: 'task_due_done', metric: 'dueDateTasksCompleted', target: 2, category: 'tasks', icon: 'fa-calendar-check' },

    // STU-BOT AI
    { id: 'ai_ask_1', metric: 'aiMessages', target: 1, category: 'ai', icon: 'fa-robot' },
    { id: 'ai_ask_3', metric: 'aiMessages', target: 3, category: 'ai', icon: 'fa-comments' },
    { id: 'ai_ask_5', metric: 'aiMessages', target: 5, category: 'ai', icon: 'fa-brain' },

    // Schedule
    { id: 'sched_add_1', metric: 'eventsAdded', target: 1, category: 'schedule', icon: 'fa-calendar-plus' },
    { id: 'sched_add_3', metric: 'eventsAdded', target: 3, category: 'schedule', icon: 'fa-calendar-week' },
    { id: 'sched_days_3', metric: 'scheduledDays', target: 3, category: 'schedule', icon: 'fa-calendar-alt' },

    // Resources & IB Websites
    { id: 'res_add_1', metric: 'resourcesAdded', target: 1, category: 'resources', icon: 'fa-bookmark' },
    { id: 'ib_visit_2', metric: 'ibSitesVisited', target: 2, category: 'resources', icon: 'fa-compass' },
    { id: 'ib_prefs_1', metric: 'ibPrefsUpdated', target: 1, category: 'resources', icon: 'fa-sliders-h' },

    // Reflections
    { id: 'refl_add_1', metric: 'reflectionsAdded', target: 1, category: 'reflections', icon: 'fa-feather-alt' },
    { id: 'refl_coach_1', metric: 'aiCoachingUsed', target: 1, category: 'reflections', icon: 'fa-lightbulb' },

    // Consistency
    { id: 'active_days_3', metric: 'activeDays', target: 3, category: 'consistency', icon: 'fa-seedling' },
    { id: 'active_days_5', metric: 'activeDays', target: 5, category: 'consistency', icon: 'fa-crown' }
];

function getEmptyWeeklyStats() {
    const todayIso = getLocalDateIso(new Date());
    return {
        sessions: 0,
        focusMinutes: 0,
        longSessions: 0,
        marathonSessions: 0,
        earlyBirdSessions: 0,
        eveningSessions: 0,
        mathSessions: 0,
        scienceSessions: 0,
        englishSessions: 0,
        artsSessions: 0,
        otherSessions: 0,
        subjectsStudied: [],
        tasksCreated: 0,
        tasksCompleted: 0,
        dueDateTasksCompleted: 0,
        aiMessages: 0,
        eventsAdded: 0,
        resourcesAdded: 0,
        ibSitesVisited: 0,
        ibPrefsUpdated: 0,
        reflectionsAdded: 0,
        aiCoachingUsed: 0,
        activeDays: [todayIso]
    };
}

function getLocalDateIso(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getWeekStartKey(baseDate = new Date()) {
    const date = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(date.getFullYear(), date.getMonth(), diff);
    return getLocalDateIso(monday);
}

function getPreviousWeekKey(weekStartStr) {
    const parts = weekStartStr.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() - 7);
    return getLocalDateIso(d);
}

function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function seededShuffle(items, seedStr) {
    const arr = [...items];
    let seed = hashSeed(seedStr) || 1;
    for (let i = arr.length - 1; i > 0; i--) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const j = seed % (i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function selectWeeklyChallengeIds(weekStart, previousIds = []) {
    const userSalt = (typeof getCurrentUser === 'function' && getCurrentUser()) || 'default';
    const shuffled = seededShuffle(WEEKLY_CHALLENGE_POOL, `${weekStart}_${userSalt}`);

    const picked = [];
    const usedMetrics = new Set();
    const categoryCount = {};

    // First pass: prefer fresh challenges not used last week, distinct metrics, max 2 per category
    for (const ch of shuffled) {
        if (picked.length >= WEEKLY_ACHIEVEMENTS_PER_WEEK) break;
        if (previousIds.includes(ch.id)) continue;
        if (usedMetrics.has(ch.metric)) continue;
        if ((categoryCount[ch.category] || 0) >= 2) continue;

        picked.push(ch.id);
        usedMetrics.add(ch.metric);
        categoryCount[ch.category] = (categoryCount[ch.category] || 0) + 1;
    }

    // Fallback pass if needed
    for (const ch of shuffled) {
        if (picked.length >= WEEKLY_ACHIEVEMENTS_PER_WEEK) break;
        if (picked.includes(ch.id) || usedMetrics.has(ch.metric)) continue;
        picked.push(ch.id);
        usedMetrics.add(ch.metric);
    }

    return picked;
}

function ensureWeeklyAchievementsState() {
    if (!progress || typeof progress !== 'object') return null;

    const currentWeek = getWeekStartKey();
    const prevWeek = getPreviousWeekKey(currentWeek);

    if (!progress.weeklyAchievements || typeof progress.weeklyAchievements !== 'object') {
        progress.weeklyAchievements = {
            weekStart: currentWeek,
            challengeIds: selectWeeklyChallengeIds(currentWeek, []),
            stats: getEmptyWeeklyStats(),
            completedAll: false,
            weeklyStreak: 0,
            lastCompletedWeek: null,
            totalWeeksCompleted: 0,
            triggeredEffectTier: 0
        };
        return progress.weeklyAchievements;
    }

    const wa = progress.weeklyAchievements;
    if (!wa.stats || typeof wa.stats !== 'object') {
        wa.stats = getEmptyWeeklyStats();
    } else {
        wa.stats = { ...getEmptyWeeklyStats(), ...wa.stats };
    }

    if (wa.weekStart !== currentWeek) {
        const oldIds = Array.isArray(wa.challengeIds) ? wa.challengeIds : [];
        // Keep streak alive only if the immediately previous week was completed
        if (wa.lastCompletedWeek !== prevWeek) {
            wa.weeklyStreak = 0;
        }
        wa.weekStart = currentWeek;
        wa.challengeIds = selectWeeklyChallengeIds(currentWeek, oldIds);
        wa.stats = getEmptyWeeklyStats();
        wa.completedAll = false;
        wa.triggeredEffectTier = 0;
        if (typeof saveProgress === 'function') {
            saveProgress();
        }
    }

    if (!Array.isArray(wa.challengeIds) || wa.challengeIds.length !== WEEKLY_ACHIEVEMENTS_PER_WEEK) {
        wa.challengeIds = selectWeeklyChallengeIds(currentWeek, []);
    }

    return wa;
}

function getChallengeCurrentValue(challenge, stats) {
    switch (challenge.metric) {
        case 'subjectVariety':
            return Array.isArray(stats.subjectsStudied) ? stats.subjectsStudied.length : 0;
        case 'activeDays':
            return Array.isArray(stats.activeDays) ? stats.activeDays.length : 0;
        case 'scheduledDays':
            if (typeof schedule === 'object' && schedule) {
                return Object.values(schedule).filter(arr => Array.isArray(arr) && arr.length > 0).length;
            }
            return 0;
        default:
            return Number(stats[challenge.metric]) || 0;
    }
}

function getActiveWeeklyChallenges() {
    const wa = ensureWeeklyAchievementsState();
    if (!wa) return [];

    return wa.challengeIds
        .map(id => WEEKLY_CHALLENGE_POOL.find(c => c.id === id))
        .filter(Boolean)
        .map(ch => {
            const current = getChallengeCurrentValue(ch, wa.stats);
            const unlocked = current >= ch.target;
            return {
                ...ch,
                current: Math.min(current, ch.target),
                unlocked
            };
        });
}

function getLocalizedWeeklyChallengeCopy(challengeId) {
    const lang = (settings && settings.language) || 'en';
    const dict = typeof WEEKLY_ACHIEVEMENT_TRANSLATIONS !== 'undefined'
        ? (WEEKLY_ACHIEVEMENT_TRANSLATIONS[lang] || WEEKLY_ACHIEVEMENT_TRANSLATIONS.en)
        : null;
    const fallback = typeof WEEKLY_ACHIEVEMENT_TRANSLATIONS !== 'undefined'
        ? WEEKLY_ACHIEVEMENT_TRANSLATIONS.en
        : null;

    const entry = (dict && dict.challenges && dict.challenges[challengeId])
        || (fallback && fallback.challenges && fallback.challenges[challengeId])
        || { name: challengeId, desc: '' };
    return entry;
}

function getLocalizedEffectTierName(tier) {
    const lang = (settings && settings.language) || 'en';
    const dict = typeof WEEKLY_ACHIEVEMENT_TRANSLATIONS !== 'undefined'
        ? (WEEKLY_ACHIEVEMENT_TRANSLATIONS[lang] || WEEKLY_ACHIEVEMENT_TRANSLATIONS.en)
        : null;
    const fallback = typeof WEEKLY_ACHIEVEMENT_TRANSLATIONS !== 'undefined'
        ? WEEKLY_ACHIEVEMENT_TRANSLATIONS.en
        : null;

    return (dict && dict.effects && dict.effects[tier])
        || (fallback && fallback.effects && fallback.effects[tier])
        || `Tier ${tier}`;
}

function recordWeeklyChallengeEvent(eventType, payload = {}) {
    const wa = ensureWeeklyAchievementsState();
    if (!wa) return;

    const stats = wa.stats;
    const todayIso = getLocalDateIso(new Date());
    if (!Array.isArray(stats.activeDays)) stats.activeDays = [];
    if (!stats.activeDays.includes(todayIso)) {
        stats.activeDays.push(todayIso);
    }

    switch (eventType) {
        case 'focus_session': {
            const duration = Number(payload.duration) || 0;
            const subject = payload.subject || 'Other';
            const hour = typeof payload.hour === 'number' ? payload.hour : new Date().getHours();

            stats.sessions = (stats.sessions || 0) + 1;
            stats.focusMinutes = (stats.focusMinutes || 0) + duration;
            if (duration >= 45) stats.longSessions = (stats.longSessions || 0) + 1;
            if (duration >= 60) stats.marathonSessions = (stats.marathonSessions || 0) + 1;
            if (hour < 12) stats.earlyBirdSessions = (stats.earlyBirdSessions || 0) + 1;
            if (hour >= 17) stats.eveningSessions = (stats.eveningSessions || 0) + 1;

            const subjFieldMap = {
                Math: 'mathSessions',
                Science: 'scienceSessions',
                English: 'englishSessions',
                Arts: 'artsSessions',
                Other: 'otherSessions'
            };
            const field = subjFieldMap[subject];
            if (field) stats[field] = (stats[field] || 0) + 1;

            if (!Array.isArray(stats.subjectsStudied)) stats.subjectsStudied = [];
            if (!stats.subjectsStudied.includes(subject)) {
                stats.subjectsStudied.push(subject);
            }
            break;
        }
        case 'task_created':
            stats.tasksCreated = (stats.tasksCreated || 0) + 1;
            break;
        case 'task_completed':
            stats.tasksCompleted = (stats.tasksCompleted || 0) + 1;
            if (payload.hasDueDate) {
                stats.dueDateTasksCompleted = (stats.dueDateTasksCompleted || 0) + 1;
            }
            break;
        case 'ai_message':
            stats.aiMessages = (stats.aiMessages || 0) + 1;
            break;
        case 'schedule_event':
            stats.eventsAdded = (stats.eventsAdded || 0) + 1;
            break;
        case 'resource_added':
            stats.resourcesAdded = (stats.resourcesAdded || 0) + 1;
            break;
        case 'ib_site_visited':
            stats.ibSitesVisited = (stats.ibSitesVisited || 0) + 1;
            break;
        case 'ib_prefs_updated':
            stats.ibPrefsUpdated = (stats.ibPrefsUpdated || 0) + 1;
            break;
        case 'reflection_added':
            stats.reflectionsAdded = (stats.reflectionsAdded || 0) + 1;
            break;
        case 'ai_coaching':
            stats.aiCoachingUsed = (stats.aiCoachingUsed || 0) + 1;
            break;
        case 'active_day':
        default:
            break;
    }

    evaluateWeeklyCompletion(wa);

    if (typeof saveProgress === 'function') {
        saveProgress();
    }
    if (typeof renderBadges === 'function') {
        renderBadges();
    }
}

function evaluateWeeklyCompletion(wa) {
    const challenges = getActiveWeeklyChallenges();
    if (challenges.length !== WEEKLY_ACHIEVEMENTS_PER_WEEK) return;

    const allCompleted = challenges.every(ch => ch.unlocked);
    if (allCompleted && !wa.completedAll) {
        const currentWeek = wa.weekStart;
        const prevWeek = getPreviousWeekKey(currentWeek);

        if (wa.lastCompletedWeek === prevWeek) {
            wa.weeklyStreak = (wa.weeklyStreak || 0) + 1;
        } else {
            wa.weeklyStreak = 1;
        }

        wa.completedAll = true;
        wa.lastCompletedWeek = currentWeek;
        wa.totalWeeksCompleted = (wa.totalWeeksCompleted || 0) + 1;

        const tier = Math.min(MAX_EFFECT_TIER, Math.max(1, wa.weeklyStreak));
        wa.triggeredEffectTier = tier;

        setTimeout(() => {
            playWeeklyCompletionEffect(tier, wa.weeklyStreak);
        }, 200);
    }
}

function renderWeeklyAchievements() {
    const container = document.getElementById('badge-container');
    if (!container) return;

    const wa = ensureWeeklyAchievementsState();
    const challenges = getActiveWeeklyChallenges();
    const completedCount = challenges.filter(c => c.unlocked).length;

    // Update Achievements card status bar & tier aura
    const card = document.getElementById('achievements-card');
    const summaryEl = document.getElementById('weekly-achievements-status');
    const streakBarEl = document.getElementById('weekly-streak-banner');
    const replayBtn = document.getElementById('replay-weekly-effect-btn');
    const streakLabelEl = document.getElementById('weekly-streak-effect-label');

    if (summaryEl) {
        summaryEl.textContent = t('weeklyProgressSummary', {
            done: completedCount,
            total: WEEKLY_ACHIEVEMENTS_PER_WEEK
        });
    }

    if (card) {
        for (let tier = 1; tier <= MAX_EFFECT_TIER; tier++) {
            card.classList.remove(`weekly-complete-tier-${tier}`);
        }
        if (wa && wa.completedAll && wa.triggeredEffectTier > 0) {
            card.classList.add(`weekly-complete-tier-${Math.min(MAX_EFFECT_TIER, wa.triggeredEffectTier)}`);
        }
    }

    if (streakBarEl && streakLabelEl && replayBtn) {
        if (wa && wa.completedAll && wa.triggeredEffectTier > 0) {
            const tier = Math.min(MAX_EFFECT_TIER, wa.triggeredEffectTier);
            const effectName = getLocalizedEffectTierName(tier);
            streakBarEl.style.display = 'flex';
            streakLabelEl.textContent = t('weeklyEffectUnlockedPill', {
                streak: wa.weeklyStreak || 1,
                tier,
                effect: effectName
            });
            replayBtn.onclick = () => playWeeklyCompletionEffect(tier, wa.weeklyStreak || 1);
        } else if (wa && wa.weeklyStreak > 0) {
            const nextTier = Math.min(MAX_EFFECT_TIER, wa.weeklyStreak + 1);
            streakBarEl.style.display = 'flex';
            streakLabelEl.textContent = t('weeklyStreakInProgressPill', {
                streak: wa.weeklyStreak,
                nextTier
            });
            replayBtn.style.display = 'none';
        } else {
            streakBarEl.style.display = 'none';
        }

        if (wa && wa.completedAll && wa.triggeredEffectTier > 0) {
            replayBtn.style.display = 'inline-flex';
        }
    }

    container.innerHTML = '';

    challenges.forEach(ch => {
        const copy = getLocalizedWeeklyChallengeCopy(ch.id);
        const unit = ch.unit || '';
        const progressText = `${ch.current}/${ch.target}${unit}`;

        const div = document.createElement('div');
        div.className = `badge ${ch.unlocked ? 'unlocked' : 'locked'}`;
        div.title = copy.desc;
        div.innerHTML = `
            <i class="fas ${ch.unlocked ? ch.icon : 'fa-lock'}"></i>
            <span>${escapeHtml(copy.name)}</span>
            <small class="badge-progress">${progressText}</small>
            <p class="badge-desc">${escapeHtml(copy.desc)}</p>
        `;

        div.addEventListener('click', () => {
            div.classList.toggle('active');
        });

        container.appendChild(div);
    });
}

/* ==============================================
   7 PROGRESSIVE CELEBRATION EFFECTS (TIERS 1-7)
   ============================================== */

let _activeEffectCleanup = null;

function playWeeklyCompletionEffect(tier, streak = 1) {
    const clampedTier = Math.min(MAX_EFFECT_TIER, Math.max(1, Number(tier) || 1));

    if (_activeEffectCleanup) {
        _activeEffectCleanup();
        _activeEffectCleanup = null;
    }

    // Play escalating sound fanfare if sound is enabled
    if (settings && settings.soundEnabled) {
        playTierFanfare(clampedTier);
    }

    const overlay = document.createElement('div');
    overlay.id = 'weekly-effect-overlay';
    overlay.className = `weekly-effect-overlay tier-${clampedTier}`;

    const canvas = document.createElement('canvas');
    canvas.className = 'weekly-effect-canvas';
    overlay.appendChild(canvas);

    const effectName = getLocalizedEffectTierName(clampedTier);
    const banner = document.createElement('div');
    banner.className = `weekly-effect-banner tier-${clampedTier}`;
    banner.innerHTML = `
        <div class="weekly-effect-banner-icon"><i class="fas ${getTierIcon(clampedTier)}"></i></div>
        <div class="weekly-effect-banner-text">
            <strong>${escapeHtml(t('weeklyAllCompleteBannerTitle', { tier: clampedTier, effect: effectName }))}</strong>
            <span>${escapeHtml(t('weeklyAllCompleteBannerSub', { streak }))}</span>
        </div>
    `;
    overlay.appendChild(banner);
    document.body.appendChild(overlay);

    const ctx = canvas.getContext('2d');
    const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = null;
    let finished = false;
    const startTime = performance.now();
    const durationMs = clampedTier >= 6 ? 5200 : 4200;

    const particles = createTierParticles(clampedTier, canvas.width, canvas.height);

    function frame(now) {
        if (finished) return;
        const elapsed = now - startTime;
        const progressRatio = Math.min(1, elapsed / durationMs);

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!reducedMotion) {
            updateAndDrawTierEffect(ctx, clampedTier, particles, elapsed, progressRatio, canvas.width, canvas.height);
        }

        if (elapsed < durationMs) {
            rafId = requestAnimationFrame(frame);
        } else {
            cleanup();
        }
    }

    function cleanup() {
        if (finished) return;
        finished = true;
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        overlay.classList.add('fade-out');
        setTimeout(() => {
            overlay.remove();
        }, 400);
        if (_activeEffectCleanup === cleanup) {
            _activeEffectCleanup = null;
        }
    }

    _activeEffectCleanup = cleanup;
    rafId = requestAnimationFrame(frame);
}

function getTierIcon(tier) {
    const icons = {
        1: 'fa-wand-magic-sparkles',
        2: 'fa-meteor',
        3: 'fa-water',
        4: 'fa-burst',
        5: 'fa-sun',
        6: 'fa-atom',
        7: 'fa-crown'
    };
    return icons[tier] || 'fa-trophy';
}

function createTierParticles(tier, w, h) {
    const palettes = {
        1: ['#fbbf24', '#60a5fa', '#34d399', '#f472b6'],
        2: ['#38bdf8', '#e0f2fe', '#818cf8', '#facc15'],
        3: ['#34d399', '#22d3ee', '#a78bfa', '#6ee7b7'],
        4: ['#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#a855f7'],
        5: ['#fbbf24', '#f97316', '#ef4444', '#fde047'],
        6: ['#c084fc', '#60a5fa', '#f472b6', '#2dd4bf', '#fde047'],
        7: ['#fbbf24', '#f43f5e', '#22d3ee', '#a855f7', '#34d399', '#ffffff']
    };
    const colors = palettes[tier] || palettes[1];
    const items = [];

    if (tier === 1) {
        // Tier 1: Sparkle Burst (upward confetti & twinkling stars)
        for (let i = 0; i < 70; i++) {
            items.push({
                x: w * (0.2 + Math.random() * 0.6),
                y: h * (0.55 + Math.random() * 0.3),
                vx: (Math.random() - 0.5) * 6,
                vy: -4 - Math.random() * 6,
                size: 3 + Math.random() * 4,
                color: colors[i % colors.length],
                alpha: 1,
                rot: Math.random() * Math.PI * 2
            });
        }
    } else if (tier === 2) {
        // Tier 2: Meteor Shower (diagonal shooting stars)
        for (let i = 0; i < 28; i++) {
            items.push({
                x: Math.random() * w * 1.2,
                y: -Math.random() * h * 0.5,
                vx: -7 - Math.random() * 6,
                vy: 5 + Math.random() * 5,
                len: 45 + Math.random() * 65,
                size: 2 + Math.random() * 2.5,
                color: colors[i % colors.length],
                delay: i * 90
            });
        }
    } else if (tier === 3) {
        // Tier 3: Aurora Wave (floating light motes + sinusoidal ribbons)
        for (let i = 0; i < 65; i++) {
            items.push({
                x: Math.random() * w,
                y: Math.random() * h * 0.65,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -0.4 - Math.random() * 1.1,
                size: 2 + Math.random() * 4,
                color: colors[i % colors.length],
                phase: Math.random() * Math.PI * 2
            });
        }
    } else if (tier === 4) {
        // Tier 4: Prism Fireworks (4 timed radial bursts)
        const burstCenters = [
            { x: w * 0.25, y: h * 0.32, delay: 0 },
            { x: w * 0.75, y: h * 0.28, delay: 450 },
            { x: w * 0.5, y: h * 0.24, delay: 950 },
            { x: w * 0.35, y: h * 0.42, delay: 1450 },
            { x: w * 0.65, y: h * 0.40, delay: 1900 }
        ];
        burstCenters.forEach((b, bi) => {
            for (let i = 0; i < 34; i++) {
                const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.15;
                const speed = 2.5 + Math.random() * 5.5;
                items.push({
                    x: b.x,
                    y: b.y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    size: 2.5 + Math.random() * 2.5,
                    color: colors[(i + bi) % colors.length],
                    delay: b.delay,
                    age: 0
                });
            }
        });
    } else if (tier === 5) {
        // Tier 5: Solar Flare Halo (expanding rings + rising golden embers)
        for (let i = 0; i < 110; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.5 + Math.random() * 5.5;
            items.push({
                x: w / 2,
                y: h / 2,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 0.8,
                size: 2 + Math.random() * 4,
                color: colors[i % colors.length],
                life: 0.7 + Math.random() * 0.6
            });
        }
    } else if (tier === 6) {
        // Tier 6: Nebula Vortex (swirling spiral galaxy particles)
        for (let i = 0; i < 140; i++) {
            items.push({
                angle: (i / 140) * Math.PI * 8,
                radius: 15 + Math.random() * Math.min(w, h) * 0.42,
                speed: 0.02 + Math.random() * 0.025,
                size: 2 + Math.random() * 3.5,
                color: colors[i % colors.length],
                twinkle: Math.random() * Math.PI * 2
            });
        }
    } else {
        // Tier 7: Supernova Crown (fireworks + prism star rain + shockwaves)
        for (let i = 0; i < 120; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 8;
            items.push({
                kind: 'nova',
                x: w / 2,
                y: h * 0.42,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 2.5 + Math.random() * 4,
                color: colors[i % colors.length]
            });
        }
        for (let i = 0; i < 60; i++) {
            items.push({
                kind: 'star',
                x: Math.random() * w,
                y: -20 - Math.random() * h * 0.6,
                vx: (Math.random() - 0.5) * 2,
                vy: 2.5 + Math.random() * 4,
                size: 5 + Math.random() * 5,
                rot: Math.random() * Math.PI * 2,
                color: colors[i % colors.length]
            });
        }
    }

    return items;
}

function updateAndDrawTierEffect(ctx, tier, particles, elapsed, progressRatio, w, h) {
    const fadeOut = progressRatio > 0.75 ? Math.max(0, 1 - (progressRatio - 0.75) / 0.25) : 1;

    if (tier === 1) {
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.14;
            p.rot += 0.08;
            ctx.save();
            ctx.globalAlpha = fadeOut;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.4);
            ctx.restore();
        });
    } else if (tier === 2) {
        particles.forEach(p => {
            if (elapsed < p.delay) return;
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -100 || p.y > h + 100) {
                p.x = Math.random() * w * 1.2;
                p.y = -30;
            }
            ctx.save();
            ctx.globalAlpha = fadeOut;
            const grad = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * 6, p.y - p.vy * 6);
            grad.addColorStop(0, p.color);
            grad.addColorStop(1, 'transparent');
            ctx.strokeStyle = grad;
            ctx.lineWidth = p.size;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 6, p.y - p.vy * 6);
            ctx.stroke();
            ctx.restore();
        });
    } else if (tier === 3) {
        // Flowing aurora ribbons
        ctx.save();
        ctx.globalAlpha = 0.28 * fadeOut;
        for (let band = 0; band < 3; band++) {
            const grad = ctx.createLinearGradient(0, 0, w, 0);
            grad.addColorStop(0, '#34d399');
            grad.addColorStop(0.5, '#22d3ee');
            grad.addColorStop(1, '#a78bfa');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 48 - band * 10;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 24) {
                const y = h * (0.22 + band * 0.1) + Math.sin(x * 0.006 + elapsed * 0.002 + band) * 45;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.restore();

        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.phase += 0.05;
            ctx.save();
            ctx.globalAlpha = (0.4 + 0.5 * Math.sin(p.phase)) * fadeOut;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    } else if (tier === 4) {
        particles.forEach(p => {
            if (elapsed < p.delay) return;
            p.age += 1;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.07;
            p.vx *= 0.985;
            const localFade = Math.max(0, 1 - p.age / 95) * fadeOut;
            ctx.save();
            ctx.globalAlpha = localFade;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    } else if (tier === 5) {
        // Expanding golden halo rings
        for (let r = 0; r < 3; r++) {
            const radius = ((elapsed * 0.25 + r * 140) % 520);
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - radius / 520) * 0.55 * fadeOut;
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(w / 2, h / 2, radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy -= 0.02;
            ctx.save();
            ctx.globalAlpha = fadeOut * 0.9;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    } else if (tier === 6) {
        const cx = w / 2;
        const cy = h / 2;
        particles.forEach(p => {
            p.angle += p.speed;
            p.twinkle += 0.08;
            const px = cx + Math.cos(p.angle) * p.radius;
            const py = cy + Math.sin(p.angle) * p.radius * 0.65;
            ctx.save();
            ctx.globalAlpha = (0.5 + 0.5 * Math.sin(p.twinkle)) * fadeOut;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    } else {
        // Tier 7: Supernova Crown (radial shockwave + supernova burst + falling stars)
        const waveRadius = (elapsed * 0.35) % Math.max(w, h);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - waveRadius / Math.max(w, h)) * 0.5 * fadeOut;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.42, waveRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.kind === 'nova') {
                p.vy += 0.05;
                p.vx *= 0.99;
                ctx.save();
                ctx.globalAlpha = fadeOut;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            } else {
                p.rot += 0.06;
                drawFivePointStar(ctx, p.x, p.y, p.size, p.rot, p.color, fadeOut);
            }
        });
    }
}

function drawFivePointStar(ctx, cx, cy, outerRadius, rotation, color, alpha) {
    const innerRadius = outerRadius * 0.45;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
        else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function playTierFanfare(tier) {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const melodies = {
            1: [523.25, 659.25],
            2: [523.25, 659.25, 783.99],
            3: [523.25, 659.25, 783.99, 1046.5],
            4: [440, 554.37, 659.25, 880],
            5: [523.25, 659.25, 783.99, 987.77, 1046.5],
            6: [392, 523.25, 659.25, 783.99, 1046.5, 1318.5],
            7: [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
        };
        const notes = melodies[tier] || melodies[1];
        notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = tier >= 5 ? 'triangle' : 'sine';
            osc.frequency.value = freq;
            const start = ctx.currentTime + idx * 0.09;
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.38);
        });
    } catch (e) {
        // Ignore audio context blocks
    }
}
