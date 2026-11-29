// Runs when a route does not exist
const notFound = (req, res, next) => {
  res.status(404);
  next(new Error("Route not found: " + req.originalUrl));
};

// Runs when any error is thrown in a route
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // Wrong MongoDB id format
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid id";
  }

  // Validation error from Mongoose
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  }

  res.status(statusCode).json({ message });
};

module.exports = { notFound, errorHandler };
