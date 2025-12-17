import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory consent storage (will be replaced with Redis in production)
const consentStore = new Map();

// CORS configuration - allow all origins for consent sync
app.use(cors({
  origin: true, // Allow all origins
  credentials: true, // Allow cookies
}));

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'cmp-consent-sync' });
});

// Get consent for a user
app.get('/api/consent/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid userId' });
    }

    // Get consent from store
    const consent = consentStore.get(userId);

    if (!consent) {
      return res.json({
        enabled: true,
        consent: null,
      });
    }

    res.json({
      enabled: true,
      consent: {
        necessary: consent.necessary,
        preferences: consent.preferences,
        analytics: consent.analytics,
        marketing: consent.marketing,
        timestamp: consent.timestamp,
      },
    });
  } catch (error) {
    console.error('[Consent Sync] Error getting consent:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Set consent for a user
app.post('/api/consent/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid userId' });
    }

    const { necessary, preferences, analytics, marketing } = req.body;

    // Validate consent object
    if (
      typeof necessary !== 'boolean' ||
      typeof preferences !== 'boolean' ||
      typeof analytics !== 'boolean' ||
      typeof marketing !== 'boolean'
    ) {
      return res.status(400).json({ error: 'Invalid consent object' });
    }

    // Store consent with timestamp
    consentStore.set(userId, {
      necessary,
      preferences,
      analytics,
      marketing,
      timestamp: Date.now(),
    });

    console.log(`[Consent Sync] Consent stored for user ${userId}`);

    res.json({
      success: true,
      message: 'Consent stored successfully',
    });
  } catch (error) {
    console.error('[Consent Sync] Error setting consent:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`[Consent Sync Service] Running on port ${PORT}`);
  console.log(`[Consent Sync Service] Health check: http://localhost:${PORT}/health`);
});
