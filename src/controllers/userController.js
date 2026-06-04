const User = require('../models/User');
const Discussion = require('../models/Discussion');
const Material = require('../models/Material');

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Public
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('enrolledCourses', 'courseCode title department');

    if (!user || !user.isActive) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Get user's recent activity
    const [discussions, materials] = await Promise.all([
      Discussion.find({ author: user._id, isActive: true })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title category likesCount repliesCount createdAt'),
      Material.find({ uploadedBy: user._id, isActive: true })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title materialType downloads likesCount createdAt'),
    ]);

    res.status(200).json({
      success: true,
      user,
      recentDiscussions: discussions,
      recentMaterials: materials,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching profile.' });
  }
};

// @desc    Get top contributors
// @route   GET /api/users/top-contributors
// @access  Public
const getTopContributors = async (req, res) => {
  try {
    const contributors = await User.find({ isActive: true })
      .select('fullName university department avatar discussionsCount materialsCount role')
      .sort({ discussionsCount: -1, materialsCount: -1 })
      .limit(10);

    res.status(200).json({ success: true, contributors });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching contributors.' });
  }
};

// @desc    Search users
// @route   GET /api/users/search
// @access  Public
const searchUsers = async (req, res) => {
  try {
    const { q, university, department } = req.query;
    const query = { isActive: true };

    if (q) {
      query.$or = [
        { fullName: new RegExp(q, 'i') },
        { university: new RegExp(q, 'i') },
        { department: new RegExp(q, 'i') },
      ];
    }
    if (university) query.university = new RegExp(university, 'i');
    if (department) query.department = new RegExp(department, 'i');

    const users = await User.find(query)
      .select('fullName university department avatar level role discussionsCount materialsCount')
      .limit(20);

    res.status(200).json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error searching users.' });
  }
};

// @desc    Get platform stats (for homepage)
// @route   GET /api/users/stats
// @access  Public
const getPlatformStats = async (req, res) => {
  try {
    const [studentsCount, discussionsCount, materialsCount, coursesCount] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Discussion.countDocuments({ isActive: true }),
      Material.countDocuments({ isActive: true }),
      require('../models/Course').countDocuments({ isActive: true }),
    ]);

    res.status(200).json({
      success: true,
      stats: { studentsCount, discussionsCount, materialsCount, coursesCount },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching stats.' });
  }
};

module.exports = { getUserProfile, getTopContributors, searchUsers, getPlatformStats };
