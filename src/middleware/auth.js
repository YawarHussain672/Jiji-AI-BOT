/**
 * Authentication Middleware
 * Validates JWT tokens and extracts user information
 */
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const mockAuthEnabled = process.env.SUPABASE_MOCK_AUTH === 'true';

/**
 * Auth middleware that validates Bearer tokens
 * Supports both real JWT validation and mock mode for development
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    // Check for Authorization header
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Missing or invalid Authorization header. Expected: Bearer <token>'
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'No token provided'
      });
    }

    // Mock auth mode for development/testing
    if (mockAuthEnabled) {
      console.log('[Auth] Mock auth enabled - accepting any token');
      req.user = {
        id: 'mock-user-id-12345',
        email: 'mock@example.com',
        isMock: true
      };
      req.accessToken = token;
      return next();
    }

    // Real JWT validation with Supabase
    if (!supabaseUrl || !supabaseAnonKey) {
      return res.status(500).json({
        error: 'Server Configuration Error',
        message: 'Supabase not configured'
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    
    // Verify the JWT token with Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      console.error('[Auth] Token validation failed:', error?.message);
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired token'
      });
    }

    // Attach user info to request
    req.user = {
      id: user.id,
      email: user.email,
      isMock: false
    };
    req.accessToken = token;

    next();
  } catch (err) {
    console.error('[Auth] Unexpected error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Authentication failed'
    });
  }
};

module.exports = { authMiddleware };
