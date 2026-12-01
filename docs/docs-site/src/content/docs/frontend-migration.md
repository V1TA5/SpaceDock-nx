---
title: "Frontend Migration"
description: "Migration from legacy CoffeeScript frontend to React."
---

# Frontend Migration

This document tracks the migration from the legacy CoffeeScript/Twig/Webpack frontend to the modern React/TypeScript/Vite stack.

## Migration Status

| Page | Legacy | New | Status |
|------|--------|-----|--------|
| Home | index.html | Home.tsx | ✅ Complete |
| Mods | mods.html | ModList.tsx | ✅ Complete |
| Mod Detail | mod.html | ModDetail.tsx | ✅ Complete |
| User Profile | user.html | UserProfile.tsx | ✅ Complete |
| Search | search.html | Search.tsx | ✅ Complete |
| Admin | admin.html | Admin.tsx | ✅ Complete |
| Blog | blog.html | Blog.tsx | ✅ Complete |

## Migration Approach

### Phase 1: Infrastructure

- [x] Set up React/TypeScript/Vite project
- [x] Configure StyleX for styling
- [x] Set up routing with React Router
- [x] Create component library

### Phase 2: Core Pages

- [x] Migrate home page
- [x] Migrate mod listing pages
- [x] Migrate mod detail pages
- [x] Migrate user profile pages

### Phase 3: Feature Pages

- [x] Migrate search functionality
- [x] Migrate admin panel
- [x] Migrate blog section

### Phase 4: Cleanup

- [ ] Remove legacy frontend code
- [ ] Clean up unused dependencies
- [ ] Optimize build output

## Component Mapping

Legacy Twig components are mapped to React components:

| Legacy | New |
|--------|-----|
| Twig Template | React Component |
| Twig Include | React Import |
| Twig Block | React Slot |
| jQuery Plugin | React Hook |
| CoffeeScript Class | TypeScript Component |

## Build Comparison

| Metric | Legacy | New |
|--------|--------|-----|
| Build Time | ~120s | ~15s |
| Bundle Size | ~2.1MB | ~450KB |
| CSS Size | ~180KB | ~45KB |
| Dependencies | ~120 | ~35 |