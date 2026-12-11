document.addEventListener('DOMContentLoaded', () => {
    // Elements Initialization
    const splash = document.querySelector('#splash');
    const authScreen = document.querySelector('#auth-screen');
    const toast = document.querySelector('#toast');
    const sidebar = document.querySelector('.sidebar');

    // Default Stats Structure for New Users
    const defaultStats = {
        completed: 0,
        hours: 0,
        achievements: 0,
        friends: 0
    };

    // 1. Dynamic Profile & Stats UI Updater Function
    function updateProfileUI() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser')) || {
            username: 'Guest',
            location: 'Tokyo, JP',
            joinedYear: new Date().getFullYear(),
            stats: defaultStats
        };

        // Ensure user object has stats defined
        if (!currentUser.stats) {
            currentUser.stats = defaultStats;
        }

        const name = currentUser.username || currentUser.email.split('@')[0];
        const initials = name.substring(0, 2).toUpperCase();
        const location = currentUser.location || 'Tokyo, JP';
        const joinedYear = currentUser.joinedYear || new Date().getFullYear();

        // Topbar & Sidebar Header Updates
        const topbarName = document.querySelector('.user-chip span:nth-child(2)');
        const topbarAvatar = document.querySelector('.user-chip .avatar');
        if (topbarName) topbarName.textContent = name;
        if (topbarAvatar) topbarAvatar.textContent = initials;

        const sidebarName = document.querySelector('.profile-mini strong');
        const sidebarAvatar = document.querySelector('.profile-mini .avatar');
        if (sidebarName) sidebarName.textContent = name;
        if (sidebarAvatar) sidebarAvatar.textContent = initials;

        // Profile View Information Updates
        const profileHeaderAvatar = document.querySelector('.profile-avatar, .profile-card .avatar');
        const profileHeaderName = document.querySelector('.profile-header h1, .profile-info h2');
        const profileMeta = document.querySelector('.profile-meta, .profile-info p');

        if (profileHeaderAvatar) profileHeaderAvatar.textContent = initials;
        if (profileHeaderName) profileHeaderName.textContent = name;
        if (profileMeta) profileMeta.textContent = `Watching since ${joinedYear} · ${location}`;

        // REAL-TIME STATS UPDATE ON PROFILE
        const completedEl = document.querySelector('#stat-completed');
        const hoursEl = document.querySelector('#stat-hours');
        const achievementsEl = document.querySelector('#stat-achievements');
        const friendsEl = document.querySelector('#stat-friends');

        if (completedEl) completedEl.textContent = currentUser.stats.completed;
        if (hoursEl) hoursEl.textContent = currentUser.stats.hours;
        if (achievementsEl) achievementsEl.textContent = currentUser.stats.achievements;
        if (friendsEl) friendsEl.textContent = currentUser.stats.friends;
    }

    // 2. Edit Profile Setup
    function setupEditProfile() {
        document.addEventListener('click', (e) => {
            if (e.target && e.target.textContent.trim().toLowerCase() === 'edit profile') {
                e.preventDefault();
                const currentUser = JSON.parse(localStorage.getItem('currentUser')) || {};

                const newName = prompt('Enter new username:', currentUser.username || '');
                if (newName === null) return;

                const newLocation = prompt('Enter your location:', currentUser.location || 'Tokyo, JP');
                if (newLocation === null) return;

                currentUser.username = newName.trim() || currentUser.username;
                currentUser.location = newLocation.trim() || 'Tokyo, JP';

                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                updateProfileUI();
                showToast('Profile updated successfully!');
            }
        });
    }

    // Initialize UI on load
    updateProfileUI();
    setupEditProfile();

    // Splash Screen & Auth Setup
    setTimeout(() => {
        if (splash) splash.classList.add('done');
        if (authScreen) authScreen.classList.add('visible');
    }, 3000);

    // Auth Tab Switcher
    document.querySelectorAll('[data-auth-tab]').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('[data-auth-tab]').forEach(item => item.classList.toggle('active', item === tab));
            document.querySelectorAll('.auth-panel').forEach(panel => panel.classList.toggle('active', panel.id === `auth-${tab.dataset.authTab}`));
        });
    });

    // 3. Signup Handler (Sets 0 stats initially)
    const signupForm = document.querySelector('#signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const username = signupForm.querySelector('input[type="text"]').value.trim();
            const email = signupForm.querySelector('input[type="email"]').value.trim().toLowerCase();
            const password = signupForm.querySelector('input[type="password"]').value;

            if (!email || !password || !username) {
                showToast('Please fill all required fields');
                return;
            }

            const users = JSON.parse(localStorage.getItem('afterdark_users') || '[]');
            const userExists = users.some(u => u.email === email);
            if (userExists) {
                showToast('Email already registered! Try logging in.');
                return;
            }

            // Create account with 0 stats
            const newUser = {
                username,
                email,
                password,
                location: 'Tokyo, JP',
                joinedYear: new Date().getFullYear(),
                stats: { completed: 0, hours: 0, achievements: 0, friends: 0 }
            };

            users.push(newUser);
            localStorage.setItem('afterdark_users', JSON.stringify(users));

            localStorage.setItem('currentUser', JSON.stringify(newUser));
            updateProfileUI();
            if (authScreen) authScreen.classList.remove('visible');
            showToast(`Welcome, ${username}! Account created.`);
        });
    }

    // 4. Login Handler
    const loginForm = document.querySelector('#login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const email = loginForm.querySelector('input[type="email"]').value.trim().toLowerCase();
            const password = loginForm.querySelector('input[type="password"]').value;

            const users = JSON.parse(localStorage.getItem('afterdark_users') || '[]');
            const matchedUser = users.find(u => u.email === email && u.password === password);

            if (matchedUser) {
                if (!matchedUser.stats) matchedUser.stats = { completed: 0, hours: 0, achievements: 0, friends: 0 };
                localStorage.setItem('currentUser', JSON.stringify(matchedUser));
                updateProfileUI();
                if (authScreen) authScreen.classList.remove('visible');
                showToast(`Welcome back, ${matchedUser.username || 'User'}!`);
            } else {
                showToast('Invalid Gmail/Email or Password!');
            }
        });
    }

    // Guest Login
    document.querySelectorAll('.guest-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            if (authScreen) authScreen.classList.remove('visible');
            showToast('Exploring as guest');
        });
    });

    // Navigation System (SPA Routing)
    function showView(viewName) {
        const libraryViews = ['favorites', 'downloads'];
        const targetName = libraryViews.includes(viewName) ? 'history' : viewName;
        const target = document.querySelector(`#view-${targetName}`) || document.querySelector('#view-home');
        
        document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
        if (target) target.classList.add('active');
        
        document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.view === viewName));
        if (sidebar) sidebar.classList.remove('open');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.querySelectorAll('[data-view]').forEach(element => {
        element.addEventListener('click', event => {
            event.preventDefault();
            showView(element.dataset.view);
        });
    });

    // Mobile Navigation Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu');
    if (mobileMenuBtn && sidebar) {
        mobileMenuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
    }

    // 5. Watch Activity Tracker (Increments Watch Time Dynamic)
    document.querySelectorAll('[data-watch]').forEach(button => {
        button.addEventListener('click', () => {
            showView('anime');
            showToast(`Opening ${button.dataset.watch}`);

            // Automatically increase watch time by 1 hour when watching
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (currentUser) {
                if (!currentUser.stats) currentUser.stats = { completed: 0, hours: 0, achievements: 0, friends: 0 };
                currentUser.stats.hours += 1; // Increment watch time
                
                // Unlock first achievement after 1 hour
                if (currentUser.stats.hours >= 1 && currentUser.stats.achievements === 0) {
                    currentUser.stats.achievements = 1;
                }

                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                updateProfileUI();
            }
        });
    });

    document.querySelectorAll('[data-favorite]').forEach(button => {
        button.addEventListener('click', () => showToast('Added to your list'));
    });

    document.querySelectorAll('.play-circle, .play-float, .play-main, .track .icon-btn').forEach(button => {
        button.addEventListener('click', () => {
            const mainPlayBtn = document.querySelector('.play-main');
            if (mainPlayBtn) mainPlayBtn.textContent = '❚❚';
            showToast('Now playing');
        });
    });

    document.querySelectorAll('.filter').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.filter').forEach(filter => filter.classList.remove('active'));
            button.classList.add('active');
            showToast(`${button.textContent} collection selected`);
        });
    });

    // Toast Notification System
    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(window.toastTimer);
        window.toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }

    // Global Search & Shortcuts
    function search(value) {
        const query = value.trim().toLowerCase();
        if (!query) return;
        
        showView('anime');
        const cards = document.querySelectorAll('#view-anime .anime-card');
        let matches = 0;
        
        cards.forEach(card => {
            const matchesQuery = card.textContent.toLowerCase().includes(query);
            card.style.display = matchesQuery ? '' : 'none';
            if (matchesQuery) matches += 1;
        });
        
        showToast(matches ? `${matches} result${matches === 1 ? '' : 's'} for “${value}”` : 'No matches yet - try another search');
    }

    const globalSearch = document.querySelector('#global-search');
    const pageSearch = document.querySelector('#page-search');

    if (globalSearch) {
        globalSearch.addEventListener('keydown', event => {
            if (event.key === 'Enter') search(event.target.value);
        });
    }

    if (pageSearch) {
        pageSearch.addEventListener('keydown', event => {
            if (event.key === 'Enter') search(event.target.value);
        });
    }

    document.addEventListener('keydown', event => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            if (globalSearch) globalSearch.focus();
        }
    });
});