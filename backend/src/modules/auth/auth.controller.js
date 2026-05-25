const authService = require('./auth.service');
const { successResponse } = require('../../utils/response');

const register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;
    const user = await authService.register(email, password, name);
    return successResponse(res, 'User registered successfully', user, 201);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const data = await authService.login(email, password);
    return successResponse(res, 'Login successful', data);
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token is required' });
    }
    const data = await authService.refresh(refreshToken);
    return successResponse(res, 'Token refreshed successfully', data);
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await authService.logout(refreshToken);
    }
    return successResponse(res, 'Logout successful');
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user.id);
    return successResponse(res, 'User profile fetched successfully', user);
  } catch (error) {
    next(error);
  }
};

const generateLinkToken = async (req, res, next) => {
  try {
    const token = await authService.generateLinkToken(req.user.id);
    return successResponse(res, 'Telegram connection token generated successfully', { token });
  } catch (error) {
    next(error);
  }
};

const unlinkTelegram = async (req, res, next) => {
  try {
    await authService.unlinkTelegram(req.user.id);
    return successResponse(res, 'Telegram account unlinked successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  generateLinkToken,
  unlinkTelegram,
};
