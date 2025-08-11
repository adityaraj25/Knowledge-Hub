const express = require('express');
const fetchUser = require('../middlewares/fetchUser');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const User = require('../models/User');

const router = express.Router();

// -------------------------------------------------------------
// Endpoint 1: POST /enroll
// Enrolls the authenticated user in a specified course.
// -------------------------------------------------------------
router.post('/enroll', fetchUser, async (req, res) => {
    try {
        const { course_id } = req.body;
        const { id: user_id, accountType } = req.user;

        if(accountType !== 'learner') {
            return res.status(400).json({ message: "Only learners can enroll to courses." });
        }

        if(!course_id) {
            return res.status(400).json({ message: "All required fields are not provided." });
        }

        const courseExists = await Course.findById(course_id);

        if(!courseExists) {
            return res.status(400).json({ message: "The course doesn't exists." })
        }

        const existingEnrollement = await Enrollment.findOne({ user_id, course_id });
        if(existingEnrollement) {
            return res.status(400).json({ message: "User is already enrolled in this course." });
        }

        const newEnrollment = new Enrollment({
            user_id,
            creator_id: courseExists.creator_id,
            course_id
        });

        await newEnrollment.save();

        res.status(201).json({ message: "Successfully enrolled in the course.", enrollment: newEnrollment });
    } catch (err) {
        console.error({ error: err.message });
        res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
});

// -------------------------------------------------------------
// Endpoint 2: GET /user/enrollments
// Gets all courses the authenticated user is enrolled in.
// -------------------------------------------------------------
router.get('/user/enrollments', fetchUser, async (req, res) => {
    try {
        const { id: user_id, accountType } = req.user;

        if(accountType !== 'learner') {
            return res.status(400).json({ message: "Only learners can have enrollments." });
        }

        const enrollments = await Enrollment.find({ user_id });

        res.status(200).json({ enrollments });
    } catch (err) {
        console.error({ error: err.message });
        res.status(500).json({ message: "Internal Server Error" }, err.message);
    }
});

// -------------------------------------------------------------
// Endpoint 3: GET /user/progress/:courseId
// Gets the user's progress for a specific course.
// -------------------------------------------------------------
router.get('/user/progress/:courseId', fetchUser, async (req, res) => {
    try {
        const { id: user_id, accountType } = req.user;
        const course_id = req.params.courseId;

        if(accountType !== 'learner') {
            return res.status(400).json({ message: "Only learner can have a progress on a course." });
        }

        const completedLessons = await Progress.find({ user_id, course_id }).distinct('lesson_id');

        const course = await Course.findById(course_id);
        if(!course) {
            return res.status(404).json({ message: "Course not found." });
        }

        const lessons = await Lesson.find({ course: course_id });

        const totalLessons = lessons.length;
        const completedLessonsCount = completedLessons.length;
        const completionPercentage = totalLessons > 0 ? (completedLessonsCount / totalLessons) * 100 : 0;

        res.status(200).json({
            course_id: course_id,
            totalLessons: totalLessons,
            completedLessons: completedLessons,
            completionPercentage: completionPercentage.toFixed(2)
        });
    } catch (err) {
        console.error({ error: err.message });
        res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
});

// -------------------------------------------------------------
// Endpoint 4: POST /progress
// Marks a specific lesson as completed for the authenticated user.
// -------------------------------------------------------------
router.post('/progress', fetchUser, async (req, res) => {
    try {
        const { lessonId } = req.body;
        const { id: user_id, accountType } = req.user;

        if(accountType !== 'learner') {
            return res.status(400).json({ message: "Only learner can update the progress on a course." });
        }

        if( !lessonId) {
            return res.status(400).json({ message: "All required fields are not provided." });
        }

        const lesson = await Lesson.findById(lessonId);
        if(!lesson) {
            return res.status(400).json({ message: "Lesson not found." });
        }

        const course_id = lesson.course;

        const userEnrolled = await Enrollment.findOne({ user_id: user_id, course_id: course_id });

        if(!userEnrolled) {
            return res.status(400).json({ message: "The user is not enrolled to this course." });
        }

        const existingProgress = await Progress.findOne({ user_id, course_id: course_id, lesson_id: lessonId });
        if(existingProgress) {
            return res.status(400).json({ message: "Lesson already marked as completed." });
        }

        const newProgress = new Progress({
            user_id,
            course_id: course_id,
            lesson_id: lessonId
        });

        await newProgress.save();

        res.status(200).json({ message: "Lesson marked as completed.", progress: newProgress });
    } catch (err) {
        console.error({ error: err.message });
        res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
});

// -------------------------------------------------------------
// NEW Endpoint 5: DELETE /unenroll
// Removes a user from a course and deletes their progress.
// -------------------------------------------------------------
router.delete('/unenroll', fetchUser, async (req, res) => {
    try {
        const { course_id } = req.body;
        const { id: user_id, accountType } = req.user;

        if(accountType !== 'learner') {
            return res.status(400).json({ message: "Only learners can unenroll from a course." });
        }

        if(!course_id) {
            return res.status(400).json({ message: "All required fields are not provided." });
        }

        const deletedEnrollment = await Enrollment.findOneAndDelete({ user_id, course_id });
        if(!deletedEnrollment) {
            return res.status(404).json({ message: "Enrollment not found." });
        }

        await Progress.deleteMany({ user_id, course_id });

        res.status(200).json({ message: 'Successfully unenrolled from the course and deleted progress.' });
    } catch (err) {
        console.error({ error: err.message });
        res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
});

// -------------------------------------------------------------
// NEW Endpoint 6: DELETE /progress
// Removes all the progress for a user
// -------------------------------------------------------------
router.delete('/progress', fetchUser, async (req, res) => {
    try {
        const { courseId, lessonId } = req.body;
        const { id: user_id, accountType } = req.user;

        if(accountType !== 'learner') {
            return res.status(400).json({ message: "Only learners can update the progress on a course." });
        }

        if(!courseId || !lessonId) {
            return res.status(400).json({ message: "All required fields are not provided." });
        }

        const deletedProgress = await Progress.findOneAndDelete({
            user_id,
            course_id: courseId,
            lesson_id: lessonId
        });

        if(!deletedProgress) {
            return res.status(404).json({ message: 'Progress for this lesson not found.' });
        }

        res.status(200).json({ message: "Progress for this lesson has been removed." });
    } catch (err) {
        console.error({ error: err.message });
        res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
});

// -------------------------------------------------------------
// NEW Endpoint 8: GET /:creatorId/enrolled-today
// Get all the enrollements for a creator
// IMPORTANT: This route MUST be placed BEFORE the general /:creatorId route
// -------------------------------------------------------------
router.get('/:creatorId/enrolled-today', fetchUser, async (req, res) => {
    try {
        const { creatorId } = req.params;

        const creatorExists = await User.findById(creatorId);
        if(!creatorExists) {
            return res.status(400).json({ message: "The requested creator doesn't exists" });
        }

        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        const startOfTomorrow = new Date(startOfToday);
        startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

        const enrollments = await Enrollment.find({
            creator_id: creatorId,
            enrolled_at: {
                $gte: startOfToday,
                $lt: startOfTomorrow
            }
        });

        res.status(200).json({ totalEnrollmentsToday: enrollments.length, enrollmentsToday: enrollments });
    } catch (err) {
        return res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
});

// -------------------------------------------------------------
// NEW Endpoint 7: GET /:creatorId
// Get all the enrollements for a creator
// -------------------------------------------------------------
router.get('/:creatorId', fetchUser, async (req, res) => {
    try {
        const { creatorId } = req.params;

        const creatorExists = await User.findById(creatorId);
        if(!creatorExists) {
            return res.status(400).json({ message: "The requested creator doesn't exists" });
        }

        const enrollments = await Enrollment.find({ creator_id: creatorId });

        res.status(200).json({ totalEnrollments: enrollments.length, enrollments: enrollments });
    } catch (err) {
        return res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
});

// -------------------------------------------------------------
// NEW Endpoint 9: GET /user/all-progress
// Fetch progress on all enrolled courses for a learner user
// -------------------------------------------------------------
router.get('/user/all-progress', fetchUser, async (req, res) => {
    try {
        const { id: user_id, accountType } = req.user;
        let { page = 1, limit = 10 } = req.query;

        if (accountType !== 'learner') {
            return res.status(400).json({ message: "Only learners can view course progress." });
        }

        // Find total enrollments for pagination
        const totalEnrollments = await Enrollment.countDocuments({ user_id });

        if (totalEnrollments === 0) {
            return res.status(200).json({ courses: [], total: 0, page, limit });
        }

        // Paginate enrollments
        const enrollments = await Enrollment.find({ user_id })
            .sort('-timeOfCreation')
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit));

        const results = await Promise.all(
            enrollments.map(async (enrollment) => {
                const course = await Course.findById(enrollment.course_id)
                    .populate('creator_id', 'firstName lastName') // Get creator details
                    .lean();

                if (!course) return null;

                const lessons = await Lesson.find({ course: enrollment.course_id }).lean();
                const totalLessons = lessons.length;

                const completedLessonIds = await Progress.find({
                    user_id,
                    course_id: enrollment.course_id
                }).distinct('lesson_id');

                const completedLessonsCount = completedLessonIds.length;
                const completionPercentage =
                    totalLessons > 0
                        ? ((completedLessonsCount / totalLessons) * 100).toFixed(2)
                        : "0.00";

                return {
                    course_id: course._id,
                    title: course.title,
                    description: course.description,
                    category: course.category,
                    creator: course.creator_id
                        ? `${course.creator_id.firstName} ${course.creator_id.lastName}`
                        : "Unknown",
                    is_published: course.is_published,
                    totalLessons,
                    completedLessonsCount,
                    progress: completionPercentage
                };
            })
        );

        res.status(200).json({
            courses: results.filter(Boolean),
            total: totalEnrollments,
            page,
            limit
        });
    } catch (err) {
        console.error({ error: err.message });
        res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
});

module.exports = router;
