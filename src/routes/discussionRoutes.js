const express = require('express');
const router = express.Router();
const {
  getDiscussions, getDiscussion, createDiscussion, updateDiscussion,
  deleteDiscussion, likeDiscussion, saveDiscussion, addReply, pinReply,
  getTrendingTopics,
} = require('../controllers/discussionController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/trending-topics', getTrendingTopics);
router.get('/', optionalAuth, getDiscussions);
router.get('/:id', optionalAuth, getDiscussion);
router.post('/', protect, createDiscussion);
router.put('/:id', protect, updateDiscussion);
router.delete('/:id', protect, deleteDiscussion);
router.put('/:id/like', protect, likeDiscussion);
router.put('/:id/save', protect, saveDiscussion);
router.post('/:id/replies', protect, addReply);
router.put('/:id/replies/:replyId/pin', protect, pinReply);

module.exports = router;
