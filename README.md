# CMP Consent Sync Service

Cross-domain consent synchronization service for the CMP platform.

## Purpose

This service acts as a central consent storage that allows multiple domains to share cookie consent preferences. When a user accepts cookies on `domain-a.com`, the consent is automatically available on `domain-b.com` without showing the banner again.

## How it works

1. User accepts cookies on Domain A
2. Domain A sends consent to this sync service
3. User visits Domain B
4. Domain B fetches consent from this sync service
5. Banner doesn't appear, tracking starts immediately

## Endpoints

### GET /health
Health check endpoint

**Response:**
```json
{
  "status": "ok",
  "service": "cmp-consent-sync"
}
```

### GET /api/consent/:userId
Get consent for a user

**Parameters:**
- `userId` (number) - User ID from CMP platform

**Response:**
```json
{
  "enabled": true,
  "consent": {
    "necessary": true,
    "preferences": true,
    "analytics": true,
    "marketing": true,
    "timestamp": 1234567890
  }
}
```

### POST /api/consent/:userId
Store consent for a user

**Parameters:**
- `userId` (number) - User ID from CMP platform

**Body:**
```json
{
  "necessary": true,
  "preferences": true,
  "analytics": true,
  "marketing": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Consent stored successfully"
}
```

## Deployment on Render.com

1. Push this folder to GitHub
2. Go to Render.com Dashboard
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Select the `consent-sync-service` folder as root directory
6. Render will auto-detect `render.yaml` and configure everything
7. Click "Create Web Service"
8. Wait for deployment (~2-3 minutes)
9. Copy the service URL (e.g., `https://cmp-consent-sync-abc123.onrender.com`)
10. Save this URL in your main CMP database (`users.crossConsentSyncDomain`)

## Environment Variables

No environment variables required for basic operation. The service uses in-memory storage by default.

For production with Redis (future):
- `REDIS_URL` - Redis connection string

## Local Development

```bash
cd consent-sync-service
npm install
npm run dev
```

Service will run on `http://localhost:3000`

## Security

- CORS enabled for all origins (required for cross-domain sync)
- Credentials (cookies) allowed
- No authentication required (consent is public data)
- User IDs are numeric, no PII stored

## Storage

Currently uses **in-memory Map** for consent storage. This means:
- ✅ Fast and simple
- ❌ Data lost on restart
- ❌ Not scalable across multiple instances

**Future:** Replace with Redis for persistent, distributed storage.
