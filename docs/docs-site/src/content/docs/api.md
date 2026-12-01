---
title: "API Reference"
description: "SpaceDock REST API documentation."
---

# API Reference

SpaceDock provides a RESTful JSON API at ${API_URL}/api/.

## Authentication

Some endpoints require authentication via session cookies or API tokens.

### Login

```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{"username":"user","password":"pass"}' \
  ${API_URL}/api/user/login
```

## Games

### List all games

```http
GET /api/game/all
```

Returns: Array of game objects

### Get specific game

```http
GET /api/game/{game_id}
```

### List game versions

```http
GET /api/game/{game_id}/version/all
```

### List game categories

```http
GET /api/game/{game_id}/category/all
```

## Mods

### Browse mods

```http
GET /api/game/{game_id}/{category}/browse/all?count=30&page=1&sort=downloads
```

Parameters:
- count: Items per page (default 30)
- page: Page number (default 1)
- sort: Sort field (downloads, name, id)

### Search mods

```http
GET /api/game/{game_id}/{category}/search?query=search_term
```

### Get specific mod

```http
GET /api/mod/{mod_id}
```

### Get mod versions

```http
GET /api/mod/{mod_id}/version/all
```

## Users

### Get user info

```http
GET /api/user/{username}
```

### Get user mods

```http
GET /api/user/{username}/mods
```

## Response Format

All responses use JSON format:

```json
{
  "success": true,
  "data": {...},
  "meta": {
    "page": 1,
    "total_pages": 5,
    "count": 30
  }
}
```

Error responses include status codes and error messages.