const AUTH_KEY = 'afterdark.session';

function startSession(mode, details = {}) {
  localStorage.setItem(AUTH_KEY, JSON.stringify({ mode, ...details, startedAt: new Date().toISOString() }));
  window.location.href = 'index.html';
}

document.querySelector('[data-auth-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form));
  startSession(form.dataset.authForm, { email: values.email, username: values.username || 'akira.k' });
});

document.querySelector('[data-guest]')?.addEventListener('click', () => startSession('guest', { username: 'guest' }));
