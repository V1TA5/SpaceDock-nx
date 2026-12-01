---
title: "Frontend Development"
description: "Development guide for the SpaceDock frontend."
---

# Frontend Development

This guide covers frontend development workflow for SpaceDock.

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
cd frontend
npm install
```

### Development Server

Start the Vite dev server with HMR:

```bash
npm run dev
```

The dev server runs at http://localhost:5173 with:
- Hot Module Replacement (HMR)
- Source maps
- Proxy to backend API

## Project Structure

```
frontend/src/
├── App.tsx             # Root component
├── main.tsx            # Entry point
├── components/         # Reusable UI components
│   ├── Card.tsx
│   ├── Button.tsx
│   └── Layout/
├── pages/              # Route-specific components
│   ├── Home.tsx
│   ├── Mods/
│   └── User/
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
└── assets/             # Static assets
```

## Adding a New Page

### 1. Create the page component

```tsx
// src/pages/MyPage.tsx
export default function MyPage() {
    return (
        <Container>
            <h1>My Page</h1>
            <p>Page content here.</p>
        </Container>
    );
}
```

### 2. Add the route

```tsx
// src/App.tsx
import MyPage from './pages/MyPage';

const routes = [
    // ... existing routes
    { path: '/my-page', element: <MyPage /> }
];
```

### 3. Add to navigation

```tsx
// src/components/Navigation.tsx
<nav>
    <Link to="/my-page">My Page</Link>
</nav>
```

## Adding a New Component

```tsx
// src/components/MyComponent.tsx
import { style } from '@stylexjs/stylex';

const container = style({
    padding: '16px',
    border: '1px solid var(--border)',
    borderRadius: '8px',
});

interface MyComponentProps {
    title: string;
    content: string;
}

export function MyComponent({ title, content }: MyComponentProps) {
    return (
        <div className={container}>
            <h2>{title}</h2>
            <p>{content}</p>
        </div>
    );
}
```

## API Integration

Use the configured API client:

```tsx
import { api } from '@/utils/api';

async function fetchMods() {
    try {
        const response = await api.get('/api/game/1/mods/all');
        return response.data;
    } catch (error) {
        console.error('Failed to fetch mods:', error);
        throw error;
    }
}
```

## Styling Guidelines

- Use StyleX for component-specific styles
- Use CSS custom properties for theming
- Follow the existing design system
- Ensure responsive design

## Testing

### Unit Tests

```bash
npm run test
```

Test files use the `.test.tsx` suffix:

```tsx
// src/components/MyComponent.test.tsx
import { render, screen } from '@testing-library/react';
import { MyComponent } from './MyComponent';

test('renders component', () => {
    render(<MyComponent title="Test" content="Content" />);
    expect(screen.getByText('Test')).toBeInTheDocument();
});
```

### E2E Tests

```bash
npm run test:e2e
```

E2E tests use Playwright and are located in `tests/e2e/`.

## Build and Deploy

```bash
npm run build
```

Builds the production bundle to `dist/`. The Docker build process copies this to the Nginx server.