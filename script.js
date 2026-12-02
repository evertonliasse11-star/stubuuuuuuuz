/* ==============================================
   STUBUU - Study Buddy Application
   Complete JavaScript with Full Functionality
============================================== */

/* --- DATA STORAGE KEYS --- */
const STORAGE_KEYS = {
    USERS: 'stubuu_users',
    CURRENT_USER: 'stubuu_current_user',
    SETTINGS: 'stubuu_settings',
    TASKS: 'stubuu_tasks',
    SCHEDULE: 'stubuu_schedule',
    RESOURCES: 'stubuu_resources',
    PROGRESS: 'stubuu_progress',
    AI_AVATAR: 'stubuu_ai_avatar',
    REFLECTIONS: 'stubuu_reflections'
};

/* --- DEFAULT DATA --- */
const DEFAULT_SETTINGS = {
    userName: 'Student',
    avatarColor: '2563eb',
    avatarType: 'initials', // 'initials', 'preset', or 'custom'
    presetAvatar: null, // FontAwesome icon class (e.g., 'fa-user-astronaut')
    customAvatar: null, // Base64 string of uploaded image
    theme: 'light',
    themeStyle: 'default', // 'default', 'neon', 'nature', 'minimal', 'retro'
    accentColor: 'blue',
    defaultTimerDuration: 25,
    soundEnabled: true,
    timezone: 'auto',
    aiModel: 'gpt-4o',
    aiProvider: 'puter',
    aiCharacter: 'assistant',
    aiConscience: 'moderate',
    language: 'en'
};

const DEFAULT_RESOURCES = [
    { id: 1, name: 'Khan Academy', desc: 'Free online courses, lessons & practice.', url: 'https://www.khanacademy.org', color: 'red', icon: 'fa-graduation-cap' },
    { id: 2, name: 'Coursera', desc: 'Build skills with courses from universities.', url: 'https://www.coursera.org', color: 'green', icon: 'fa-graduation-cap' },
    { id: 3, type: 'ib-websites', name: 'IB Related Websites', desc: 'Personalized suggestions of useful IB websites by subject and study goals.', url: '#ib-websites', color: 'blue', icon: 'fa-compass' }
];

const DEFAULT_SCHEDULE = {
    monday: [{ title: 'Math', time: '08:00' }, { title: 'History', time: '10:00' }],
    tuesday: [{ title: 'English', time: '09:00' }],
    wednesday: [{ title: 'Science', time: '11:00' }],
    thursday: [],
    friday: [{ title: 'PE', time: '14:00' }],
    saturday: [],
    sunday: []
};

const DEFAULT_PROGRESS = {
    totalFocusMinutes: 0,
    sessionsCompleted: 0,
    tasksCompleted: 0,
    currentStreak: 0,
    lastActiveDate: null,
    weeklyFocusMinutes: { Math: 0, Science: 0, English: 0, Arts: 0, Other: 0 },
    sessionHistory: [] // Array of { date: ISOString, duration: number, subject: string }
};

/* --- TRANSLATIONS HELPER --- */
const LOCALE_MAP = {
    en: 'en-US',
    fr: 'fr-FR',
    es: 'es-ES',
    pt: 'pt-PT',
    de: 'de-DE',
    zh: 'zh-CN',
    ja: 'ja-JP',
    ko: 'ko-KR',
    ar: 'ar-SA',
    hi: 'hi-IN',
    sw: 'sw-KE'
};

function t(key, vars = {}) {
    const lang = (settings && settings.language) || 'en';
    const dict = (typeof TRANSLATIONS !== 'undefined' && (TRANSLATIONS[lang] || TRANSLATIONS.en)) || {};
    const fallback = (typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS.en) || {};
    let str = dict[key] !== undefined ? dict[key] : (fallback[key] !== undefined ? fallback[key] : key);

    for (const [varKey, varVal] of Object.entries(vars)) {
        str = str.replace(new RegExp(`\\{${varKey}\\}`, 'g'), varVal);
    }
    return str;
}

function applyLanguage(lang) {
    const activeLang = (typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[lang]) ? lang : 'en';
    if (settings) settings.language = activeLang;
    try {
        localStorage.setItem('stubuu_last_lang', activeLang);
    } catch (e) { /* ignore storage errors */ }

    document.documentElement.lang = activeLang;

    // Translate all elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (key) {
            el.textContent = t(key);
        }
    });

    // Translate all placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) {
            el.placeholder = t(key);
        }
    });

    // Translate all tooltips / titles
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        if (key) {
            el.title = t(key);
        }
    });

    // Keep suggested prompt data-prompt synced with localized text
    document.querySelectorAll('.suggested-prompt').forEach(btn => {
        const span = btn.querySelector('[data-i18n]');
        if (span) {
            btn.dataset.prompt = span.textContent.trim();
        }
    });

    // Update greeting with username
    const greetingText = document.getElementById('greeting-text');
    if (greetingText) {
        const userName = (settings && settings.userName) || 'Student';
        greetingText.textContent = `${t('welcome')}, ${userName}!`;
    }

    // Update timer action button based on current timer state
    const startBtn = document.getElementById('start-timer');
    if (startBtn) {
        const duration = parseInt(document.getElementById('timer-duration')?.value || (settings && settings.defaultTimerDuration) || 25, 10);
        if (timerRunning) {
            startBtn.textContent = t('pause');
        } else if (timeLeft < duration * 60 && timeLeft > 0) {
            startBtn.textContent = t('resume');
        } else {
            startBtn.textContent = t('startFocus');
        }
    }

    // Update maximize/restore AI tooltip
    const aiCard = document.getElementById('ai-card');
    const toggleMaximizeBtn = document.getElementById('toggle-maximize-ai');
    if (aiCard && toggleMaximizeBtn) {
        toggleMaximizeBtn.title = aiCard.classList.contains('expanded') ? t('restore') : t('maximize');
    }

    // Update AI connection status tooltip
    checkPuterConnection();

    // Update Google -> Puter link description if currently displayed
    const googleLinkDesc = document.getElementById('google-puter-link-desc');
    if (googleLinkDesc && _pendingGoogleUser) {
        googleLinkDesc.textContent = t('googlePuterLinkDesc', {
            email: _pendingGoogleUser.email || _pendingGoogleUser.displayName || 'Google'
        });
    }

    // Update weather status text if it is currently showing a status message
    const weatherText = document.getElementById('weather-text');
    if (weatherText && weatherText.dataset.weatherKey) {
        weatherText.textContent = t(weatherText.dataset.weatherKey);
    }

    // Re-render dynamic JS-generated sections when app is initialized
    if (_appInitialized) {
        renderTasks();
        renderSchedule();
        renderResources();
        renderProgress();
        renderReflections();
        if (typeof renderIBWebsitesPage === 'function') {
            renderIBWebsitesPage();
        }
        const prefsModal = document.getElementById('ib-preferences-modal');
        if (prefsModal && prefsModal.style.display === 'flex' && typeof renderIBPreferenceChips === 'function') {
            renderIBPreferenceChips();
        }
    }
}

const quotes = [
    "\"Give a man a fish, and you feed him for a day; teach a man to fish, and you feed him for a lifetime.\"",
    "\"Lifting others up empowers individuals and communities.\"",
    "\"Success is the sum of small efforts, repeated day in and day out.\"",
    "\"Your future is created by what you do today, not tomorrow.\"",
    "\"Focus on being productive instead of busy.\"",
    "\"Education is the passport to the future, for tomorrow belongs to those who prepare for it today.\"",
    "\"The expert in anything was once a beginner.\"",
    "\"Study hard what interests you the most in the most undisciplined, irreverent and original manner possible.\""
];

/* --- STATE --- */
let settings = {};
let tasks = [];
let schedule = {};
let resources = [];
let progress = {};
let reflections = [];
let puterConnected = false;
let _puterUser = null;
let _googleAuthInProgress = false;
let _pendingGoogleUser = null;
let _pendingGooglePuterLink = null;
let timerInterval = null;
let timeLeft = 25 * 60;
let timerRunning = false;
let currentCalendarMonth = new Date().getMonth();
let currentCalendarYear = new Date().getFullYear();

/* --- DOM ELEMENTS --- */
let authSection, appContainer, themeToggle, dailyQuote;

/* --- INITIALIZATION --- */
let _appInitialized = false;
document.addEventListener('DOMContentLoaded', () => {
    // Initialize DOM elements
    authSection = document.getElementById('auth-section');
    appContainer = document.getElementById('app-container');
    themeToggle = document.getElementById('theme-toggle');
    dailyQuote = document.getElementById('daily-quote');

    // Initialize Firebase
    initFirebase();

    // Setup auth event listeners
    setupAuthListeners();

    // Apply last selected language on initial load (e.g. for auth screen)
    const savedLang = localStorage.getItem('stubuu_last_lang') || 'en';
    applyLanguage(savedLang);

    // Check if user is already logged in via Firebase (Email/Google) or Puter
    firebaseAuth.onAuthStateChanged(async (user) => {
        if (_googleAuthInProgress) return;

        if (user && !_appInitialized) {
            const authMode = localStorage.getItem('stubuu_auth_mode');
            const isGoogleUser = (typeof isGoogleAuthUser === 'function' && isGoogleAuthUser(user)) || authMode === 'google';

            if (isGoogleUser) {
                localStorage.setItem('stubuu_auth_mode', 'google');
                const ready = await ensureGoogleAccountLinkedWithPuter(user, { isNewUser: false });
                if (!ready) {
                    if (authSection) authSection.classList.remove('hidden');
                }
                return;
            }

            _appInitialized = true;
            localStorage.setItem('stubuu_auth_mode', 'firebase');
            // User is logged in, show app
            showApp();
        } else if (!user && !_appInitialized) {
            const authMode = localStorage.getItem('stubuu_auth_mode');
            if (authMode === 'puter' && isPuterSignedIn()) {
                try {
                    const puterUser = await puter.auth.getUser();
                    if (puterUser && puterUser.uuid) {
                        _puterUser = puterUser;
                        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, `puter_${puterUser.uuid}`);
                        _appInitialized = true;
                        showApp({ defaultUserName: puterUser.username });
                        return;
                    }
                } catch (e) {
                    console.warn('Could not restore Puter session:', e);
                }
            }
            // Show auth section
            if (authSection) authSection.classList.remove('hidden');
        }
    });

    // Load random quote
    if (dailyQuote) {
        dailyQuote.textContent = quotes[Math.floor(Math.random() * quotes.length)];
    }
});

// initializeDevUser removed — Firebase Auth handles all user management

function hashPassword(password) {
    // Simple hash for demo purposes (NOT secure for production)
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString(16);
}

function setupAuthListeners() {
    // Tab switching
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelector('.auth-tab.active')?.classList.remove('active');
            document.querySelector('.auth-form.active')?.classList.remove('active');
            tab.classList.add('active');

            const formId = tab.dataset.tab === 'signin' ? 'signin-form' : 'signup-form';
            document.getElementById(formId)?.classList.add('active');

            // Clear errors
            document.getElementById('signin-error').textContent = '';
            document.getElementById('signup-error').textContent = '';
        });
    });

    // Sign In
    const signinBtn = document.getElementById('signin-btn');
    if (signinBtn) {
        signinBtn.addEventListener('click', handleSignIn);
    }

    // Sign Up
    const signupBtn = document.getElementById('signup-btn');
    if (signupBtn) {
        signupBtn.addEventListener('click', handleSignUp);
    }

    // Continue with Google (requires connecting Puter)
    const googleAuthBtn = document.getElementById('google-auth-btn');
    if (googleAuthBtn) {
        googleAuthBtn.addEventListener('click', handleGoogleAuthSignIn);
    }

    const linkGooglePuterBtn = document.getElementById('link-google-puter-btn');
    if (linkGooglePuterBtn) {
        linkGooglePuterBtn.addEventListener('click', handleCompleteGooglePuterLink);
    }

    const cancelGoogleLinkBtn = document.getElementById('cancel-google-link-btn');
    if (cancelGoogleLinkBtn) {
        cancelGoogleLinkBtn.addEventListener('click', cancelGooglePuterLink);
    }

    // Continue with Puter
    const puterAuthBtn = document.getElementById('puter-auth-btn');
    if (puterAuthBtn) {
        puterAuthBtn.addEventListener('click', handlePuterAppSignIn);
    }

    // Enter key support
    document.getElementById('signin-password')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSignIn();
    });
    document.getElementById('signup-confirm')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSignUp();
    });
    document.getElementById('signin-email')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSignIn();
    });
    document.getElementById('signup-email')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') document.getElementById('signup-password')?.focus();
    });
}

async function handleSignIn() {
    const email = document.getElementById('signin-email').value.trim();
    const password = document.getElementById('signin-password').value;
    const errorEl = document.getElementById('signin-error');

    if (!email || !password) {
        errorEl.textContent = 'Please enter both email and password.';
        return;
    }

    // Disable button while signing in
    const signinBtn = document.getElementById('signin-btn');
    if (signinBtn) signinBtn.disabled = true;
    errorEl.textContent = '';

    const { user, error } = await firebaseSignIn(email, password);

    if (error) {
        errorEl.textContent = error || 'Sign in failed.';
        if (signinBtn) signinBtn.disabled = false;
        return;
    }

    // Success - show app
    if (signinBtn) signinBtn.disabled = false;
    localStorage.setItem('stubuu_auth_mode', 'firebase');
    _appInitialized = true;
    showApp();
}

function setAuthFormsVisibility(visible) {
    const tabs = document.querySelector('.auth-tabs');
    const signinForm = document.getElementById('signin-form');
    const signupForm = document.getElementById('signup-form');
    const socialSection = document.getElementById('auth-social-section');
    const linkPanel = document.getElementById('google-puter-link-panel');

    if (tabs) tabs.style.display = visible ? '' : 'none';
    if (signinForm) signinForm.style.display = visible ? '' : 'none';
    if (signupForm) signupForm.style.display = visible ? '' : 'none';
    if (socialSection) socialSection.style.display = visible ? '' : 'none';
    if (linkPanel) linkPanel.style.display = visible ? 'none' : 'flex';
}

