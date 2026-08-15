const express = require('express');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { requireAuth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/posts - List all posts (paginated)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find()
        .populate('author', 'username name avatar_url')
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments()
    ]);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch posts.' });
  }
});

// GET /api/posts/:slug - Get single post
router.get('/:slug', async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug })
      .populate('author', 'username name avatar_url bio created_at');

    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    // Fetch comments for this post
    const comments = await Comment.find({ post: post._id })
      .populate('author', 'username name avatar_url')
      .sort({ created_at: -1 })
      .lean();

    res.json({ post, comments });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch post.' });
  }
});

// POST /api/posts - Create new post
router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, content, excerpt, cover_image } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required.' });
    }

    const post = new Post({
      title,
      content,
      excerpt,
      cover_image,
      author: req.user._id
    });

    await post.save();
    await post.populate('author', 'username name avatar_url');

    res.status(201).json({ message: 'Post created successfully.', post });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'A post with a similar title already exists.' });
    }
    res.status(500).json({ error: 'Failed to create post.' });
  }
});

// PUT /api/posts/:id - Update post
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    // Only author can update
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to update this post.' });
    }

    const { title, content, excerpt, cover_image } = req.body;
    if (title) post.title = title;
    if (content) post.content = content;
    if (excerpt !== undefined) post.excerpt = excerpt;
    if (cover_image !== undefined) post.cover_image = cover_image;

    await post.save();
    await post.populate('author', 'username name avatar_url');

    res.json({ message: 'Post updated successfully.', post });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update post.' });
  }
});

// DELETE /api/posts/:id - Delete post
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    // Only author can delete
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this post.' });
    }

    // Delete associated comments
    await Comment.deleteMany({ post: post._id });
    await Post.findByIdAndDelete(post._id);

    res.json({ message: 'Post deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete post.' });
  }
});

module.exports = router;
