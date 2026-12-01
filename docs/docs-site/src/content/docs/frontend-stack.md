---
title: "Frontend Stack"
description: "Technology stack for the SpaceDock frontend."
---

# Frontend Stack

SpaceDock's frontend uses a modern, type-safe technology stack.

## Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.x | UI framework |
| TypeScript | 5.x | Type safety |
| Vite | 6.x | Build tool and dev server |
| React Router | v7 | Client-side routing |
| StyleX | latest | CSS-in-JS with atomic classes |
| Radix UI | latest | Accessible UI primitives |
| Axios | latest | HTTP client |
| ESLint | latest | Code linting |
| Prettier | latest | Code formatting |
| Vitest | latest | Unit testing |
| Playwright | latest | E2E testing |

## Build Tool: Vite

Vite provides:
- Fast HMR (Hot Module Replacement)
- Optimized production builds
- ES Module support
- Rollup-based production bundling

## Styling: StyleX

StyleX is Facebook's CSS-in-JS solution that generates atomic CSS:

```tsx
import { style } from '@stylexjs/stylex';

const container = style({
    padding: '16px',
    backgroundColor: 'white',
    borderRadius: '8px',
});

// Generates: .spacedock-container { padding: 16px; background-color: white; border-radius: 8px; }
```

Benefits:
- Unique class names (no CSS conflicts)
- Tree-shaking of unused styles
- Runtime-free (styles resolved at build time)

## UI Primitives: Radix UI

Radix UI provides unstyled, accessible components:

- Focus management
- Keyboard navigation
- Screen reader support
- ARIA attributes

Custom styling is applied via StyleX.

## Type Safety

TypeScript provides end-to-end type safety:

```typescript
interface Mod {
    id: number;
    name: string;
    description: string;
    downloadCount: number;
    createdAt: Date;
}

async function fetchMod(id: number): Promise<Mod> {
    const response = await api.get('/api/mod/' + id);
    return response.data;
}
```

## Testing Strategy

- **Unit Tests**: Vitest with React Testing Library
- **E2E Tests**: Playwright
- **Visual Tests**: Playwright screenshots
- **Type Checks**: tsc --noEmit

## Package Manager

SpaceDock uses npm for dependency management:

```bash
npm install           # Install dependencies
npm run dev           # Start dev server
npm run build         # Build for production
npm run test          # Run tests
npm run lint          # Run ESLint
```