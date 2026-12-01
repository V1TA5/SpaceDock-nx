---
title: "Frontend Architecture"
description: "React frontend architecture and components."
---

# Frontend Architecture

The SpaceDock frontend is a modern React 19 application with TypeScript.

## Technology Stack

- **Framework**: React 19
- **Language**: TypeScript 5.x
- **Build Tool**: Vite 6.x
- **Routing**: React Router v7
- **Styling**: StyleX (Facebook's CSS-in-JS)
- **UI Components**: Radix UI Primitives
- **State Management**: React Context + useReducer

## Directory Structure

```
frontend/
├── public/             # Static assets
├── src/
│   ├── App.tsx         # Root component
│   ├── main.tsx        # Entry point
│   ├── components/     # Reusable components
│   ├── pages/          # Route pages
│   ├── hooks/          # Custom React hooks
│   ├── utils/          # Utility functions
│   └── types/          # TypeScript type definitions
├── package.json
└── vite.config.ts
```

## Build Process

The frontend is built with Vite:

```bash
cd frontend
npm install
npm run build
```

The build output goes to ${FRONTEND}/dist/ and is served by Nginx.

## Styling with StyleX

SpaceDock uses StyleX for atomic CSS generation:

```tsx
import { style } from '@stylexjs/stylex';

const container = style({
    display: 'flex',
    padding: '16px',
    backgroundColor: 'var(--surface)',
});

export function Card({ children }) {
    return <div className={container}>{children}</div>;
}
```

StyleX generates unique class names at build time, eliminating CSS conflicts.

## UI Components

SpaceDock uses Radix UI primitives for accessible, unstyled components:

- Dialogs and modals
- Dropdown menus
- Tabs and navigation
- Tooltips
- Form controls

Custom styling is applied via StyleX.

## Routing

React Router v7 handles client-side routing:

```tsx
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

const router = createBrowserRouter([
    { path: '/', element: <Home /> },
    { path: '/mods/:game/:category', element: <ModList /> },
    { path: '/mod/:id', element: <ModDetail /> },
    { path: '/user/:username', element: <UserProfile /> },
]);

function App() {
    return <RouterProvider router={router} />;
}
```

## State Management

- **Global state**: React Context API
- **Local state**: useState and useReducer
- **Server state**: Custom hooks with fetch

## Environment Variables

Build-time environment variables are passed via Docker build args:

```dockerfile
ARG API_URL=localhost:9998
ARG FRONTEND_URL=localhost:5080
ARG CDN_DOMAIN=localhost:5080
```

These are exposed to the React app via window.SPACEOCK_CONFIG.