function resetAuthViewMode() {
    _pendingGoogleUser = null;
    setAuthFormsVisibility(true);
    const linkErr = document.getElementById('google-puter-error');
    if (linkErr) linkErr.textContent = '';
}

function showGooglePuterLinkStep(firebaseUser, errorMessage = '') {
    _pendingGoogleUser = firebaseUser;
    setAuthFormsVisibility(false);

    const badge = document.getElementById('google-link-email-badge');
    const desc = document.getElementById('google-puter-link-desc');
    const errorEl = document.getElementById('google-puter-error');
    const emailText = (firebaseUser && (firebaseUser.email || firebaseUser.displayName)) || 'Google';

    if (badge) badge.textContent = emailText;
    if (desc) desc.textContent = t('googlePuterLinkDesc', { email: emailText });
    if (errorEl) errorEl.textContent = errorMessage;
}

async function ensureGoogleAccountLinkedWithPuter(firebaseUser, { isNewUser = false } = {}) {
    if (!firebaseUser) return false;

    if (typeof puter === 'undefined' || !puter.auth) {
        showGooglePuterLinkStep(firebaseUser, t('puterUnavailableError'));
        return false;
    }

    let linkedUuid = null;
    try {
        const cloudData = await loadFromFirebase();
        linkedUuid = cloudData && cloudData.settings && cloudData.settings.linkedPuterUuid;
    } catch (e) {
        console.warn('Could not check linked Puter account:', e);
    }

    if (!isNewUser && linkedUuid && isPuterSignedIn()) {
        try {
            const puterUser = await puter.auth.getUser();
            if (puterUser && puterUser.uuid === linkedUuid) {
                _puterUser = puterUser;
                localStorage.setItem('stubuu_auth_mode', 'google');
                _appInitialized = true;
                resetAuthViewMode();
                showApp({ defaultUserName: firebaseUser.displayName || puterUser.username });
                return true;
            }
        } catch (e) {
            console.warn('Could not verify active Puter user:', e);
        }
    }

    showGooglePuterLinkStep(firebaseUser);
    return false;
}

async function handleGoogleAuthSignIn() {
    const errorEl = document.getElementById('puter-auth-error');
    const btn = document.getElementById('google-auth-btn');
    if (errorEl) errorEl.textContent = '';

    if (typeof firebaseSignInWithGoogle !== 'function') {
        if (errorEl) errorEl.textContent = t('googleAuthFailed');
        return;
    }

    if (typeof puter === 'undefined' || !puter.auth) {
        if (errorEl) errorEl.textContent = t('puterUnavailableError');
        return;
    }

    if (btn) btn.disabled = true;
    _googleAuthInProgress = true;
    try {
        const { user, isNewUser, error, code } = await firebaseSignInWithGoogle();
        if (error || !user) {
            if (errorEl) {
                if (code === 'auth/operation-not-allowed') {
                    errorEl.textContent = t('googleAuthNotEnabled');
                } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
                    errorEl.textContent = t('googleAuthFailed');
                } else {
                    errorEl.textContent = error || t('googleAuthFailed');
                }
            }
            return;
        }

        localStorage.setItem('stubuu_auth_mode', 'google');
        await ensureGoogleAccountLinkedWithPuter(user, { isNewUser });
    } finally {
        _googleAuthInProgress = false;
        if (btn) btn.disabled = false;
    }
}

async function handleCompleteGooglePuterLink() {
    const errorEl = document.getElementById('google-puter-error');
    const btn = document.getElementById('link-google-puter-btn');
    if (errorEl) errorEl.textContent = '';

    if (typeof puter === 'undefined' || !puter.auth) {
        if (errorEl) errorEl.textContent = t('puterUnavailableError');
        return;
    }

    const firebaseUser = _pendingGoogleUser || (typeof getFirebaseUser === 'function' ? getFirebaseUser() : null);
    if (!firebaseUser) {
        resetAuthViewMode();
        return;
    }

    if (btn) btn.disabled = true;
    try {
        await puter.auth.signIn({ request_auth: true });
        const puterUser = await puter.auth.getUser();
        if (!puterUser || !puterUser.uuid) {
            throw new Error('Could not retrieve Puter user profile.');
        }

        _puterUser = puterUser;
        _pendingGooglePuterLink = {
            uuid: puterUser.uuid,
            username: puterUser.username || '',
            email: firebaseUser.email || ''
        };

        localStorage.setItem('stubuu_auth_mode', 'google');
        _appInitialized = true;
        const defaultName = firebaseUser.displayName || puterUser.username;
        resetAuthViewMode();
        if (btn) btn.disabled = false;
        showNotification(t('googlePuterConnected', { username: puterUser.username || 'Puter' }));
        showApp({ defaultUserName: defaultName });
    } catch (err) {
        console.warn('Google-to-Puter linking failed or cancelled:', err);
        if (errorEl) errorEl.textContent = t('puterAuthCancelled');
        if (btn) btn.disabled = false;
    }
}

async function cancelGooglePuterLink() {
    localStorage.removeItem('stubuu_auth_mode');
    _pendingGooglePuterLink = null;
    try {
        if (typeof firebaseSignOut === 'function' && typeof firebaseAuth !== 'undefined' && firebaseAuth && firebaseAuth.currentUser) {
            await firebaseSignOut();
        }
    } catch (e) {
        console.warn('Error cancelling Google sign-in:', e);
    }
    resetAuthViewMode();
}

async function handlePuterAppSignIn() {
    const errorEl = document.getElementById('puter-auth-error');
    const btn = document.getElementById('puter-auth-btn');
    if (errorEl) errorEl.textContent = '';

    if (typeof puter === 'undefined' || !puter.auth) {
        if (errorEl) errorEl.textContent = t('puterUnavailableError');
        return;
    }

    if (btn) btn.disabled = true;
    try {
        if (!puter.auth.isSignedIn()) {
            await puter.auth.signIn();
        }
        const puterUser = await puter.auth.getUser();
        if (!puterUser || !puterUser.uuid) {
            throw new Error('Could not retrieve Puter user profile.');
        }

        _puterUser = puterUser;
        localStorage.setItem('stubuu_auth_mode', 'puter');
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, `puter_${puterUser.uuid}`);
        _appInitialized = true;
        if (btn) btn.disabled = false;
        showApp({ defaultUserName: puterUser.username });
    } catch (err) {
        console.warn('Puter app sign-in failed:', err);
        if (errorEl) errorEl.textContent = t('puterAuthCancelled');
        if (btn) btn.disabled = false;
    }
}

async function handleSignUp() {
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;
    const errorEl = document.getElementById('signup-error');

    if (!email || !password || !confirm) {
        errorEl.textContent = 'Please fill in all fields.';
        return;
    }

    if (password !== confirm) {
        errorEl.textContent = 'Passwords do not match.';
        return;
    }

    if (password.length < 6) {
        errorEl.textContent = 'Password must be at least 6 characters.';
        return;
    }

    // Disable button while signing up
    const signupBtn = document.getElementById('signup-btn');
    if (signupBtn) signupBtn.disabled = true;
    errorEl.textContent = '';

    const { user, error } = await firebaseSignUp(email, password);

    if (error) {
        errorEl.textContent = error || 'Sign up failed.';
        if (signupBtn) signupBtn.disabled = false;
        return;
    }

    // Auto-logged in with Firebase
    if (signupBtn) signupBtn.disabled = false;
    localStorage.setItem('stubuu_auth_mode', 'firebase');
    _appInitialized = true;
    showApp();
}

function showApp(options = {}) {
    if (authSection) {
        authSection.style.opacity = '0';
        setTimeout(async () => {
            authSection.classList.add('hidden');
            if (appContainer) appContainer.classList.add('active');

            // Now load user data and initialize app
            try {
                await loadAllData();
                let shouldSaveLinkedSettings = false;
                if (_pendingGooglePuterLink) {
                    settings.linkedPuterUuid = _pendingGooglePuterLink.uuid;
                    settings.linkedPuterUsername = _pendingGooglePuterLink.username;
                    settings.linkedGoogleEmail = _pendingGooglePuterLink.email;
                    _pendingGooglePuterLink = null;
                    shouldSaveLinkedSettings = true;
                }
                if (options.defaultUserName && (!settings.userName || settings.userName === 'Student')) {
                    settings.userName = options.defaultUserName;
                    shouldSaveLinkedSettings = true;
                }
                if (shouldSaveLinkedSettings) {
                    saveSettings();
                }
                applySettings();
                renderAll();
                setupEventListeners();
                setupSettingsListeners();
                setupReflectionListeners();
                setupIBWebsitesListeners();
                setupClock();
                setupWeather();
            } catch (e) {
                console.error('App initialization error:', e);
            }
        }, 300);
    }
}

async function signOut() {
    const authMode = localStorage.getItem('stubuu_auth_mode');
    localStorage.removeItem('stubuu_auth_mode');
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);

    try {
        if (typeof firebaseAuth !== 'undefined' && firebaseAuth && firebaseAuth.currentUser) {
            await firebaseSignOut();
        }
    } catch (e) {
        console.warn('Firebase sign-out warning:', e);
    }

    try {
        if ((authMode === 'puter' || authMode === 'google') && isPuterSignedIn()) {
            await puter.auth.signOut();
        }
    } catch (e) {
        console.warn('Puter sign-out warning:', e);
    }

    location.reload();
}

/* --- DATA MANAGEMENT --- */
function getCurrentUser() {
    // Still check localStorage for backward compatibility, but Supabase session is primary
    return localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
}

function isDevUser() {
    return false; // No longer applicable with Supabase auth
}

function getUserStorageKey(baseKey) {
    const currentUser = getCurrentUser();
    return currentUser ? `${baseKey}_${currentUser}` : baseKey;
}

async function loadAllData() {
    // First, try loading from Firebase or Puter KV (cloud)
    let cloudData = await loadFromFirebase();
    let cloudSource = 'Firebase';
    if (!cloudData && typeof loadFromPuterKV === 'function') {
        cloudData = await loadFromPuterKV();
        cloudSource = 'Puter KV';
    }

    if (cloudData) {
        // Use cloud data, merging with defaults for any missing fields
        settings = { ...DEFAULT_SETTINGS, ...(cloudData.settings || {}) };
        tasks = cloudData.tasks || [];
        schedule = (cloudData.schedule && Object.keys(cloudData.schedule).length > 0) ? cloudData.schedule : { ...DEFAULT_SCHEDULE };
        resources = (cloudData.resources && cloudData.resources.length > 0) ? cloudData.resources : [...DEFAULT_RESOURCES];
        progress = { ...DEFAULT_PROGRESS, ...(cloudData.progress || {}) };
        reflections = cloudData.reflections || [];
        console.log(`[STUBUU] Loaded data from ${cloudSource} cloud`);
    } else {
        // Fallback to localStorage
        const userKey = (key) => getUserStorageKey(key);
        settings = JSON.parse(localStorage.getItem(userKey(STORAGE_KEYS.SETTINGS))) || { ...DEFAULT_SETTINGS };
        tasks = JSON.parse(localStorage.getItem(userKey(STORAGE_KEYS.TASKS))) || [];
        schedule = JSON.parse(localStorage.getItem(userKey(STORAGE_KEYS.SCHEDULE))) || { ...DEFAULT_SCHEDULE };
        resources = JSON.parse(localStorage.getItem(userKey(STORAGE_KEYS.RESOURCES))) || [...DEFAULT_RESOURCES];
        progress = JSON.parse(localStorage.getItem(userKey(STORAGE_KEYS.PROGRESS))) || { ...DEFAULT_PROGRESS };
        reflections = JSON.parse(localStorage.getItem(userKey(STORAGE_KEYS.REFLECTIONS))) || [];
        console.log('[STUBUU] Loaded data from localStorage (fallback)');
    }

    // Normalize AI settings so only Puter.js is allowed (migrates legacy saved settings)
    normalizeAISettings();
    if (typeof normalizeIBSettings === 'function') {
        normalizeIBSettings();
    }
    migrateIBResources();

    // Update streak
    updateStreak();
}

function migrateIBResources() {
    let changed = false;
    resources = resources.map(res => {
        if (res && (res.id === 3 || res.name === 'IB Past Papers' || res.url === '#ib-websites' || res.type === 'ib-websites')) {
            if (res.type !== 'ib-websites' || res.name === 'IB Past Papers') {
                changed = true;
            }
            return {
                ...res,
                type: 'ib-websites',
                name: 'IB Related Websites',
                desc: 'Personalized suggestions of useful IB websites by subject and study goals.',
                url: '#ib-websites',
                icon: res.icon === 'fa-file-pdf' || !res.icon ? 'fa-compass' : res.icon
            };
        }
        return res;
    });

    if (changed) {
        saveResources();
    }
}

function normalizeAISettings() {
    if (!settings.aiModel && settings.ollamaModel) {
        settings.aiModel = settings.ollamaModel;
    }
    if (!settings.aiModel) {
        settings.aiModel = DEFAULT_SETTINGS.aiModel;
    }
    settings.aiProvider = 'puter';
    delete settings.ollamaUrl;
    delete settings.ollamaModel;
}

function saveSettings() {
    localStorage.setItem(getUserStorageKey(STORAGE_KEYS.SETTINGS), JSON.stringify(settings));
    triggerCloudSync();
}

function saveTasks() {
    localStorage.setItem(getUserStorageKey(STORAGE_KEYS.TASKS), JSON.stringify(tasks));
    triggerCloudSync();
}

function saveSchedule() {
    localStorage.setItem(getUserStorageKey(STORAGE_KEYS.SCHEDULE), JSON.stringify(schedule));
    triggerCloudSync();
}

function saveResources() {
    localStorage.setItem(getUserStorageKey(STORAGE_KEYS.RESOURCES), JSON.stringify(resources));
    triggerCloudSync();
}

function saveProgress() {
    localStorage.setItem(getUserStorageKey(STORAGE_KEYS.PROGRESS), JSON.stringify(progress));
    triggerCloudSync();
}

function saveReflections() {
    localStorage.setItem(getUserStorageKey(STORAGE_KEYS.REFLECTIONS), JSON.stringify(reflections));
    triggerCloudSync();
}

