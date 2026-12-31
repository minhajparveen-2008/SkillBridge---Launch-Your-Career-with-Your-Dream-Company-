/**
 * SkillBridge – Launch Your Career with Your Dream Company
 * Complete Repaired Client-Side Application Logic
 *
 * Tech Stack: Vanilla HTML5, CSS3, ES6+ JavaScript
 * Persistence: Browser localStorage (demo mode — no backend required)
 * Routing: History API with graceful fallback for file:// protocol
 */

(function () {
    'use strict';

    const DATA = window.SKILLBRIDGE_DATA;
    const STORAGE_USERS_KEY = 'skillbridge_users_v2';
    const STORAGE_SESSION_KEY = 'skillbridge_session_v2';
    const LEGACY_USER_KEY = 'skillbridge_user';
    const PASS_THRESHOLD = 2; // Out of 3 questions
    const CAN_USE_HISTORY = window.location.protocol === 'http:' || window.location.protocol === 'https:';

    const ROUTES = {
        '/': { page: null, auth: false },
        '/login': { page: null, auth: false },
        '/profile': { page: 'profilePage', auth: true },
        '/compatibility': { page: 'matchingResultsPage', auth: true },
        '/companies': { page: 'companySelectionPage', auth: true },
        '/assessment': { page: 'testPage', auth: true },
        '/results': { page: 'resultsPage', auth: true },
        '/interview': { page: 'interviewPage', auth: true },
        '/selected': { page: 'jobSelectionPage', auth: true },
        '/roadmap': { page: 'roadmapPage', auth: true }
    };

    const state = {
        currentUserKey: null,
        currentUser: null,
        userSkills: [],
        companyInterests: [],
        profileMeta: {
            fullName: '',
            education: '',
            gradYear: '',
            careerGoal: ''
        },
        currentCompany: null,
        roadmapCompany: 'abc',
        testAnswers: {},
        interviewAnswers: {},
        testScores: {},        // { abc: { score, total, passed, elapsedSeconds, date, answers } }
        interviewScores: {},   // { abc: { score, total, passed, date, answers } }
        certificates: [],      // [{ companyId, companyName, score, total, date }]
        roadmapProgress: {},   // { abc: [0, 1] }
        points: 0,
        achievements: [],      // array of achievement titles
        testStartTime: null,
        testTimerInterval: null,
        pendingRoute: null,
        confirmCallback: null
    };

    // Cached DOM References
    const el = {};

    function cacheElements() {
        const ids = [
            'brandHomeBtn', 'primaryNav', 'headerActions', 'headerPointsBtn', 'pointsValue',
            'userAvatar', 'usernameDisplay', 'mobileMenuBtn',
            'authView', 'appView', 'heroGetStartedBtn', 'heroPreviewBtn', 'featuresSection',
            'loginForm', 'username', 'password', 'passwordToggleBtn', 'loginError', 'loginErrorText',
            'statSkills', 'statTargets', 'statPassed', 'statMilestones',
            'roadmapList', 'testScores', 'leaderboard', 'certificates',
            'openAchievementsBtn', 'logoutBtn', 'clearDataBtn',
            'profilePage', 'matchingResultsPage', 'companySelectionPage', 'testPage',
            'resultsPage', 'interviewPage', 'jobSelectionPage', 'roadmapPage',
            'profileError', 'profileErrorText',
            'fullNameInput', 'educationInput', 'gradYearInput', 'careerGoalInput',
            'addSkillInput', 'addSkillBtn', 'skillsList', 'suggestedSkills',
            'companyInterests', 'matchCompaniesBtn',
            'matchingResultsContent', 'backToProfileBtn', 'proceedToAssessmentBtn',
            'eligibleCompaniesList', 'selectionError', 'selectionErrorText',
            'backToMatchingBtn', 'openSelectedRoadmapBtn', 'startAssessmentBtn',
            'testCompanyName', 'testProgressText', 'testTimerText', 'testError', 'testErrorText',
            'testQuestions', 'cancelTestBtn', 'submitTestBtn',
            'resultsCompanyName', 'resultContent',
            'interviewCompanyName', 'interviewError', 'interviewErrorText',
            'interviewQuestions', 'backToResultsBtn', 'submitInterviewBtn',
            'jobCompanyName', 'jobSelectionContent',
            'roadmapCompanyName', 'roadmapCompanyTabs', 'roadmapContent',
            'toastContainer',
            'achievementsModal', 'modalPointsValue', 'achievementsList',
            'confirmModal', 'confirmModalTitle', 'confirmModalMessage', 'confirmModalProceedBtn'
        ];
        ids.forEach(function (id) {
            el[id] = document.getElementById(id);
        });
    }

    /* ======================================================================
       Utilities & Safe Encoding
       ====================================================================== */
    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function normalizeSkill(skill) {
        const cleaned = String(skill || '').trim().toLowerCase().replace(/\s+/g, ' ');
        if (cleaned === 'nodejs') return 'node.js';
        if (cleaned === 'reactjs') return 'react';
        if (cleaned === 'js') return 'javascript';
        if (cleaned === 'ml') return 'machine learning';
        if (cleaned === 'dsa') return 'data structures';
        return cleaned;
    }

    function formatSkillLabel(skill) {
        const trimmed = String(skill || '').trim();
        if (!trimmed) return '';
        const known = DATA.suggestedSkills.find(function (s) {
            return normalizeSkill(s) === normalizeSkill(trimmed);
        });
        if (known) return known;
        return trimmed.replace(/\b\w/g, function (c) {
            return c.toUpperCase();
        });
    }

    function formatDuration(seconds) {
        const s = Math.max(0, Math.floor(seconds || 0));
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
    }

    function formatDate(isoOrString) {
        if (!isoOrString) return new Date().toLocaleDateString();
        const d = new Date(isoOrString);
        return Number.isNaN(d.getTime()) ? String(isoOrString) : d.toLocaleDateString();
    }

    async function hashPassword(password, salt) {
        const payload = 'skillbridge:' + salt + ':' + password;
        if (window.crypto && window.crypto.subtle && window.TextEncoder) {
            const bytes = new TextEncoder().encode(payload);
            const digest = await window.crypto.subtle.digest('SHA-256', bytes);
            return Array.from(new Uint8Array(digest))
                .map(function (b) { return b.toString(16).padStart(2, '0'); })
                .join('');
        }
        // Lightweight fallback for non-secure contexts without crypto.subtle
        let hash = 2166136261;
        for (let i = 0; i < payload.length; i++) {
            hash ^= payload.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        return 'fnv_' + (hash >>> 0).toString(16);
    }

    function showError(container, textEl, message) {
        if (!container || !textEl) return;
        if (message) {
            textEl.textContent = message;
            container.classList.add('show');
        } else {
            textEl.textContent = '';
            container.classList.remove('show');
        }
    }

    /* ======================================================================
       LocalStorage Persistence & Legacy Migration
       ====================================================================== */
    function readUsersStore() {
        try {
            const raw = localStorage.getItem(STORAGE_USERS_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (err) {
            return {};
        }
    }

    function writeUsersStore(users) {
        try {
            localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
        } catch (err) {
            showToast('Storage Full', 'Could not save progress to browser storage.', 'error');
        }
    }

    function migrateLegacyUserIfNeeded() {
        try {
            const legacyRaw = localStorage.getItem(LEGACY_USER_KEY);
            if (!legacyRaw) return;
            const legacy = JSON.parse(legacyRaw);
            if (!legacy || !legacy.username) return;
            const users = readUsersStore();
            const key = legacy.username.trim().toLowerCase();
            if (!users[key]) {
                users[key] = {
                    username: legacy.username.trim(),
                    passwordHash: null, // Migrated without storing plaintext password
                    skills: Array.isArray(legacy.skills) ? legacy.skills : [],
                    companyInterests: Array.isArray(legacy.companyInterests) ? legacy.companyInterests : [],
                    profileMeta: legacy.profileMeta || { fullName: '', education: '', gradYear: '', careerGoal: '' },
                    testScores: legacy.testScores || {},
                    interviewScores: legacy.interviewScores || {},
                    certificates: Array.isArray(legacy.certificates) ? legacy.certificates : [],
                    roadmapProgress: legacy.roadmapProgress || {},
                    points: typeof legacy.points === 'number' ? legacy.points : 0,
                    achievements: Array.isArray(legacy.achievements) ? legacy.achievements : [],
                    currentCompany: legacy.currentCompany || null
                };
                writeUsersStore(users);
            }
        } catch (err) {
            // Ignore corrupted legacy data
        }
    }

    function saveCurrentUser() {
        if (!state.currentUserKey) return;
        const users = readUsersStore();
        const existing = users[state.currentUserKey] || {};
        users[state.currentUserKey] = {
            username: state.currentUser,
            passwordHash: existing.passwordHash || null,
            skills: state.userSkills,
            companyInterests: state.companyInterests,
            profileMeta: state.profileMeta,
            testScores: state.testScores,
            interviewScores: state.interviewScores,
            certificates: state.certificates,
            roadmapProgress: state.roadmapProgress,
            points: state.points,
            achievements: state.achievements,
            currentCompany: state.currentCompany,
            roadmapCompany: state.roadmapCompany
        };
        writeUsersStore(users);
        try {
            localStorage.setItem(STORAGE_SESSION_KEY, state.currentUserKey);
        } catch (err) {
            // Ignore storage errors
        }
    }

    function hydrateUser(userKey, record) {
        state.currentUserKey = userKey;
        state.currentUser = record.username;
        state.userSkills = Array.isArray(record.skills) ? record.skills.slice() : [];
        state.companyInterests = Array.isArray(record.companyInterests)
            ? record.companyInterests.filter(function (id) { return Boolean(DATA.companies[id]); })
            : [];
        state.profileMeta = Object.assign(
            { fullName: '', education: '', gradYear: '', careerGoal: '' },
            record.profileMeta || {}
        );
        state.testScores = record.testScores && typeof record.testScores === 'object' ? Object.assign({}, record.testScores) : {};
        state.interviewScores = record.interviewScores && typeof record.interviewScores === 'object' ? Object.assign({}, record.interviewScores) : {};
        state.certificates = Array.isArray(record.certificates) ? record.certificates.slice() : [];
        state.roadmapProgress = record.roadmapProgress && typeof record.roadmapProgress === 'object' ? Object.assign({}, record.roadmapProgress) : {};
        state.points = typeof record.points === 'number' ? record.points : 0;
        state.achievements = Array.isArray(record.achievements) ? record.achievements.slice() : [];
        state.currentCompany = record.currentCompany && DATA.companies[record.currentCompany] ? record.currentCompany : null;
        state.roadmapCompany = record.roadmapCompany && DATA.companies[record.roadmapCompany]
            ? record.roadmapCompany
            : (state.companyInterests[0] || state.currentCompany || 'abc');
    }

    function resetRuntimeState() {
        stopTestTimer();
        state.currentUserKey = null;
        state.currentUser = null;
        state.userSkills = [];
        state.companyInterests = [];
        state.profileMeta = { fullName: '', education: '', gradYear: '', careerGoal: '' };
        state.currentCompany = null;
        state.roadmapCompany = 'abc';
        state.testAnswers = {};
        state.interviewAnswers = {};
        state.testScores = {};
        state.interviewScores = {};
        state.certificates = [];
        state.roadmapProgress = {};
        state.points = 0;
        state.achievements = [];
    }

    /* ======================================================================
       Toasts & Modals
       ====================================================================== */
    function showToast(title, message, variant) {
        if (!el.toastContainer) return;
        const toast = document.createElement('div');
        toast.className = 'achievement-toast' + (variant ? ' ' + variant : '');
        const iconClass = variant === 'error'
            ? 'fa-circle-exclamation'
            : (variant === 'info' ? 'fa-circle-info' : 'fa-medal');

        toast.innerHTML =
            '<i class="fas ' + iconClass + ' toast-icon" aria-hidden="true"></i>' +
            '<div class="toast-content">' +
                '<h4>' + escapeHtml(title) + '</h4>' +
                '<p>' + escapeHtml(message) + '</p>' +
            '</div>';

        el.toastContainer.appendChild(toast);

        // Cap visible toasts
        while (el.toastContainer.children.length > 3) {
            el.toastContainer.removeChild(el.toastContainer.firstChild);
        }

        setTimeout(function () {
            if (toast.parentNode) {
                toast.style.opacity = '0';
                toast.style.transition = 'opacity 0.25s ease';
                setTimeout(function () {
                    if (toast.parentNode) toast.parentNode.removeChild(toast);
                }, 260);
            }
        }, 4200);
    }

    function openModal(modalEl) {
        if (!modalEl) return;
        modalEl.hidden = false;
        modalEl.classList.add('open');
        const closeBtn = modalEl.querySelector('.modal-close');
        if (closeBtn) closeBtn.focus();
    }

    function closeModal(modalEl) {
        if (!modalEl) return;
        modalEl.classList.remove('open');
        modalEl.hidden = true;
    }

    function openConfirmModal(title, message, confirmLabel, onConfirm) {
        el.confirmModalTitle.textContent = title;
        el.confirmModalMessage.textContent = message;
        el.confirmModalProceedBtn.textContent = confirmLabel || 'Confirm';
        state.confirmCallback = onConfirm;
        openModal(el.confirmModal);
    }

    function openAchievementsModal() {
        el.modalPointsValue.textContent = state.points;
        const catalog = DATA.achievementCatalog;
        el.achievementsList.innerHTML = catalog.map(function (item) {
            const unlocked = state.achievements.includes(item.title);
            return (
                '<div class="achievement-item ' + (unlocked ? 'unlocked' : 'locked') + '">' +
                    '<div class="achievement-item-icon" aria-hidden="true">' +
                        '<i class="fas ' + escapeHtml(item.icon) + '"></i>' +
                    '</div>' +
                    '<div>' +
                        '<strong style="display:block; font-size:14px; color: var(--text-primary);">' + escapeHtml(item.title) + '</strong>' +
                        '<span style="font-size:12px; color: var(--text-muted);">' + escapeHtml(item.description) + '</span>' +
                    '</div>' +
                    '<span class="score-badge ' + (unlocked ? 'passed' : '') + '" style="margin-left:auto;">' +
                        (unlocked ? 'Unlocked' : 'Locked') +
                    '</span>' +
                '</div>'
            );
        }).join('');
        openModal(el.achievementsModal);
    }

    /* ======================================================================
       Gamification Helpers
       ====================================================================== */
    function addPoints(points, reason, notify) {
        state.points += points;
        updatePointsDisplay();
        saveCurrentUser();
        renderLeaderboard();
        if (notify || points >= 15) {
            showToast('Points Earned!', '+' + points + ' points for ' + reason, 'info');
        }
    }

    function unlockAchievement(title) {
        if (state.achievements.includes(title)) return;
        state.achievements.push(title);
        saveCurrentUser();
        showToast('Achievement Unlocked!', title, 'achievement');
    }

    function updatePointsDisplay() {
        if (el.pointsValue) {
            el.pointsValue.textContent = state.points;
        }
    }

    /* ======================================================================
       Client-Side Routing (SPA History API + Refresh Safe)
       ====================================================================== */
    function getCurrentPath() {
        if (CAN_USE_HISTORY) {
            const path = window.location.pathname.replace(/\/+$/, '') || '/';
            return ROUTES[path] ? path : '/';
        }
        const hash = window.location.hash.replace(/^#/, '').replace(/\/+$/, '') || '/';
        return ROUTES[hash] ? hash : '/';
    }

    function pushPath(path, replace) {
        if (CAN_USE_HISTORY) {
            if (replace) {
                window.history.replaceState({ path: path }, '', path);
            } else if (window.location.pathname !== path) {
                window.history.pushState({ path: path }, '', path);
            }
        } else {
            window.location.hash = path;
        }
    }

    function navigate(path, options) {
        const opts = options || {};
        const route = ROUTES[path] ? path : (state.currentUser ? '/profile' : '/');

        // Close mobile menu on navigate
        el.primaryNav.classList.remove('open');
        el.mobileMenuBtn.setAttribute('aria-expanded', 'false');

        // Stop assessment timer if leaving test page
        if (route !== '/assessment') {
            stopTestTimer();
        }

        if (!state.currentUser) {
            if (ROUTES[route].auth) {
                state.pendingRoute = route;
            }
            el.authView.hidden = false;
            el.appView.hidden = true;
            el.primaryNav.hidden = true;
            el.headerActions.hidden = true;
            if (!opts.skipHistory) pushPath('/', opts.replace);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        // Logged in: redirect auth routes to /profile
        const targetRoute = ROUTES[route].auth ? route : '/profile';

        // Handle route prerequisites gracefully on direct reload
        if (targetRoute === '/assessment' && !state.currentCompany) {
            return navigate('/companies', { replace: true });
        }
        if (targetRoute === '/results' && (!state.currentCompany || !state.testScores[state.currentCompany])) {
            return navigate(state.currentCompany ? '/assessment' : '/companies', { replace: true });
        }
        if (targetRoute === '/interview' && (!state.currentCompany || !state.testScores[state.currentCompany] || !state.testScores[state.currentCompany].passed)) {
            return navigate('/companies', { replace: true });
        }
        if (targetRoute === '/selected' && (!state.currentCompany || !state.interviewScores[state.currentCompany])) {
            return navigate('/companies', { replace: true });
        }

        el.authView.hidden = true;
        el.appView.hidden = false;
        el.primaryNav.hidden = false;
        el.headerActions.hidden = false;

        updateHeaderUser();

        // Hide all pages and activate target
        const targetPageId = ROUTES[targetRoute].page;
        document.querySelectorAll('.page').forEach(function (pageEl) {
            pageEl.classList.toggle('active', pageEl.id === targetPageId);
        });

        // Highlight active nav tab
        const navMap = {
            '/profile': '/profile',
            '/compatibility': '/compatibility',
            '/companies': '/companies',
            '/assessment': '/companies',
            '/results': '/companies',
            '/interview': '/companies',
            '/selected': '/companies',
            '/roadmap': '/roadmap'
        };
        document.querySelectorAll('.primary-nav .nav-link').forEach(function (btn) {
            btn.classList.toggle('active', btn.getAttribute('data-route') === navMap[targetRoute]);
        });

        // Render active page
        switch (targetRoute) {
            case '/profile':
                renderProfilePage();
                break;
            case '/compatibility':
                renderCompatibilityPage();
                break;
            case '/companies':
                renderCompanySelectionPage();
                break;
            case '/assessment':
                renderTestPage();
                break;
            case '/results':
                renderResultsPage();
                break;
            case '/interview':
                renderInterviewPage();
                break;
            case '/selected':
                renderJobSelectionPage();
                break;
            case '/roadmap':
                renderRoadmapPage();
                break;
        }

        renderDashboard();

        if (!opts.skipHistory) {
            pushPath(targetRoute, opts.replace);
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /* ======================================================================
       Header & Dashboard Rendering
       ====================================================================== */
    function updateHeaderUser() {
        const displayName = (state.profileMeta.fullName || state.currentUser || 'Student').trim();
        el.usernameDisplay.textContent = displayName;
        el.userAvatar.textContent = displayName.charAt(0).toUpperCase() || 'S';
        updatePointsDisplay();
    }

    function renderDashboard() {
        const targetCount = state.companyInterests.length;
        const passedCount = Object.values(state.testScores).filter(function (s) { return s.passed; }).length;
        const milestoneCount = Object.values(state.roadmapProgress).reduce(function (sum, arr) {
            return sum + (Array.isArray(arr) ? arr.length : 0);
        }, 0);

        el.statSkills.textContent = state.userSkills.length;
        el.statTargets.textContent = targetCount;
        el.statPassed.textContent = passedCount;
        el.statMilestones.textContent = milestoneCount;

        // Roadmaps list
        const roadmapCompanyIds = Array.from(new Set(
            state.companyInterests.concat(Object.keys(state.testScores), Object.keys(state.roadmapProgress))
        )).filter(function (id) { return Boolean(DATA.companies[id]); });

        if (roadmapCompanyIds.length === 0) {
            el.roadmapList.innerHTML = '<li class="empty-state-sm">Select a target company to view its roadmap.</li>';
        } else {
            el.roadmapList.innerHTML = roadmapCompanyIds.map(function (id) {
                const company = DATA.companies[id];
                const total = company.roadmap.length;
                const done = (state.roadmapProgress[id] || []).length;
                return (
                    '<li>' +
                        '<button type="button" class="roadmap-list-btn" data-open-roadmap="' + escapeHtml(id) + '">' +
                            '<span>' + escapeHtml(company.name) + '</span>' +
                            '<span class="score-badge ' + (done === total ? 'passed' : '') + '">' + done + '/' + total + '</span>' +
                        '</button>' +
                    '</li>'
                );
            }).join('');
        }

        // Test Scores
        const scoreKeys = Object.keys(state.testScores).filter(function (id) { return Boolean(DATA.companies[id]); });
        if (scoreKeys.length === 0) {
            el.testScores.innerHTML = '<div class="empty-state-sm">No test scores yet.</div>';
        } else {
            el.testScores.innerHTML = scoreKeys.map(function (id) {
                const entry = state.testScores[id];
                return (
                    '<div class="score-row">' +
                        '<span>' + escapeHtml(DATA.companies[id].name) + '</span>' +
                        '<span class="score-badge ' + (entry.passed ? 'passed' : 'failed') + '">' +
                            entry.score + '/' + entry.total +
                        '</span>' +
                    '</div>'
                );
            }).join('');
        }

        renderLeaderboard();
        renderCertificates();
    }

    function renderLeaderboard() {
        const users = readUsersStore();
        const entries = Object.keys(users).map(function (key) {
            const u = users[key];
            return {
                key: key,
                name: (u.profileMeta && u.profileMeta.fullName) ? u.profileMeta.fullName : u.username,
                points: typeof u.points === 'number' ? u.points : 0
            };
        });

        entries.sort(function (a, b) {
            if (b.points !== a.points) return b.points - a.points;
            return a.name.localeCompare(b.name);
        });

        const top = entries.slice(0, 5);
        if (top.length === 0) {
            el.leaderboard.innerHTML = '<li class="empty-state-sm">No leaderboard data yet.</li>';
            return;
        }

        el.leaderboard.innerHTML = top.map(function (entry, idx) {
            const isCurrent = entry.key === state.currentUserKey;
            return (
                '<li class="' + (isCurrent ? 'current-user' : '') + '">' +
                    '<span class="leaderboard-name">' +
                        '<span class="rank ' + (idx === 0 ? 'top-1' : '') + '">' + (idx + 1) + '</span>' +
                        escapeHtml(entry.name) + (isCurrent ? ' (You)' : '') +
                    '</span>' +
                    '<span class="score-badge">' + entry.points + ' pts</span>' +
                '</li>'
            );
        }).join('');
    }

    function renderCertificates() {
        if (!state.certificates.length) {
            el.certificates.innerHTML = '<div class="empty-state-sm">Pass an assessment to earn a certificate.</div>';
            return;
        }

        el.certificates.innerHTML = state.certificates.map(function (cert, idx) {
            return (
                '<div class="certificate-card">' +
                    '<i class="fas fa-award cert-icon" aria-hidden="true"></i>' +
                    '<h5>' + escapeHtml(cert.companyName) + '</h5>' +
                    '<p>Score: ' + cert.score + '/' + cert.total + ' &bull; ' + escapeHtml(formatDate(cert.date)) + '</p>' +
                    '<button type="button" class="btn btn-sm btn-block" data-download-cert="' + idx + '">' +
                        '<i class="fas fa-download" aria-hidden="true"></i> Download PNG' +
                    '</button>' +
                '</div>'
            );
        }).join('');
    }

    function downloadCertificate(certIndex) {
        const cert = state.certificates[certIndex];
        if (!cert) return;

        const studentName = (state.profileMeta.fullName || state.currentUser || 'Student').trim();
        const canvas = document.createElement('canvas');
        canvas.width = 1100;
        canvas.height = 720;
        const ctx = canvas.getContext('2d');

        // Background gradient
        const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        bg.addColorStop(0, '#0b1120');
        bg.addColorStop(0.55, '#131f3b');
        bg.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Outer border
        const borderGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        borderGrad.addColorStop(0, '#4361ee');
        borderGrad.addColorStop(1, '#f72585');
        ctx.strokeStyle = borderGrad;
        ctx.lineWidth = 10;
        ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 2;
        ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);

        ctx.textAlign = 'center';

        // Brand
        ctx.fillStyle = '#4cc9f0';
        ctx.font = 'bold 28px Segoe UI, sans-serif';
        ctx.fillText('SKILLBRIDGE', canvas.width / 2, 130);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '18px Segoe UI, sans-serif';
        ctx.fillText('CERTIFICATE OF ASSESSMENT READINESS', canvas.width / 2, 170);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '22px Segoe UI, sans-serif';
        ctx.fillText('This certifies that', canvas.width / 2, 260);

        // Student name
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 54px Segoe UI, sans-serif';
        ctx.fillText(studentName, canvas.width / 2, 338);

        // Divider line
        ctx.strokeStyle = 'rgba(76, 201, 240, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(280, 365);
        ctx.lineTo(canvas.width - 280, 365);
        ctx.stroke();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '23px Segoe UI, sans-serif';
        ctx.fillText('has successfully passed the sample technical assessment for', canvas.width / 2, 425);

        ctx.fillStyle = '#f472b6';
        ctx.font = 'bold 36px Segoe UI, sans-serif';
        ctx.fillText(cert.companyName, canvas.width / 2, 480);

        const pct = Math.round((cert.score / cert.total) * 100);
        ctx.fillStyle = '#4cc9f0';
        ctx.font = 'bold 26px Segoe UI, sans-serif';
        ctx.fillText('Score: ' + cert.score + ' / ' + cert.total + ' (' + pct + '%)', canvas.width / 2, 535);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '18px Segoe UI, sans-serif';
        ctx.fillText('Issued on ' + formatDate(cert.date), canvas.width / 2, 600);
        ctx.font = '14px Segoe UI, sans-serif';
        ctx.fillText('SkillBridge Career Preparation Demo Certificate', canvas.width / 2, 636);

        const link = document.createElement('a');
        const safeName = cert.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        link.download = 'skillbridge-certificate-' + safeName + '.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        showToast('Certificate Downloaded', cert.companyName + ' certificate saved as PNG.', 'info');
    }

    /* ======================================================================
       Skill Matching Calculation
       ====================================================================== */
    function computeCompanyMatch(companyId) {
        const company = DATA.companies[companyId];
        const normalizedUserSkills = new Set(state.userSkills.map(normalizeSkill));
        const matched = [];
        const missing = [];

        company.requiredSkills.forEach(function (reqSkill) {
            if (normalizedUserSkills.has(normalizeSkill(reqSkill))) {
                matched.push(reqSkill);
            } else {
                missing.push(reqSkill);
            }
        });

        const total = company.requiredSkills.length;
        const percentage = total > 0 ? Math.round((matched.length / total) * 100) : 0;

        let tier = 'Needs Foundation';
        let tierClass = 'low';
        if (percentage >= 75) {
            tier = 'Excellent Match';
            tierClass = 'excellent';
        } else if (percentage >= 50) {
            tier = 'Good Match';
            tierClass = 'good';
        } else if (percentage > 0) {
            tier = 'Partial Match';
            tierClass = 'partial';
        }

        return {
            company: company,
            matched: matched,
            missing: missing,
            total: total,
            percentage: percentage,
            tier: tier,
            tierClass: tierClass
        };
    }

    /* ======================================================================
       Page 1: Student Profile Page
       ====================================================================== */
    function renderProfilePage() {
        el.fullNameInput.value = state.profileMeta.fullName || '';
        el.educationInput.value = state.profileMeta.education || '';
        el.gradYearInput.value = state.profileMeta.gradYear || '';
        el.careerGoalInput.value = state.profileMeta.careerGoal || '';
        showError(el.profileError, el.profileErrorText, '');
        renderUserSkills();
        renderSuggestedSkills();
        renderCompanyInterests();
    }

    function renderUserSkills() {
        if (!state.userSkills.length) {
            el.skillsList.innerHTML = '<span style="color: var(--text-muted); font-size: 13px;">No skills added yet. Add skills above or click suggestions below.</span>';
            return;
        }

        el.skillsList.innerHTML = state.userSkills.map(function (skill, idx) {
            return (
                '<span class="skill-tag">' +
                    escapeHtml(skill) +
                    '<button type="button" class="remove-skill" data-remove-skill="' + idx + '" aria-label="Remove ' + escapeHtml(skill) + '">' +
                        '<i class="fas fa-xmark" aria-hidden="true"></i>' +
                    '</button>' +
                '</span>'
            );
        }).join('');
    }

    function renderSuggestedSkills() {
        const normalizedSet = new Set(state.userSkills.map(normalizeSkill));
        el.suggestedSkills.innerHTML = DATA.suggestedSkills.map(function (skill) {
            const added = normalizedSet.has(normalizeSkill(skill));
            return (
                '<button type="button" class="suggested-skill ' + (added ? 'added' : '') + '" data-toggle-skill="' + escapeHtml(skill) + '" aria-pressed="' + added + '">' +
                    (added ? '<i class="fas fa-check" aria-hidden="true"></i> ' : '+ ') +
                    escapeHtml(skill) +
                '</button>'
            );
        }).join('');
    }

    function renderCompanyInterests() {
        const ids = Object.keys(DATA.companies);
        el.companyInterests.innerHTML = ids.map(function (id) {
            const c = DATA.companies[id];
            const selected = state.companyInterests.includes(id);
            return (
                '<button type="button" class="company-interest ' + (selected ? 'selected' : '') + '" data-company-id="' + escapeHtml(id) + '" aria-pressed="' + selected + '">' +
                    '<i class="fas fa-circle-check check-indicator" aria-hidden="true"></i>' +
                    '<i class="fas ' + escapeHtml(c.icon) + ' company-icon" aria-hidden="true"></i>' +
                    '<h4>' + escapeHtml(c.name) + '</h4>' +
                    '<span>' + escapeHtml(c.focusArea) + '</span>' +
                '</button>'
            );
        }).join('');
    }

    function addSkill(rawSkill) {
        const formatted = formatSkillLabel(rawSkill);
        if (!formatted) return;

        const norm = normalizeSkill(formatted);
        const exists = state.userSkills.some(function (s) { return normalizeSkill(s) === norm; });
        if (exists) {
            showToast('Already Added', formatted + ' is already in your skill list.', 'info');
            return;
        }

        state.userSkills.push(formatted);
        addPoints(2, 'Added skill: ' + formatted);
        if (state.userSkills.length >= 5) {
            unlockAchievement('Skill Builder');
        }
        renderUserSkills();
        renderSuggestedSkills();
        renderDashboard();
        showError(el.profileError, el.profileErrorText, '');
    }

    function removeSkillAt(index) {
        if (index < 0 || index >= state.userSkills.length) return;
        state.userSkills.splice(index, 1);
        saveCurrentUser();
        renderUserSkills();
        renderSuggestedSkills();
        renderDashboard();
    }

    function toggleCompanyInterest(companyId) {
        if (!DATA.companies[companyId]) return;
        const idx = state.companyInterests.indexOf(companyId);
        if (idx >= 0) {
            state.companyInterests.splice(idx, 1);
        } else {
            state.companyInterests.push(companyId);
            addPoints(2, 'Selected ' + DATA.companies[companyId].name);
        }
        saveCurrentUser();
        renderCompanyInterests();
        renderDashboard();
        showError(el.profileError, el.profileErrorText, '');
    }

    /* ======================================================================
       Page 2: Compatibility Results Page
       ====================================================================== */
    function renderCompatibilityPage() {
        const ids = state.companyInterests.length ? state.companyInterests : Object.keys(DATA.companies);
        const matches = ids.map(computeCompanyMatch).sort(function (a, b) {
            return b.percentage - a.percentage;
        });

        if (!state.companyInterests.length) {
            el.matchingResultsContent.innerHTML =
                '<div class="inline-banner warning">' +
                    '<i class="fas fa-circle-info" aria-hidden="true"></i>' +
                    '<span>No specific target companies were selected yet, so all sample companies are shown below. You can select targets on your <button type="button" class="btn btn-secondary btn-sm" id="inlineGoProfileBtn" style="margin-left:6px;">Profile</button></span>' +
                '</div>' +
                buildMatchCardsHtml(matches) +
                buildNextStepsHtml();
            const btn = document.getElementById('inlineGoProfileBtn');
            if (btn) btn.addEventListener('click', function () { navigate('/profile'); });
            return;
        }

        el.matchingResultsContent.innerHTML = buildMatchCardsHtml(matches) + buildNextStepsHtml();
    }

    function buildMatchCardsHtml(matches) {
        return matches.map(function (m) {
            const matchedTags = m.matched.length
                ? m.matched.map(function (s) {
                    return '<span class="skill-tag matched"><i class="fas fa-check" aria-hidden="true"></i> ' + escapeHtml(formatSkillLabel(s)) + '</span>';
                }).join('')
                : '<span style="color: var(--text-muted); font-size: 13px;">No matched skills yet</span>';

            const missingTags = m.missing.length
                ? m.missing.map(function (s) {
                    return '<span class="skill-tag missing"><i class="fas fa-arrow-up" aria-hidden="true"></i> ' + escapeHtml(formatSkillLabel(s)) + '</span>';
                }).join('')
                : '<span style="color: #86efac; font-size: 13px;"><i class="fas fa-circle-check" aria-hidden="true"></i> All required skills matched!</span>';

            return (
                '<article class="match-card">' +
                    '<div class="match-card-top">' +
                        '<div>' +
                            '<h3>' + escapeHtml(m.company.name) + '</h3>' +
                            '<div class="match-meta">' + m.matched.length + ' of ' + m.total + ' required skills matched &bull; ' + escapeHtml(m.company.focusArea) + '</div>' +
                        '</div>' +
                        '<div class="match-badge-group">' +
                            '<span class="match-tier ' + m.tierClass + '">' + escapeHtml(m.tier) + '</span>' +
                            '<span class="match-percentage">' + m.percentage + '%</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="progress-track" role="progressbar" aria-valuenow="' + m.percentage + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + escapeHtml(m.company.name) + ' compatibility">' +
                        '<div class="progress-fill" style="width: ' + m.percentage + '%;"></div>' +
                    '</div>' +
                    '<div class="skill-gap-columns">' +
                        '<div class="gap-box">' +
                            '<h4><i class="fas fa-check-circle" style="color: var(--success-strong);" aria-hidden="true"></i> Matched Skills</h4>' +
                            '<div class="skill-tags">' + matchedTags + '</div>' +
                        '</div>' +
                        '<div class="gap-box">' +
                            '<h4><i class="fas fa-bullseye" style="color: var(--accent);" aria-hidden="true"></i> Skills to Build</h4>' +
                            '<div class="skill-tags">' + missingTags + '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div style="margin-top: 14px; display: flex; gap: 10px; flex-wrap: wrap;">' +
                        '<button type="button" class="btn btn-secondary btn-sm" data-view-gap-roadmap="' + escapeHtml(m.company.id) + '">' +
                            '<i class="fas fa-road" aria-hidden="true"></i> View Gap Roadmap' +
                        '</button>' +
                        '<button type="button" class="btn btn-sm" data-quick-assess="' + escapeHtml(m.company.id) + '">' +
                            '<i class="fas fa-play" aria-hidden="true"></i> Start Assessment' +
                        '</button>' +
                    '</div>' +
                '</article>'
            );
        }).join('');
    }

    function buildNextStepsHtml() {
        return (
            '<div class="next-steps-card">' +
                '<h3><i class="fas fa-lightbulb" style="color: var(--warning);" aria-hidden="true"></i> Next Steps</h3>' +
                '<ul>' +
                    '<li><strong>75%–100% Match:</strong> You are ready to attempt the company assessment test immediately.</li>' +
                    '<li><strong>50%–74% Match:</strong> Review your missing skills and attempt the assessment to benchmark readiness.</li>' +
                    '<li><strong>Under 50% Match:</strong> Start with the personalized learning roadmap to close core skill gaps first.</li>' +
                '</ul>' +
            '</div>'
        );
    }

    /* ======================================================================
       Page 3: Company Selection Page
       ====================================================================== */
    function renderCompanySelectionPage() {
        showError(el.selectionError, el.selectionErrorText, '');
        const ids = state.companyInterests.length ? state.companyInterests : Object.keys(DATA.companies);

        if (!state.currentCompany || !ids.includes(state.currentCompany)) {
            state.currentCompany = ids[0];
            saveCurrentUser();
        }

        el.eligibleCompaniesList.innerHTML = ids.map(function (id) {
            const match = computeCompanyMatch(id);
            const selected = state.currentCompany === id;
            const prevScore = state.testScores[id];
            return (
                '<button type="button" class="company-card ' + (selected ? 'selected' : '') + '" data-select-company="' + escapeHtml(id) + '" aria-pressed="' + selected + '">' +
                    '<div class="company-card-header">' +
                        '<div>' +
                            '<h3>' + escapeHtml(match.company.name) + '</h3>' +
                            '<span class="company-focus-tag">' + escapeHtml(match.company.focusArea) + '</span>' +
                        '</div>' +
                        '<span class="match-percentage" style="font-size:13px; padding:4px 10px;">' + match.percentage + '%</span>' +
                    '</div>' +
                    '<p>' + escapeHtml(match.company.description) + '</p>' +
                    '<div style="font-size:13px; color: var(--text-secondary);">' +
                        '<strong>Compatibility:</strong> ' + match.matched.length + ' of ' + match.total + ' required skills' +
                    '</div>' +
                    (prevScore
                        ? '<div style="margin-top:auto;"><span class="score-badge ' + (prevScore.passed ? 'passed' : 'failed') + '">Previous Score: ' + prevScore.score + '/' + prevScore.total + '</span></div>'
                        : '<div style="margin-top:auto; font-size:12px; color: var(--text-muted);">3 assessment questions &bull; 3 mock interview scenarios</div>') +
                '</button>'
            );
        }).join('');
    }

    /* ======================================================================
       Page 4: Skill Assessment Test Page
       ====================================================================== */
    function stopTestTimer() {
        if (state.testTimerInterval) {
            clearInterval(state.testTimerInterval);
            state.testTimerInterval = null;
        }
    }

    function startTestTimer() {
        stopTestTimer();
        state.testStartTime = Date.now();
        el.testTimerText.textContent = '00:00';
        state.testTimerInterval = setInterval(function () {
            const elapsed = (Date.now() - state.testStartTime) / 1000;
            el.testTimerText.textContent = formatDuration(elapsed);
        }, 1000);
    }

    function renderTestPage() {
        const company = DATA.companies[state.currentCompany];
        if (!company) return;

        el.testCompanyName.textContent = company.name;
        state.testAnswers = {};
        showError(el.testError, el.testErrorText, '');
        updateTestProgress();

        el.testQuestions.innerHTML = company.testQuestions.map(function (q, qIndex) {
            const optionsHtml = q.options.map(function (opt, oIndex) {
                const letter = String.fromCharCode(65 + oIndex);
                return (
                    '<button type="button" class="option" data-test-q="' + qIndex + '" data-test-opt="' + oIndex + '" aria-pressed="false">' +
                        '<span class="option-letter">' + letter + '</span>' +
                        '<span>' + escapeHtml(opt) + '</span>' +
                    '</button>'
                );
            }).join('');

            return (
                '<article class="question" id="testQ_' + qIndex + '">' +
                    '<div class="question-header">' +
                        '<span class="question-number">' + (qIndex + 1) + '</span>' +
                        '<span class="question-topic">' + escapeHtml(q.topic || 'Technical') + '</span>' +
                    '</div>' +
                    '<div class="question-text">' + escapeHtml(q.question) + '</div>' +
                    '<div class="options" role="group" aria-label="Question ' + (qIndex + 1) + ' options">' +
                        optionsHtml +
                    '</div>' +
                '</article>'
            );
        }).join('');

        startTestTimer();
    }

    function updateTestProgress() {
        const company = DATA.companies[state.currentCompany];
        if (!company) return;
        const answered = Object.keys(state.testAnswers).length;
        el.testProgressText.textContent = answered + ' of ' + company.testQuestions.length + ' answered';
    }

    function handleSubmitTest() {
        const company = DATA.companies[state.currentCompany];
        if (!company) return;

        let missingIndex = -1;
        company.testQuestions.forEach(function (_, idx) {
            const card = document.getElementById('testQ_' + idx);
            if (typeof state.testAnswers[idx] !== 'number') {
                if (missingIndex === -1) missingIndex = idx;
                if (card) card.classList.add('unanswered-error');
            } else if (card) {
                card.classList.remove('unanswered-error');
            }
        });

        if (missingIndex !== -1) {
            showError(el.testError, el.testErrorText, 'Please answer all ' + company.testQuestions.length + ' questions before submitting your assessment.');
            const targetCard = document.getElementById('testQ_' + missingIndex);
            if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        const elapsedSeconds = state.testStartTime ? Math.round((Date.now() - state.testStartTime) / 1000) : 0;
        stopTestTimer();

        let score = 0;
        company.testQuestions.forEach(function (q, idx) {
            if (state.testAnswers[idx] === q.correctAnswer) score++;
        });

        const total = company.testQuestions.length;
        const passed = score >= PASS_THRESHOLD;
        const previous = state.testScores[company.id];
        const firstPass = passed && (!previous || !previous.passed);

        state.testScores[company.id] = {
            score: score,
            total: total,
            passed: passed,
            elapsedSeconds: elapsedSeconds,
            date: new Date().toISOString(),
            answers: Object.assign({}, state.testAnswers)
        };

        if (passed) {
            const existingCert = state.certificates.findIndex(function (c) { return c.companyId === company.id; });
            const certObj = {
                companyId: company.id,
                companyName: company.name,
                score: score,
                total: total,
                date: new Date().toISOString()
            };
            if (existingCert >= 0) {
                if (score >= state.certificates[existingCert].score) {
                    state.certificates[existingCert] = certObj;
                }
            } else {
                state.certificates.push(certObj);
            }

            if (firstPass) {
                addPoints(50, 'Passed ' + company.name + ' Test');
                unlockAchievement('Passed ' + company.name + ' Test');
            }
        }

        state.roadmapCompany = company.id;
        saveCurrentUser();
        navigate('/results');
    }

    /* ======================================================================
       Page 5: Assessment Results Page
       ====================================================================== */
    function renderResultsPage() {
        const company = DATA.companies[state.currentCompany];
        const record = company ? state.testScores[company.id] : null;
        if (!company || !record) return;

        el.resultsCompanyName.textContent = company.name;
        const pct = Math.round((record.score / record.total) * 100);

        const missedTopics = [];
        const reviewHtml = company.testQuestions.map(function (q, idx) {
            const userIdx = record.answers ? record.answers[idx] : undefined;
            const correct = userIdx === q.correctAnswer;
            if (!correct) {
                missedTopics.push(q.topic || 'Core Concepts');
            }
            return (
                '<div class="review-item ' + (correct ? '' : 'incorrect') + '">' +
                    '<h4>' +
                        '<i class="fas ' + (correct ? 'fa-circle-check' : 'fa-circle-xmark') + '" style="color:' + (correct ? 'var(--success-strong)' : 'var(--danger)') + '; margin-right:6px;" aria-hidden="true"></i>' +
                        'Q' + (idx + 1) + ': ' + escapeHtml(q.question) +
                    '</h4>' +
                    '<p><strong>Your answer:</strong> ' + escapeHtml(userIdx != null ? q.options[userIdx] : 'Not answered') + '</p>' +
                    (!correct
                        ? '<p style="color:#86efac;"><strong>Correct answer:</strong> ' + escapeHtml(q.options[q.correctAnswer]) + '</p>'
                        : '') +
                '</div>'
            );
        }).join('');

        const improvementHtml = missedTopics.length
            ? '<div class="improvement-areas">' +
                '<h3><i class="fas fa-triangle-exclamation" aria-hidden="true"></i> Areas to Improve</h3>' +
                '<ul>' + missedTopics.map(function (t) {
                    return '<li>Review <strong>' + escapeHtml(t) + '</strong> in the ' + escapeHtml(company.name) + ' learning roadmap.</li>';
                }).join('') + '</ul>' +
              '</div>'
            : '';

        el.resultContent.innerHTML =
            '<div class="result-icon ' + (record.passed ? 'passed' : 'failed') + '" aria-hidden="true">' +
                '<i class="fas ' + (record.passed ? 'fa-circle-check' : 'fa-circle-xmark') + '"></i>' +
            '</div>' +
            '<h3 style="font-size:28px; font-weight:800; margin-bottom:6px;">' +
                (record.passed ? 'Congratulations!' : 'Keep Practicing!') +
            '</h3>' +
            '<p style="color: var(--text-secondary);">' +
                (record.passed
                    ? 'You passed the skill assessment for ' + escapeHtml(company.name) + '. Your certificate is now ready in the dashboard.'
                    : 'You scored below the passing threshold (2/3) for ' + escapeHtml(company.name) + '. Review the feedback below and follow your roadmap.') +
            '</p>' +
            '<div class="score-display">' + record.score + '/' + record.total + '</div>' +
            '<div class="result-metrics">' +
                '<span><i class="fas fa-bullseye" aria-hidden="true"></i> Accuracy: <strong>' + pct + '%</strong></span>' +
                '<span><i class="fas fa-clock" aria-hidden="true"></i> Time: <strong>' + formatDuration(record.elapsedSeconds) + '</strong></span>' +
                '<span><i class="fas fa-flag-checkered" aria-hidden="true"></i> Status: <strong>' + (record.passed ? 'Passed' : 'Needs Review') + '</strong></span>' +
            '</div>' +
            improvementHtml +
            '<div class="review-list">' + reviewHtml + '</div>' +
            '<div class="result-actions">' +
                (record.passed
                    ? '<button type="button" class="btn btn-accent" id="goInterviewBtn"><i class="fas fa-video" aria-hidden="true"></i> Proceed to Mock Interview</button>'
                    : '<button type="button" class="btn btn-accent" id="retakeTestBtn"><i class="fas fa-rotate-right" aria-hidden="true"></i> Retake Assessment</button>') +
                '<button type="button" class="btn" id="viewResultRoadmapBtn"><i class="fas fa-road" aria-hidden="true"></i> View Learning Roadmap</button>' +
                '<button type="button" class="btn btn-secondary" id="resultBackCompaniesBtn"><i class="fas fa-building" aria-hidden="true"></i> All Companies</button>' +
            '</div>';

        const goIntBtn = document.getElementById('goInterviewBtn');
        if (goIntBtn) goIntBtn.addEventListener('click', function () { navigate('/interview'); });

        const retakeBtn = document.getElementById('retakeTestBtn');
        if (retakeBtn) retakeBtn.addEventListener('click', function () { navigate('/assessment'); });

        document.getElementById('viewResultRoadmapBtn').addEventListener('click', function () {
            state.roadmapCompany = company.id;
            saveCurrentUser();
            navigate('/roadmap');
        });
        document.getElementById('resultBackCompaniesBtn').addEventListener('click', function () {
            navigate('/companies');
        });
    }

    /* ======================================================================
       Page 6: Mock Interview Page
       ====================================================================== */
    function renderInterviewPage() {
        const company = DATA.companies[state.currentCompany];
        if (!company) return;

        el.interviewCompanyName.textContent = company.name;
        state.interviewAnswers = {};
        showError(el.interviewError, el.interviewErrorText, '');

        el.interviewQuestions.innerHTML = company.interviewQuestions.map(function (q, qIndex) {
            const optionsHtml = q.options.map(function (opt, oIndex) {
                const letter = String.fromCharCode(65 + oIndex);
                return (
                    '<button type="button" class="option" data-int-q="' + qIndex + '" data-int-opt="' + oIndex + '" aria-pressed="false">' +
                        '<span class="option-letter">' + letter + '</span>' +
                        '<span>' + escapeHtml(opt) + '</span>' +
                    '</button>'
                );
            }).join('');

            return (
                '<article class="question interview-question" id="intQ_' + qIndex + '">' +
                    '<div class="question-header">' +
                        '<span class="question-number">' + (qIndex + 1) + '</span>' +
                        '<span class="question-topic">Interview Scenario</span>' +
                    '</div>' +
                    '<div class="question-text">' + escapeHtml(q.question) + '</div>' +
                    '<div class="options" role="group" aria-label="Interview question ' + (qIndex + 1) + ' options">' +
                        optionsHtml +
                    '</div>' +
                '</article>'
            );
        }).join('');
    }

    function handleSubmitInterview() {
        const company = DATA.companies[state.currentCompany];
        if (!company) return;

        let missingIndex = -1;
        company.interviewQuestions.forEach(function (_, idx) {
            const card = document.getElementById('intQ_' + idx);
            if (typeof state.interviewAnswers[idx] !== 'number') {
                if (missingIndex === -1) missingIndex = idx;
                if (card) card.classList.add('unanswered-error');
            } else if (card) {
                card.classList.remove('unanswered-error');
            }
        });

        if (missingIndex !== -1) {
            showError(el.interviewError, el.interviewErrorText, 'Please respond to all ' + company.interviewQuestions.length + ' interview scenarios before submitting.');
            const targetCard = document.getElementById('intQ_' + missingIndex);
            if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        let score = 0;
        company.interviewQuestions.forEach(function (q, idx) {
            if (state.interviewAnswers[idx] === q.correctAnswer) score++;
        });

        const total = company.interviewQuestions.length;
        const passed = score >= PASS_THRESHOLD;
        const previous = state.interviewScores[company.id];
        const firstPass = passed && (!previous || !previous.passed);

        state.interviewScores[company.id] = {
            score: score,
            total: total,
            passed: passed,
            date: new Date().toISOString(),
            answers: Object.assign({}, state.interviewAnswers)
        };

        if (firstPass) {
            addPoints(100, 'Cleared ' + company.name + ' Mock Interview');
            unlockAchievement('Selected at ' + company.name);
        }

        state.roadmapCompany = company.id;
        saveCurrentUser();
        navigate('/selected');
    }

    /* ======================================================================
       Page 7: Interview Outcome / Job Selection Page
       ====================================================================== */
    function renderJobSelectionPage() {
        const company = DATA.companies[state.currentCompany];
        const record = company ? state.interviewScores[company.id] : null;
        if (!company || !record) return;

        el.jobCompanyName.textContent = company.name;

        const reviewHtml = company.interviewQuestions.map(function (q, idx) {
            const userIdx = record.answers ? record.answers[idx] : undefined;
            const strong = userIdx === q.correctAnswer;
            return (
                '<div class="review-item ' + (strong ? '' : 'incorrect') + '">' +
                    '<h4>' +
                        '<i class="fas ' + (strong ? 'fa-circle-check' : 'fa-lightbulb') + '" style="color:' + (strong ? 'var(--success-strong)' : 'var(--warning)') + '; margin-right:6px;" aria-hidden="true"></i>' +
                        'Scenario ' + (idx + 1) + ': ' + escapeHtml(q.question) +
                    '</h4>' +
                    '<p><strong>Guidance:</strong> ' + escapeHtml(q.guidance || '') + '</p>' +
                    (!strong
                        ? '<p style="color:#86efac;"><strong>Stronger response:</strong> ' + escapeHtml(q.options[q.correctAnswer]) + '</p>'
                        : '') +
                '</div>'
            );
        }).join('');

        if (record.passed) {
            el.jobSelectionContent.innerHTML =
                '<div class="success-box">' +
                    '<div class="success-icon" aria-hidden="true"><i class="fas fa-trophy"></i></div>' +
                    '<h3>Job Selected!</h3>' +
                    '<p style="color: var(--text-secondary);">Based on your assessment and mock interview performance (' + record.score + '/' + record.total + ' strong responses):</p>' +
                    '<p class="selected-highlight">You cleared the simulated interview for ' + escapeHtml(company.name) + '!</p>' +
                    '<p style="color: var(--text-muted); font-size: 14px;">Note: This is a SkillBridge practice simulation — continue sharpening your skills with the onboarding roadmap below.</p>' +
                    '<div class="result-actions">' +
                        '<button type="button" class="btn" id="viewOnboardingRoadmapBtn"><i class="fas fa-road" aria-hidden="true"></i> View Onboarding Roadmap</button>' +
                        '<button type="button" class="btn btn-accent" id="backToDashboardFromSelectedBtn"><i class="fas fa-home" aria-hidden="true"></i> Back to Profile</button>' +
                    '</div>' +
                '</div>' +
                '<div class="review-list">' + reviewHtml + '</div>';
        } else {
            el.jobSelectionContent.innerHTML =
                '<div class="success-box needs-practice">' +
                    '<div class="success-icon" aria-hidden="true"><i class="fas fa-comments"></i></div>' +
                    '<h3>Almost There – Keep Practicing!</h3>' +
                    '<p style="color: var(--text-secondary);">You gave ' + record.score + ' of ' + record.total + ' strong responses. Passing this practice interview requires at least 2 out of 3.</p>' +
                    '<div class="result-actions">' +
                        '<button type="button" class="btn btn-accent" id="retryInterviewBtn"><i class="fas fa-rotate-right" aria-hidden="true"></i> Retake Mock Interview</button>' +
                        '<button type="button" class="btn" id="viewOnboardingRoadmapBtn"><i class="fas fa-road" aria-hidden="true"></i> Review Learning Roadmap</button>' +
                    '</div>' +
                '</div>' +
                '<div class="review-list">' + reviewHtml + '</div>';
        }

        const retryBtn = document.getElementById('retryInterviewBtn');
        if (retryBtn) retryBtn.addEventListener('click', function () { navigate('/interview'); });

        document.getElementById('viewOnboardingRoadmapBtn').addEventListener('click', function () {
            state.roadmapCompany = company.id;
            saveCurrentUser();
            navigate('/roadmap');
        });

        const backBtn = document.getElementById('backToDashboardFromSelectedBtn');
        if (backBtn) backBtn.addEventListener('click', function () { navigate('/profile'); });
    }

    /* ======================================================================
       Page 8: Personalized Learning Roadmap Page
       ====================================================================== */
    function renderRoadmapPage() {
        const companyIds = Object.keys(DATA.companies);
        if (!DATA.companies[state.roadmapCompany]) {
            state.roadmapCompany = companyIds[0];
        }
        const match = computeCompanyMatch(state.roadmapCompany);
        const company = match.company;
        el.roadmapCompanyName.textContent = company.name;

        el.roadmapCompanyTabs.innerHTML = companyIds.map(function (id) {
            const active = id === state.roadmapCompany;
            return (
                '<button type="button" role="tab" aria-selected="' + active + '" class="company-tab ' + (active ? 'active' : '') + '" data-roadmap-tab="' + escapeHtml(id) + '">' +
                    escapeHtml(DATA.companies[id].name) +
                '</button>'
            );
        }).join('');

        const completed = Array.isArray(state.roadmapProgress[company.id]) ? state.roadmapProgress[company.id] : [];
        const pct = Math.round((completed.length / company.roadmap.length) * 100);

        const missingBanner = match.missing.length
            ? '<div class="inline-banner warning" style="margin-bottom:0; margin-top:14px;">' +
                '<i class="fas fa-bullseye" aria-hidden="true"></i>' +
                '<span><strong>Focus on your missing skills:</strong> ' + escapeHtml(match.missing.map(formatSkillLabel).join(', ')) + '</span>' +
              '</div>'
            : '<div class="inline-banner" style="margin-bottom:0; margin-top:14px;">' +
                '<i class="fas fa-circle-check" aria-hidden="true"></i>' +
                '<span>You already match all core skills listed for ' + escapeHtml(company.name) + '. Use this roadmap to deepen mastery and prepare for interviews.</span>' +
              '</div>';

        const stepsHtml = company.roadmap.map(function (step, idx) {
            const isDone = completed.includes(idx);
            const focusSkills = Array.isArray(step.skills) && step.skills.length
                ? '<div class="skill-tags" style="margin-bottom:12px;">' + step.skills.map(function (s) {
                    const isMissing = match.missing.includes(s);
                    return '<span class="skill-tag ' + (isMissing ? 'missing' : 'matched') + '">' +
                        escapeHtml(formatSkillLabel(s)) + (isMissing ? ' (Gap)' : '') +
                    '</span>';
                }).join('') + '</div>'
                : '';

            return (
                '<article class="roadmap-step ' + (isDone ? 'completed' : '') + '">' +
                    '<span class="step-number" aria-hidden="true">' + (isDone ? '<i class="fas fa-check"></i>' : (idx + 1)) + '</span>' +
                    '<div class="step-top-row">' +
                        '<h3 class="step-title">' + escapeHtml(step.title) + '</h3>' +
                        '<button type="button" class="step-toggle-btn" data-toggle-step="' + idx + '" aria-pressed="' + isDone + '">' +
                            '<i class="fas ' + (isDone ? 'fa-circle-check' : 'fa-circle') + '" aria-hidden="true"></i> ' +
                            (isDone ? 'Completed' : 'Mark Complete') +
                        '</button>' +
                    '</div>' +
                    '<span class="step-duration">' + escapeHtml(step.duration) + '</span>' +
                    '<p class="step-description">' + escapeHtml(step.description) + '</p>' +
                    focusSkills +
                '</article>'
            );
        }).join('');

        el.roadmapContent.innerHTML =
            '<div class="roadmap-summary-card">' +
                '<div class="roadmap-summary-header">' +
                    '<div>' +
                        '<strong style="font-size:17px;">Your Preparation Progress</strong>' +
                        '<div style="font-size:13px; color: var(--text-muted);">' + completed.length + ' of ' + company.roadmap.length + ' phases completed (' + pct + '%)</div>' +
                    '</div>' +
                    '<button type="button" class="btn btn-accent btn-sm" id="roadmapStartAssessBtn">' +
                        '<i class="fas fa-play" aria-hidden="true"></i> Take ' + escapeHtml(company.name) + ' Assessment' +
                    '</button>' +
                '</div>' +
                '<div class="progress-track" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Roadmap progress">' +
                    '<div class="progress-fill" style="width:' + pct + '%;"></div>' +
                '</div>' +
                missingBanner +
            '</div>' +
            '<div class="roadmap-steps">' + stepsHtml + '</div>';

        document.getElementById('roadmapStartAssessBtn').addEventListener('click', function () {
            state.currentCompany = company.id;
            saveCurrentUser();
            navigate('/assessment');
        });
    }

    function toggleRoadmapStep(stepIndex) {
        const companyId = state.roadmapCompany;
        if (!companyId || !DATA.companies[companyId]) return;
        if (!Array.isArray(state.roadmapProgress[companyId])) {
            state.roadmapProgress[companyId] = [];
        }
        const arr = state.roadmapProgress[companyId];
        const existingIdx = arr.indexOf(stepIndex);
        if (existingIdx >= 0) {
            arr.splice(existingIdx, 1);
            saveCurrentUser();
        } else {
            arr.push(stepIndex);
            addPoints(15, 'Completed a roadmap phase');
            unlockAchievement('Committed Learner');
        }
        renderRoadmapPage();
        renderDashboard();
    }

    /* ======================================================================
       Authentication Handlers
       ====================================================================== */
    async function handleLoginSubmit(event) {
        event.preventDefault();
        showError(el.loginError, el.loginErrorText, '');

        const username = el.username.value.trim();
        const password = el.password.value;

        if (username.length < 2) {
            showError(el.loginError, el.loginErrorText, 'Please enter a username with at least 2 characters.');
            el.username.focus();
            return;
        }
        if (password.length < 4) {
            showError(el.loginError, el.loginErrorText, 'Please enter a password with at least 4 characters.');
            el.password.focus();
            return;
        }

        const userKey = username.toLowerCase();
        const users = readUsersStore();
        const passwordHash = await hashPassword(password, userKey);

        if (users[userKey]) {
            if (users[userKey].passwordHash && users[userKey].passwordHash !== passwordHash) {
                showError(el.loginError, el.loginErrorText, 'Incorrect password for this local account.');
                el.password.focus();
                return;
            }
            if (!users[userKey].passwordHash) {
                users[userKey].passwordHash = passwordHash;
                writeUsersStore(users);
            }
            hydrateUser(userKey, users[userKey]);
            showToast('Welcome Back!', 'Signed in as ' + state.currentUser + '.', 'info');
        } else {
            users[userKey] = {
                username: username,
                passwordHash: passwordHash,
                skills: [],
                companyInterests: [],
                profileMeta: { fullName: '', education: '', gradYear: '', careerGoal: '' },
                testScores: {},
                interviewScores: {},
                certificates: [],
                roadmapProgress: {},
                points: 5,
                achievements: ['First Step'],
                currentCompany: null,
                roadmapCompany: 'abc'
            };
            writeUsersStore(users);
            hydrateUser(userKey, users[userKey]);
            showToast('Achievement Unlocked!', 'First Step (+5 points) — Welcome to SkillBridge!', 'achievement');
        }

        saveCurrentUser();
        el.password.value = '';

        const dest = state.pendingRoute || '/profile';
        state.pendingRoute = null;
        navigate(dest, { replace: true });
    }

    function handleLogout() {
        openConfirmModal(
            'Log Out',
            'Are you sure you want to log out? Your progress remains saved on this device.',
            'Log Out',
            function () {
                localStorage.removeItem(STORAGE_SESSION_KEY);
                resetRuntimeState();
                navigate('/', { replace: true });
                showToast('Logged Out', 'You have been signed out safely.', 'info');
            }
        );
    }

    function handleClearAllData() {
        openConfirmModal(
            'Clear All Data',
            'This will permanently delete all local SkillBridge profiles, skills, scores, roadmaps, and certificates stored in this browser. Continue?',
            'Delete All Data',
            function () {
                localStorage.removeItem(STORAGE_USERS_KEY);
                localStorage.removeItem(STORAGE_SESSION_KEY);
                localStorage.removeItem(LEGACY_USER_KEY);
                resetRuntimeState();
                navigate('/', { replace: true });
                showToast('Data Cleared', 'All local SkillBridge data has been removed.', 'info');
            }
        );
    }

    /* ======================================================================
       Event Wiring
       ====================================================================== */
    function bindEvents() {
        // Brand logo home click
        el.brandHomeBtn.addEventListener('click', function () {
            navigate(state.currentUser ? '/profile' : '/');
        });

        // Hero buttons
        el.heroGetStartedBtn.addEventListener('click', function () {
            el.username.focus();
            el.username.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        el.heroPreviewBtn.addEventListener('click', function () {
            el.featuresSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        // Password toggle
        el.passwordToggleBtn.addEventListener('click', function () {
            const isHidden = el.password.type === 'password';
            el.password.type = isHidden ? 'text' : 'password';
            el.passwordToggleBtn.setAttribute('aria-pressed', String(isHidden));
            el.passwordToggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
            el.passwordToggleBtn.innerHTML = '<i class="fas ' + (isHidden ? 'fa-eye-slash' : 'fa-eye') + '" aria-hidden="true"></i>';
        });

        // Login form
        el.loginForm.addEventListener('submit', handleLoginSubmit);

        // Mobile nav toggle
        el.mobileMenuBtn.addEventListener('click', function () {
            const isOpen = el.primaryNav.classList.toggle('open');
            el.mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
        });

        // Primary nav clicks
        el.primaryNav.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-route]');
            if (btn) navigate(btn.getAttribute('data-route'));
        });

        // Header points & sidebar achievements
        el.headerPointsBtn.addEventListener('click', openAchievementsModal);
        el.openAchievementsBtn.addEventListener('click', openAchievementsModal);

        // Logout & clear data
        el.logoutBtn.addEventListener('click', handleLogout);
        el.clearDataBtn.addEventListener('click', handleClearAllData);

        // Profile meta auto-save
        [
            [el.fullNameInput, 'fullName'],
            [el.educationInput, 'education'],
            [el.gradYearInput, 'gradYear'],
            [el.careerGoalInput, 'careerGoal']
        ].forEach(function (pair) {
            pair[0].addEventListener('input', function () {
                state.profileMeta[pair[1]] = pair[0].value.trim();
                saveCurrentUser();
                if (pair[1] === 'fullName') {
                    updateHeaderUser();
                    renderLeaderboard();
                }
            });
        });

        // Add skill input & button
        el.addSkillBtn.addEventListener('click', function () {
            addSkill(el.addSkillInput.value);
            el.addSkillInput.value = '';
            el.addSkillInput.focus();
        });
        el.addSkillInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                addSkill(el.addSkillInput.value);
                el.addSkillInput.value = '';
            }
        });

        // Delegated clicks: skills list
        el.skillsList.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-remove-skill]');
            if (btn) removeSkillAt(Number(btn.getAttribute('data-remove-skill')));
        });

        // Delegated clicks: suggested skills
        el.suggestedSkills.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-toggle-skill]');
            if (!btn) return;
            const skill = btn.getAttribute('data-toggle-skill');
            const norm = normalizeSkill(skill);
            const idx = state.userSkills.findIndex(function (s) { return normalizeSkill(s) === norm; });
            if (idx >= 0) {
                removeSkillAt(idx);
            } else {
                addSkill(skill);
            }
        });

        // Delegated clicks: company interests
        el.companyInterests.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-company-id]');
            if (btn) toggleCompanyInterest(btn.getAttribute('data-company-id'));
        });

        // Check Compatibility button
        el.matchCompaniesBtn.addEventListener('click', function () {
            if (!state.userSkills.length) {
                showError(el.profileError, el.profileErrorText, 'Please add at least one technical skill before checking compatibility.');
                el.addSkillInput.focus();
                return;
            }
            if (!state.companyInterests.length) {
                showError(el.profileError, el.profileErrorText, 'Please select at least one target company to compare against your skills.');
                return;
            }
            showError(el.profileError, el.profileErrorText, '');
            if (!state.achievements.includes('Gap Explorer')) {
                addPoints(10, 'Completed compatibility check', true);
                unlockAchievement('Gap Explorer');
            }
            navigate('/compatibility');
        });

        // Compatibility actions
        el.backToProfileBtn.addEventListener('click', function () { navigate('/profile'); });
        el.proceedToAssessmentBtn.addEventListener('click', function () { navigate('/companies'); });
        el.matchingResultsContent.addEventListener('click', function (e) {
            const roadmapBtn = e.target.closest('[data-view-gap-roadmap]');
            if (roadmapBtn) {
                state.roadmapCompany = roadmapBtn.getAttribute('data-view-gap-roadmap');
                saveCurrentUser();
                navigate('/roadmap');
                return;
            }
            const assessBtn = e.target.closest('[data-quick-assess]');
            if (assessBtn) {
                state.currentCompany = assessBtn.getAttribute('data-quick-assess');
                saveCurrentUser();
                navigate('/assessment');
            }
        });

        // Company selection actions
        el.eligibleCompaniesList.addEventListener('click', function (e) {
            const card = e.target.closest('[data-select-company]');
            if (!card) return;
            state.currentCompany = card.getAttribute('data-select-company');
            saveCurrentUser();
            renderCompanySelectionPage();
        });
        el.backToMatchingBtn.addEventListener('click', function () { navigate('/compatibility'); });
        el.openSelectedRoadmapBtn.addEventListener('click', function () {
            if (!state.currentCompany) {
                showError(el.selectionError, el.selectionErrorText, 'Please select a company first.');
                return;
            }
            state.roadmapCompany = state.currentCompany;
            saveCurrentUser();
            navigate('/roadmap');
        });
        el.startAssessmentBtn.addEventListener('click', function () {
            if (!state.currentCompany) {
                showError(el.selectionError, el.selectionErrorText, 'Please select a company to start the assessment.');
                return;
            }
            navigate('/assessment');
        });

        // Assessment option clicks & actions
        el.testQuestions.addEventListener('click', function (e) {
            const opt = e.target.closest('[data-test-q]');
            if (!opt) return;
            const qIdx = Number(opt.getAttribute('data-test-q'));
            const oIdx = Number(opt.getAttribute('data-test-opt'));
            state.testAnswers[qIdx] = oIdx;

            const card = document.getElementById('testQ_' + qIdx);
            if (card) {
                card.classList.remove('unanswered-error');
                card.querySelectorAll('.option').forEach(function (b) {
                    const active = Number(b.getAttribute('data-test-opt')) === oIdx;
                    b.classList.toggle('selected', active);
                    b.setAttribute('aria-pressed', String(active));
                });
            }
            updateTestProgress();
            showError(el.testError, el.testErrorText, '');
        });
        el.cancelTestBtn.addEventListener('click', function () { navigate('/companies'); });
        el.submitTestBtn.addEventListener('click', handleSubmitTest);

        // Interview option clicks & actions
        el.interviewQuestions.addEventListener('click', function (e) {
            const opt = e.target.closest('[data-int-q]');
            if (!opt) return;
            const qIdx = Number(opt.getAttribute('data-int-q'));
            const oIdx = Number(opt.getAttribute('data-int-opt'));
            state.interviewAnswers[qIdx] = oIdx;

            const card = document.getElementById('intQ_' + qIdx);
            if (card) {
                card.classList.remove('unanswered-error');
                card.querySelectorAll('.option').forEach(function (b) {
                    const active = Number(b.getAttribute('data-int-opt')) === oIdx;
                    b.classList.toggle('selected', active);
                    b.setAttribute('aria-pressed', String(active));
                });
            }
            showError(el.interviewError, el.interviewErrorText, '');
        });
        el.backToResultsBtn.addEventListener('click', function () { navigate('/results'); });
        el.submitInterviewBtn.addEventListener('click', handleSubmitInterview);

        // Roadmap tab & milestone clicks
        el.roadmapCompanyTabs.addEventListener('click', function (e) {
            const tab = e.target.closest('[data-roadmap-tab]');
            if (!tab) return;
            state.roadmapCompany = tab.getAttribute('data-roadmap-tab');
            saveCurrentUser();
            renderRoadmapPage();
        });
        el.roadmapContent.addEventListener('click', function (e) {
            const toggle = e.target.closest('[data-toggle-step]');
            if (!toggle) return;
            toggleRoadmapStep(Number(toggle.getAttribute('data-toggle-step')));
        });

        // Sidebar roadmap links & certificate downloads
        el.roadmapList.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-open-roadmap]');
            if (!btn) return;
            state.roadmapCompany = btn.getAttribute('data-open-roadmap');
            saveCurrentUser();
            navigate('/roadmap');
        });
        el.certificates.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-download-cert]');
            if (!btn) return;
            downloadCertificate(Number(btn.getAttribute('data-download-cert')));
        });

        // Modal closing
        document.addEventListener('click', function (e) {
            const closeBtn = e.target.closest('[data-close-modal]');
            if (closeBtn) {
                closeModal(document.getElementById(closeBtn.getAttribute('data-close-modal')));
            }
            if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
                closeModal(e.target);
            }
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                closeModal(el.achievementsModal);
                closeModal(el.confirmModal);
            }
        });
        el.confirmModalProceedBtn.addEventListener('click', function () {
            const cb = state.confirmCallback;
            state.confirmCallback = null;
            closeModal(el.confirmModal);
            if (typeof cb === 'function') cb();
        });

        // Browser back/forward navigation
        if (CAN_USE_HISTORY) {
            window.addEventListener('popstate', function () {
                navigate(getCurrentPath(), { skipHistory: true });
            });
        } else {
            window.addEventListener('hashchange', function () {
                navigate(getCurrentPath(), { skipHistory: true });
            });
        }
    }

    /* ======================================================================
       Bootstrap
       ====================================================================== */
    function initApp() {
        cacheElements();
        migrateLegacyUserIfNeeded();
        bindEvents();

        const sessionKey = localStorage.getItem(STORAGE_SESSION_KEY);
        const users = readUsersStore();
        if (sessionKey && users[sessionKey]) {
            hydrateUser(sessionKey, users[sessionKey]);
        }

        const initialPath = getCurrentPath();
        navigate(initialPath, { replace: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
})();
