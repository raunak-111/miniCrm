const express = require('express');
const passport = require('passport');
const { handleAuthCallback, getCurrentUser, logout } = require('../controllers/authController');

const router = express.Router();

// Test endpoint to verify auth routes are working
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Auth routes working',
    googleClientId: process.env.GOOGLE_CLIENT_ID ? 'Set' : 'Not set',
    frontendUrl: process.env.FRONTEND_URL
  });
});

// Google OAuth routes
router.get('/google', (req, res, next) => {
  console.log('Starting Google OAuth flow');
  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

router.get('/google/callback',
  (req, res, next) => {
    console.log('Google OAuth callback received');
    passport.authenticate('google', { 
      failureRedirect: '/auth/error',
      failureMessage: true 
    })(req, res, next);
  },
  handleAuthCallback
);

// Error route
router.get('/error', (req, res) => {
  console.log('OAuth error route hit');
  res.redirect(`${process.env.FRONTEND_URL}/auth/error`);
});

// Get current user
router.get('/me', getCurrentUser);

// Logout
router.post('/logout', logout);

module.exports = router;
