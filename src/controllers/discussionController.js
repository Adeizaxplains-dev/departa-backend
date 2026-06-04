const Discussion = require('../models/Discussion');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Get all discussions (with filters)
// @route   GET /api/discussions
// @access  Public
const getDiscussions = async (req, res) => {
  try {
    const { category, search, trending, page = 1, limit = 10 } = req.query;
    const query = { isActive: true };

    if (category && category !== 'All') query.category = category;
    if (trending === 'true') query.isTrending = true;
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const discussions = await Discussion.find(query)
      .populate('author', 'fullName university department avatar role')
      .sort(trending === 'true' ? { likesCount: -1, repliesCount: -1 } : { createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-replies'); // Don't load replies in list view

    const total = await Discussion.countDocuments(query);

    res.status(200).json({
      success: true,
      count: discussions.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      discussions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching discussions.' });
  }
};

// @desc    Get single discussion with replies
// @route   GET /api/discussions/:id
// @access  Public
const getDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id)
      .populate('author', 'fullName university department avatar role')
      .populate('replies.author', 'fullName university department avatar role');

    if (!discussion || !discussion.isActive) {
      return res.status(404).json({ success: false, message: 'Discussion not found.' });
    }

    // Increment views
    discussion.views += 1;
    await discussion.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, discussion });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching discussion.' });
  }
};

// @desc    Create discussion
// @route   POST /api/discussions
// @access  Private
const createDiscussion = async (req, res) => {
  try {
    const { title, content, category, courseCode, tags } = req.body;

    const discussion = await Discussion.create({
      title,
      content,
      category,
      courseCode,
      tags: tags ? tags.split(',').map((t) => t.trim()) : [],
      author: req.user.id,
    });

    // Update user's discussion count
    await User.findByIdAndUpdate(req.user.id, { $inc: { discussionsCount: 1 } });

    await discussion.populate('author', 'fullName university department avatar role');

    res.status(201).json({ success: true, discussion });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating discussion.' });
  }
};

// @desc    Update discussion
// @route   PUT /api/discussions/:id
// @access  Private (author only)
const updateDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found.' });
    }

    if (discussion.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this discussion.' });
    }

    const { title, content, category, tags } = req.body;
    if (title) discussion.title = title;
    if (content) discussion.content = content;
    if (category) discussion.category = category;
    if (tags) discussion.tags = tags.split(',').map((t) => t.trim());

    await discussion.save();
    res.status(200).json({ success: true, discussion });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating discussion.' });
  }
};

// @desc    Delete discussion
// @route   DELETE /api/discussions/:id
// @access  Private (author or admin)
const deleteDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found.' });
    }

    if (discussion.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this discussion.' });
    }

    discussion.isActive = false;
    await discussion.save();

    await User.findByIdAndUpdate(req.user.id, { $inc: { discussionsCount: -1 } });

    res.status(200).json({ success: true, message: 'Discussion deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting discussion.' });
  }
};

// @desc    Like / Unlike discussion
// @route   PUT /api/discussions/:id/like
// @access  Private
const likeDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ success: false, message: 'Discussion not found.' });

    const alreadyLiked = discussion.likes.includes(req.user.id);

    if (alreadyLiked) {
      discussion.likes.pull(req.user.id);
      discussion.likesCount = Math.max(0, discussion.likesCount - 1);
    } else {
      discussion.likes.push(req.user.id);
      discussion.likesCount += 1;

      // Notify author (only when liking, not unliking)
      if (discussion.author.toString() !== req.user.id) {
        await Notification.create({
          recipient: discussion.author,
          sender: req.user.id,
          type: 'discussion_like',
          message: `${req.user.fullName} liked your discussion: "${discussion.title}"`,
          link: `/discussion/${discussion._id}`,
        });
      }
    }

    await discussion.save();
    res.status(200).json({
      success: true,
      liked: !alreadyLiked,
      likesCount: discussion.likesCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error liking discussion.' });
  }
};

// @desc    Save / Unsave discussion
// @route   PUT /api/discussions/:id/save
// @access  Private
const saveDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ success: false, message: 'Discussion not found.' });

    const alreadySaved = discussion.savedBy.includes(req.user.id);

    if (alreadySaved) {
      discussion.savedBy.pull(req.user.id);
    } else {
      discussion.savedBy.push(req.user.id);
    }

    await discussion.save();
    res.status(200).json({ success: true, saved: !alreadySaved });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error saving discussion.' });
  }
};

// @desc    Add reply to discussion
// @route   POST /api/discussions/:id/replies
// @access  Private
const addReply = async (req, res) => {
  try {
    const { content } = req.body;
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion || !discussion.isActive) {
      return res.status(404).json({ success: false, message: 'Discussion not found.' });
    }

    const reply = {
      author: req.user.id,
      content,
    };

    discussion.replies.push(reply);
    discussion.repliesCount += 1;
    await discussion.save();

    // Populate the new reply's author
    await discussion.populate('replies.author', 'fullName university department avatar role');

    const newReply = discussion.replies[discussion.replies.length - 1];

    // Notify discussion author
    if (discussion.author.toString() !== req.user.id) {
      await Notification.create({
        recipient: discussion.author,
        sender: req.user.id,
        type: 'new_reply',
        message: `${req.user.fullName} replied to your discussion: "${discussion.title}"`,
        link: `/discussion/${discussion._id}`,
      });
    }

    res.status(201).json({ success: true, reply: newReply, repliesCount: discussion.repliesCount });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding reply.' });
  }
};

// @desc    Pin a reply (lecturers/admin only)
// @route   PUT /api/discussions/:id/replies/:replyId/pin
// @access  Private (Lecturer/Admin)
const pinReply = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ success: false, message: 'Discussion not found.' });

    if (req.user.role !== 'lecturer' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only lecturers can pin replies.' });
    }

    const reply = discussion.replies.id(req.params.replyId);
    if (!reply) return res.status(404).json({ success: false, message: 'Reply not found.' });

    reply.isPinned = !reply.isPinned;
    await discussion.save();

    res.status(200).json({ success: true, pinned: reply.isPinned });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error pinning reply.' });
  }
};

// @desc    Get trending topics
// @route   GET /api/discussions/trending-topics
// @access  Public
const getTrendingTopics = async (req, res) => {
  try {
    const discussions = await Discussion.find({ isActive: true })
      .select('tags')
      .limit(200);

    const tagCount = {};
    discussions.forEach((d) => {
      d.tags.forEach((tag) => {
        tagCount[tag] = (tagCount[tag] || 0) + 1;
      });
    });

    const trending = Object.entries(tagCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }));

    res.status(200).json({ success: true, trending });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching trending topics.' });
  }
};

module.exports = {
  getDiscussions, getDiscussion, createDiscussion, updateDiscussion,
  deleteDiscussion, likeDiscussion, saveDiscussion, addReply, pinReply,
  getTrendingTopics,
};