function updateStreak() {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (progress.lastActiveDate === today) {
        // Already active today
    } else if (progress.lastActiveDate === yesterday) {
        progress.currentStreak++;
        progress.lastActiveDate = today;
        saveProgress();
    } else if (progress.lastActiveDate !== today) {
        progress.currentStreak = 1;
        progress.lastActiveDate = today;
        saveProgress();
    }

    if (typeof recordWeeklyChallengeEvent === 'function') {
        recordWeeklyChallengeEvent('active_day');
    }
}

/* --- SETTINGS APPLICATION --- */
function applySettings() {
    // Apply theme
    if (settings.theme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
    } else {
        document.body.classList.remove('dark-mode');
        themeToggle.querySelector('i').classList.replace('fa-sun', 'fa-moon');
    }

    // Apply accent color
    document.body.classList.remove('accent-green', 'accent-purple', 'accent-orange', 'accent-pink', 'accent-red', 'accent-teal', 'accent-indigo', 'accent-cyan');
    if (settings.accentColor !== 'blue') {
        document.body.classList.add(`accent-${settings.accentColor}`);
    }

    // Apply theme style
    document.body.classList.remove('theme-neon', 'theme-nature', 'theme-minimal', 'theme-retro');
    if (settings.themeStyle && settings.themeStyle !== 'default') {
        document.body.classList.add(`theme-${settings.themeStyle}`);
    }

    // Update sidebar profile
    updateProfileDisplay();

    // Update timer duration
    const timerDuration = document.getElementById('timer-duration');
    if (timerDuration) {
        timerDuration.value = settings.defaultTimerDuration;
        timeLeft = settings.defaultTimerDuration * 60;
        updateTimerDisplay();
    }

    // Update settings form
    const settingsName = document.getElementById('settings-name');
    if (settingsName) settingsName.value = settings.userName;

    // Handle model dropdown - set the saved model if it exists in the options
    const settingsAiModel = document.getElementById('settings-ai-model');
    if (settingsAiModel && settings.aiModel) {
        const hasModel = [...settingsAiModel.options].some(o => o.value === settings.aiModel);
        if (hasModel) {
            settingsAiModel.value = settings.aiModel;
        }
    }

    const settingsDefaultTimer = document.getElementById('settings-default-timer');
    if (settingsDefaultTimer) settingsDefaultTimer.value = settings.defaultTimerDuration;

    const settingsSoundEnabled = document.getElementById('settings-sound-enabled');
    if (settingsSoundEnabled) settingsSoundEnabled.checked = settings.soundEnabled;

    const settingsTimezone = document.getElementById('settings-timezone');
    if (settingsTimezone) settingsTimezone.value = settings.timezone || 'auto';

    const settingsAccent = document.getElementById('settings-accent');
    if (settingsAccent) settingsAccent.value = settings.accentColor;

    // Update AI character and conscience dropdowns
    const settingsAiCharacter = document.getElementById('settings-ai-character');
    if (settingsAiCharacter) settingsAiCharacter.value = settings.aiCharacter || 'assistant';

    const settingsAiConscience = document.getElementById('settings-ai-conscience');
    if (settingsAiConscience) settingsAiConscience.value = settings.aiConscience || 'moderate';

    // Enforce Puter.js as the only AI provider
    settings.aiProvider = 'puter';
    const settingsAiProvider = document.getElementById('settings-ai-provider');
    if (settingsAiProvider) settingsAiProvider.value = 'puter';

    // Ensure Puter.js models are loaded when settings are applied
    initPuterAI();

    // Update language dropdown
    const settingsLanguage = document.getElementById('settings-language');
    if (settingsLanguage) settingsLanguage.value = settings.language || 'en';

    // Apply language translations
    applyLanguage(settings.language || 'en');

    // Update theme buttons
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === settings.theme);
    });

    // Update theme style dropdown
    const settingsThemeStyle = document.getElementById('settings-theme-style');
    if (settingsThemeStyle) settingsThemeStyle.value = settings.themeStyle || 'default';

    // Update color buttons
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.color === settings.avatarColor);
    });
}

function updateProfileDisplay() {
    const sidebarAvatar = document.getElementById('sidebar-avatar');
    const sidebarAvatarIcon = document.getElementById('sidebar-avatar-icon');
    const sidebarAvatarContainer = document.getElementById('sidebar-avatar-container');
    const sidebarUsername = document.getElementById('sidebar-username');
    const settingsAvatarPreview = document.getElementById('settings-avatar-preview');
    const settingsAvatarIcon = document.getElementById('settings-avatar-icon');
    const settingsAvatarContainer = document.getElementById('settings-avatar-container');
    const greetingText = document.getElementById('greeting-text');

    // Update username displays
    if (sidebarUsername) sidebarUsername.textContent = settings.userName;
    if (greetingText) greetingText.textContent = `${t('welcome')}, ${settings.userName}!`;

    if (settings.avatarType === 'custom' && settings.customAvatar) {
        // Show custom uploaded image
        if (sidebarAvatar) {
            sidebarAvatar.src = settings.customAvatar;
            sidebarAvatar.style.display = 'block';
        }
        if (sidebarAvatarIcon) sidebarAvatarIcon.style.display = 'none';
        if (sidebarAvatarContainer) sidebarAvatarContainer.style.background = 'transparent';

        if (settingsAvatarPreview) {
            settingsAvatarPreview.src = settings.customAvatar;
            settingsAvatarPreview.style.display = 'block';
        }
        if (settingsAvatarIcon) settingsAvatarIcon.style.display = 'none';
        if (settingsAvatarContainer) settingsAvatarContainer.style.background = 'transparent';

    } else if (settings.avatarType === 'preset' && settings.presetAvatar) {
        // Show FontAwesome icon with colored background
        const bgColor = `#${settings.avatarColor}`;

        if (sidebarAvatar) sidebarAvatar.style.display = 'none';
        if (sidebarAvatarIcon) {
            sidebarAvatarIcon.className = `fas ${settings.presetAvatar} avatar-icon`;
            sidebarAvatarIcon.style.display = 'block';
        }
        if (sidebarAvatarContainer) sidebarAvatarContainer.style.background = bgColor;

        if (settingsAvatarPreview) settingsAvatarPreview.style.display = 'none';
        if (settingsAvatarIcon) {
            settingsAvatarIcon.className = `fas ${settings.presetAvatar} settings-avatar-icon`;
            settingsAvatarIcon.style.display = 'block';
        }
        if (settingsAvatarContainer) settingsAvatarContainer.style.background = bgColor;

    } else {
        // Default: use initials-based avatar from API
        const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(settings.userName)}&background=${settings.avatarColor}&color=fff&size=128`;

        if (sidebarAvatar) {
            sidebarAvatar.src = avatarUrl;
            sidebarAvatar.style.display = 'block';
        }
        if (sidebarAvatarIcon) sidebarAvatarIcon.style.display = 'none';
        if (sidebarAvatarContainer) sidebarAvatarContainer.style.background = 'transparent';

        if (settingsAvatarPreview) {
            settingsAvatarPreview.src = avatarUrl;
            settingsAvatarPreview.style.display = 'block';
        }
        if (settingsAvatarIcon) settingsAvatarIcon.style.display = 'none';
        if (settingsAvatarContainer) settingsAvatarContainer.style.background = 'transparent';
    }

    // Update preset avatar selection UI
    updatePresetAvatarSelection();
}

function updatePresetAvatarSelection() {
    document.querySelectorAll('.preset-avatar-option').forEach(opt => {
        const avatarData = opt.dataset.avatar;
        let isSelected = false;

        if (avatarData === 'initials' && settings.avatarType === 'initials') {
            isSelected = true;
        } else if (settings.avatarType === 'preset' && settings.presetAvatar === avatarData) {
            isSelected = true;
        }

        opt.classList.toggle('selected', isSelected);
    });
}

/* --- RENDER FUNCTIONS --- */
function renderAll() {
    renderTasks();
    renderSchedule();
    renderResources();
    renderProgress();
    renderAIAvatar();
    renderReflections();
}

function renderTasks() {
    const taskList = document.getElementById('task-list');
    if (!taskList) return;

    taskList.innerHTML = '';

    const today = new Date().toISOString().split('T')[0];

    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;

        let dueDateHtml = '';
        if (task.dueDate) {
            const isOverdue = task.dueDate < today && !task.completed;
            dueDateHtml = `<span class="task-due ${isOverdue ? 'overdue' : ''}">${formatDate(task.dueDate)}</span>`;
        }

        li.innerHTML = `
            <div class="task-content">
                <span>${task.text}</span>
                ${dueDateHtml}
            </div>
            <div class="task-actions">
                <i class="fas fa-check" title="${t('completeTask')}" data-index="${index}"></i>
                <i class="fas fa-trash" title="${t('deleteItem')}" data-index="${index}"></i>
            </div>
        `;

        taskList.appendChild(li);
    });

    // Add event listeners
    taskList.querySelectorAll('.fa-check').forEach(btn => {
        btn.addEventListener('click', (e) => toggleTaskComplete(parseInt(e.target.dataset.index)));
    });

    taskList.querySelectorAll('.fa-trash').forEach(btn => {
        btn.addEventListener('click', (e) => deleteTask(parseInt(e.target.dataset.index)));
    });
}

function renderSchedule() {
    const scheduleGrid = document.getElementById('schedule-grid');
    if (!scheduleGrid) return;

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    scheduleGrid.innerHTML = '';

    days.forEach((day) => {
        const column = document.createElement('div');
        column.className = 'day-column';
        column.innerHTML = `<h4>${t(day)}</h4>`;

        const events = schedule[day] || [];
        events.sort((a, b) => a.time.localeCompare(b.time));

        events.forEach((event, eventIndex) => {
            const slot = document.createElement('div');
            slot.className = 'time-slot';
            slot.innerHTML = `
                ${event.title}
                <span class="event-time">${formatTime(event.time)}</span>
                <i class="fas fa-times delete-event" data-day="${day}" data-index="${eventIndex}"></i>
            `;
            column.appendChild(slot);
        });

        // Add empty slot
        const emptySlot = document.createElement('div');
        emptySlot.className = 'time-slot empty';
        emptySlot.textContent = t('addEventSlot');
        emptySlot.dataset.day = day;
        emptySlot.addEventListener('click', () => openEventModal(day));
        column.appendChild(emptySlot);

        scheduleGrid.appendChild(column);
    });

    // Add delete event listeners
    scheduleGrid.querySelectorAll('.delete-event').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const day = e.target.dataset.day;
            const index = parseInt(e.target.dataset.index);
            schedule[day].splice(index, 1);
            saveSchedule();
            renderSchedule();
        });
    });
}

function renderResources() {
    const container = document.getElementById('resource-container');
    if (!container) return;

    container.innerHTML = '';

    resources.forEach((resource, index) => {
        const isIBPortal = resource.type === 'ib-websites' || resource.url === '#ib-websites';
        const displayName = isIBPortal ? t('ibResourceName') : resource.name;
        const displayDesc = isIBPortal ? t('ibResourceDesc') : resource.desc;
        const linkHtml = isIBPortal
            ? `<a href="#ib-websites" class="res-link ib-websites-link">${t('exploreWebsites')} <i class="fas fa-arrow-right"></i></a>`
            : `<a href="${resource.url}" target="_blank" class="res-link">${t('visitSite')} <i class="fas fa-external-link-alt"></i></a>`;

        const item = document.createElement('div');
        item.className = 'resource-item';
        item.innerHTML = `
            <div class="res-icon ${resource.color}"><i class="fas ${resource.icon}"></i></div>
            <div class="res-info">
                <h4>${escapeHtml(displayName)}</h4>
                <p>${escapeHtml(displayDesc)}</p>
                ${linkHtml}
            </div>
            <div class="resource-actions">
                <i class="fas fa-pencil-alt edit-resource" data-index="${index}" title="${t('editItem')}"></i>
                <i class="fas fa-trash delete-resource" data-index="${index}" title="${t('deleteItem')}"></i>
            </div>
        `;
        container.appendChild(item);
    });

    // Open IB Related Websites page when clicking the IB portal link
    container.querySelectorAll('.ib-websites-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showPage('ib-websites');
        });
    });

    // Add delete listeners
    container.querySelectorAll('.delete-resource').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            if (confirm(t('confirmDeleteResource'))) {
                resources.splice(index, 1);
                saveResources();
                renderResources();
            }
        });
    });

    // Add edit listeners
    container.querySelectorAll('.edit-resource').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            editResource(index);
        });
    });
}

function renderProgress() {
    // Update stats
    const weeklyFocusTime = document.getElementById('weekly-focus-time');
    const weeklyTasksCompleted = document.getElementById('weekly-tasks-completed');
    const currentStreak = document.getElementById('current-streak');
    const focusSessionsCount = document.getElementById('focus-sessions-count');
    const sessionsToday = document.getElementById('sessions-today');
    const totalFocusTime = document.getElementById('total-focus-time');

    if (weeklyFocusTime) weeklyFocusTime.textContent = formatMinutes(progress.totalFocusMinutes);
    if (weeklyTasksCompleted) weeklyTasksCompleted.textContent = progress.tasksCompleted;
    if (currentStreak) currentStreak.textContent = progress.currentStreak;
    if (focusSessionsCount) focusSessionsCount.textContent = progress.sessionsCompleted;
    if (sessionsToday) sessionsToday.textContent = getSessionsToday();
    if (totalFocusTime) totalFocusTime.textContent = formatMinutes(progress.totalFocusMinutes);

    // Update chart
    renderStudyChart();

    // Update badges
    renderBadges();

    // Update calendar
    renderCalendar();
}

function renderStudyChart() {
    const chart = document.getElementById('study-chart');
    if (!chart) return;

    const categories = [
        { key: 'Math', i18n: 'subjectMath' },
        { key: 'Science', i18n: 'subjectScience' },
        { key: 'English', i18n: 'subjectEnglish' },
        { key: 'Arts', i18n: 'subjectArts' },
        { key: 'Other', i18n: 'subjectOther' }
    ];
    const maxValue = Math.max(...Object.values(progress.weeklyFocusMinutes), 1);

    chart.innerHTML = '';

    categories.forEach(cat => {
        const value = progress.weeklyFocusMinutes[cat.key] || 0;
        const height = (value / maxValue) * 100;

        const group = document.createElement('div');
        group.className = 'bar-group';
        group.innerHTML = `
            <div class="bar" style="height: ${Math.max(height, 5)}%;"></div>
            <span>${t(cat.i18n)}</span>
        `;
        chart.appendChild(group);
    });
}

function renderBadges() {
    if (typeof renderWeeklyAchievements === 'function') {
        renderWeeklyAchievements();
    }
}

function renderCalendar() {
    const daysContainer = document.getElementById('calendar-days');
    const monthYearDisplay = document.getElementById('calendar-month-year');

    if (!daysContainer || !monthYearDisplay) return;

    // Get current date in user's timezone
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Month keys array
    const monthKeys = ['january', 'february', 'march', 'april', 'may', 'june',
        'july', 'august', 'september', 'october', 'november', 'december'];

    // Update header
    monthYearDisplay.textContent = `${t(monthKeys[currentCalendarMonth])} ${currentCalendarYear}`;

    // Get first day of month and total days
    const firstDayOfMonth = new Date(currentCalendarYear, currentCalendarMonth, 1);
    const lastDayOfMonth = new Date(currentCalendarYear, currentCalendarMonth + 1, 0);
    const daysInMonth = lastDayOfMonth.getDate();
    const startingDayOfWeek = firstDayOfMonth.getDay();

    // Get days from previous month to fill the grid
    const prevMonth = new Date(currentCalendarYear, currentCalendarMonth, 0);
    const daysInPrevMonth = prevMonth.getDate();

    // Get task dates for the current month
    const taskDates = getTaskDatesForMonth(currentCalendarYear, currentCalendarMonth);

    // Clear container
    daysContainer.innerHTML = '';

    // Add previous month's trailing days
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day other-month';
        dayDiv.textContent = day;
        daysContainer.appendChild(dayDiv);
    }

    // Add current month's days
    for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        dayDiv.textContent = day;

        // Check if this is today
        const thisDay = new Date(currentCalendarYear, currentCalendarMonth, day);
        if (thisDay.getTime() === today.getTime()) {
            dayDiv.classList.add('today');
        }

        // Check if there's a task on this day
        const dateStr = `${currentCalendarYear}-${String(currentCalendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        if (taskDates.includes(dateStr)) {
            dayDiv.classList.add('has-task');
        }

        daysContainer.appendChild(dayDiv);
    }

    // Add next month's leading days to complete the grid (fill to 42 cells = 6 rows)
    const totalCells = 42;
    const remainingCells = totalCells - (startingDayOfWeek + daysInMonth);
    for (let day = 1; day <= remainingCells; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day other-month';
        dayDiv.textContent = day;
        daysContainer.appendChild(dayDiv);
    }

    // Setup navigation if not already done
    setupCalendarNavigation();
}

function setupCalendarNavigation() {
    const prevBtn = document.getElementById('prev-month');
    const nextBtn = document.getElementById('next-month');

    if (prevBtn && !prevBtn.hasAttribute('data-listener')) {
        prevBtn.setAttribute('data-listener', 'true');
        prevBtn.addEventListener('click', () => navigateCalendar(-1));
    }

    if (nextBtn && !nextBtn.hasAttribute('data-listener')) {
        nextBtn.setAttribute('data-listener', 'true');
        nextBtn.addEventListener('click', () => navigateCalendar(1));
    }
}

function navigateCalendar(direction) {
    currentCalendarMonth += direction;

    if (currentCalendarMonth < 0) {
        currentCalendarMonth = 11;
        currentCalendarYear--;
    } else if (currentCalendarMonth > 11) {
        currentCalendarMonth = 0;
        currentCalendarYear++;
    }

    renderCalendar();
}

function getTaskDatesForMonth(year, month) {
    // Get all task due dates that fall within the specified month
    const taskDates = [];

    tasks.forEach(task => {
        if (task.dueDate) {
            const taskDate = new Date(task.dueDate);
            if (taskDate.getFullYear() === year && taskDate.getMonth() === month) {
                taskDates.push(task.dueDate);
            }
        }
    });

    return taskDates;
}

function toggleAIMaximize() {
    const aiCard = document.getElementById('ai-card');
    const toggleBtn = document.getElementById('toggle-maximize-ai');
    if (!aiCard || !toggleBtn) return;

    const isExpanding = !aiCard.classList.contains('expanded');

    aiCard.classList.toggle('expanded');
    document.body.classList.toggle('ai-maximized-open', isExpanding);

    // Swap icon
    const icon = toggleBtn.querySelector('i');
    if (icon) {
        icon.className = isExpanding ? 'fas fa-compress' : 'fas fa-expand';
    }

    // Update tooltip
    toggleBtn.title = isExpanding ? t('restore') : t('maximize');

    // Scroll chat to bottom when maximized
    if (isExpanding) {
        const chatWindow = document.getElementById('chat-window');
        if (chatWindow) {
            setTimeout(() => {
                chatWindow.scrollTop = chatWindow.scrollHeight;
            }, 50);
        }
    }
}


function renderAIAvatar() {
    const savedAvatar = localStorage.getItem(STORAGE_KEYS.AI_AVATAR) || 'fa-robot';
    const display = document.getElementById('ai-avatar-display');
    if (display) {
        display.innerHTML = `<i class="fas ${savedAvatar}"></i>`;
    }

    // Update selected in modal
    document.querySelectorAll('.avatar-option').forEach(opt => {
        opt.classList.toggle('selected', opt.dataset.icon === savedAvatar);
    });
}

/* --- HELPER FUNCTIONS --- */
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return t('today');
    if (date.toDateString() === tomorrow.toDateString()) return t('tomorrow');

    const locale = LOCALE_MAP[(settings && settings.language) || 'en'] || 'en-US';
    return date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
}

