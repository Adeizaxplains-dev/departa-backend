const Course = require('../models/Course');
const User = require('../models/User');
const Discussion = require('../models/Discussion');
const Material = require('../models/Material');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
const getCourses = async (req, res) => {
  try {
    const { department, level, search, page = 1, limit = 12 } = req.query;
    const query = { isActive: true };

    if (department) query.department = new RegExp(department, 'i');
    if (level) query.level = level;
    if (search) query.$text = { $search: search };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const courses = await Course.find(query)
      .populate('createdBy', 'fullName role')
      .sort({ studentsCount: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Course.countDocuments(query);

    res.status(200).json({
      success: true,
      count: courses.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      courses,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching courses.' });
  }
};

// @desc    Get single course with stats
// @route   GET /api/courses/:id
// @access  Public
const getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('createdBy', 'fullName role university');

    if (!course || !course.isActive) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    // Get recent materials and discussions for this course
    const [materials, discussions] = await Promise.all([
      Material.find({ course: course._id, isActive: true })
        .populate('uploadedBy', 'fullName avatar')
        .sort({ createdAt: -1 })
        .limit(5),
      Discussion.find({ course: course._id, isActive: true })
        .populate('author', 'fullName avatar')
        .sort({ createdAt: -1 })
        .limit(5)
        .select('-replies'),
    ]);

    res.status(200).json({ success: true, course, materials, discussions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching course.' });
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Private
const createCourse = async (req, res) => {
  try {
    const { courseCode, title, description, department, university, level } = req.body;

    // Check if course code already exists in the same department
    const existing = await Course.findOne({
      courseCode: courseCode.toUpperCase(),
      department,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Course ${courseCode} already exists in ${department}.`,
      });
    }

    const course = await Course.create({
      courseCode,
      title,
      description,
      department,
      university,
      level,
      createdBy: req.user.id,
    });

    res.status(201).json({ success: true, course });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating course.' });
  }
};

// @desc    Join a course
// @route   PUT /api/courses/:id/join
// @access  Private
const joinCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    const user = await User.findById(req.user.id);
    const alreadyJoined = user.enrolledCourses.includes(course._id);

    if (alreadyJoined) {
      // Leave course
      user.enrolledCourses.pull(course._id);
      course.studentsCount = Math.max(0, course.studentsCount - 1);
    } else {
      // Join course
      user.enrolledCourses.push(course._id);
      course.studentsCount += 1;
    }

    await Promise.all([user.save({ validateBeforeSave: false }), course.save()]);

    res.status(200).json({
      success: true,
      joined: !alreadyJoined,
      studentsCount: course.studentsCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error joining course.' });
  }
};

// @desc    Get user's enrolled courses
// @route   GET /api/courses/my-courses
// @access  Private
const getMyCourses = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'enrolledCourses',
      select: 'courseCode title department studentsCount materialsCount discussionsCount',
    });

    res.status(200).json({ success: true, courses: user.enrolledCourses });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching your courses.' });
  }
};

// @desc    Get departments with course counts
// @route   GET /api/courses/departments
// @access  Public
const getDepartments = async (req, res) => {
  try {
    const departments = await Course.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$department',
          coursesCount: { $sum: 1 },
          totalStudents: { $sum: '$studentsCount' },
        },
      },
      { $sort: { totalStudents: -1 } },
    ]);

    res.status(200).json({ success: true, departments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching departments.' });
  }
};

module.exports = { getCourses, getCourse, createCourse, joinCourse, getMyCourses, getDepartments };
