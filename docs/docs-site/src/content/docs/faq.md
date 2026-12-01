---
title: "FAQ"
description: "Frequently asked questions about SpaceDock."
---

# Frequently Asked Questions

## Installation

**Q: What are the system requirements?**

A: SpaceDock requires Docker and Docker Compose. Recommended: 4GB RAM, 2 CPU cores, 10GB disk space.

**Q: How do I set up a custom domain?**

A: Set the `DOMAIN` and `PROTOCOL` environment variables in your `.env` file and configure DNS records to point to your server.

**Q: Can I run SpaceDock without Docker?**

A: Yes, but Docker is recommended. You can install dependencies manually on your system.

## Configuration

**Q: How do I enable email notifications?**

A: Configure the SMTP settings in your `.env` file:

```env
SMTP_HOST=mail.example.com
SMTP_PORT=587
SMTP_USER=noreply@example.com
SMTP_PASSWORD=your-password
SMTP_TLS=true
```

**Q: How do I set up a CDN?**

A: Set the `CDN_DOMAIN` environment variable to your CDN domain. Files will be served from the CDN instead of the main server.

**Q: How do I enable Matomo analytics?**

A: Set the following environment variables:

```env
MATOMO_ENABLE=true
MATOMO_DOMAIN=analytics.example.com
MATOMO_SITE_ID=1
```

## Database

**Q: How do I backup the database?**

A: Use the following command:

```bash
docker compose exec db pg_dump -U postgres spacedock > backup-$(date +%Y%m%d).sql
```

**Q: How do I restore the database?**

A: Use the following command:

```bash
docker compose exec -i db psql -U postgres spacedock < backup-20261201.sql
```

## Troubleshooting

**Q: The frontend is not loading. What should I do?**

A: Check the frontend logs:

```bash
docker compose logs frontend
```

**Q: The backend is not responding. What should I do?**

A: Check the backend logs:

```bash
docker compose logs backend
```

**Q: How do I reset the database?**

A: Run the following commands:

```bash
docker compose down -v
docker compose up -d
```

## Features

**Q: How do I upload a mod?**

A: Navigate to the game page, click "Upload Mod", and follow the upload wizard.

**Q: How do I search for mods?**

A: Use the search bar at the top of the page. You can filter by game, category, and tags.

**Q: How do I follow a mod?**

A: Click the "Follow" button on a mod's page. You'll receive notifications when new versions are released.