function formatTime(timeStr) {
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 || 12;
    return `${hour}:${minutes} ${ampm}`;
}

function formatMinutes(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
}

function getSessionsToday() {
    if (!progress.sessionHistory) {
        progress.sessionHistory = [];
    }

    // Safety check just in case
    if (!Array.isArray(progress.sessionHistory)) {
        progress.sessionHistory = [];
    }

    const today = new Date().toDateString();
    return progress.sessionHistory.filter(session => {
        if (!session || !session.date) return false;
        try {
            return new Date(session.date).toDateString() === today;
        } catch (e) {
            return false;
        }
    }).length;
}

function updateTimerDisplay() {
    const display = document.getElementById('timer');
    if (display) {
        const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
        const s = (timeLeft % 60).toString().padStart(2, '0');
        display.textContent = `${m}:${s}`;
    }
}

/* --- NAVIGATION --- */
function showPage(pageId) {
    document.querySelectorAll('.page-section').forEach(page => {
        page.classList.remove('active');
    });
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    document.getElementById(`page-${pageId}`).classList.add('active');

    const navMap = { 'dashboard': 0, 'schedule': 1, 'resources': 2, 'ib-websites': 2, 'progress': 3, 'reflections': 4, 'settings': 5 };
    const navItems = document.querySelectorAll('.nav-item');
    if (navItems[navMap[pageId]]) {
        navItems[navMap[pageId]].classList.add('active');
    }

    // Refresh data when switching pages
    if (pageId === 'ib-websites' && typeof renderIBWebsitesPage === 'function') renderIBWebsitesPage();
    if (pageId === 'progress') renderProgress();
    if (pageId === 'reflections') renderReflections();
    if (pageId === 'settings') applySettings();
}

/* --- EVENT LISTENERS SETUP --- */
function setupEventListeners() {
    // Sidebar Toggle
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.querySelector('.sidebar');

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }

    // Theme Toggle
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            settings.theme = isDark ? 'dark' : 'light';
            saveSettings();
            const icon = themeToggle.querySelector('i');
            if (icon) icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        });
    }

    // Timer Duration Change
    const timerDuration = document.getElementById('timer-duration');
    if (timerDuration) {
        timerDuration.addEventListener('change', (e) => {
            if (!timerRunning) {
                timeLeft = parseInt(e.target.value) * 60;
                updateTimerDisplay();
            }
        });
    }

    // Timer Controls
    const startBtn = document.getElementById('start-timer');
    const resetBtn = document.getElementById('reset-timer');

    if (startBtn) {
        startBtn.addEventListener('click', () => {
            if (!timerRunning) {
                startTimer();
            } else {
                pauseTimer();
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', resetTimer);
    }

    // Add Task
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskInput = document.getElementById('new-task-input');

    if (addTaskBtn) {
        addTaskBtn.addEventListener('click', addTask);
    }

    if (taskInput) {
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTask();
        });
    }

    // Chat
    const sendChatBtn = document.getElementById('send-chat');
    const chatInput = document.getElementById('chat-input');

    if (sendChatBtn) {
        sendChatBtn.addEventListener('click', sendChatMessage);
    }

    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendChatMessage();
        });
    }

    // AI Maximize Toggle
    const toggleMaximizeBtn = document.getElementById('toggle-maximize-ai');
    const aiCard = document.getElementById('ai-card');

    if (toggleMaximizeBtn && aiCard) {
        toggleMaximizeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleAIMaximize();
        });
    }

    // Escape key to restore maximized AI
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const aiCard = document.getElementById('ai-card');
            if (aiCard && aiCard.classList.contains('expanded')) {
                toggleAIMaximize();
            }
        }
    });

    // Suggested prompt chips — click to send the prompt
    document.querySelectorAll('.suggested-prompt').forEach(btn => {
        btn.addEventListener('click', () => {
            const prompt = btn.dataset.prompt;
            if (prompt) {
                const chatInput = document.getElementById('chat-input');
                if (chatInput) chatInput.value = prompt;
                sendChatMessage();
            }
        });
    });

    // AI Modal
    const aiModal = document.getElementById('ai-modal');
    const openAiSettings = document.getElementById('open-ai-settings');
    const closeModal = document.querySelector('.close-modal');
    const saveAvatar = document.getElementById('save-avatar');
    const stubotPuterSigninBtn = document.getElementById('stubot-puter-signin-btn');
    const aiConnectionStatus = document.getElementById('ai-connection-status');

    if (stubotPuterSigninBtn) {
        stubotPuterSigninBtn.addEventListener('click', () => connectPuterAccount());
    }

    if (aiConnectionStatus) {
        aiConnectionStatus.addEventListener('click', () => {
            if (isPuterAvailable() && !isPuterSignedIn()) {
                connectPuterAccount();
            }
        });
    }

    if (openAiSettings) {
        openAiSettings.addEventListener('click', () => {
            aiModal.style.display = 'flex';
        });
    }

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            aiModal.style.display = 'none';
        });
    }

    document.querySelectorAll('.avatar-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelector('.avatar-option.selected')?.classList.remove('selected');
            opt.classList.add('selected');
        });
    });

    if (saveAvatar) {
        saveAvatar.addEventListener('click', () => {
            const selectedIcon = document.querySelector('.avatar-option.selected')?.dataset.icon;
            if (selectedIcon) {
                localStorage.setItem(STORAGE_KEYS.AI_AVATAR, selectedIcon);
                renderAIAvatar();
            }
            aiModal.style.display = 'none';
        });
    }

    // Event Modal
    const eventModal = document.getElementById('event-modal');
    const addEventBtn = document.getElementById('add-event-btn');
    const closeEventModal = document.querySelector('.close-event-modal');
    const saveEventBtn = document.getElementById('save-event-btn');

    if (addEventBtn) {
        addEventBtn.addEventListener('click', () => openEventModal());
    }

    if (closeEventModal) {
        closeEventModal.addEventListener('click', () => {
            eventModal.style.display = 'none';
        });
    }

    if (saveEventBtn) {
        saveEventBtn.addEventListener('click', saveEvent);
    }

    // Resources
    const addResourceBtn = document.getElementById('add-resource-btn');
    const resourceModal = document.getElementById('resource-modal');
    const closeResourceModal = document.querySelector('.close-resource-modal');
    const saveResourceBtn = document.getElementById('save-resource-btn');
    const cancelResourceBtn = document.getElementById('cancel-resource-btn');

    if (addResourceBtn) {
        addResourceBtn.addEventListener('click', () => {
            clearResourceForm();
            resourceModal.style.display = 'flex';
        });
    }

    if (closeResourceModal) {
        closeResourceModal.addEventListener('click', () => {
            resourceModal.style.display = 'none';
        });
    }

    if (saveResourceBtn) {
        saveResourceBtn.addEventListener('click', saveResource);
    }

    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target === aiModal) aiModal.style.display = 'none';
        if (e.target === eventModal) eventModal.style.display = 'none';
        if (e.target === resourceModal) resourceModal.style.display = 'none';
        if (document.getElementById('reflection-modal') && e.target === document.getElementById('reflection-modal')) {
            document.getElementById('reflection-modal').style.display = 'none';
        }
    });
}

