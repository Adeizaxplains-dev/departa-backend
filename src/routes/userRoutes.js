const express = require('express');
const router = express.Router();
const { getUserProfile, getTopContributors, searchUsers, getPlatformStats } = require('../controllers/userController');
const { getNotifications, markAsRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

// User routes
router.get('/stats', getPlatformStats);
router.get('/top-contributors', getTopContributors);
router.get('/search', searchUsers);
router.get('/:id', getUserProfile);

module.exports = router;
