const express = require('express');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/me/account - Get private account details for the logged-in user
router.get('/me/account', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const [postsCount, commentsCount] = await Promise.all([
      Post.countDocuments({ author: user._id }),
      Comment.countDocuments({ author: user._id })
    ]);

    res.json({
      user: {
        ...user.toJSON(),
        email: user.email // Private to own account
      },
      stats: {
        postsCount,
        commentsCount
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch account details.' });
  }
});

// GET /api/users/:username - Get public user profile (available to everyone)
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Fetch user's posts
    const posts = await Post.find({ author: user._id })
      .sort({ created_at: -1 })
      .lean();

    // Fetch user's comments with post info
    const comments = await Comment.find({ author: user._id })
      .populate('post', 'title slug')
      .sort({ created_at: -1 })
      .limit(20)
      .lean();

    // Public user representation (email is excluded)
    const publicUser = user.toJSON();
    delete publicUser.email;

    res.json({
      user: publicUser,
      posts,
      comments
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
});

// PUT /api/users/profile - Update personal profile (Name, Username, Bio, Avatar)
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { name, bio, avatar_url, username } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (name !== undefined) user.name = name.trim();
    if (bio !== undefined) user.bio = bio;
    if (avatar_url !== undefined) user.avatar_url = avatar_url;

    if (username && username !== user.username) {
      if (username.length < 3 || username.length > 30) {
        return res.status(400).json({ error: 'Username must be between 3 and 30 characters.' });
      }
      const existing = await User.findOne({ username });
      if (existing) {
        return res.status(400).json({ error: 'Username already taken.' });
      }
      user.username = username.trim();
    }

    await user.save();

    res.json({
      message: 'Profile updated successfully.',
      user: user.toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// PUT /api/users/password - Update account password
router.put('/password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }

    // Need password_hash to verify
    const user = await User.findById(req.user._id).select('+password_hash');
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    user.password_hash = newPassword; // Will be hashed via pre('save') hook
    await user.save();

    res.json({ message: 'Password updated successfully! 🔒' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update password.' });
  }
});

module.exports = router;