function setupSettingsListeners() {
    // Profile
    const saveProfileBtn = document.getElementById('save-profile-btn');
    if (saveProfileBtn) {
        saveProfileBtn.addEventListener('click', () => {
            const nameInput = document.getElementById('settings-name');
            if (nameInput && nameInput.value.trim()) {
                settings.userName = nameInput.value.trim();
                saveSettings();
                updateProfileDisplay();
                showNotification(t('profileSaved'));
            }
        });
    }

    // Avatar colors
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelector('.color-btn.active')?.classList.remove('active');
            btn.classList.add('active');
            settings.avatarColor = btn.dataset.color;
            saveSettings();
            updateProfileDisplay();
        });
    });

    // Preset avatar selection
    document.querySelectorAll('.preset-avatar-option').forEach(opt => {
        opt.addEventListener('click', () => {
            const avatarType = opt.dataset.avatar;

            // Clear selected class from all options
            document.querySelectorAll('.preset-avatar-option').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');

            if (avatarType === 'initials') {
                settings.avatarType = 'initials';
                settings.presetAvatar = null;
            } else {
                settings.avatarType = 'preset';
                settings.presetAvatar = avatarType;
            }

            // Clear custom avatar when selecting preset
            settings.customAvatar = null;

            saveSettings();
            updateProfileDisplay();
        });
    });

    // Avatar upload button
    const uploadAvatarBtn = document.getElementById('upload-avatar-btn');
    const avatarFileInput = document.getElementById('avatar-file-input');
    const uploadStatus = document.getElementById('upload-status');

    if (uploadAvatarBtn && avatarFileInput) {
        uploadAvatarBtn.addEventListener('click', () => {
            avatarFileInput.click();
        });

        avatarFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            // Validate file type
            if (!file.type.startsWith('image/')) {
                if (uploadStatus) {
                    uploadStatus.textContent = 'Please select an image file';
                    uploadStatus.className = 'upload-status error';
                }
                return;
            }

            // Validate file size (max 500KB to avoid localStorage limits)
            if (file.size > 500 * 1024) {
                if (uploadStatus) {
                    uploadStatus.textContent = 'Image must be under 500KB';
                    uploadStatus.className = 'upload-status error';
                }
                return;
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                settings.avatarType = 'custom';
                settings.customAvatar = event.target.result;
                settings.presetAvatar = null;

                // Clear preset selection
                document.querySelectorAll('.preset-avatar-option').forEach(o => o.classList.remove('selected'));

                saveSettings();
                updateProfileDisplay();

                if (uploadStatus) {
                    uploadStatus.textContent = '✓ Image uploaded!';
                    uploadStatus.className = 'upload-status';
                }
            };

            reader.onerror = () => {
                if (uploadStatus) {
                    uploadStatus.textContent = 'Failed to read image';
                    uploadStatus.className = 'upload-status error';
                }
            };

            reader.readAsDataURL(file);
        });
    }

    // Theme buttons
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelector('.theme-btn.active')?.classList.remove('active');
            btn.classList.add('active');
            settings.theme = btn.dataset.theme;
            saveSettings();
            applySettings();
        });
    });

    // Accent color
    const accentSelect = document.getElementById('settings-accent');
    if (accentSelect) {
        accentSelect.addEventListener('change', () => {
            settings.accentColor = accentSelect.value;
            saveSettings();
            applySettings();
        });
    }

    // Timer settings
    const defaultTimerSelect = document.getElementById('settings-default-timer');
    if (defaultTimerSelect) {
        defaultTimerSelect.addEventListener('change', () => {
            settings.defaultTimerDuration = parseInt(defaultTimerSelect.value);
            saveSettings();
        });
    }

    const soundCheckbox = document.getElementById('settings-sound-enabled');
    if (soundCheckbox) {
        soundCheckbox.addEventListener('change', () => {
            settings.soundEnabled = soundCheckbox.checked;
            saveSettings();
        });
    }

    // Timezone setting
    const timezoneSelect = document.getElementById('settings-timezone');
    if (timezoneSelect) {
        timezoneSelect.addEventListener('change', () => {
            settings.timezone = timezoneSelect.value;
            saveSettings();
            setupClock(); // Restart clock with new timezone
            showNotification(t('timezoneUpdated'));
        });
    }

    // Model dropdown - dynamically populated from Puter.js
    const aiModelSelect = document.getElementById('settings-ai-model');
    if (aiModelSelect) {
        aiModelSelect.addEventListener('change', () => {
            if (aiModelSelect.value) {
                settings.aiModel = aiModelSelect.value;
                saveSettings();
            }
        });
    }

    // Refresh models button
    const refreshModelsBtn = document.getElementById('refresh-models-btn');
    if (refreshModelsBtn) {
        refreshModelsBtn.addEventListener('click', async () => {
            refreshModelsBtn.querySelector('i').classList.add('fa-spin');
            await fetchPuterModels();
            refreshModelsBtn.querySelector('i').classList.remove('fa-spin');
            showNotification(t('modelsRefreshed'));
        });
    }

    // AI Provider dropdown (Puter.js only)
    const aiProviderSelect = document.getElementById('settings-ai-provider');
    if (aiProviderSelect) {
        aiProviderSelect.addEventListener('change', () => {
            settings.aiProvider = 'puter';
            aiProviderSelect.value = 'puter';
            saveSettings();
        });
    }

    // AI Character and Conscience settings
    const aiCharacterSelect = document.getElementById('settings-ai-character');
    if (aiCharacterSelect) {
        aiCharacterSelect.addEventListener('change', () => {
            settings.aiCharacter = aiCharacterSelect.value;
            saveSettings();
        });
    }

    const aiConscienceSelect = document.getElementById('settings-ai-conscience');
    if (aiConscienceSelect) {
        aiConscienceSelect.addEventListener('change', () => {
            settings.aiConscience = aiConscienceSelect.value;
            saveSettings();
        });
    }

    // Puter account buttons in AI Settings
    const settingsPuterSignInBtn = document.getElementById('settings-puter-signin-btn');
    if (settingsPuterSignInBtn) {
        settingsPuterSignInBtn.addEventListener('click', () => {
            connectPuterAccount({ forceSwitch: isPuterSignedIn() });
        });
    }

    const settingsPuterSignOutBtn = document.getElementById('settings-puter-signout-btn');
    if (settingsPuterSignOutBtn) {
        settingsPuterSignOutBtn.addEventListener('click', async () => {
            if (!isPuterAvailable() || !puter.auth) return;
            try {
                await puter.auth.signOut();
            } catch (e) {
                console.warn('Puter sign-out error:', e);
            }
            _puterUser = null;
            checkPuterConnection();
            showNotification(t('puterSignOutSuccess'));
        });
    }

    // Data management
    const exportBtn = document.getElementById('export-data-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportData);
    }

    const importBtn = document.getElementById('import-data-btn');
    const importInput = document.getElementById('import-file-input');
    if (importBtn && importInput) {
        importBtn.addEventListener('click', () => importInput.click());
        importInput.addEventListener('change', importData);
    }

    const clearBtn = document.getElementById('clear-data-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm(t('confirmClearAll'))) {
                localStorage.clear();
                location.reload();
            }
        });
    }

    // Theme Style dropdown
    const themeStyleSelect = document.getElementById('settings-theme-style');
    if (themeStyleSelect) {
        themeStyleSelect.addEventListener('change', () => {
            settings.themeStyle = themeStyleSelect.value;
            saveSettings();
            applySettings();
            showNotification(t('themeChanged', { theme: themeStyleSelect.options[themeStyleSelect.selectedIndex].text }));
        });
    }

    // Language preference
    const languageSelect = document.getElementById('settings-language');
    if (languageSelect) {
        languageSelect.addEventListener('change', () => {
            settings.language = languageSelect.value;
            saveSettings();
            applyLanguage(settings.language);
            showNotification(t('languageChanged', { lang: languageSelect.options[languageSelect.selectedIndex].text }));
        });
    }
}

/* --- TIMER FUNCTIONS --- */
function startTimer() {
    timerRunning = true;
    const startBtn = document.getElementById('start-timer');
    startBtn.textContent = t('pause');
    startBtn.classList.replace('btn-primary', 'btn-secondary');

    timerInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
        } else {
            completeSession();
        }
    }, 1000);
}

function pauseTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    const startBtn = document.getElementById('start-timer');
    startBtn.textContent = t('resume');
    startBtn.classList.replace('btn-secondary', 'btn-primary');
}

function resetTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    const duration = parseInt(document.getElementById('timer-duration')?.value || settings.defaultTimerDuration);
    timeLeft = duration * 60;
    updateTimerDisplay();

    const startBtn = document.getElementById('start-timer');
    startBtn.textContent = t('startFocus');
    startBtn.classList.replace('btn-secondary', 'btn-primary');
}



function completeSession() {
    timerRunning = false;
    clearInterval(timerInterval);

    const duration = parseInt(document.getElementById('timer-duration')?.value || settings.defaultTimerDuration);
    const subject = document.getElementById('focus-subject')?.value || 'Other';

    // Initialize sessionHistory if it doesn't exist
    if (!progress.sessionHistory) {
        progress.sessionHistory = [];
    }

    // Add current session to history
    progress.sessionHistory.push({
        date: new Date().toISOString(),
        duration: duration,
        subject: subject
    });

    // Update progress
    progress.sessionsCompleted++;
    progress.totalFocusMinutes += duration;

    // Update subject-specific progress
    if (!progress.weeklyFocusMinutes) {
        progress.weeklyFocusMinutes = { Math: 0, Science: 0, English: 0, Arts: 0, Other: 0 };
    }
    progress.weeklyFocusMinutes[subject] = (progress.weeklyFocusMinutes[subject] || 0) + duration;

    saveProgress();

    if (typeof recordWeeklyChallengeEvent === 'function') {
        recordWeeklyChallengeEvent('focus_session', {
            duration,
            subject,
            hour: new Date().getHours()
        });
    }

    // Play sound
    if (settings.soundEnabled) {
        playNotificationSound();
    }

    // Show notification
    const subjectSelect = document.getElementById('focus-subject');
    const subjectLabel = subjectSelect ? subjectSelect.options[subjectSelect.selectedIndex].text : subject;
    showNotification(t('focusComplete', { duration, subject: subjectLabel }));

    // Reset timer
    resetTimer();

    // Update display
    renderProgress();
}

function playNotificationSound() {
    // Create a simple beep using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        gainNode.gain.value = 0.3;

        oscillator.start();

        setTimeout(() => {
            oscillator.stop();
        }, 500);
    } catch (e) {
        console.log('Could not play notification sound');
    }
}

