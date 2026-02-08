/**
 * Request Validation Middleware
 * Validates incoming request bodies
 */

const MAX_QUERY_LENGTH = 500;

/**
 * Validates the /ask-jiji request body
 * Ensures query is present and within length limits
 */
const validateAskJiji = (req, res, next) => {
  const { query } = req.body;

  // Check if query exists
  if (!query || typeof query !== 'string') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Query is required and must be a string'
    });
  }

  // Trim whitespace
  const trimmedQuery = query.trim();

  // Check if query is empty after trimming
  if (trimmedQuery.length === 0) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Query cannot be empty'
    });
  }

  // Check query length
  if (trimmedQuery.length > MAX_QUERY_LENGTH) {
    return res.status(400).json({
      error: 'Bad Request',
      message: `Query must be ${MAX_QUERY_LENGTH} characters or less`
    });
  }

  // Attach sanitized query to request
  req.sanitizedQuery = trimmedQuery;
  
  next();
};

module.exports = { validateAskJiji };
