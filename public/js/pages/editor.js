// ============================================
// Editor Page — Create/Edit posts
// ============================================

const EditorPage = {
  editingPost: null,

  async render(postId) {
    const main = document.getElementById('main-content');

    if (!Auth.isLoggedIn()) {
      App.toast('Please sign in to write posts.', 'error');
      App.navigate('login');
      return;
    }

    // If editing, load existing post
    if (postId) {
      main.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
      try {
        // Need to find post by ID — fetch all and filter, or use a direct endpoint
        // We'll fetch by iterating, but better to search by slug. Let's use a workaround:
        const data = await API.get(`/posts?limit=100`);
        this.editingPost = data.posts.find(p => p._id === postId);
        if (!this.editingPost) {
          App.toast('Post not found.', 'error');
          App.navigate('home');
          return;
        }
      } catch (error) {
        App.toast(error.message, 'error');
        App.navigate('home');
        return;
      }
    } else {
      this.editingPost = null;
    }

    const post = this.editingPost;

    main.innerHTML = `
      <div class="container container--narrow animate-fade-in-up">
        <h1 class="heading-2 mb-lg">${post ? 'Edit Post' : 'Write a New Post'}</h1>

        <form id="editor-form" onsubmit="EditorPage.handleSubmit(event)">
          <div class="form-group">
            <label class="form-label" for="editor-title">Title</label>
            <input class="form-input" type="text" id="editor-title" placeholder="An amazing title for your post..." required maxlength="200" value="${post ? this.escapeAttr(post.title) : ''}">
          </div>

          <div class="form-group">
            <label class="form-label" for="editor-excerpt">Excerpt <span class="text-muted">(optional)</span></label>
            <input class="form-input" type="text" id="editor-excerpt" placeholder="A brief summary of your post..." maxlength="500" value="${post ? this.escapeAttr(post.excerpt || '') : ''}">
            <p class="form-hint">If left empty, an excerpt will be auto-generated from the content</p>
          </div>

          <div class="form-group">
            <label class="form-label" for="editor-cover">Cover Image URL <span class="text-muted">(optional)</span></label>
            <input class="form-input" type="url" id="editor-cover" placeholder="https://example.com/image.jpg" value="${post ? this.escapeAttr(post.cover_image || '') : ''}">
          </div>

          <div class="form-group">
            <label class="form-label" for="editor-content">Content</label>
            <p class="form-hint mb-md">Use **bold**, *italic*, # headings, and - bullet lists for formatting</p>
            <textarea class="form-input" id="editor-content" placeholder="Write your post here...

You can use simple formatting:
**bold text**
*italic text*
# Heading
- Bullet points
1. Numbered lists" required style="min-height: 350px; font-size: 15px; line-height: 1.8;">${post ? post.content : ''}</textarea>
          </div>

          <div class="flex gap-md">
            <button type="submit" class="btn btn--primary btn--lg" id="editor-submit">
              ${post ? 'Update Post' : 'Publish Post'}
            </button>
            <button type="button" class="btn btn--secondary btn--lg" onclick="history.back()">
              Cancel
            </button>
          </div>
        </form>
      </div>
    `;
  },

  async handleSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('editor-submit');
    const title = document.getElementById('editor-title').value.trim();
    const content = document.getElementById('editor-content').value.trim();
    const excerpt = document.getElementById('editor-excerpt').value.trim();
    const cover_image = document.getElementById('editor-cover').value.trim();

    if (!title || !content) {
      App.toast('Title and content are required.', 'error');
      return;
    }

    btn.disabled = true;
    btn.textContent = this.editingPost ? 'Updating...' : 'Publishing...';

    try {
      const body = { title, content, excerpt, cover_image };

      if (this.editingPost) {
        const data = await API.put(`/posts/${this.editingPost._id}`, body);
        App.toast('Post updated successfully.', 'success');
        App.navigate(`post/${data.post.slug}`);
      } else {
        const data = await API.post('/posts', body);
        App.toast('Post published successfully.', 'success');
        App.navigate(`post/${data.post.slug}`);
      }
    } catch (error) {
      App.toast(error.message, 'error');
      btn.disabled = false;
      btn.textContent = this.editingPost ? 'Update Post' : 'Publish Post';
    }
  },

  escapeAttr(str) {
    return (str || '').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
};
