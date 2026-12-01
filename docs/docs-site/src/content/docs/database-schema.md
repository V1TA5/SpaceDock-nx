---
title: "Database Schema"
description: "Database models and relationships for SpaceDock."
---

# Database Schema

SpaceDock uses PostgreSQL with SQLAlchemy ORM. This document describes the database models.

## Core Models

### User

User accounts and authentication.

| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key |
| username | String(30) | Unique username |
| email | String(255) | Email address |
| password_hash | String(128) | Hashed password |
| created_at | DateTime | Account creation time |
| last_login_at | DateTime | Last login time |
| is_admin | Boolean | Admin status |
| is_active | Boolean | Account active status |

### Game

Game definitions.

| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key |
| name | String(100) | Game name |
| slug | String(100) | URL-friendly name |
| icon_url | String(255) | Game icon URL |
| is_active | Boolean | Active status |

### GameVersion

Game version definitions.

| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key |
| game_id | Integer | Foreign key to Game |
| version | String(50) | Version string |
| release_date | Date | Release date |
| is_active | Boolean | Active status |

### Category

Mod categories per game.

| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key |
| game_id | Integer | Foreign key to Game |
| name | String(100) | Category name |
| slug | String(100) | URL-friendly name |
| icon_url | String(255) | Category icon URL |
| sort_order | Integer | Display order |

## Mod Models

### Mod

Core mod metadata.

| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key |
| game_id | Integer | Foreign key to Game |
| author_id | Integer | Foreign key to User |
| name | String(100) | Mod name |
| slug | String(100) | URL-friendly name |
| description | Text | Mod description |
| icon_url | String(255) | Mod icon URL |
| download_count | Integer | Total downloads |
| created_at | DateTime | Creation time |
| updated_at | DateTime | Last update time |
| is_active | Boolean | Active status |

### ModVersion

Individual mod versions.

| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key |
| mod_id | Integer | Foreign key to Mod |
| version | String(50) | Version string |
| file_path | String(255) | Storage path |
| file_size | BigInteger | File size in bytes |
| checksum | String(64) | SHA-256 checksum |
| release_notes | Text | Version release notes |
| created_at | DateTime | Creation time |
| download_count | Integer | Version downloads |
| is_active | Boolean | Active status |

### ModCategory

Many-to-many relationship between mods and categories.

| Column | Type | Description |
|--------|------|-------------|
| mod_id | Integer | Foreign key to Mod |
| category_id | Integer | Foreign key to Category |

## Interaction Models

### Comment

User comments on mods.

| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key |
| mod_id | Integer | Foreign key to Mod |
| user_id | Integer | Foreign key to User |
| content | Text | Comment content |
| created_at | DateTime | Creation time |
| is_active | Boolean | Active status |

### Rating

User ratings for mods.

| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key |
| mod_id | Integer | Foreign key to Mod |
| user_id | Integer | Foreign key to User |
| rating | Float | Rating value (1-5) |
| created_at | DateTime | Creation time |

### Follow

Users following mods or other users.

| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key |
| follower_id | Integer | Foreign key to User (follower) |
| mod_id | Integer | Foreign key to Mod (followed mod) |
| user_id | Integer | Foreign key to User (followed user) |
| created_at | DateTime | Creation time |

## Blog Models

### BlogPost

Blog posts.

| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key |
| author_id | Integer | Foreign key to User |
| title | String(255) | Post title |
| slug | String(255) | URL-friendly name |
| content | Text | Post content |
| created_at | DateTime | Creation time |
| updated_at | DateTime | Last update time |
| is_published | Boolean | Published status |
| is_featured | Boolean | Featured status |

## Relationships

```mermaid
erDiagram
    User ||--o{ Mod : "creates"
    User ||--o{ Comment : "writes"
    User ||--o{ Rating : "gives"
    User ||--o{ Follow : "follows"
    Game ||--o{ Mod : "contains"
    Game ||--o{ Category : "has"
    Game ||--o{ GameVersion : "has"
    Mod ||--o{ ModVersion : "has"
    Mod ||--o{ Comment : "has"
    Mod ||--o{ Rating : "receives"
    Mod ||--o{ Follow : "is followed"
    Mod }o--o{ Category : "belongs to"
```