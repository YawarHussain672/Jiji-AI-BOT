/**
 * Jiji Backend Server
 * Learn with Jiji - AI Learning Companion
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

// Import routes
const askJijiRouter = require('./routes/askJiji');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (demo frontend)
app.use(express.static(path.join(__dirname, '..', 'public')));

// API Routes
app.use('/', askJijiRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'jiji-backend',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server] Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🤖 Learn with Jiji - Backend Server                ║
║                                                       ║
║   Server running on: http://localhost:${PORT}           ║
║   API endpoint: POST /ask-jiji                        ║
║                                                       ║
║   Mock Auth: ${process.env.SUPABASE_MOCK_AUTH === 'true' ? 'ENABLED ✓' : 'DISABLED'}                            ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
