const express = require('express');
const { GridFSBucket } = require('mongodb');
const Busboy = require('busboy');
const Lesson = require('../models/Lesson');
const mongoose = require('mongoose');
const fetchUser = require('../middlewares/fetchUser');
const Progress = require('../models/Progress');

module.exports = (conn) => {
    const router = express.Router();

    router.post('/', fetchUser, (req, res) => {
        const { accountType } = req.user;

        if (accountType !== 'creator') {
            return res.status(400).json({
                error: "Only creators can add or edit lessons"
            });
        }

        const busboy = Busboy({ headers: req.headers });
        const gridfsBucket = new GridFSBucket(conn.db, { bucketName: 'uploads' });

        let fileId;
        let filename;
        let contentType;
        const formFields = {};

        busboy.on('file', (fieldname, file, info) => {
            filename = info.filename;
            contentType = info.mimeType;

            const uploadStream = gridfsBucket.openUploadStream(filename, {
                contentType: contentType,
                metadata: {
                    lessonType: formFields.lessonType
                }
            });

            fileId = uploadStream.id;
            file.pipe(uploadStream);

            uploadStream.on('error', (err) => {
                console.error('GridFS upload stream error:', err);
                if (fileId) {
                    gridfsBucket.delete(fileId).catch(console.error);
                }
                req.unpipe(busboy);
                return res.status(500).json({ message: 'Internal Server Error during upload' });
            });
        });

        busboy.on('field', (fieldname, val) => {
            formFields[fieldname] = val;
        });

        busboy.on('finish', async () => {
            const { courseId, title, fileType } = formFields;

            let serialNumber = formFields.serialNumber ? parseInt(formFields.serialNumber) : null;

            if (!courseId || !title || !fileType) {
                if (fileId) {
                    await gridfsBucket.delete(fileId);
                }
                return res.status(400).json({ message: 'Invalid Data Format: Missing required fields' });
            }

            try {
                const existingTitle = await Lesson.findOne({ course: courseId, title: title });

                if (existingTitle) {
                    if (fileId) {
                        await gridfsBucket.delete(fileId);
                    }
                    return res.status(400).json({ message: 'A lesson with this title already exists in this course!' });
                }

                if (serialNumber !== null) {
                    if (serialNumber < 1) {
                        if (fileId) {
                            await gridfsBucket.delete(fileId);
                        }
                        return res.status(400).json({ message: 'Serial number must be 1 or greater.' });
                    }

                    const lessonToShift = await Lesson.find({
                        course: courseId,
                        serialNumber: { $gte: serialNumber }
                    });

                    for (const lesson of lessonToShift) {
                        await Lesson.updateOne(
                            { _id: lesson._id },
                            { $inc: { serialNumber: 1 } }
                        );
                    }
                } else {
                    const lastLesson = await Lesson.findOne({ course: courseId }).sort({ serialNumber: -1 });
                    serialNumber = lastLesson ? lastLesson.serialNumber + 1 : 1;
                }

                const newLesson = new Lesson({
                    course: courseId,
                    serialNumber,
                    title,
                    fileId,
                    filename,
                    fileType,
                    contentType
                });
                await newLesson.save();
                res.status(201).json(newLesson);
            } catch (err) {
                console.error('Error saving lesson document:', err.message);
                if (fileId) {
                    await gridfsBucket.delete(fileId);
                }
                res.status(500).json({ message: 'Internal Server Error', error: err.message });
            }
        });

        busboy.on('error', (err) => {
            console.error('Busboy error:', err);
            res.status(500).json({ message: 'Internal Server Error' });
        });

        req.pipe(busboy);
    });

    router.get('/course/:courseId', async (req, res) => {
        try {
            const lessons = await Lesson.find({ course: req.params.courseId }).sort({ serialNumber: 1 });
            res.status(200).json(lessons);
        } catch (err) {
            console.error({ error: err.message });
            return res.status(500).json({ message: "Internal Server Error", error: err.message });
        }
    });

    router.get('/:lessonId', fetchUser, async (req, res) => {
        try {
            const { courseId, lessonId } = req.params;
            const lesson = await Lesson.findOne({ _id: lessonId });
            if (!lesson) {
                return res.status(404).json({ message: "Lesson not found" });
            }
            res.status(200).json(lesson);
        } catch (err) {
            console.error({ error: err.message });
            res.status(500).json({ message: "Internal Server Error", error: err.message });
        }
    });

    router.put('/:courseId/:lessonId', fetchUser, async (req, res) => {
        const { accountType } = req.user;

        if (accountType !== 'creator') {
            return res.status(400).json({ error: "Only creators can update lessons" });
        }

        const { courseId, lessonId } = req.params;
        const { title, serialNumber, allLessonsOrder } = req.body;

        try {
            const lessonToUpdate = await Lesson.findOne({ _id: lessonId, course: courseId });
            if (!lessonToUpdate) {
                return res.status(404).json({ message: "Lesson not found" });
            }

            if (title && title !== lessonToUpdate.title) {
                const existingTitle = await Lesson.findOne({ course: courseId, title: title });
                if (existingTitle && existingTitle._id.toString() !== lessonId) {
                    return res.status(400).json({ message: 'A lesson with this title already exists in this course!' });
                }
                lessonToUpdate.title = title;
            }

            if (Array.isArray(allLessonsOrder) && allLessonsOrder.length > 0) {
                const tempOps = allLessonsOrder.map((id, idx) => ({
                    updateOne: {
                        filter: { _id: id, course: courseId },
                        update: { $set: { serialNumber: idx + 1000 } }
                    }
                }));
                await Lesson.bulkWrite(tempOps);

                const finalOps = allLessonsOrder.map((id, idx) => ({
                    updateOne: {
                        filter: { _id: id, course: courseId },
                        update: { $set: { serialNumber: idx + 1 } }
                    }
                }));
                await Lesson.bulkWrite(finalOps);
            }
            else if (serialNumber) {
                lessonToUpdate.serialNumber = serialNumber;
            }

            await lessonToUpdate.save();

            res.json({ message: "Lesson updated successfully" });

        } catch (err) {
            console.error('Error updating lesson:', err);
            res.status(500).json({ message: "Internal Server Error", error: err.message });
        }
    });

    router.delete('/:courseId/:lessonId', fetchUser, async (req, res) => {
        const { accountType } = req.user;

        if (accountType !== 'creator') {
            return res.status(400).json({
                error: "Only creators can add or edit lessons"
            });
        }

        try {
            const gridfsBucket = new GridFSBucket(conn.db, { bucketName: 'uploads' });
            const { courseId, lessonId } = req.params;

            const lesson = await Lesson.findOne({ _id: lessonId, course: courseId });
            if (!lesson) {
                return res.status(404).json({ message: "The requested lesson is not available" });
            }

            const lessonSerial = lesson.serialNumber;
            const lessonFile = await gridfsBucket.find({ _id: lesson.fileId }).next();

            if (lessonFile) {
                await gridfsBucket.delete(lesson.fileId);
                console.log(`Deleted file ${lesson.filename} from GridFS.`);
            } else {
                console.log(`Only deleted lesson. No lesson file found with ID ${lesson.fileId} in GridFS.`);
            }

            await lesson.deleteOne();

            await Progress.deleteMany({ lesson_id: lessonId });

            const remainingLessons = await Lesson.find({
                course: courseId,
                serialNumber: { $gt: lessonSerial }
            }).sort({ serialNumber: 1 });

            for (const lesson of remainingLessons) {
                await Lesson.updateOne(
                    { _id: lesson._id },
                    { $set: { serialNumber: lesson.serialNumber - 1 } }
                );
            }

            res.json({ message: "Lesson and associated file deleted successfully" });
        } catch (err) {
            console.error({ error: err.message });
            res.status(500).json({ message: "Internal Server Error", error: err.message });
        }
    });

    router.delete('/:courseId', fetchUser, async (req, res) => {
        const { accountType } = req.user;

        if (accountType !== 'creator') {
            return res.status(400).json({
                error: "Only creators can add or edit lessons"
            });
        }

        try {
            const gridfsBucket = new GridFSBucket(conn.db, { bucketName: 'uploads' });
            const { courseId } = req.params;

            const lessonsToDelete = await Lesson.find({ course: courseId });

            if (lessonsToDelete.length === 0) {
                return res.status(404).json({ message: "No lessons found for this course." });
            }

            for (const lesson of lessonsToDelete) {
                try {
                    await gridfsBucket.delete(new mongoose.Types.ObjectId(lesson.fileId));
                    console.log(`Deleted file with ID: ${lesson.fileId}`);
                } catch (err) {
                    console.error(`Error deleting file with ID ${lesson.fileId}:`, err.message);
                }
            }

            await Lesson.deleteMany({ course: courseId });
            console.log(`Deleted all lesson documents for course: ${courseId}`);

            await Progress.deleteMany({ course_id: courseId });

            res.json({ message: `All lessons and associated files for course ${courseId} have been deleted successfully.` });
        } catch (err) {
            console.error({ error: err.message });
            res.status(500).json({
                message: "Internal Server Error",
                error: err.message
            })
        }
    });

    return router;
};
