require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');

const port = process.env.PORT || 3001;
const app = express();

app.use(express.json());
app.use(cors());

connectDB().then(() => {
    console.log('✅ MongoDB Connected!');

    const users = require('./routes/users');
    const courses = require('./routes/courses')(mongoose.connection);
    const lessons = require('./routes/lessons')(mongoose.connection);
    const lessonFiles = require('./routes/lessonFiles')(mongoose.connection);
    const enrollments = require('./routes/enrollments');

    app.use('/users', users);
    app.use('/courses', courses);
    app.use('/lessons', lessons);
    app.use('/lesson-files', lessonFiles);
    app.use('/enrollment', enrollments);

    app.get('/', (req, res) => {
        res.status(200).json({
            "message": "Welcome to Online Learning Platform Backend"
        });
    });

    app.listen(port, () => {
        console.log(`✅ Server started running at: http://localhost:${port}/`);
    });

}).catch(err => {
    console.error('❌ Failed to connect to database and start server:', err);
    process.exit(1);
});
