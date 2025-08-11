const jwt = require('jsonwebtoken');

const fetchUser = (req, res, next) => {
    const token = req.header('auth-token') || req.query.token || req.query.auth_token;

    if (!token) {
        return res.status(401).json({ error: "Invalid auth token" });
    }

    try {
        const data = jwt.verify(token, process.env.JWT_SECRET);

        req.user = {
            id: data.id,
            accountType: data.accountType
        };

        next();
    } catch(err) {
        console.error({ error: err.message });

        res.status(401).json({ error: "Invalid auth token" });
    }
}

module.exports = fetchUser;
