---
title: "Matomo Integration"
description: "Analytics integration with Matomo."
---

# Matomo Integration

SpaceDock integrates with [Matomo](https://matomo.org/) for privacy-focused analytics.

## Setup

### 1. Install Matomo

Set up a Matomo instance (self-hosted or cloud).

### 2. Get Site ID

In Matomo, create a new site and note the Site ID.

### 3. Configure SpaceDock

Add the Matomo configuration to your .env file:

```env
MATOMO_ENABLE=true
MATOMO_DOMAIN=analytics.yourdomain.com
MATOMO_SITE_ID=1
```

### 4. Build and Restart

```bash
docker compose build backend
docker compose up -d backend
```

## What is Tracked

- Page views
- Navigation events
- Search queries
- Mod downloads
- User interactions

## Privacy

Matomo is GDPR-compliant and can be configured to not use cookies:

```env
MATOMO_COOKIES=false
```

## Custom Events

Track custom events in your frontend code:

```javascript
// Track a button click
window._paq.push(['trackEvent', 'Button', 'Click', 'Download Mod']);

// Track a form submission
window._paq.push(['trackEvent', 'Form', 'Submit', 'Registration']);
```