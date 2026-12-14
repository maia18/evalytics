const form = document.querySelector('#auth-form');
const signupFields = document.querySelector('#signup-fields');
const loginEmail = document.querySelector('#email-login');
const confirmField = document.querySelector('#confirm-password-field');
const termsField = document.querySelector('#terms-field');
const loginOptions = document.querySelector('#login-options');
const title = document.querySelector('#auth-title');
const submit = document.querySelector('#submit-button');
const message = document.querySelector('#auth-message');
const switchCopy = document.querySelector('#switch-copy');
const switchMode = document.querySelector('#switch-mode');
let isSignup = location.pathname === '/cadastro';
let apiKey = '';

async function loadConfig() {
  const response = await fetch('/api/firebase-config', { cache: 'no-store' });
  if (!response.ok) throw new Error('Não foi possível carregar a configuração de autenticação.');
  const config = await response.json();
  apiKey = config.apiKey;
  if (!apiKey) throw new Error('A chave de autenticação não está configurada.');
}

function renderMode() {
  signupFields.hidden = !isSignup;
  document.querySelector('#login-email-field').hidden = isSignup;
  confirmField.hidden = !isSignup;
  termsField.hidden = !isSignup;
  loginOptions.hidden = isSignup;
  document.querySelector('.auth-divider').hidden = false;
  document.querySelector('.social-options').hidden = false;
  document.querySelector('.auth-divider span').textContent = isSignup ? 'ou cadastre-se com' : 'ou continue com';
  document.querySelector('.google-mark').nextSibling.textContent = ' Google';
  document.querySelector('.microsoft-mark').nextSibling.textContent = ' Microsoft';
  document.querySelector('#forgot-password').hidden = isSignup;
  document.querySelector('#password-confirm').required = isSignup;
  document.querySelector('#terms').required = isSignup;
  document.querySelector('#password').autocomplete = isSignup ? 'new-password' : 'current-password';
  title.textContent = isSignup ? 'Bem-vindo' : 'Bem-vindo';
  document.querySelector('.auth-subtitle').textContent = isSignup ? 'Crie sua conta preenchendo os dados abaixo' : 'Entre na sua conta para continuar';
  submit.textContent = isSignup ? 'Criar conta' : 'Entrar';
  switchCopy.textContent = isSignup ? 'Já possui uma conta?' : 'Ainda não possui uma conta?';
  switchMode.textContent = isSignup ? 'Fazer login' : 'Cadastre-se';
  history.replaceState({}, '', isSignup ? '/cadastro' : '/login');
}

function showMessage(text, kind = 'error') {
  message.textContent = text;
  message.className = `auth-message ${kind}`;
  message.hidden = false;
}

function firebaseError(code) {
  const errors = {
    INVALID_LOGIN_CREDENTIALS: 'E-mail ou senha incorretos.',
    INVALID_PASSWORD: 'E-mail ou senha incorretos.',
    EMAIL_NOT_FOUND: 'E-mail ou senha incorretos.',
    EMAIL_EXISTS: 'Este e-mail já está cadastrado.',
    WEAK_PASSWORD: 'A senha deve ter pelo menos 6 caracteres.',
    USER_DISABLED: 'Esta conta foi desativada.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Muitas tentativas. Tente novamente mais tarde.',
  };
  return errors[code] || 'Não foi possível concluir a solicitação. Confira os dados e tente novamente.';
}

async function firebaseRequest(method, body) {
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/${method}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(firebaseError(data.error?.message));
  return data;
}

async function handleSubmit(event) {
  event.preventDefault();
  message.hidden = true;
  const email = (isSignup ? document.querySelector('#email') : loginEmail).value.trim();
  const password = document.querySelector('#password').value;
  const displayName = document.querySelector('#name').value.trim();
  if (isSignup && (!displayName || !document.querySelector('#company').value.trim() || !document.querySelector('#sector').value || !document.querySelector('#cnpj').value.trim() || !document.querySelector('#phone').value.trim())) return showMessage('Preencha os dados da instituição e do responsável.');
  if (isSignup && password !== document.querySelector('#password-confirm').value) return showMessage('As senhas não coincidem.');
  if (isSignup && !document.querySelector('#terms').checked) return showMessage('Aceite os termos para criar a conta.');
  if (!email || !password) return showMessage('Informe o e-mail e a senha.');
  submit.disabled = true;
  submit.textContent = isSignup ? 'Criando conta…' : 'Entrando…';
  try {
    if (!apiKey) await loadConfig();
    let data = await firebaseRequest(isSignup ? 'accounts:signUp' : 'accounts:signInWithPassword', {
      email, password, returnSecureToken: true,
    });
    if (isSignup) {
      try {
        data = await firebaseRequest('accounts:update', {
          idToken: data.idToken, displayName, returnSecureToken: true,
        });
      } catch {
        // A conta já foi criada; uma falha ao salvar o nome não invalida a sessão.
      }
    }
    const session = { idToken: data.idToken, refreshToken: data.refreshToken, email: data.email, displayName: data.displayName || displayName, expiresAt: Date.now() + Number(data.expiresIn || 3600) * 1000 };
    const storage = document.querySelector('#remember').checked ? localStorage : sessionStorage;
    storage.setItem('evalytics.session', JSON.stringify(session));
    message.hidden = true;
  } catch (error) {
    showMessage(error.message || 'Falha de conexão. Verifique sua internet e tente novamente.');
  } finally {
    submit.disabled = false;
    submit.textContent = isSignup ? 'Criar conta' : 'Entrar';
  }
}

async function resetPassword() {
  message.hidden = true;
  const email = loginEmail.value.trim();
  if (!email) return showMessage('Informe seu e-mail para receber o link de redefinição.');
  try {
    if (!apiKey) await loadConfig();
    await firebaseRequest('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email });
    showMessage('Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.', 'success');
  } catch (error) { showMessage(error.message); }
}

switchMode.addEventListener('click', () => { isSignup = !isSignup; renderMode(); message.hidden = true; });
document.querySelector('#forgot-password')?.addEventListener('click', resetPassword);
form.addEventListener('submit', handleSubmit);
document.querySelector('#year').textContent = String(new Date().getFullYear());
renderMode();
loadConfig().catch((error) => showMessage(error.message));

document.querySelector('#toggle-password')?.addEventListener('click', (event) => { const field = document.querySelector('#password'); const visible = field.type === 'password'; field.type = visible ? 'text' : 'password'; event.currentTarget.classList.toggle('is-visible', visible); event.currentTarget.setAttribute('aria-label', visible ? 'Ocultar senha' : 'Mostrar senha'); });
