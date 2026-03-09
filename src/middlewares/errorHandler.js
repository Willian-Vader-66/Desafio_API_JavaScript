const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      message: error.message,
      details: error.details
    });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return response.status(400).json({
      message: 'Validation error',
      details: Object.values(error.errors).map((validationError) => validationError.message)
    });
  }

  if (error && error.code === 11000) {
    return response.status(409).json({
      message: 'Order already exists',
      details: ['An order with the provided numeroPedido already exists']
    });
  }

  return response.status(500).json({
    message: 'Internal server error',
    details: []
  });
}

module.exports = errorHandler;