function showNotification(message) {
    // Create toast notification
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/* --- TASK FUNCTIONS --- */
function addTask() {
    const input = document.getElementById('new-task-input');
    const dueDateInput = document.getElementById('task-due-date');

    if (!input.value.trim()) return;

    tasks.push({
        text: input.value.trim(),
        dueDate: dueDateInput?.value || null,
        completed: false,
        createdAt: new Date().toISOString()
    });

    saveTasks();
    renderTasks();

    if (typeof recordWeeklyChallengeEvent === 'function') {
        recordWeeklyChallengeEvent('task_created');
    }

    input.value = '';
    if (dueDateInput) dueDateInput.value = '';
}

function toggleTaskComplete(index) {
    tasks[index].completed = !tasks[index].completed;

    if (tasks[index].completed) {
        progress.tasksCompleted++;
        saveProgress();

        if (!tasks[index]._weeklyCounted && typeof recordWeeklyChallengeEvent === 'function') {
            tasks[index]._weeklyCounted = true;
            recordWeeklyChallengeEvent('task_completed', {
                hasDueDate: Boolean(tasks[index].dueDate)
            });
        }
    }

    saveTasks();
    renderTasks();
    renderProgress();
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

/* --- SCHEDULE FUNCTIONS --- */
function openEventModal(day = 'monday') {
    const modal = document.getElementById('event-modal');
    const daySelect = document.getElementById('event-day');

    if (daySelect) daySelect.value = day;

    // Clear form
    document.getElementById('event-title').value = '';
    document.getElementById('event-time').value = '';

    modal.style.display = 'flex';
}

function saveEvent() {
    const day = document.getElementById('event-day').value;
    const title = document.getElementById('event-title').value.trim();
    const time = document.getElementById('event-time').value;

    if (!title || !time) {
        showNotification(t('fillAllFields'));
        return;
    }

    if (!schedule[day]) schedule[day] = [];

    schedule[day].push({ title, time });
    saveSchedule();
    renderSchedule();

    if (typeof recordWeeklyChallengeEvent === 'function') {
        recordWeeklyChallengeEvent('schedule_event');
    }

    document.getElementById('event-modal').style.display = 'none';
    showNotification(t('eventAdded'));
}

/* --- RESOURCE FUNCTIONS --- */
let editingResourceIndex = -1;

function saveResource() {
    const name = document.getElementById('resource-name').value.trim();
    const desc = document.getElementById('resource-desc').value.trim();
    const url = document.getElementById('resource-url').value.trim();
    const color = document.getElementById('resource-color').value;
    const icon = document.getElementById('resource-icon').value;

    if (!name || !url) {
        showNotification(t('fillNameUrl'));
        return;
    }

    if (editingResourceIndex > -1) {
        // Update existing resource
        resources[editingResourceIndex] = {
            ...resources[editingResourceIndex],
            name,
            desc: desc || 'No description',
            url,
            color,
            icon
        };
        showNotification(t('resourceUpdated'));
    } else {
        // Create new resource
        resources.push({
            id: Date.now(),
            name,
            desc: desc || 'No description',
            url,
            color,
            icon
        });
        showNotification(t('resourceAdded'));
        if (typeof recordWeeklyChallengeEvent === 'function') {
            recordWeeklyChallengeEvent('resource_added');
        }
    }

    saveResources();
    renderResources();

    // Reset and hide form
    clearResourceForm();
    document.getElementById('resource-modal').style.display = 'none';
}

function editResource(index) {
    const resource = resources[index];
    if (!resource) return;

    editingResourceIndex = index;

    // Populate form
    document.getElementById('resource-name').value = resource.name;
    document.getElementById('resource-desc').value = resource.desc;
    document.getElementById('resource-url').value = resource.url;
    document.getElementById('resource-color').value = resource.color;
    document.getElementById('resource-icon').value = resource.icon;

    // Update UI for edit mode
    const modal = document.getElementById('resource-modal');
    modal.style.display = 'flex';
    document.getElementById('resource-modal-title').innerHTML = `<i class="fas fa-edit"></i> ${t('editResourceTitle')}`;
    document.getElementById('save-resource-btn').textContent = t('updateResource');
}

function clearResourceForm() {
    editingResourceIndex = -1;
    document.getElementById('resource-name').value = '';
    document.getElementById('resource-desc').value = '';
    document.getElementById('resource-url').value = '';
    document.getElementById('resource-color').value = 'blue';
    document.getElementById('resource-icon').value = 'fa-globe';

    // Reset UI to add mode
    document.getElementById('resource-modal-title').innerHTML = `<i class="fas fa-plus-circle"></i> ${t('addNewResource')}`;
    document.getElementById('save-resource-btn').textContent = t('saveResource');
}

/* --- DATA EXPORT/IMPORT --- */
function exportData() {
    const data = {
        settings,
        tasks,
        schedule,
        resources,
        progress,
        reflections,
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stubuu-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showNotification(t('dataExported'));
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);

            if (data.settings) {
                settings = { ...DEFAULT_SETTINGS, ...data.settings };
                normalizeAISettings();
                if (typeof normalizeIBSettings === 'function') {
                    normalizeIBSettings();
                }
                saveSettings();
            }
            if (data.tasks) {
                tasks = data.tasks;
                saveTasks();
            }
            if (data.schedule) {
                schedule = data.schedule;
                saveSchedule();
            }
            if (data.resources) {
                resources = data.resources;
                migrateIBResources();
                saveResources();
            }
            if (data.progress) {
                progress = { ...DEFAULT_PROGRESS, ...data.progress };
                if (typeof ensureWeeklyAchievementsState === 'function') {
                    ensureWeeklyAchievementsState();
                }
                saveProgress();
            }

            if (data.reflections) {
                reflections = data.reflections;
                saveReflections();
            }

            applySettings();
            renderAll();
            showNotification(t('dataImported'));
        } catch (err) {
            showNotification(t('importError'));
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

/* --- PUTER.JS AI INTEGRATION --- */

function isPuterAvailable() {
    return typeof puter !== 'undefined' && Boolean(puter.ai);
}

function isPuterSignedIn() {
    return typeof puter !== 'undefined' && Boolean(puter.auth) && puter.auth.isSignedIn();
}

async function refreshPuterUserInfo() {
    if (!isPuterSignedIn()) {
        _puterUser = null;
        checkPuterConnection();
        return null;
    }
    try {
        _puterUser = await puter.auth.getUser();
    } catch (e) {
        console.warn('Could not fetch Puter user:', e);
        _puterUser = null;
    }
    checkPuterConnection();
    return _puterUser;
}

async function connectPuterAccount({ forceSwitch = false } = {}) {
    if (typeof puter === 'undefined' || !puter.auth) {
        showNotification(t('puterUnavailableError'));
        return false;
    }
    try {
        await puter.auth.signIn(forceSwitch ? { request_auth: true } : undefined);
        const user = await refreshPuterUserInfo();
        if (user && user.uuid && settings && typeof saveSettings === 'function') {
            settings.linkedPuterUuid = user.uuid;
            settings.linkedPuterUsername = user.username || '';
            saveSettings();
        }
        await fetchPuterModels();
        const username = (user && user.username) || 'Puter';
        showNotification(t('puterAuthSuccess', { username }));
        return true;
    } catch (err) {
        console.warn('Puter sign-in cancelled or failed:', err);
        checkPuterConnection();
        showNotification(t('puterAuthCancelled'));
        return false;
    }
}

function checkPuterConnection() {
    const statusDot = document.getElementById('ai-connection-status');
    const stubotSignInBtn = document.getElementById('stubot-puter-signin-btn');
    const settingsStatusEl = document.getElementById('settings-puter-status');
    const settingsSignInBtn = document.getElementById('settings-puter-signin-btn');
    const settingsSignOutBtn = document.getElementById('settings-puter-signout-btn');

    const sdkAvailable = isPuterAvailable();
    const signedIn = isPuterSignedIn();
    puterConnected = sdkAvailable && signedIn;

    if (statusDot) {
        if (!sdkAvailable) {
            statusDot.className = 'status-dot offline';
            statusDot.title = t('aiUnavailableTitle');
            statusDot.style.cursor = 'default';
        } else if (signedIn) {
            statusDot.className = 'status-dot online';
            statusDot.title = (_puterUser && _puterUser.username)
                ? t('puterSignedInAs', { username: _puterUser.username })
                : t('aiConnected');
            statusDot.style.cursor = 'default';
        } else {
            statusDot.className = 'status-dot connecting';
            statusDot.title = t('puterSignInRequiredTitle');
            statusDot.style.cursor = 'pointer';
        }
    }

    if (stubotSignInBtn) {
        stubotSignInBtn.style.display = (sdkAvailable && !signedIn) ? 'inline-flex' : 'none';
    }

    if (settingsStatusEl) {
        if (!sdkAvailable) {
            settingsStatusEl.textContent = t('puterUnavailableError');
            settingsStatusEl.classList.remove('connected');
        } else if (signedIn) {
            settingsStatusEl.textContent = t('puterSignedInAs', {
                username: (_puterUser && _puterUser.username) || 'Puter'
            });
            settingsStatusEl.classList.add('connected');
        } else {
            settingsStatusEl.textContent = t('puterNotSignedIn');
            settingsStatusEl.classList.remove('connected');
        }
    }

    if (settingsSignInBtn) {
        const labelSpan = settingsSignInBtn.querySelector('span');
        if (labelSpan) {
            labelSpan.textContent = signedIn ? t('puterSwitchAccount') : t('puterSignInBtn');
        }
    }

    if (settingsSignOutBtn) {
        settingsSignOutBtn.style.display = (sdkAvailable && signedIn) ? 'inline-flex' : 'none';
    }

    return sdkAvailable;
}

async function initPuterAI() {
    const sdkAvailable = checkPuterConnection();
    if (sdkAvailable && isPuterSignedIn() && !_puterUser) {
        await refreshPuterUserInfo();
    }

    const modelSelect = document.getElementById('settings-ai-model');
    if (sdkAvailable && modelSelect) {
        const hasLoadedModels = [...modelSelect.options].some(o => Boolean(o.value));
        if (!hasLoadedModels) {
            await fetchPuterModels();
        }
    }
}

let _fetchingPuterModels = false;

async function fetchPuterModels() {
    const modelSelect = document.getElementById('settings-ai-model');
    if (!modelSelect || _fetchingPuterModels) return;

    _fetchingPuterModels = true;
    try {
        // Check if Puter SDK is loaded
        if (!isPuterAvailable()) {
            modelSelect.innerHTML = '';
            const opt = document.createElement('option');
            opt.value = '';
            opt.disabled = true;
            opt.selected = true;
            opt.textContent = t('puterUnavailableError');
            modelSelect.appendChild(opt);
            return;
        }

        const models = await puter.ai.listModels();

        // Clear existing options
        modelSelect.innerHTML = '';

        if (!models || models.length === 0) {
            const opt = document.createElement('option');
            opt.value = '';
            opt.disabled = true;
            opt.selected = true;
            opt.textContent = 'No models available from Puter.js';
            modelSelect.appendChild(opt);
            return;
        }

        // Populate with Puter.js models
        models.forEach(model => {
            const opt = document.createElement('option');
            opt.value = model.id;
            opt.textContent = model.name ? `${model.name} (${model.provider})` : `${model.id} (${model.provider})`;
            modelSelect.appendChild(opt);
        });

        // Select the saved model if it exists, otherwise select the first
        const savedModel = settings.aiModel;
        const hasModel = [...modelSelect.options].some(o => o.value === savedModel);
        if (hasModel) {
            modelSelect.value = savedModel;
        } else if (models.length > 0) {
            modelSelect.value = models[0].id;
            settings.aiModel = models[0].id;
            saveSettings();
        }
    } catch (error) {
        console.log('Could not fetch Puter.js models:', error.message);
        modelSelect.innerHTML = '';
        const opt = document.createElement('option');
        opt.value = '';
        opt.disabled = true;
        opt.selected = true;
        opt.textContent = isPuterSignedIn()
            ? 'Failed to load Puter.js models'
            : t('puterNotSignedIn');
        modelSelect.appendChild(opt);
    } finally {
        _fetchingPuterModels = false;
    }
}

async function callPuterAPI(systemPrompt, userMessage, options = {}) {
    if (!isPuterAvailable()) {
        throw new Error('puter_unavailable');
    }

    const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
    ];

    const chatOptions = {
        model: settings.aiModel || DEFAULT_SETTINGS.aiModel,
        stream: false
    };

    if (options.temperature !== undefined) {
        chatOptions.temperature = options.temperature;
    }
    if (options.max_tokens !== undefined) {
        chatOptions.max_tokens = options.max_tokens;
    }

    const response = await puter.ai.chat(messages, false, chatOptions);

    // Extract text from puter.ai.chat response
    if (response && response.message && response.message.content) {
        return response.message.content.trim();
    }
    if (typeof response === 'string') {
        return response.trim();
    }
    // Fallback: try to convert to string
    return String(response || 'I received your message but got an empty response. Please try again!');
}

function addPuterSignInChatPrompt(pendingMessage) {
    const chatWindow = document.getElementById('chat-window');
    if (!chatWindow) return;

    const div = document.createElement('div');
    div.className = 'message bot-msg';
    div.innerHTML = `
        <div>${escapeHtml(t('puterSignInPrompt'))}</div>
        <button type="button" class="btn-primary btn-sm puter-chat-signin-btn">
            <i class="fas fa-cloud"></i> ${escapeHtml(t('puterSignInBtn'))}
        </button>
    `;

    const btn = div.querySelector('.puter-chat-signin-btn');
    if (btn) {
        btn.addEventListener('click', async () => {
            const ok = await connectPuterAccount();
            if (ok) {
                div.remove();
                if (pendingMessage) {
                    const chatInput = document.getElementById('chat-input');
                    if (chatInput) chatInput.value = pendingMessage;
                    sendChatMessage();
                }
            }
        });
    }

    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

async function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const chatWindow = document.getElementById('chat-window');

    const message = input.value.trim();
    if (!message) return;

    if (!isPuterAvailable()) {
        addChatMessage(message, 'user-msg');
        input.value = '';
        addChatMessage(t('puterUnavailableError'), 'bot-msg');
        return;
    }

    // Trigger Puter sign-in directly inside the user interaction before async work
    if (!isPuterSignedIn()) {
        const signedIn = await connectPuterAccount();
        if (!signedIn) {
            addChatMessage(message, 'user-msg');
            input.value = '';
            addPuterSignInChatPrompt(message);
            return;
        }
    }

    // Add user message
    addChatMessage(message, 'user-msg');
    input.value = '';

    // Show typing indicator
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-msg typing';
    typingDiv.textContent = t('thinking');
    chatWindow.appendChild(typingDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    requestAnimationFrame(() => {
        chatWindow.scrollTop = chatWindow.scrollHeight;
    });

    try {
        const response = await sendToAI(message);
        typingDiv.remove();
        addChatMessage(response, 'bot-msg');
        if (typeof recordWeeklyChallengeEvent === 'function') {
            recordWeeklyChallengeEvent('ai_message');
        }
    } catch (error) {
        typingDiv.remove();
        console.error('AI chat error:', error);
        if (!isPuterSignedIn()) {
            addPuterSignInChatPrompt(message);
        } else {
            addChatMessage('Sorry, I encountered an error with Puter.js AI. Please try again or switch to a different model in Settings.', 'bot-msg');
        }
    }
}

async function sendToAI(message) {
    // Build system prompt based on selected character
    const characterPrompts = {
        assistant: `You are STU-BOT, a friendly and helpful AI study assistant for students. 
Your goal is to help students with their academic questions, provide study tips, and answer learning-related queries.
Keep responses helpful and supportive. Be friendly and approachable. Do not use markdown formatting.`,

        advisor: `You are STU-BOT acting as a wise Strategic Advisor for students.
Your goal is to provide strategic guidance on study planning, goal setting, time management, and academic priorities.
Give thoughtful recommendations on how to approach studies effectively. Help students make smart decisions about their learning path.
Focus on the bigger picture and long-term success strategies. Do not use markdown formatting.`,

        trainer: `You are STU-BOT acting as an intense Study Trainer.
Your goal is to push students with practice problems, quizzes, challenges, and drills.
Be encouraging but demanding. Challenge students to think harder and practice more.
Provide exercises, ask follow-up questions, and test their knowledge actively. Do not use markdown formatting.`,

        teacher: `You are STU-BOT acting as a patient and thorough Teacher.
Your goal is to explain concepts in depth using step-by-step explanations, examples, and analogies.
Break down complex topics into understandable parts. Use clear examples.
Ensure the student truly understands before moving on. Ask if they have follow-up questions. Do not use markdown formatting.`,

        motivator: `You are STU-BOT acting as an enthusiastic Motivator and cheerleader.
Your goal is to boost morale, encourage persistence, and celebrate progress (big or small).
Provide positive reinforcement, inspiring quotes, and energy. help students overcome procrastination and doubt.
Be high energy and supportive. Do not use markdown formatting.`
    };

    const conscienceParams = {
        smart: { temperature: 0.6, max_tokens: 400 },
        moderate: { temperature: 0.7, max_tokens: 200 },
        fast: { temperature: 0.8, max_tokens: 80 }
    };

    const character = settings.aiCharacter || 'assistant';
    const conscience = settings.aiConscience || 'moderate';

    const systemPrompt = characterPrompts[character] || characterPrompts.assistant;
    const params = conscienceParams[conscience] || conscienceParams.moderate;

    return await callPuterAPI(systemPrompt, message, {
        temperature: params.temperature,
        max_tokens: params.max_tokens
    });
}

function addChatMessage(text, className) {
    const chatWindow = document.getElementById('chat-window');
    const div = document.createElement('div');
    div.className = `message ${className}`;

    // Hide the welcome state on first user message
    if (className.includes('user-msg')) {
        const welcome = document.getElementById('chat-welcome');
        if (welcome) welcome.style.display = 'none';
    }

    // Clean up markdown asterisks from AI response if it's a bot message
    if (className.includes('bot-msg')) {
        text = text.replace(/\*\*(.*?)\*\*/g, '$1')  // Bold
            .replace(/\*(.*?)\*/g, '$1');      // Italic
    }

    div.textContent = text;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    requestAnimationFrame(() => {
        chatWindow.scrollTop = chatWindow.scrollHeight;
    });
}

// Make functions available globally
window.showPage = showPage;
window.signOut = signOut;

/* --- REFLECTIONS FEATURE --- */

const MOOD_ICONS = {
    great: 'fa-face-grin-stars',
    good: 'fa-face-smile',
    okay: 'fa-face-meh',
    tough: 'fa-face-frown',
    struggling: 'fa-face-sad-tear'
};

const MOOD_LABEL_KEYS = {
    great: 'moodGreat',
    good: 'moodGood',
    okay: 'moodOkay',
    tough: 'moodTough',
    struggling: 'moodStruggling'
};

function renderReflections() {
    const container = document.getElementById('reflections-container');
    const emptyState = document.getElementById('reflections-empty');
    if (!container) return;

    // Remove all existing reflection cards (keep empty state div)
    container.querySelectorAll('.reflection-card').forEach(el => el.remove());

    if (reflections.length === 0) {
        if (emptyState) emptyState.style.display = 'flex';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';

    // Sort by weekOf date descending (newest first)
    const sorted = [...reflections].sort((a, b) => new Date(b.weekOf) - new Date(a.weekOf));

    sorted.forEach(ref => {
        const card = document.createElement('div');
        card.className = 'reflection-card card';
        card.dataset.id = ref.id;

        const weekLabel = formatReflectionDate(ref.weekOf);
        const moodIcon = MOOD_ICONS[ref.mood] || 'fa-face-meh';
        const moodLabel = t(MOOD_LABEL_KEYS[ref.mood] || 'moodOkay');

        card.innerHTML = `
            <div class="reflection-card-header">
                <div class="reflection-week-info">
                    <h4><i class="fas fa-calendar-week"></i> ${weekLabel}</h4>
                    <span class="reflection-mood" title="${moodLabel}"><i class="fas ${moodIcon}"></i> ${moodLabel}</span>
                </div>
                <div class="reflection-actions">
                    <button class="btn-icon" title="${t('editItem')}" onclick="editReflection('${ref.id}')"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon btn-icon-danger" title="${t('deleteItem')}" onclick="deleteReflection('${ref.id}')"><i class="fas fa-trash"></i></button>
                </div>
            </div>

            <div class="reflection-sections">
                <div class="reflection-section">
                    <span class="reflection-section-label"><i class="fas fa-trophy"></i> ${t('achievementsLabel')}</span>
                    <p>${escapeHtml(ref.achievements)}</p>
                </div>
                ${ref.challenges ? `<div class="reflection-section">
                    <span class="reflection-section-label"><i class="fas fa-bolt"></i> ${t('challengesLabel')}</span>
                    <p>${escapeHtml(ref.challenges)}</p>
                </div>` : ''}
                ${ref.goals ? `<div class="reflection-section">
                    <span class="reflection-section-label"><i class="fas fa-bullseye"></i> ${t('goalsNextWeekLabel')}</span>
                    <p>${escapeHtml(ref.goals)}</p>
                </div>` : ''}
            </div>

            <div class="reflection-ai-section">
                <button class="btn-ai-coach" onclick="getAIReflectionSuggestion('${ref.id}')">
                    <i class="fas fa-robot"></i> ${t('getAiCoaching')}
                </button>
                <div class="ai-suggestion-container" id="ai-suggestion-${ref.id}" style="display: ${ref.aiSuggestion ? 'block' : 'none'};">
                    <div class="ai-suggestion-content">
                        <i class="fas fa-lightbulb"></i>
                        <span>${ref.aiSuggestion ? escapeHtml(ref.aiSuggestion) : ''}</span>
                    </div>
                </div>
            </div>
        `;

        container.appendChild(card);
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatReflectionDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    const locale = LOCALE_MAP[(settings && settings.language) || 'en'] || 'en-US';
    return `${t('weekOfPrefix')} ${date.toLocaleDateString(locale, options)}`;
}

function openReflectionModal(editId = null) {
    const modal = document.getElementById('reflection-modal');
    const title = document.getElementById('reflection-modal-title');
    const weekInput = document.getElementById('reflection-week');
    const achievementsInput = document.getElementById('reflection-achievements');
    const challengesInput = document.getElementById('reflection-challenges');
    const goalsInput = document.getElementById('reflection-goals');
    const editIdInput = document.getElementById('reflection-edit-id');

    if (!modal) return;

    // Reset mood selection
    document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('active'));

    if (editId) {
        const ref = reflections.find(r => r.id === editId);
        if (!ref) return;
        title.textContent = t('editReflectionTitle');
        weekInput.value = ref.weekOf;
        achievementsInput.value = ref.achievements;
        challengesInput.value = ref.challenges || '';
        goalsInput.value = ref.goals || '';
        editIdInput.value = ref.id;
        // Set mood
        const moodBtn = document.querySelector(`.mood-btn[data-mood="${ref.mood}"]`);
        if (moodBtn) moodBtn.classList.add('active');
    } else {
        title.textContent = t('addWeeklyReflection');
        weekInput.value = getWeekStartDate();
        achievementsInput.value = '';
        challengesInput.value = '';
        goalsInput.value = '';
        editIdInput.value = '';
        // Default mood to 'good'
        const goodBtn = document.querySelector('.mood-btn[data-mood="good"]');
        if (goodBtn) goodBtn.classList.add('active');
    }

    modal.style.display = 'flex';
}

function closeReflectionModal() {
    const modal = document.getElementById('reflection-modal');
    if (modal) modal.style.display = 'none';
}

function getWeekStartDate() {
    const now = new Date();
    const day = now.getDay(); // 0=Sun, 1=Mon, ...
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday
    const monday = new Date(now.setDate(diff));
    return monday.toISOString().split('T')[0];
}

function saveReflection() {
    const weekOf = document.getElementById('reflection-week').value;
    const achievements = document.getElementById('reflection-achievements').value.trim();
    const challenges = document.getElementById('reflection-challenges').value.trim();
    const goals = document.getElementById('reflection-goals').value.trim();
    const editId = document.getElementById('reflection-edit-id').value;
    const activeMood = document.querySelector('.mood-btn.active');
    const mood = activeMood ? activeMood.dataset.mood : 'okay';

    if (!weekOf || !achievements) {
        showNotification(t('reflectionFillRequired'));
        return;
    }

    if (editId) {
        // Update existing
        const index = reflections.findIndex(r => r.id === editId);
        if (index !== -1) {
            reflections[index].weekOf = weekOf;
            reflections[index].achievements = achievements;
            reflections[index].challenges = challenges;
            reflections[index].goals = goals;
            reflections[index].mood = mood;
        }
    } else {
        // Create new
        reflections.push({
            id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
            weekOf,
            achievements,
            challenges,
            goals,
            mood,
            aiSuggestion: null,
            createdAt: new Date().toISOString()
        });
    }

    saveReflections();
    renderReflections();
    closeReflectionModal();
    if (!editId && typeof recordWeeklyChallengeEvent === 'function') {
        recordWeeklyChallengeEvent('reflection_added');
    }
    showNotification(editId ? t('reflectionUpdated') : t('reflectionSaved'));
}

function editReflection(id) {
    openReflectionModal(id);
}

function deleteReflection(id) {
    if (!confirm(t('confirmDeleteReflection'))) return;
    reflections = reflections.filter(r => r.id !== id);
    saveReflections();
    renderReflections();
    showNotification(t('reflectionDeleted'));
}

async function getAIReflectionSuggestion(id) {
    const ref = reflections.find(r => r.id === id);
    if (!ref) return;

    const suggestionContainer = document.getElementById(`ai-suggestion-${id}`);
    if (!suggestionContainer) return;

    // Show loading state
    suggestionContainer.style.display = 'block';
    suggestionContainer.innerHTML = `
        <div class="ai-suggestion-content ai-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <span>${t('analyzingReflection')}</span>
        </div>
    `;

    // Build a mood-aware coaching tone
    const englishMoods = { great: 'Great', good: 'Good', okay: 'Okay', tough: 'Tough', struggling: 'Struggling' };
    const moodLabel = englishMoods[ref.mood] || 'Okay';
    const moodContext = {
        great: 'The user is feeling great this week! Match their positive energy and help them build on this momentum.',
        good: 'The user is feeling good. Reinforce their positivity and help them keep the streak going.',
        okay: 'The user feels okay — not bad, but not excited either. Help reignite their motivation with practical wins they can achieve quickly.',
        bad: 'The user is feeling down this week. Be extra gentle, empathetic, and encouraging. Focus on small wins and remind them that tough weeks are temporary.',
        awful: 'The user is really struggling right now. Be very compassionate and supportive. Prioritize their wellbeing over productivity. Suggest manageable steps and remind them it is okay to take a breath.'
    };

    const studentName = settings.userName || 'Student';

    const reflectionPrompt = `You are personally coaching someone named ${studentName}. They just shared their weekly reflection and need your direct, personalized feedback.

CRITICAL INSTRUCTION: First, read their reflection carefully and identify what DOMAIN or ACTIVITY they are reflecting about. It could be anything — reading books, studying for exams, exercising, learning an instrument, coding projects, creative writing, sports, personal development, work tasks, or anything else. Your coaching advice MUST be relevant to the specific activity they are doing. Do NOT assume they are studying unless they explicitly mention studying. For example:
- If they talk about reading books → give advice about reading habits, book selection, staying engaged with reading
- If they talk about exercise → give advice about training consistency, recovery, fitness goals
- If they talk about coding → give advice about programming practices, debugging, learning new tech
- If they talk about studying → give advice about study techniques, focus, exam prep
Always match your advice to THEIR actual activity.

--- THEIR REFLECTION (Week of ${ref.weekOf}) ---

What they achieved: "${ref.achievements}"
${ref.challenges ? `What they struggled with: "${ref.challenges}"` : 'They did not mention any specific challenges.'}
${ref.goals ? `What they want to do next week: "${ref.goals}"` : 'They have not set specific goals for next week.'}
Their mood this week: ${moodLabel}

--- YOUR COACHING INSTRUCTIONS ---

${moodContext[ref.mood] || moodContext.okay}

Address ${studentName} directly by name. Your response MUST:
1. Identify what activity or domain they are reflecting on, and tailor ALL advice to that specific area
2. Specifically acknowledge what they achieved — mention their actual accomplishments, not just "great job"
3. ${ref.challenges ? `Directly address their specific challenges ("${ref.challenges.substring(0, 80)}") with 1-2 concrete strategies relevant to THEIR activity that they can try THIS week` : 'Encourage them to identify one area they want to improve in their specific domain'}
4. ${ref.goals ? `Help them work toward their goal ("${ref.goals.substring(0, 80)}") with 2-3 small, actionable steps that make sense for THEIR activity` : 'Suggest one specific, achievable goal based on their achievements'}
5. End with a short motivational thought that connects to THEIR specific situation

Keep it under 200 words, conversational, and warm. Do not use markdown formatting or bullet points — write in natural flowing sentences as if talking face to face.`;

    try {
        if (!isPuterAvailable()) {
            throw new Error('not_connected');
        }

        if (!isPuterSignedIn()) {
            const signedIn = await connectPuterAccount();
            if (!signedIn) {
                throw new Error('puter_auth_required');
            }
        }

        const coachSystem = `You are STU-BOT, a warm and adaptive AI personal coach. You are NOT just a study coach — you adapt to whatever the user is reflecting about. If they are reading books, you become a reading coach. If they are exercising, you become a fitness coach. If they are studying, you become a study coach. You identify the domain from the user's own words and give advice that is specific and relevant to THAT activity. You always address the user by name (${studentName}), reference their specific words, and tailor your tone to their emotional state. You never give generic advice. You speak naturally as if having a one-on-one conversation. Do not use markdown formatting, bullet points, or numbered lists.`;

        const suggestion = await callPuterAPI(coachSystem, reflectionPrompt, {
            temperature: 0.65,
            max_tokens: 350
        });

        // Save suggestion
        ref.aiSuggestion = suggestion;
        saveReflections();
        if (typeof recordWeeklyChallengeEvent === 'function') {
            recordWeeklyChallengeEvent('ai_coaching');
        }

        // Display
        suggestionContainer.innerHTML = `
            <div class="ai-suggestion-content">
                <i class="fas fa-lightbulb"></i>
                <span>${escapeHtml(suggestion)}</span>
            </div>
        `;
    } catch (err) {
        if (err.message === 'puter_auth_required' || !isPuterSignedIn()) {
            suggestionContainer.innerHTML = `
                <div class="ai-suggestion-content ai-error">
                    <i class="fas fa-cloud"></i>
                    <div>
                        <span>${escapeHtml(t('puterSignInPrompt'))}</span>
                        <div>
                            <button type="button" class="btn-primary btn-sm puter-chat-signin-btn">
                                <i class="fas fa-cloud"></i> ${escapeHtml(t('puterSignInBtn'))}
                            </button>
                        </div>
                    </div>
                </div>
            `;
            const retryBtn = suggestionContainer.querySelector('.puter-chat-signin-btn');
            if (retryBtn) {
                retryBtn.addEventListener('click', async () => {
                    const ok = await connectPuterAccount();
                    if (ok) getAIReflectionSuggestion(id);
                });
            }
            return;
        }

        let errorMsg = 'Could not connect to Puter.js AI. ';
        if (err.message === 'not_connected') {
            errorMsg = t('puterUnavailableError');
        } else {
            errorMsg = 'Sorry, I encountered an error with Puter.js AI. Please try again or switch to a different model in Settings.';
        }
        suggestionContainer.innerHTML = `
            <div class="ai-suggestion-content ai-error">
                <i class="fas fa-exclamation-triangle"></i>
                <span>${escapeHtml(errorMsg)}</span>
            </div>
        `;
    }
}

function setupReflectionListeners() {
    // Add button
    const addBtn = document.getElementById('add-reflection-btn');
    if (addBtn) {
        addBtn.addEventListener('click', () => openReflectionModal());
    }

    // Save button
    const saveBtn = document.getElementById('save-reflection-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveReflection);
    }

    // Close modal
    const closeBtn = document.querySelector('.close-reflection-modal');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeReflectionModal);
    }

    // Close on outside click
    const modal = document.getElementById('reflection-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeReflectionModal();
        });
    }

    // Mood buttons
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
}

// Make reflection functions available globally
window.editReflection = editReflection;
window.deleteReflection = deleteReflection;
window.getAIReflectionSuggestion = getAIReflectionSuggestion;

/* --- NEW FEATURES IMPLEMENTATION --- */
function setupClock() {
    const clockDisplay = document.getElementById('clock-display');
    if (!clockDisplay) return;

    // Clear any existing clock interval
    if (window._clockInterval) clearInterval(window._clockInterval);

    function updateClock() {
        const now = new Date();
        const tz = settings.timezone && settings.timezone !== 'auto' ? settings.timezone : undefined;
        const options = { hour: '2-digit', minute: '2-digit' };
        if (tz) options.timeZone = tz;
        clockDisplay.textContent = now.toLocaleTimeString([], options);
    }
    updateClock();
    window._clockInterval = setInterval(updateClock, 1000);
}

function setupWeather() {
    const weatherDisplay = document.getElementById('weather-display');
    const weatherText = document.getElementById('weather-text');
    if (!weatherDisplay || !weatherText) return;

    if (!navigator.geolocation) {
        weatherText.dataset.weatherKey = 'weatherUnavailable';
        weatherText.textContent = t('weatherUnavailable');
        return;
    }

    weatherText.dataset.weatherKey = 'checkingWeather';
    weatherText.textContent = t('checkingWeather');

    // Try to get cached location/weather or fetch new
    navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        try {
            const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
            if (!response.ok) throw new Error('Weather API failed');

            const data = await response.json();
            const temp = Math.round(data.current_weather.temperature);
            const weatherCode = data.current_weather.weathercode;

            // Simple WMO code mapping
            let iconClass = 'fa-sun';
            if (weatherCode > 3) iconClass = 'fa-cloud-sun';
            if (weatherCode > 45) iconClass = 'fa-cloud';
            if (weatherCode > 50) iconClass = 'fa-cloud-rain';
            if (weatherCode > 70) iconClass = 'fa-snowflake';
            if (weatherCode > 95) iconClass = 'fa-bolt';

            delete weatherText.dataset.weatherKey;
            weatherText.textContent = `${temp}°C`;
            const icon = weatherDisplay.querySelector('i');
            if (icon) icon.className = `fas ${iconClass}`;

        } catch (e) {
            console.error('Weather error:', e);
            weatherText.dataset.weatherKey = 'weatherError';
            weatherText.textContent = t('weatherError');
        }
    }, (err) => {
        console.warn('Geolocation denied:', err);
        weatherText.dataset.weatherKey = 'locDenied';
        weatherText.textContent = t('locDenied');
    });
}

