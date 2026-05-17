const notFound = (req, _res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (error, _req, res, _next) => {
  const statusCode = error.statusCode || 500;

  if (error.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({
      success: false,
      message: "A record with that value already exists.",
    });
  }

  if (error.name === "SequelizeValidationError") {
    return res.status(400).json({
      success: false,
      message: error.errors?.[0]?.message || "Validation failed",
    });
  }

  return res.status(statusCode).json({
    success: false,
    message: error.message || "Unexpected server error",
  });
};

module.exports = {
  errorHandler,
  notFound,
};
