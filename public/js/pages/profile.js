// ============================================
// Profile Page — Unified Professional Profile & Settings
// ============================================

const ProfilePage = {
  currentTab: 'posts',
  _user: null,
  _posts: [],
  _comments: [],

  async render(username) {
    const main = document.getElementById('main-content');
    main.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    const currentUser = Auth.getUser();
    const targetUsername = username || (currentUser ? currentUser.username : null);

    if (!targetUsername) {
      App.navigate('login');
      return;
    }

    try {
      const data = await API.get(`/users/${targetUsername}`);
      const { user, posts, comments } = data;
      this._user = user;
      this._posts = posts;
      this._comments = comments;

      const isOwnProfile = currentUser && (currentUser._id === user._id || currentUser.username === user.username);
      const initial = (user.name || user.username || '?')[0].toUpperCase();
      const joinDate = new Date(user.created_at).toLocaleDateString('en-US', {
        month: 'long', year: 'numeric'
      });

      const avatarHtml = user.avatar_url
        ? `<img class="profile-header__avatar" src="${this.escapeAttr(user.avatar_url)}" alt="${this.escapeAttr(user.name || user.username)}" onerror="this.outerHTML='<div class=\\'profile-header__avatar\\'>${initial}</div>'">`
        : `<div class="profile-header__avatar">${initial}</div>`;

      main.innerHTML = `
        <div class="container container--narrow animate-fade-in-up">
          <!-- Profile Header Card -->
          <div class="profile-header mb-lg">
            ${avatarHtml}
            <div class="profile-header__info">
              <h1 class="profile-header__username">${this.escapeHtml(user.name || user.username)}</h1>
              <p class="text-muted" style="font-size: 0.9rem; margin-bottom: 6px;">@${this.escapeHtml(user.username)}</p>
              ${user.bio ? `<p class="profile-header__bio" style="font-size: 0.95rem; color: #334155; margin-bottom: 8px;">${this.escapeHtml(user.bio)}</p>` : ''}
              <p class="text-muted" style="font-size: 0.8rem;">Member since ${joinDate} · ${posts.length} post${posts.length !== 1 ? 's' : ''} · ${comments.length} comment${comments.length !== 1 ? 's' : ''}</p>
            </div>
          </div>

          <!-- Professional Tabs -->
          <div class="tabs">
            <button class="tab ${this.currentTab === 'posts' ? 'tab--active' : ''}" id="tab-posts" onclick="ProfilePage.switchTab('posts')">
              Posts (${posts.length})
            </button>
            <button class="tab ${this.currentTab === 'comments' ? 'tab--active' : ''}" id="tab-comments" onclick="ProfilePage.switchTab('comments')">
              Comments (${comments.length})
            </button>
            ${isOwnProfile ? `
              <button class="tab ${this.currentTab === 'settings' ? 'tab--active' : ''}" id="tab-settings" onclick="ProfilePage.switchTab('settings')">
                Account & Security
              </button>
            ` : ''}
          </div>

          <!-- Tab Content Outlet -->
          <div id="tab-content">
            ${this.renderActiveTab(isOwnProfile)}
          </div>
        </div>
      `;
    } catch (error) {
      main.innerHTML = `
        <div class="container">
          <div class="empty-state">
            <div class="empty-state__text">${error.message}</div>
            <button class="btn btn--primary" onclick="App.navigate('home')">Back to Home</button>
          </div>
        </div>
      `;
    }
  },

  switchTab(tab) {
    this.currentTab = tab;
    const currentUser = Auth.getUser();
    const isOwnProfile = currentUser && this._user && (currentUser._id === this._user._id || currentUser.username === this._user.username);

    // Update tab styles
    document.getElementById('tab-posts')?.classList.toggle('tab--active', tab === 'posts');
    document.getElementById('tab-comments')?.classList.toggle('tab--active', tab === 'comments');
    document.getElementById('tab-settings')?.classList.toggle('tab--active', tab === 'settings');

    const content = document.getElementById('tab-content');
    if (content) {
      content.innerHTML = this.renderActiveTab(isOwnProfile);
    }
  },

  renderActiveTab(isOwnProfile) {
    if (this.currentTab === 'posts') {
      return this.renderPostsTab(this._posts || []);
    } else if (this.currentTab === 'comments') {
      return this.renderCommentsTab(this._comments || []);
    } else if (this.currentTab === 'settings' && isOwnProfile) {
      return this.renderSettingsTab();
    }
    return this.renderPostsTab(this._posts || []);
  },

  renderPostsTab(posts) {
    if (posts.length === 0) {
      return `
        <div class="card card--no-hover empty-state" style="background: #ffffff;">
          <div class="empty-state__text" style="font-size: 1.05rem; color: #475569;">No posts published yet</div>
        </div>
      `;
    }

    return posts.map((post, i) => {
      const date = new Date(post.created_at).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
      });
      return `
        <div class="card" style="margin-bottom: var(--space-md); cursor: pointer; background: #ffffff;" onclick="App.navigate('post/${post.slug}')">
          <h3 class="heading-4" style="margin-bottom: var(--space-xs); color: #0f172a;">${this.escapeHtml(post.title)}</h3>
          <p class="text-secondary" style="font-size: 0.9rem; margin-bottom: var(--space-sm);">${this.escapeHtml(post.excerpt || '')}</p>
          <span class="text-muted" style="font-size: 0.75rem;">${date}</span>
        </div>
      `;
    }).join('');
  },

  renderCommentsTab(comments) {
    if (comments.length === 0) {
      return `
        <div class="card card--no-hover empty-state" style="background: #ffffff;">
          <div class="empty-state__text" style="font-size: 1.05rem; color: #475569;">No comments posted yet</div>
        </div>
      `;
    }

    return comments.map((comment, i) => {
      const date = new Date(comment.created_at).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
      });
      const postTitle = comment.post ? comment.post.title : 'Unknown post';
      const postSlug = comment.post ? comment.post.slug : '';

      return `
        <div class="card card--no-hover" style="margin-bottom: var(--space-md); background: #ffffff;">
          <p class="text-secondary" style="font-size: 0.925rem; margin-bottom: var(--space-sm); color: #1e293b;">${this.escapeHtml(comment.content)}</p>
          <div class="flex items-center gap-sm">
            <span class="text-muted" style="font-size: 0.75rem;">on</span>
            ${postSlug
              ? `<a href="#" onclick="App.navigate('post/${postSlug}'); return false;" style="font-size: 0.75rem; font-weight: 600; color: var(--accent-blue);">${this.escapeHtml(postTitle)}</a>`
              : `<span class="text-muted" style="font-size: 0.75rem;">${this.escapeHtml(postTitle)}</span>`
            }
            <span class="text-muted" style="font-size: 0.75rem;">· ${date}</span>
          </div>
        </div>
      `;
    }).join('');
  },

  renderSettingsTab() {
    const user = this._user || {};
    const currentUser = Auth.getUser() || {};
    const email = currentUser.email || user.email || '';

    return `
      <!-- Personal Info Section -->
      <div class="card card--no-hover mb-xl" style="background: #ffffff;">
        <h3 class="heading-4 mb-lg" style="color: #0f172a;">Personal Information</h3>
        <form onsubmit="ProfilePage.handleSaveProfile(event)">
          <div class="form-group">
            <label class="form-label" for="prof-name">Full Name</label>
            <input class="form-input" type="text" id="prof-name" placeholder="e.g. John Doe" value="${this.escapeAttr(user.name || '')}" maxlength="50">
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-username">Username</label>
            <input class="form-input" type="text" id="prof-username" value="${this.escapeAttr(user.username || '')}" required minlength="3" maxlength="30">
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-email">Email Address <span class="text-muted">(Private)</span></label>
            <input class="form-input" type="email" id="prof-email" value="${this.escapeAttr(email)}" disabled style="background: #f8fafc; cursor: not-allowed;">
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-bio">Bio / About Me</label>
            <textarea class="form-input" id="prof-bio" placeholder="Tell the community about yourself..." rows="3" maxlength="500">${this.escapeHtml(user.bio || '')}</textarea>
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-avatar">Avatar Image URL <span class="text-muted">(optional)</span></label>
            <input class="form-input" type="url" id="prof-avatar" placeholder="https://example.com/avatar.jpg" value="${this.escapeAttr(user.avatar_url || '')}">
          </div>

          <button type="submit" class="btn btn--primary" id="btn-save-profile">
            Save Profile Changes
          </button>
        </form>
      </div>

      <!-- Password & Security Section -->
      <div class="card card--no-hover mb-xl" style="background: #ffffff;">
        <h3 class="heading-4 mb-lg" style="color: #0f172a;">Password & Security</h3>
        <form onsubmit="ProfilePage.handleSavePassword(event)">
          <div class="form-group">
            <label class="form-label" for="prof-curr-pass">Current Password</label>
            <input class="form-input" type="password" id="prof-curr-pass" placeholder="Enter current password" required autocomplete="current-password">
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-new-pass">New Password</label>
            <input class="form-input" type="password" id="prof-new-pass" placeholder="Enter new password (min 6 characters)" required minlength="6" autocomplete="new-password">
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-conf-pass">Confirm New Password</label>
            <input class="form-input" type="password" id="prof-conf-pass" placeholder="Re-enter new password" required minlength="6" autocomplete="new-password">
          </div>

          <button type="submit" class="btn btn--primary" id="btn-save-password">
            Update Password
          </button>
        </form>
      </div>
    `;
  },

  async handleSaveProfile(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-save-profile');
    const name = document.getElementById('prof-name').value.trim();
    const username = document.getElementById('prof-username').value.trim();
    const bio = document.getElementById('prof-bio').value.trim();
    const avatar_url = document.getElementById('prof-avatar').value.trim();

    if (!username) {
      App.toast('Username is required.', 'error');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Saving...';

    try {
      const data = await API.put('/users/profile', { name, username, bio, avatar_url });
      Auth.updateUser(data.user);
      App.toast('Profile updated successfully.', 'success');
      this.render(data.user.username);
    } catch (error) {
      App.toast(error.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Save Profile Changes';
    }
  },

  async handleSavePassword(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-save-password');
    const currentPassword = document.getElementById('prof-curr-pass').value;
    const newPassword = document.getElementById('prof-new-pass').value;
    const confirmPassword = document.getElementById('prof-conf-pass').value;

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
      App.toast('Password updated successfully.', 'success');
      document.getElementById('prof-curr-pass').value = '';
      document.getElementById('prof-new-pass').value = '';
      document.getElementById('prof-conf-pass').value = '';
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
