const bcrypt = require("bcryptjs");

const { getModels } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { generateToken } = require("../utils/token");

const getProfile = asyncHandler(async (req, res) => {
  const { Research, Note } = getModels();

  const [researchCount, noteCount] = await Promise.all([
    Research.count({ where: { user_id: req.user.id } }),
    Note.count({
      include: [
        {
          model: Research,
          as: "research",
          attributes: [],
          where: { user_id: req.user.id },
        },
      ],
    }),
  ]);

  res.json({
    success: true,
    data: {
      user: req.user,
      stats: {
        researchCount,
        noteCount,
      },
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const { User } = getModels();

  const user = await User.findByPk(req.user.id);

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (email && email.trim().toLowerCase() !== user.email) {
    const existingUser = await User.findOne({
      where: { email: email.trim().toLowerCase() },
    });

    if (existingUser) {
      const error = new Error("That email address is already in use.");
      error.statusCode = 409;
      throw error;
    }
  }

  if (name) {
    user.name = name.trim();
  }

  if (email) {
    user.email = email.trim().toLowerCase();
  }

  if (password) {
    if (password.length < 6) {
      const error = new Error("Password must be at least 6 characters.");
      error.statusCode = 400;
      throw error;
    }

    user.password = await bcrypt.hash(password, 12);
  }

  await user.save();

  res.json({
    success: true,
    message: "Profile updated successfully",
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
      token: generateToken(user),
    },
  });
});

module.exports = {
  getProfile,
  updateProfile,
};
