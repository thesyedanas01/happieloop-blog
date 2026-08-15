// ============================================
// Auth Module — Token & user state management
// ============================================

const Auth = {
  TOKEN_KEY: 'blog_auth_token',
  USER_KEY: 'blog_auth_user',

  // Save auth data
  login(token, user) {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event('authChange'));
  },

  // Clear auth data
  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    window.dispatchEvent(new Event('authChange'));
  },

  // Get stored token
  getToken() {
    return localStorage.getItem(this.TOKEN_KEY);
  },

  // Get stored user
  getUser() {
    const data = localStorage.getItem(this.USER_KEY);
    try {
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  // Check if logged in
  isLoggedIn() {
    return !!this.getToken();
  },

  // Update stored user data
  updateUser(user) {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event('authChange'));
  },

  // Verify token is still valid with server
  async verify() {
    if (!this.getToken()) return false;
    try {
      const data = await API.get('/auth/me');
      this.updateUser(data.user);
      return true;
    } catch {
      this.logout();
      return false;
    }
  }
};
