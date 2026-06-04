const express = require('express');
const router = express.Router();
const { getCourses, getCourse, createCourse, joinCourse, getMyCourses, getDepartments } = require('../controllers/courseController');
const { protect } = require('../middleware/auth');

router.get('/departments', getDepartments);
router.get('/my-courses', protect, getMyCourses);
router.get('/', getCourses);
router.get('/:id', getCourse);
router.post('/', protect, createCourse);
router.put('/:id/join', protect, joinCourse);

module.exports = router;
