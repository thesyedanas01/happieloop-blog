// ============================================
// App — SPA Router & Core Application
// ============================================

const App = {
  // Initialize application
  init() {
    this.updateNav();
    this.handleRoute();

    // Listen for hash changes
    window.addEventListener('hashchange', () => this.handleRoute());

    // Listen for auth state changes
    window.addEventListener('authChange', () => this.updateNav());

    // Mobile nav toggle
    const toggle = document.getElementById('nav-toggle');
    toggle.addEventListener('click', () => {
      document.getElementById('nav-links').classList.toggle('navbar__links--open');
    });

    // Logo click
    document.getElementById('nav-logo').addEventListener('click', () => {
      this.navigate('home');
    });
  },

  // Navigate to a route
  navigate(route) {
    window.location.hash = route;
    // Close mobile menu
    document.getElementById('nav-links').classList.remove('navbar__links--open');
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  // Handle current route
  handleRoute() {
    let hash = window.location.hash.slice(1);

    // If no hash is set, default to login if unauthenticated, or home if logged in
    if (!hash) {
      if (Auth.isLoggedIn()) {
        hash = 'home';
      } else {
        this.navigate('login');
        return;
      }
    }

    const [page, ...params] = hash.split('/');
    const param = params.join('/');

    switch (page) {
      case 'home':
      case '':
        HomePage.render();
        break;
      case 'login':
        if (Auth.isLoggedIn()) {
          this.navigate('home');
          return;
        }
        LoginPage.render();
        break;
      case 'register':
        if (Auth.isLoggedIn()) {
          this.navigate('home');
          return;
        }
        RegisterPage.render();
        break;
      case 'post':
        if (param) PostPage.render(param);
        else this.navigate('home');
        break;
      case 'editor':
        EditorPage.render(param || null);
        break;
      case 'profile':
      case 'account':
      case 'settings':
        if (param) ProfilePage.render(param);
        else if (Auth.isLoggedIn()) {
          ProfilePage.render();
        } else {
          this.navigate('login');
        }
        break;
      default:
        this.navigate('home');
    }

    this.updateActiveNav(page);
  },

  // Update navigation links based on auth state
  updateNav() {
    const nav = document.getElementById('nav-links');
    const isLoggedIn = Auth.isLoggedIn();
    const user = Auth.getUser();

    if (isLoggedIn && user) {
      nav.innerHTML = `
        <li><button class="navbar__link" data-page="home" onclick="App.navigate('home')">Home</button></li>
        <li><button class="navbar__link" data-page="editor" onclick="App.navigate('editor')">Write</button></li>
        <li><button class="navbar__link" data-page="profile" onclick="App.navigate('profile')">Profile</button></li>
        <li><button class="navbar__link" onclick="Auth.logout(); App.toast('Signed out.', 'info'); App.navigate('login');">Sign Out</button></li>
      `;
    } else {
      nav.innerHTML = `
        <li><button class="navbar__link" data-page="home" onclick="App.navigate('home')">Home</button></li>
        <li><button class="navbar__link" data-page="login" onclick="App.navigate('login')">Sign In</button></li>
        <li><button class="navbar__link btn btn--primary btn--sm" data-page="register" onclick="App.navigate('register')" style="color: #fff;">Sign Up</button></li>
      `;
    }

    // Update active state
    const hash = window.location.hash.slice(1) || 'home';
    this.updateActiveNav(hash.split('/')[0]);
  },

  // Highlight active nav link
  updateActiveNav(page) {
    document.querySelectorAll('.navbar__link').forEach(link => {
      link.classList.toggle('navbar__link--active', link.dataset.page === page);
    });
  },

  // Toast notification
  toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    // Auto remove after 4 seconds
    setTimeout(() => {
      toast.classList.add('toast--exit');
      setTimeout(() => toast.remove(), 200);
    }, 4000);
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

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => App.init());
