// ============================================
// Home Page — Hero + Blog Post Feed
// ============================================

const HomePage = {
  currentPage: 1,

  async render() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
      <section class="hero">
        <div class="container">
          <h1 class="hero__title">
            Share Your <span class="text-gradient">Ideas</span> With The World
          </h1>
          <p class="hero__subtitle">
            A modern platform for writers, developers, and thinkers to share knowledge, tell stories, and connect with readers.
          </p>
          <div class="hero__actions">
            ${Auth.isLoggedIn()
              ? '<button class="btn btn--primary btn--lg" onclick="App.navigate(\'editor\')">Write a Post</button>'
              : '<button class="btn btn--primary btn--lg" onclick="App.navigate(\'register\')">Get Started — It\'s Free</button>'
            }
            <button class="btn btn--secondary btn--lg" onclick="document.getElementById(\'posts-feed\').scrollIntoView({behavior:\'smooth\'})">Browse Posts</button>
          </div>
        </div>
      </section>

      <section id="posts-feed" class="container" style="padding-bottom: var(--space-3xl);">
        <div class="flex items-center justify-between mb-lg">
          <h2 class="heading-3">Latest Posts</h2>
        </div>
        <div id="posts-grid" class="posts-grid">
          <div class="loading"><div class="spinner"></div></div>
        </div>
        <div id="pagination-controls"></div>
      </section>
    `;

    await this.loadPosts(1);
  },

  async loadPosts(page) {
    this.currentPage = page;
    const grid = document.getElementById('posts-grid');
    const paginationEl = document.getElementById('pagination-controls');

    try {
      const data = await API.get(`/posts?page=${page}&limit=6`);

      if (data.posts.length === 0) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <div style="margin-bottom: 12px; color: var(--text-muted);">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            </div>
            <div class="empty-state__text">No posts yet. Be the first to write one!</div>
            ${Auth.isLoggedIn()
              ? '<button class="btn btn--primary" onclick="App.navigate(\'editor\')">Write a Post</button>'
              : '<button class="btn btn--primary" onclick="App.navigate(\'register\')">Sign Up to Write</button>'
            }
          </div>
        `;
        paginationEl.innerHTML = '';
        return;
      }

      grid.innerHTML = data.posts.map((post, i) => this.renderPostCard(post, i)).join('');

      // Pagination
      const { pagination } = data;
      if (pagination.pages > 1) {
        paginationEl.innerHTML = `
          <div class="pagination">
            <button class="pagination__btn" ${pagination.page <= 1 ? 'disabled' : ''} onclick="HomePage.loadPosts(${pagination.page - 1})">Previous</button>
            <span class="pagination__info">Page ${pagination.page} of ${pagination.pages}</span>
            <button class="pagination__btn" ${pagination.page >= pagination.pages ? 'disabled' : ''} onclick="HomePage.loadPosts(${pagination.page + 1})">Next</button>
          </div>
        `;
      } else {
        paginationEl.innerHTML = '';
      }

    } catch (error) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state__text">${error.message}</div>
          <button class="btn btn--secondary" onclick="HomePage.loadPosts(${page})">Try Again</button>
        </div>
      `;
    }
  },

  renderPostCard(post, index) {
    const author = post.author || {};
    const initial = (author.name || author.username || '?')[0].toUpperCase();
    const date = new Date(post.created_at).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
    const readTime = Math.max(1, Math.ceil((post.content || '').split(/\s+/).length / 200));

    const cardAvatarHtml = author.avatar_url
      ? `<img class="post-card__author-avatar" src="${this.escapeAttr(author.avatar_url)}" alt="${this.escapeAttr(author.name || author.username)}" onerror="this.outerHTML='<span class=\\'post-card__author-avatar\\'>${initial}</span>'">`
      : `<span class="post-card__author-avatar">${initial}</span>`;

    return `
      <article class="card post-card stagger-item" style="animation-delay: ${index * 80}ms" onclick="App.navigate('post/${post.slug}')">
        ${post.cover_image ? `<img class="post-card__cover" src="${post.cover_image}" alt="${post.title}" loading="lazy">` : ''}
        <div class="post-card__body">
          <div class="post-card__meta">
            <div class="post-card__author-chip" onclick="event.stopPropagation(); App.navigate('profile/${author.username}');" style="cursor: pointer; display: inline-flex; align-items: center; gap: 8px;">
              ${cardAvatarHtml}
              <span style="font-weight: 600; color: var(--text-primary);">${this.escapeHtml(author.name || author.username || 'Unknown')}</span>
            </div>
            <span>·</span>
            <span>${date}</span>
          </div>
          <h3 class="post-card__title">${this.escapeHtml(post.title)}</h3>
          <p class="post-card__excerpt">${this.escapeHtml(post.excerpt || '')}</p>
          <div class="post-card__footer">
            <span class="post-card__tag" style="display: inline-flex; align-items: center; gap: 4px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              ${readTime} min read
            </span>
          </div>
        </div>
      </article>
    `;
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