// ============================================
// Login Page — 2-Column Split Layout (Matches Screenshot)
// ============================================

const LoginPage = {
  render() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="auth-wrapper">
        <div class="auth-split-card">
          <!-- Left side: Illustration image -->
          <div class="auth-split-card__image-side">
            <img class="auth-split-card__image" src="/images/login.png" alt="HappieLoop Security Illustration">
          </div>

          <!-- Right side: Login Form -->
          <div class="auth-split-card__form-side">
            <h1 class="auth-title">Log into HappieLoop</h1>

            <form id="login-form" onsubmit="LoginPage.handleSubmit(event)">
              <div class="form-group">
                <label class="form-label" for="login-email">Username or email</label>
                <input class="form-input" type="text" id="login-email" placeholder="Username or email" required autocomplete="username">
              </div>

              <div class="form-group">
                <label class="form-label" for="login-password">Password</label>
                <input class="form-input" type="password" id="login-password" placeholder="Password" required autocomplete="current-password">
              </div>

              <button type="submit" class="btn btn--primary btn--full mb-md" id="login-submit">
                Log In
              </button>

              <button type="button" class="btn btn--secondary btn--full" onclick="App.navigate('register')">
                Create new account
              </button>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  async handleSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('login-submit');
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
      App.toast('Please fill in all fields.', 'error');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Logging in...';

    try {
      const data = await API.post('/auth/login', { email, password });
      Auth.login(data.token, data.user);
      App.toast('Welcome back!', 'success');
      App.navigate('home');
    } catch (error) {
      App.toast(error.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Log In';
    }
  }
};
