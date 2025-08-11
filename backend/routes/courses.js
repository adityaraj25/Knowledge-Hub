const Course = require('../models/Course');
const express = require('express');
const fetchUser = require('../middlewares/fetchUser');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Lesson = require('../models/Lesson');
const { GridFSBucket } = require('mongodb');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const User = require('../models/User');


module.exports = (conn) => {
    const router = express.Router();

    // => Endpoint -> 1: Create a new course
    router.post('/addcourse', fetchUser, [
        body('title').isLength({ min: 1 }),
        body('description').isLength({ min: 1 }),
        body('category').notEmpty().withMessage('Category is a required field')
    ], async (req, res) => {
        const validationErrors = validationResult(req);
        if (!validationErrors.isEmpty()) {
            return res.status(400).json({ errors: validationErrors.array() });
        }

        const { id: userId, accountType } = req.user;

        if (accountType !== 'creator') {
            return res.status(400).json({
                error: "Only creators can add or edit courses"
            });
        }

        try {
            const { title, description, category, tags } = req.body;

            const existing = await Course.findOne({ title });

            if (existing) {
                return res.status(400).json({
                    message: "A course with same title already exists, please use a different title"
                });
            }

            const course = await Course.create({
                title: title,
                description: description,
                creator_id: userId,
                category: category,
                tags: tags
            });

            res.status(201).json({
                message: "New course added successfully",
                courseId: course._id,
                title: course.title
            });
        } catch (err) {
            console.error({ error: err.message });

            return res.status(500).json({
                message: "Internal Server Error",
                error: err.message
            });
        }
    });

    // => Endpoint -> 2: Update an existing course
    router.put('/updatecourse/:courseId', fetchUser, async (req, res) => {
        const { id: userId, accountType } = req.user;
        const courseId = req.params.courseId;

        if (accountType !== 'creator') {
            return res.status(400).json({
                error: "Only creators can add or edit courses"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({ message: "Invalid course ID format" });
        }

        try {
            const exists = await Course.findById({ _id: courseId });

            if (!exists) {
                return res.status(404).json({
                    message: "The requested course doesn't exist"
                });
            }

            if (exists.creator_id.toString() !== userId) {
                return res.status(401).json({
                    message: "Not authorized"
                });
            }

            const { title, description, category, tags, is_published } = req.body;

            if (!title && !description && !category && !tags && is_published === undefined) {
                return res.status(400).json({
                    message: "Nothing to update in payload"
                });
            }

            const courseUpdate = {
                title: (title) ? title : exists.title,
                description: (description) ? description : exists.description,
                category: (category) ? category : exists.category,
                tags: (tags) ? tags : exists.tags,
                is_published: (is_published !== undefined) ? is_published : exists.is_published
            }

            const updatedCourse = await Course.findByIdAndUpdate(courseId, { $set: courseUpdate }, { new: true });

            res.status(202).json(updatedCourse)
        } catch (err) {
            console.error({ error: err.message });

            res.status(500).json({
                message: "Internal Server Error",
                error: err.message
            });
        }
    });

    // => Endpoint -> 3: Delete an existing course
    router.delete('/deletecourse/:courseId', fetchUser, async (req, res) => {
        const { id: userId, accountType } = req.user;
        const courseId = req.params.courseId;

        if (accountType !== 'creator') {
            return res.status(400).json({
                error: "Only creators can add or edit courses"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({ message: "Invalid course ID format" });
        }

        try {
            const exists = await Course.findById({ _id: courseId });

            if (!exists) {
                return res.status(404).json({
                    message: "The requested course doesn't exist"
                });
            }

            if (exists.creator_id.toString() !== userId) {
                return res.status(401).json({
                    message: "Not authorized"
                });
            }

            const gridfsBucket = new GridFSBucket(conn.db, { bucketName: 'uploads' });

            const lessonsToDelete = await Lesson.find({ course: courseId });

            if (lessonsToDelete.length > 0) {
                for (const lesson of lessonsToDelete) {
                    try {
                        await gridfsBucket.delete(new mongoose.Types.ObjectId(lesson.fileId));
                        console.log(`Deleted file with ID: ${lesson.fileId}`);
                    } catch (err) {
                        console.error(`Error deleting file with ID ${lesson.fileId}:`, fileErr.message);
                    }
                }

                await Lesson.deleteMany({ course: courseId });
                console.log(`Deleted all lesson documents for course: ${courseId}`);
            }

            await Enrollment.deleteMany({ course_id: courseId });
            await Progress.deleteMany({ course_id: courseId });

            await Course.findByIdAndDelete(courseId);

            res.status(202).json({
                message: "The course and all associated lessons have been deleted successfully"
            });
        } catch (err) {
            console.error({ error: err.message });

            res.status(500).json({
                message: "Internal Server Error",
                error: err.message
            });
        }
    });

    // => Endpoint -> 4: Get course details by ID
    router.get('/course/:courseId', fetchUser, async (req, res) => {
        const { accountType } = req.user;
        const courseId = req.params.courseId;

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({ message: "Invalid course ID format" });
        }

        try {
            const exists = await Course.findOne({ _id: courseId });

            if (!exists) {
                return res.status(404).json({
                    message: "The requested course doesn't exist"
                });
            }

            res.status(200).json(exists);
        } catch (err) {
            console.error({ error: err.message });

            return res.status(500).json({
                message: "Internal Server Error",
                error: err.message
            });
        }
    });

    // => Endpoint -> 5: Get list of all the courses
    router.get('/', async (req, res) => {
        const { page = 1, limit = 10, search = '' } = req.query;

        try {
            // Base filter: only published courses
            const filter = { is_published: true };

            // If search query is provided, add OR conditions
            if (search.trim()) {
                const searchRegex = new RegExp(search, 'i'); // case-insensitive
                filter.$or = [
                    { title: searchRegex },
                    { description: searchRegex },
                    { category: searchRegex },
                    { tags: searchRegex }
                ];
            }

            const courses = await Course.find(filter)
                .populate('creator_id', 'firstName lastName') // fetch creator name
                .sort('-timeOfCreation')
                .limit(Number(limit))
                .skip((Number(page) - 1) * Number(limit))
                .lean();

            // Format creator name in response
            const formattedCourses = courses.map(course => ({
                ...course,
                creator: course.creator_id
                    ? `${course.creator_id.firstName} ${course.creator_id.lastName}`
                    : 'Unknown',
            }));

            res.status(200).json({ courses: formattedCourses });
        } catch (err) {
            console.error({ error: err.message });
            res.status(500).json({
                message: "Internal Server Error",
                error: err.message
            });
        }
    });

    // => Endpoint -> 4: Get totalCourses for a creator
    router.get('/creator/:creatorId', fetchUser, async (req, res) => {
        try {
            const { creatorId } = req.params;
            const { page = 1, limit = 10 } = req.query;

            if (!creatorId) {
                return res.status(400).json({ message: "Creator ID needs to be passed in the params." });
            }

            const creator = await User.findById(creatorId);
            if (!creator) {
                return res.status(400).json({ message: "No creator exists with this ID" });
            }

            const query = { creator_id: creatorId };

            // Get total count (all published courses for creator)
            const totalCourses = await Course.countDocuments(query);

            // Paginated results
            const courses = await Course.find(query)
                .sort('-timeOfCreation')
                .skip((Number(page) - 1) * Number(limit))
                .limit(Number(limit));

            res.status(200).json({
                totalCourses,
                page: Number(page),
                limit: Number(limit),
                courses
            });
        } catch (err) {
            res.status(500).json({ message: "Internal Server Error", error: err.message });
        }
    });

    return router;
};
