---
title: "Frontend Performance"
description: "Performance optimization strategies for SpaceDock frontend."
---

# Frontend Performance

SpaceDock employs several strategies for optimal frontend performance.

## Code Splitting

React Router v7 enables automatic code splitting:

```tsx
import { lazy } from 'react';

const ModDetail = lazy(() => import('./ModDetail'));
const UserProfile = lazy(() => import('./UserProfile'));
```

Each route is loaded on demand, reducing initial bundle size.

## Asset Optimization

### Images

Images are optimized using WebP format:

```tsx
import img from './image.webp';
```

### Fonts

Fonts are self-hosted with proper caching:

```html
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2">
```

## Caching Strategy

### HTTP Caching

Nginx configures proper cache headers:

```nginx
# Static assets: 1 year
location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# HTML: no cache
location ~* \.html$ {
    add_header Cache-Control "no-cache";
}
```

### Service Worker

A service worker caches critical assets for offline access:

```javascript
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open('spacedock-v1').then((cache) => {
            return cache.addAll([
                '/',
                '/index.html',
                '/assets/main.css',
                '/assets/main.js'
            ]);
        })
    );
});
```

## Performance Metrics

Target metrics:

| Metric | Target |
|--------|--------|
| First Contentful Paint | < 1.5s |
| Largest Contentful Paint | < 2.5s |
| Time to Interactive | < 3.0s |
| Cumulative Layout Shift | < 0.1 |
| Total Blocking Time | < 200ms |

## Lazy Loading

Non-critical components are lazy-loaded:

```tsx
import { Suspense } from 'react';

function Page() {
    return (
        <Suspense fallback={<Spinner />}>
            <Comments />
        </Suspense>
    );
}
```

## Bundle Analysis

Analyze bundle size with:

```bash
cd frontend
npx vite-bundle-visualizer
```