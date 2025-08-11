const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    
    creator_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usdr',
        required: true
    },

    course_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true,
    },

    enrolled_at: {
        type: Date,
        default: Date.now,
    },
});

const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

module.exports = Enrollment;
