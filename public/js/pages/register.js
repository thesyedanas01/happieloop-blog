// ============================================
// Register Page — 2-Column Split Layout (Matches Screenshot)
// ============================================

const RegisterPage = {
  render() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="auth-wrapper">
        <div class="auth-split-card">
          <!-- Left side: Illustration image -->
          <div class="auth-split-card__image-side">
            <img class="auth-split-card__image" src="/images/login.png" alt="HappieLoop Security Illustration">
          </div>

          <!-- Right side: Registration Form -->
          <div class="auth-split-card__form-side">
            <h1 class="auth-title">Get started on HappieLoop</h1>

            <form id="register-form" onsubmit="RegisterPage.handleSubmit(event)">
              <div class="form-group">
                <label class="form-label" for="reg-email">Email address</label>
                <input class="form-input" type="email" id="reg-email" placeholder="Email address" required autocomplete="email">
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-password">Password</label>
                <input class="form-input" type="password" id="reg-password" placeholder="Password" required minlength="6" autocomplete="new-password">
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-username">Username</label>
                <input class="form-input" type="text" id="reg-username" placeholder="Username" required minlength="3" maxlength="30" autocomplete="username">
              </div>

              <button type="submit" class="btn btn--primary btn--full mb-md" id="register-submit">
                Submit
              </button>

              <button type="button" class="btn btn--secondary btn--full" onclick="App.navigate('login')">
                I already have an account
              </button>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  async handleSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('register-submit');
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;

    if (!username || !email || !password) {
      App.toast('Please fill in all fields.', 'error');
      return;
    }

    if (username.length < 3) {
      App.toast('Username must be at least 3 characters.', 'error');
      return;
    }

    if (password.length < 6) {
      App.toast('Password must be at least 6 characters.', 'error');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Submitting...';

    try {
      const data = await API.post('/auth/register', { username, email, password });
      Auth.login(data.token, data.user);
      App.toast('Account created successfully.', 'success');
      App.navigate('home');
    } catch (error) {
      App.toast(error.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Submit';
    }
  }
};
