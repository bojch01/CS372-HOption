import jwt from 'jsonwebtoken';

//handles verification of JWT
export function authenticateToken(req, res, next) {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            error: 'Authentication required. Please log in.'
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({
                error: 'Invalid or expired token.'
            });
        }
        req.user = {
            id: decoded.sub
        };

        next();
    });
}