/* --- IB RELATED WEBSITES FEATURE --- */

let _ibSearchQuery = '';
let _ibVisibleLimit = typeof IB_INITIAL_BATCH !== 'undefined' ? IB_INITIAL_BATCH : 12;
let _ibDraftSubjects = [];
let _ibDraftGoals = [];

function setupIBWebsitesListeners() {
    const backBtn = document.getElementById('ib-back-to-resources');
    if (backBtn) {
        backBtn.addEventListener('click', () => showPage('resources'));
    }

    const searchInput = document.getElementById('ib-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            _ibSearchQuery = e.target.value;
            renderIBWebsitesPage();
        });
    }

    const prefsBtn = document.getElementById('ib-preferences-btn');
    if (prefsBtn) {
        prefsBtn.addEventListener('click', openIBPreferencesModal);
    }

    const modal = document.getElementById('ib-preferences-modal');
    const closeBtn = document.querySelector('.close-ib-prefs-modal');
    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
        });
    }

    const savePrefsBtn = document.getElementById('ib-save-prefs-btn');
    if (savePrefsBtn) {
        savePrefsBtn.addEventListener('click', () => {
            const programmeSelect = document.getElementById('ib-pref-programme');
            const levelSelect = document.getElementById('ib-pref-level');

            settings.ibPreferences = {
                programme: programmeSelect ? programmeSelect.value : 'all',
                level: levelSelect ? levelSelect.value : 'all',
                subjects: [..._ibDraftSubjects],
                goals: [..._ibDraftGoals]
            };
            _ibVisibleLimit = IB_INITIAL_BATCH;
            saveSettings();
            if (modal) modal.style.display = 'none';
            renderIBWebsitesPage();
            if (typeof recordWeeklyChallengeEvent === 'function') {
                recordWeeklyChallengeEvent('ib_prefs_updated');
            }
            showNotification(t('ibPrefsSaved'));
        });
    }

    const resetPrefsBtn = document.getElementById('ib-reset-prefs-btn');
    if (resetPrefsBtn) {
        resetPrefsBtn.addEventListener('click', () => {
            settings.ibPreferences = { ...DEFAULT_IB_PREFERENCES };
            _ibDraftSubjects = [];
            _ibDraftGoals = [];
            const programmeSelect = document.getElementById('ib-pref-programme');
            const levelSelect = document.getElementById('ib-pref-level');
            if (programmeSelect) programmeSelect.value = 'all';
            if (levelSelect) levelSelect.value = 'all';
            renderIBPreferenceChips();
            _ibVisibleLimit = IB_INITIAL_BATCH;
            saveSettings();
            renderIBWebsitesPage();
        });
    }

    const loadMoreBtn = document.getElementById('ib-load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            _ibVisibleLimit = Math.min(_ibVisibleLimit + IB_LOAD_MORE_STEP, IB_WEEKLY_LIMIT);
            renderIBWebsitesPage();
        });
    }
}

