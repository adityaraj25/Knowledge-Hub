const express = require('express');
const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');
const fetchUser = require('../middlewares/fetchUser');

module.exports = (conn) => {
    const router = express.Router();

    router.get('/:fileId', fetchUser, async (req, res) => {
        const gridfsBucket = new GridFSBucket(conn.db, { bucketName: 'uploads' });

        try {
            const file = await gridfsBucket.find({ _id: new mongoose.Types.ObjectId(req.params.fileId) }).next();

            if (!file) {
                return res.status(404).json({ message: "File not found" });
            }

            const range = req.headers.range;

            if (file.contentType.startsWith('video/') && range) {
                const videoSize = file.length;
                const start = Number(range.replace(/\D/g, ""));
                const CHUNK_SIZE = 10 ** 6;
                const end = Math.min(start + CHUNK_SIZE, videoSize - 1);
                const contentLength = end - start + 1;

                const headers = {
                    "Content-Range": `bytes ${start}-${end}/${videoSize}`,
                    "Accept-Ranges": "bytes",
                    "Content-Length": contentLength,
                    "Content-Type": file.contentType
                };

                res.writeHead(206, headers);
                const downloadSteam = gridfsBucket.openDownloadStream(file._id, { start: start, end: end + 1 });
                downloadSteam.pipe(res);
            } else {
                res.set('Content-Type', file.contentType || 'application/octet-stream');
                res.set('Content-Disposition', `inline; filename="${file.filename}"`);


                const readstream = gridfsBucket.openDownloadStream(file._id);
                readstream.pipe(res);
            }
        } catch (err) {
            console.error({ error: err.message });
            res.status(500).json({
                message: "Internal Server Error",
                error: err.message
            });
        }
    });

    router.delete('/delete/:fileId', fetchUser, async (req, res) => {
        const { accountType } = req.user;

        if(accountType !== 'creator') {
            return res.status(400).json({
                error: "Only creators can add or edit lesson files"
            });
        }

        const gridfsBucket = new GridFSBucket(conn.db, { bucketName: 'uploads' });
        
        try {
            await gridfsBucket.delete(new mongoose.Types.ObjectId(req.params.fileId));
            res.status(200).json({ message: "File deleted successfully" });
        } catch (err) {
            console.error({ error: err.message });
            res.status(500).json({
                message: "Internal Server Error",
                error: err.message
            });
        }
    });

    return router;
};
