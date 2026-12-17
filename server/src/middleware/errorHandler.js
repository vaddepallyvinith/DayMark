// Return a clear response when no route matches the request.
export function notFound(req, res) {
  res.status(404).json({
    error: `No route found for ${req.method} ${req.path}.`,
  });
}

// Convert known errors into useful HTTP responses; use a safe fallback for others.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Request body must contain valid JSON.',
    });
  }

  if (error.name === 'ValidationError') {
    const details = Object.fromEntries(
      Object.entries(error.errors).map(([field, issue]) => [
        field,
        issue.message,
      ]),
    );

    return res.status(400).json({
      error: 'Please check the task details.',
      details,
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid task identifier.',
    });
  }

  // Unexpected failures are logged for developers and hidden from API users.
  console.error(error);
  return res.status(500).json({
    error: 'Something went wrong. Please try again.',
  });
}
