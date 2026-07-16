const appConfig = require("../config/appConfig");
const ApiError = require("../utils/ApiError");

//Error handling middleware
const errorHandler = (err, req, res, next) => {
  let error = err;
  if (!(error instanceof ApiError)) {
    let statusCode = error.statusCode || error.status || 500;
    let message = error.message || "Something went wrong";

    // Handle Mongoose CastError for invalid ObjectIds
    if (error.name === "CastError" && error.kind === "ObjectId") {
      statusCode = 404;
      message = "Resource not found";
    }

    error = new ApiError(statusCode, message, error?.errors || [], err.stack);
  }
  //Final response
  const response = {
    success: false,
    message: error?.message,
    errors: error?.errors,
    stack: appConfig.nodeEnv !== "production" ? error.stack : undefined,
  };
  //Send response
  return res.status(error.statusCode).json(response);
};

//Not found middleware
const notFound = (req, res, next) => {
  const error = new ApiError(404, `Not Found - ${req.originalUrl}`);
  next(error);
};

module.exports = {
  errorHandler,
  notFound,
};
