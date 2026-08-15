const express = require('express');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/posts/:postId/comments - Add comment
router.post('/posts/:postId/comments', requireAuth, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Comment content is required.' });
    }

    // Verify post exists
    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const comment = new Comment({
      content: content.trim(),
      post: req.params.postId,
      author: req.user._id
    });

    await comment.save();
    await comment.populate('author', 'username name avatar_url');

    res.status(201).json({ message: 'Comment added successfully.', comment });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add comment.' });
  }
});

// GET /api/posts/:postId/comments - List comments for a post
router.get('/posts/:postId/comments', async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'username name avatar_url')
      .sort({ created_at: -1 })
      .lean();

    res.json({ comments });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch comments.' });
  }
});

// DELETE /api/comments/:id - Delete comment
router.delete('/comments/:id', requireAuth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found.' });
    }

    // Only the comment author can delete
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this comment.' });
    }

    await Comment.findByIdAndDelete(comment._id);

    res.json({ message: 'Comment deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete comment.' });
  }
});

module.exports = router;
