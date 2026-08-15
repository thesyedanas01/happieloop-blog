// ============================================
// Account Page — Private Profile & Security Settings
// ============================================

const AccountPage = {
  async render() {
    const main = document.getElementById('main-content');

    if (!Auth.isLoggedIn()) {
      App.toast('Please sign in to view account settings.', 'error');
      App.navigate('login');
      return;
    }

    main.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    try {
      const data = await API.get('/users/me/account');
      const user = data.user;
      const stats = data.stats || { postsCount: 0, commentsCount: 0 };
      const initial = (user.name || user.username || '?')[0].toUpperCase();
      const joinDate = new Date(user.created_at).toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric'
      });

      main.innerHTML = `
        <div class="container container--narrow animate-fade-in-up">
          <div class="flex items-center justify-between mb-xl">
            <div>
              <h1 class="heading-2" style="color: #0f172a; margin-bottom: 4px;">My Account & Settings</h1>
              <p class="text-secondary" style="font-size: 0.95rem;">Manage your private profile information, credentials, and settings.</p>
            </div>
            <button class="btn btn--secondary btn--sm" onclick="App.navigate('profile/${user.username}')">
              👁️ View Public Profile
            </button>
          </div>

          <!-- Account Overview Banner -->
          <div class="card card--no-hover mb-xl" style="background: #ffffff; display: flex; align-items: center; gap: var(--space-lg); border-radius: var(--radius-lg);">
            <div class="profile-header__avatar" style="width: 64px; height: 64px; font-size: 1.5rem;">${initial}</div>
            <div style="flex: 1;">
              <h2 style="font-size: 1.25rem; font-weight: 700; color: #0f172a;">${this.escapeHtml(user.name || user.username)}</h2>
              <p class="text-secondary" style="font-size: 0.875rem;">@${this.escapeHtml(user.username)} · ✉️ ${this.escapeHtml(user.email)}</p>
              <p class="text-muted" style="font-size: 0.75rem; margin-top: 4px;">Member since ${joinDate} · 📝 ${stats.postsCount} posts · 💬 ${stats.commentsCount} comments</p>
            </div>
          </div>

          <!-- Section 1: Edit Profile Details -->
          <div class="card card--no-hover mb-xl" style="background: #ffffff;">
            <h3 class="heading-4 mb-lg" style="color: #0f172a; display: flex; align-items: center; gap: 8px;">
              👤 Personal Information
            </h3>
            <form onsubmit="AccountPage.handleUpdateProfile(event)">
              <div class="form-group">
                <label class="form-label" for="acc-name">Full Name</label>
                <input class="form-input" type="text" id="acc-name" placeholder="e.g. John Doe" value="${this.escapeAttr(user.name || '')}" maxlength="50">
              </div>

              <div class="form-group">
                <label class="form-label" for="acc-username">Username</label>
                <input class="form-input" type="text" id="acc-username" value="${this.escapeAttr(user.username)}" required minlength="3" maxlength="30">
                <p class="form-hint">Used in your public profile URL: /profile/${this.escapeHtml(user.username)}</p>
              </div>

              <div class="form-group">
                <label class="form-label" for="acc-email">Email Address <span class="text-muted">(Private)</span></label>
                <input class="form-input" type="email" id="acc-email" value="${this.escapeAttr(user.email)}" disabled style="background: #f1f5f9; cursor: not-allowed;">
              </div>

              <div class="form-group">
                <label class="form-label" for="acc-bio">Bio / About Me</label>
                <textarea class="form-input" id="acc-bio" placeholder="Tell readers a bit about yourself..." rows="3" maxlength="500">${this.escapeHtml(user.bio || '')}</textarea>
              </div>

              <div class="form-group">
                <label class="form-label" for="acc-avatar">Avatar Image URL <span class="text-muted">(optional)</span></label>
                <input class="form-input" type="url" id="acc-avatar" placeholder="https://example.com/avatar.jpg" value="${this.escapeAttr(user.avatar_url || '')}">
              </div>

              <button type="submit" class="btn btn--primary" id="btn-save-profile">
                Save Profile Changes
              </button>
            </form>
          </div>

          <!-- Section 2: Security & Password -->
          <div class="card card--no-hover mb-xl" style="background: #ffffff;">
            <h3 class="heading-4 mb-lg" style="color: #0f172a; display: flex; align-items: center; gap: 8px;">
              🔒 Security & Password
            </h3>
            <form onsubmit="AccountPage.handleUpdatePassword(event)">
              <div class="form-group">
                <label class="form-label" for="acc-curr-password">Current Password</label>
                <input class="form-input" type="password" id="acc-curr-password" placeholder="Enter your current password" required autocomplete="current-password">
              </div>

              <div class="form-group">
                <label class="form-label" for="acc-new-password">New Password</label>
                <input class="form-input" type="password" id="acc-new-password" placeholder="Enter new password (min 6 characters)" required minlength="6" autocomplete="new-password">
              </div>

              <div class="form-group">
                <label class="form-label" for="acc-confirm-password">Confirm New Password</label>
                <input class="form-input" type="password" id="acc-confirm-password" placeholder="Re-enter new password" required minlength="6" autocomplete="new-password">
              </div>

              <button type="submit" class="btn btn--primary" id="btn-save-password">
                Update Password
              </button>
            </form>
          </div>
        </div>
      `;
    } catch (error) {
      main.innerHTML = `
        <div class="container">
          <div class="empty-state">
            <div class="empty-state__icon">⚠️</div>
            <div class="empty-state__text">${error.message}</div>
            <button class="btn btn--primary" onclick="App.navigate('home')">Back to Home</button>
          </div>
        </div>
      `;
    }
  },

  async handleUpdateProfile(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-save-profile');
    const name = document.getElementById('acc-name').value.trim();
    const username = document.getElementById('acc-username').value.trim();
    const bio = document.getElementById('acc-bio').value.trim();
    const avatar_url = document.getElementById('acc-avatar').value.trim();

    if (!username) {
      App.toast('Username cannot be empty.', 'error');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Saving...';

    try {
      const data = await API.put('/users/profile', { name, username, bio, avatar_url });
      Auth.updateUser(data.user);
      App.toast('Profile details updated successfully! ✨', 'success');
      // Refresh account page
      this.render();
    } catch (error) {
      App.toast(error.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Save Profile Changes';
    }
  },

  async handleUpdatePassword(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-save-password');
    const currentPassword = document.getElementById('acc-curr-password').value;
    const newPassword = document.getElementById('acc-new-password').value;
    const confirmPassword = document.getElementById('acc-confirm-password').value;

    if (!currentPassword || !newPassword) {
      App.toast('Please fill in all password fields.', 'error');
      return;
    }

    if (newPassword.length < 6) {
      App.toast('New password must be at least 6 characters.', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      App.toast('New passwords do not match.', 'error');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Updating...';

    try {
      const data = await API.put('/users/password', { currentPassword, newPassword });
      App.toast(data.message || 'Password updated! 🔒', 'success');
      // Reset password fields
      document.getElementById('acc-curr-password').value = '';
      document.getElementById('acc-new-password').value = '';
      document.getElementById('acc-confirm-password').value = '';
      btn.disabled = false;
      btn.textContent = 'Update Password';
    } catch (error) {
      App.toast(error.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Update Password';
    }
  },

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  },

  escapeAttr(str) {
    return (str || '').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
};
