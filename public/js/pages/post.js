// ============================================
// Post View Page — Full post + comments
// ============================================

const PostPage = {
  currentPost: null,

  async render(slug) {
    const main = document.getElementById('main-content');
    main.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    try {
      const data = await API.get(`/posts/${slug}`);
      this.currentPost = data.post;
      const post = data.post;
      const comments = data.comments || [];
      const author = post.author || {};
      const initial = (author.username || '?')[0].toUpperCase();
      const currentUser = Auth.getUser();
      const isAuthor = currentUser && currentUser._id === author._id;

      const date = new Date(post.created_at).toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric'
      });

      const avatarHtml = author.avatar_url
        ? `<img class="post-view__avatar" src="${this.escapeAttr(author.avatar_url)}" alt="${this.escapeAttr(author.name || author.username)}" onerror="this.outerHTML='<div class=\\'post-view__avatar\\'>${initial}</div>'">`
        : `<div class="post-view__avatar">${initial}</div>`;

      const renderedContent = this.renderContent(post.content);

      main.innerHTML = `
        <div class="container container--narrow animate-fade-in-up">
          <div class="post-view">
            <div class="post-view__header">
              <h1 class="post-view__title">${this.escapeHtml(post.title)}</h1>
              <div class="post-view__meta">
                <div class="post-view__author" onclick="App.navigate('profile/${author.username}')">
                  ${avatarHtml}
                  <div class="post-view__author-info">
                    <span class="post-view__author-name">${this.escapeHtml(author.name || author.username || 'Unknown')}</span>
                    <span class="post-view__date">· ${date}</span>
                  </div>
                </div>
                ${isAuthor ? `
                  <div class="post-view__actions">
                    <button class="btn btn--secondary btn--sm" onclick="App.navigate('editor/${post._id}')">Edit</button>
                    <button class="btn btn--danger btn--sm" onclick="PostPage.confirmDelete('${post._id}')">Delete</button>
                  </div>
                ` : ''}
              </div>
            </div>

            ${post.cover_image ? `<img class="post-view__cover" src="${post.cover_image}" alt="${this.escapeHtml(post.title)}">` : ''}

            <div class="post-view__content">
              ${renderedContent}
            </div>

            <!-- Comments Section -->
            <div class="comments-section">
              <h2 class="comments-section__title">Comments (${comments.length})</h2>

              ${Auth.isLoggedIn() ? `
                <form class="comment-form" onsubmit="PostPage.handleAddComment(event, '${post._id}')">
                  <div class="form-group" style="margin-bottom: 8px;">
                    <textarea class="form-input" id="comment-content" placeholder="Share your thoughts..." rows="3" style="min-height: 75px;" required></textarea>
                  </div>
                  <button type="submit" class="btn btn--primary btn--sm" id="comment-submit">Post Comment</button>
                </form>
              ` : `
                <div class="card card--no-hover" style="text-align: center; margin-bottom: var(--space-xl);">
                  <p class="text-secondary" style="margin-bottom: var(--space-md);">Sign in to join the conversation</p>
                  <button class="btn btn--primary btn--sm" onclick="App.navigate('login')">Sign In</button>
                </div>
              `}

              <div id="comments-list">
                ${comments.length === 0
                  ? '<p class="text-muted" style="text-align:center; padding: var(--space-xl);">No comments yet. Be the first to share your thoughts!</p>'
                  : comments.map(c => this.renderComment(c)).join('')
                }
              </div>
            </div>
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

  renderContent(content) {
    if (!content) return '';
    // Convert text content with basic formatting
    return content
      .split('\n\n')
      .map(paragraph => {
        paragraph = paragraph.trim();
        if (!paragraph) return '';

        // Handle headers
        if (paragraph.startsWith('### ')) return `<h3>${this.escapeHtml(paragraph.slice(4))}</h3>`;
        if (paragraph.startsWith('## ')) return `<h2>${this.escapeHtml(paragraph.slice(3))}</h2>`;
        if (paragraph.startsWith('# ')) return `<h1>${this.escapeHtml(paragraph.slice(2))}</h1>`;

        // Handle lists
        const lines = paragraph.split('\n');
        const isNumberedList = lines.every(l => /^\d+\.\s/.test(l.trim()) || !l.trim());
        const isBulletList = lines.every(l => /^[-*]\s/.test(l.trim()) || !l.trim());

        if (isNumberedList) {
          const items = lines.filter(l => l.trim()).map(l => `<li>${this.formatInline(l.replace(/^\d+\.\s*/, ''))}</li>`).join('');
          return `<ol>${items}</ol>`;
        }
        if (isBulletList) {
          const items = lines.filter(l => l.trim()).map(l => `<li>${this.formatInline(l.replace(/^[-*]\s*/, ''))}</li>`).join('');
          return `<ul>${items}</ul>`;
        }

        // Regular paragraph
        const formattedParagraph = paragraph.split('\n').map(l => this.formatInline(l)).join('<br>');
        return `<p>${formattedParagraph}</p>`;
      })
      .filter(Boolean)
      .join('');
  },

  formatInline(text) {
    let safe = this.escapeHtml(text);
    // Bold: **text**
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Italic: *text*
    safe = safe.replace(/\*(.+?)\*/g, '<em>$1</em>');
    // Code: `text`
    safe = safe.replace(/`(.+?)`/g, '<code>$1</code>');
    return safe;
  },

  renderComment(comment) {
    const author = comment.author || {};
    const initial = (author.username || '?')[0].toUpperCase();
    const date = new Date(comment.created_at).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
    const currentUser = Auth.getUser();
    const isAuthor = currentUser && currentUser._id === author._id;

    const commentAvatarHtml = author.avatar_url
      ? `<img class="comment__avatar" src="${this.escapeAttr(author.avatar_url)}" alt="${this.escapeAttr(author.name || author.username)}" onclick="App.navigate('profile/${author.username}')" style="cursor:pointer" onerror="this.outerHTML='<div class=\\'comment__avatar\\' onclick=\\'App.navigate(\\'profile/${author.username}\\')\\' style=\\'cursor:pointer\\'>${initial}</div>'">`
      : `<div class="comment__avatar" onclick="App.navigate('profile/${author.username}')" style="cursor:pointer">${initial}</div>`;

    return `
      <div class="comment" id="comment-${comment._id}">
        ${commentAvatarHtml}
        <div class="comment__body">
          <div class="comment__header">
            <span class="comment__author" onclick="App.navigate('profile/${author.username}')">${this.escapeHtml(author.name || author.username || 'Unknown')}</span>
            <span class="comment__date">· ${date}</span>
          </div>
          <div class="comment__content">${this.escapeHtml(comment.content)}</div>
          ${isAuthor ? `
            <div class="comment__actions">
              <button class="btn btn--danger btn--sm" onclick="PostPage.deleteComment('${comment._id}')">Delete</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  },

  async handleAddComment(e, postId) {
    e.preventDefault();
    const btn = document.getElementById('comment-submit');
    const textarea = document.getElementById('comment-content');
    const content = textarea.value.trim();

    if (!content) {
      App.toast('Please write a comment.', 'error');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Posting...';

    try {
      const data = await API.post(`/posts/${postId}/comments`, { content });
      App.toast('Comment posted successfully.', 'success');

      // Reload the post to show the new comment
      if (this.currentPost) {
        await this.render(this.currentPost.slug);
      }
    } catch (error) {
      App.toast(error.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Post Comment';
    }
  },

  async deleteComment(commentId) {
    if (!confirm('Delete this comment?')) return;

    try {
      await API.delete(`/comments/${commentId}`);
      App.toast('Comment deleted.', 'success');

      // Remove from DOM
      const el = document.getElementById(`comment-${commentId}`);
      if (el) {
        el.style.animation = 'toastOut 0.2s ease-in forwards';
        setTimeout(() => el.remove(), 200);
      }
    } catch (error) {
      App.toast(error.message, 'error');
    }
  },

  confirmDelete(postId) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3 class="modal__title">Delete Post?</h3>
        <p class="modal__text">This action cannot be undone. All comments on this post will also be deleted.</p>
        <div class="modal__actions">
          <button class="btn btn--secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
          <button class="btn btn--danger" onclick="PostPage.deletePost('${postId}')">Delete Post</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
  },

  async deletePost(postId) {
    try {
      await API.delete(`/posts/${postId}`);
      App.toast('Post deleted.', 'success');
      document.querySelector('.modal-overlay')?.remove();
      App.navigate('home');
    } catch (error) {
      App.toast(error.message, 'error');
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
