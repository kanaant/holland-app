require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const storage = require('./storage');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const allowedOrigins = [];

if (process.env.CLIENT_URL) {
  const envOrigins = process.env.CLIENT_URL.split(',').map(url => url.trim());
  allowedOrigins.push(...envOrigins);
}

if (process.env.SHARE_BASE_URL) {
  allowedOrigins.push(process.env.SHARE_BASE_URL);
}

app.use(cors({
  origin: [...new Set(allowedOrigins)],
  credentials: true
}));
app.use(express.json());

// Initialize storage
storage.init();

// Admin Authentication Middleware
const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader === `Bearer ${process.env.ADMIN_TOKEN || 'secret-token'}`) {
    next();
  } else {
    res.status(401).json({ success: false, error: 'Unauthorized' });
  }
};

// Routes

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  const adminUser = process.env.ADMIN_USER || 'admin';
  const adminPass = process.env.ADMIN_PASS || 'admin123';

  if (username === adminUser && password === adminPass) {
    const token = process.env.ADMIN_TOKEN || 'secret-token';
    res.json({ success: true, token });
  } else {
    res.status(401).json({ success: false, error: 'Invalid credentials' });
  }
});

// Submit assessment results
app.post('/api/submit', async (req, res) => {
  try {
    const { name, email, scores, answers, consent } = req.body;
    
    if (!name || !email || !scores || !answers) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }
    
    // Generate a short share ID (simple random string)
    const shareId = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const newUser = await storage.add({
      name,
      email,
      share_id: shareId,
      scores,
      answers,
      consent: consent || false
    });
    
    const shareBaseUrl = process.env.SHARE_BASE_URL || `${req.protocol}://${req.get('host')}`;
    const shareUrl = `${shareBaseUrl}/profile/${shareId}`;
    
    res.json({
      success: true,
      shareId,
      shareUrl,
      user: newUser
    });
  } catch (error) {
    console.error('Error submitting results:', error);
    res.status(500).json({ success: false, error: 'Failed to submit results' });
  }
});

// Get user profile by share ID
app.get('/api/profile/:shareId', async (req, res) => {
  try {
    const { shareId } = req.params;
    const user = await storage.getByShareId(shareId);
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'Profile not found' });
    }
    
    res.json({ success: true, user });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch profile' });
  }
});

// Get Public Status (Trends)
app.get('/api/status', async (req, res) => {
  try {
    const stats = await storage.getStats();
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error fetching status:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch status' });
  }
});

// Admin: Delete Submission
app.delete('/api/admin/submission/:shareId', authenticateAdmin, async (req, res) => {
  try {
    const { shareId } = req.params;
    const deleted = await storage.deleteByShareId(shareId);
    
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Submission not found' });
    }
    
    res.json({ success: true, message: 'Submission deleted' });
  } catch (error) {
    console.error('Error deleting submission:', error);
    res.status(500).json({ success: false, error: 'Failed to delete submission' });
  }
});

// Admin: Get Analytics (Full Access)
app.get('/api/admin/analytics', authenticateAdmin, async (req, res) => {
  try {
    const analytics = await storage.getAnalytics();
    res.json({
      success: true,
      analytics
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve static files from the public directory
const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));

// Handle SPA routing - return index.html for any unknown route
app.get('*', (req, res) => {
  // Skip API routes
  if (req.url.startsWith('/api')) {
    return res.status(404).json({ success: false, error: 'API endpoint not found' });
  }
  
  const indexPath = path.join(__dirname, 'public', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('Frontend build not found. In development, use the React dev server (port 3000).');
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
