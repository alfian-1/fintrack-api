const { verifyAccessToken } = require('../config/jwt');
const { errorResponse } = require('../utils/response');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(res, 'Access Token is missing or malformed', 401);
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyAccessToken(token);

  if (!decoded) {
    return errorResponse(res, 'Access Token is invalid or expired', 401);
  }

  req.user = decoded;
  next();
};

module.exports = authMiddleware;
