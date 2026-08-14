const authService = require("../services/authService");

const cleanUserResponse = (user) => {
  if (!user) return null;
  const { password_hash, ...rest } = user;
  return rest;
};

exports.register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: cleanUserResponse(result.user),
    });
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser({ email, password });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token: result.token,
        role: result.user.role,
        user: cleanUserResponse(result.user),
      },
    });
  } catch (err) {
    return next(err);
  }
};

