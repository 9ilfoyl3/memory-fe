# UI Components

This directory contains shadcn/ui components migrated from the Next.js frontend.

## Components

All components have been migrated with the following changes:
- Removed `"use client"` directives (not needed in Vite/React)
- Updated import paths to use `@/` alias
- All components use the `cn` utility from `@/lib/utils`

### Available Components

- **Button** - Versatile button component with multiple variants and sizes
- **Card** - Card container with header, content, and footer sections
- **Dialog** - Modal dialog component built on Radix UI
- **Progress** - Progress bar component
- **Skeleton** - Loading skeleton component
- **Toast** - Toast notification system with provider and viewport
- **Toaster** - Toast container component that manages toast notifications

## Usage

Import components from the index file:

```tsx
import { Button, Card, Dialog, Toast, Toaster } from '@/components/ui';
```

Or import individual components:

```tsx
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
```

## Toast System

The toast system requires the `useToast` hook:

```tsx
import { useToast } from '@/lib/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';

function App() {
  return (
    <>
      {/* Your app content */}
      <Toaster />
    </>
  );
}

function MyComponent() {
  const { toast } = useToast();
  
  const showToast = () => {
    toast({
      title: "Success",
      description: "Your action was completed",
    });
  };
  
  return <button onClick={showToast}>Show Toast</button>;
}
```

## Dependencies

These components require the following dependencies:
- `@radix-ui/react-slot`
- `@radix-ui/react-dialog`
- `@radix-ui/react-progress`
- `@radix-ui/react-toast`
- `class-variance-authority`
- `lucide-react` (for icons)
- `clsx` and `tailwind-merge` (for the `cn` utility)

All dependencies have been installed in the project.
