(() => {
  const form = document.getElementById('login-form');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const feedback = document.getElementById('login-feedback');
  const submit = document.getElementById('login-submit');
  const togglePassword = document.getElementById('toggle-password');

  function clearAutofill() {
    if (document.activeElement === email || document.activeElement === password) return;
    email.value = '';
    password.value = '';
    password.type = 'password';
    togglePassword.textContent = 'MOSTRAR';
  }

  window.addEventListener('pageshow', clearAutofill);
  requestAnimationFrame(clearAutofill);
  setTimeout(clearAutofill, 250);

  fetch('/api/session', { cache: 'no-store' }).then(async (response) => {
    if (!response.ok) return;
    const { user } = await response.json();
    location.replace(user.role === 'seguradora' ? '/seguradora.html' : '/frota.html');
  }).catch(() => {});

  togglePassword.addEventListener('click', (event) => {
    const visible = password.type === 'text';
    password.type = visible ? 'password' : 'text';
    event.currentTarget.textContent = visible ? 'MOSTRAR' : 'OCULTAR';
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    feedback.textContent = '';
    submit.disabled = true;
    submit.firstChild.textContent = 'AUTENTICANDO ';
    try {
      const body = JSON.stringify({ email: email.value, password: password.value });
      password.value = '';
      password.type = 'password';
      document.getElementById('toggle-password').textContent = 'MOSTRAR';
      const response = await fetch('/api/login', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body });
      const result = await response.json();
      if (!response.ok) {
        const error = new Error(result.error || 'Não foi possível entrar');
        error.status = response.status;
        throw error;
      }
      location.assign(result.redirect);
    } catch (error) {
      feedback.textContent = error.message;
      feedback.dataset.status = error.status === 429 ? 'blocked' : 'error';
      submit.disabled = false;
      submit.firstChild.textContent = 'ACESSAR PLATAFORMA ';
    }
  });
})();
