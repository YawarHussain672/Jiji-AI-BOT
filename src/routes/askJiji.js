/**
 * /ask-jiji Route
 * Main API endpoint for querying Jiji
 */
const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { validateAskJiji } = require('../middleware/validate');
const { searchResources, logQuery } = require('../services/search');

const router = express.Router();

/**
 * POST /ask-jiji
 * Accepts a user query and returns a structured response with:
 * - AI-generated answer (mocked)
 * - Relevant learning resources (PPT, video)
 */
router.post('/ask-jiji', authMiddleware, validateAskJiji, async (req, res) => {
  try {
    const query = req.sanitizedQuery;
    const user = req.user;
    const accessToken = req.accessToken;

    console.log(`[AskJiji] User ${user.id} queried: "${query}"`);

    // Log the query to database
    await logQuery(user.id, query, accessToken, user.isMock);

    // Search for relevant resources
    const results = await searchResources(query, accessToken, user.isMock);

    // Return structured response
    return res.status(200).json({
      success: true,
      data: {
        query: query,
        answer: results.answer,
        resources: results.resources
      }
    });
  } catch (err) {
    console.error('[AskJiji] Unexpected error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred while processing your request'
    });
  }
});

module.exports = router;
