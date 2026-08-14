const express = require('express');
const router = express.Router();
const courseController = require('../controllers/course.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');

const enrollmentController = require('../controllers/enrollment.controller');

router.use(requireAuth);

router.get('/', courseController.getCourses);
router.get('/:id', courseController.getCourseById);

router.post('/', requireRole('admin'), courseController.createCourse);
router.put('/:id', requireRole('admin'), courseController.updateCourse);
router.delete('/:id', requireRole('admin'), courseController.deleteCourse);

router.post('/:id/enroll', requireRole('student'), enrollmentController.enrollInCourse);

module.exports = router;
