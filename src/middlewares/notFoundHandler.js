function notFoundHandler(request, response) {
  return response.status(404).json({
    message: 'Route not found',
    details: [`Cannot ${request.method} ${request.originalUrl}`]
  });
}

module.exports = notFoundHandler;
