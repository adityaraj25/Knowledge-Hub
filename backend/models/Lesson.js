const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    serialNumber: {
        type: Number,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    fileId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    filename: {
        type: String,
        required: true
    },
    fileType: {
        type: String,
        enum: ['pdf', 'video'],
        default: 'video'
    },
    contentType: {
        type: String,
        required: true
    }
}, { timestamps: true });

lessonSchema.index({ course: 1, serialNumber: 1 }, { unique: true });

module.exports = mongoose.model('Lesson', lessonSchema);
