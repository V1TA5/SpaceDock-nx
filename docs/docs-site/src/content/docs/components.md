---
title: "Components"
description: "Reusable UI component library for SpaceDock."
---

# Components

SpaceDock provides a set of reusable UI components built on Radix UI primitives and styled with StyleX.

## Card Components

### Card

A container for content with optional header and footer.

```tsx
import { Card } from '@/components/Card';

<Card>
  <Card.Header title="Card Title" subtitle="Card subtitle" />
  <Card.Body>
    Card content goes here.
  </Card.Body>
  <Card.Footer>
    <Button>Primary Action</Button>
  </Card.Footer>
</Card>
```

### ItemCard

A specialized card for displaying items in lists (mods, games, etc.).

```tsx
import { ItemCard } from '@/components/ItemCard';

<ItemCard
  title="Mod Title"
  description="Mod description"
  image="/path/to/image.jpg"
  link="/mods/123"
  author="Author Name"
  downloadCount="1.2k"
  rating="4.5/5"
/>
```

## Buttons

### Button

Primary action button with various variants.

```tsx
import { Button } from '@/components/Button';

<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button disabled>Disabled</Button>
```

## Layout Components

### Container

Centered container with max-width.

```tsx
import { Container } from '@/components/Container';

<Container>
  Content is centered and max 1200px wide.
</Container>
```

### Grid

Responsive grid layout.

```tsx
import { Grid } from '@/components/Grid';

<Grid columns={3}>
  <Grid.Item>Column 1</Grid.Item>
  <Grid.Item>Column 2</Grid.Item>
  <Grid.Item>Column 3</Grid.Item>
</Grid>
```

## Form Components

### Input

Text input with label and validation.

```tsx
import { Input } from '@/components/Input';

<Input
  label="Username"
  name="username"
  placeholder="Enter username"
  required
  error="Username is required"
/>
```

### Select

Dropdown select with options.

```tsx
import { Select } from '@/components/Select';

<Select label="Game" name="game" value={gameId}>
  <Select.Option value="1">Kerbal Space Program</Select.Option>
  <Select.Option value="2">Kerbal Space Program 2</Select.Option>
</Select>
```

## Feedback Components

### Badge

Small status indicator.

```tsx
import { Badge } from '@/components/Badge';

<Badge variant="success">Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="error">Error</Badge>
```

### Alert

Notification alert.

```tsx
import { Alert } from '@/components/Alert';

<Alert variant="info">Information message</Alert>
<Alert variant="success">Success message</Alert>
<Alert variant="error">Error message</Alert>
```