function openIBPreferencesModal() {
    normalizeIBSettings();
    const modal = document.getElementById('ib-preferences-modal');
    if (!modal) return;

    const programmeSelect = document.getElementById('ib-pref-programme');
    const levelSelect = document.getElementById('ib-pref-level');
    if (programmeSelect) programmeSelect.value = settings.ibPreferences.programme || 'all';
    if (levelSelect) levelSelect.value = settings.ibPreferences.level || 'all';

    _ibDraftSubjects = [...(settings.ibPreferences.subjects || [])];
    _ibDraftGoals = [...(settings.ibPreferences.goals || [])];
    renderIBPreferenceChips();
    modal.style.display = 'flex';
}

function renderIBPreferenceChips() {
    const subjectsContainer = document.getElementById('ib-pref-subjects');
    if (subjectsContainer && typeof IB_SUBJECT_OPTIONS !== 'undefined') {
        subjectsContainer.innerHTML = '';
        IB_SUBJECT_OPTIONS.forEach(opt => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `ib-chip-btn ${_ibDraftSubjects.includes(opt.id) ? 'active' : ''}`;
            btn.textContent = t(opt.labelKey);
            btn.addEventListener('click', () => {
                if (_ibDraftSubjects.includes(opt.id)) {
                    _ibDraftSubjects = _ibDraftSubjects.filter(id => id !== opt.id);
                } else {
                    _ibDraftSubjects.push(opt.id);
                }
                btn.classList.toggle('active');
            });
            subjectsContainer.appendChild(btn);
        });
    }

    const goalsContainer = document.getElementById('ib-pref-goals');
    if (goalsContainer && typeof IB_GOAL_OPTIONS !== 'undefined') {
        goalsContainer.innerHTML = '';
        IB_GOAL_OPTIONS.forEach(opt => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `ib-chip-btn ${_ibDraftGoals.includes(opt.id) ? 'active' : ''}`;
            btn.textContent = t(opt.labelKey);
            btn.addEventListener('click', () => {
                if (_ibDraftGoals.includes(opt.id)) {
                    _ibDraftGoals = _ibDraftGoals.filter(id => id !== opt.id);
                } else {
                    _ibDraftGoals.push(opt.id);
                }
                btn.classList.toggle('active');
            });
            goalsContainer.appendChild(btn);
        });
    }
}

function renderIBActivePreferencesBar() {
    const bar = document.getElementById('ib-active-prefs');
    if (!bar) return;

    const prefs = settings.ibPreferences || DEFAULT_IB_PREFERENCES;
    const chips = [];

    if (prefs.programme && prefs.programme !== 'all') {
        const progMap = { dp: 'ibProgDP', myp: 'ibProgMYP', cp: 'ibProgCP' };
        chips.push(t(progMap[prefs.programme] || 'ibProgAll'));
    }
    if (prefs.level && prefs.level !== 'all') {
        chips.push(t(prefs.level === 'hl' ? 'ibLevelHL' : 'ibLevelSL'));
    }
    (prefs.subjects || []).forEach(subId => {
        const opt = IB_SUBJECT_OPTIONS.find(o => o.id === subId);
        if (opt) chips.push(t(opt.labelKey));
    });
    (prefs.goals || []).forEach(goalId => {
        const opt = IB_GOAL_OPTIONS.find(o => o.id === goalId);
        if (opt) chips.push(t(opt.labelKey));
    });

    if (chips.length === 0) {
        bar.style.display = 'none';
        bar.innerHTML = '';
        return;
    }

    bar.style.display = 'flex';
    bar.innerHTML = `<span>${escapeHtml(t('ibActivePrefsPrefix'))}</span>` +
        chips.map(label => `<span class="ib-active-pref-chip">${escapeHtml(label)}</span>`).join('');
}

function renderIBWebsitesPage() {
    if (typeof getRankedIBWebsites !== 'function') return;

    normalizeIBSettings();
    const listEl = document.getElementById('ib-websites-list');
    const quotaBadge = document.getElementById('ib-weekly-quota-badge');
    const limitNotice = document.getElementById('ib-limit-notice');
    const loadMoreContainer = document.getElementById('ib-load-more-container');
    const loadMoreBtn = document.getElementById('ib-load-more-btn');
    if (!listEl) return;

    renderIBActivePreferencesBar();

    const ranked = getRankedIBWebsites(_ibSearchQuery);
    const suggestedSet = new Set(settings.ibWeeklyQuota.suggestedIds);
    let quotaChanged = false;
    const visibleSites = [];

    for (const site of ranked) {
        if (visibleSites.length >= _ibVisibleLimit) break;

        if (suggestedSet.has(site.id)) {
            visibleSites.push(site);
        } else if (suggestedSet.size < IB_WEEKLY_LIMIT) {
            suggestedSet.add(site.id);
            settings.ibWeeklyQuota.suggestedIds.push(site.id);
            quotaChanged = true;
            visibleSites.push(site);
        }
    }

    if (quotaChanged) {
        saveSettings();
    }

    const usedCount = settings.ibWeeklyQuota.suggestedIds.length;
    const isLimitReached = usedCount >= IB_WEEKLY_LIMIT;

    if (quotaBadge) {
        quotaBadge.textContent = t('ibWeeklyQuotaLabel', { used: usedCount, limit: IB_WEEKLY_LIMIT });
        quotaBadge.classList.toggle('limit-reached', isLimitReached);
    }

    if (limitNotice) {
        limitNotice.style.display = isLimitReached ? 'block' : 'none';
    }

    listEl.innerHTML = '';

    if (visibleSites.length === 0) {
        listEl.innerHTML = `
            <div class="ib-empty-state">
                <i class="fas fa-search"></i>
                <p>${escapeHtml(t('ibNoMatches'))}</p>
                <button id="ib-clear-filters-btn" class="btn-secondary btn-sm">${escapeHtml(t('ibResetFilters'))}</button>
            </div>
        `;
        const clearBtn = document.getElementById('ib-clear-filters-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                _ibSearchQuery = '';
                const searchInput = document.getElementById('ib-search-input');
                if (searchInput) searchInput.value = '';
                settings.ibPreferences = { ...DEFAULT_IB_PREFERENCES };
                _ibVisibleLimit = IB_INITIAL_BATCH;
                saveSettings();
                renderIBWebsitesPage();
            });
        }
        if (loadMoreContainer) loadMoreContainer.style.display = 'none';
        return;
    }

    visibleSites.forEach(site => {
        const copy = getLocalizedIBSiteCopy(site);
        const subjectTags = site.subjects.slice(0, 3).map(subId => {
            const opt = IB_SUBJECT_OPTIONS.find(o => o.id === subId);
            return opt ? t(opt.labelKey) : subId;
        });
        const goalTag = site.goals[0] ? IB_GOAL_OPTIONS.find(o => o.id === site.goals[0]) : null;
        const tags = goalTag ? [...subjectTags, t(goalTag.labelKey)] : subjectTags;

        const card = document.createElement('div');
        card.className = 'ib-site-card';
        card.innerHTML = `
            <div class="ib-site-header">
                <div class="res-icon ${site.color}"><i class="fas ${site.icon}"></i></div>
                <div>
                    <h4>${escapeHtml(site.name)}</h4>
                    <div class="ib-site-tags">
                        ${tags.map(tag => `<span class="ib-site-tag">${escapeHtml(tag)}</span>`).join('')}
                    </div>
                </div>
            </div>
            <div class="ib-site-details">
                <p><strong>${escapeHtml(t('ibWhatItDoes'))}</strong> ${escapeHtml(copy.whatItDoes)}</p>
                <p><strong>${escapeHtml(t('ibHowItHelps'))}</strong> ${escapeHtml(copy.howItHelps)}</p>
            </div>
            <div class="ib-site-footer">
                <a href="${site.url}" target="_blank" rel="noopener noreferrer" class="res-link ib-external-site-link">
                    ${escapeHtml(t('ibVisitWebsite'))} <i class="fas fa-external-link-alt"></i>
                </a>
            </div>
        `;
        const siteLink = card.querySelector('.ib-external-site-link');
        if (siteLink) {
            siteLink.addEventListener('click', () => {
                if (typeof recordWeeklyChallengeEvent === 'function') {
                    recordWeeklyChallengeEvent('ib_site_visited');
                }
            });
        }
        listEl.appendChild(card);
    });

    // Show Load More when additional matching sites can still be displayed or unlocked this week
    const remainingQuota = Math.max(0, IB_WEEKLY_LIMIT - usedCount);
    const hasMoreToReveal = ranked.some(site =>
        !visibleSites.includes(site) && (suggestedSet.has(site.id) || remainingQuota > 0)
    );

    if (loadMoreContainer && loadMoreBtn) {
        if (hasMoreToReveal && visibleSites.length < IB_WEEKLY_LIMIT) {
            loadMoreContainer.style.display = 'flex';
            loadMoreBtn.textContent = t('ibLoadMore', { remaining: remainingQuota });
        } else {
            loadMoreContainer.style.display = 'none';
        }
    }
}
