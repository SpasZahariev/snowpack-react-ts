# AGENTS.md - AI Agent Guidelines

This document provides essential context for AI agents working on this codebase.

## Project Overview

This is a **personal portfolio website** for Spas Zahariev, built with React 19 and TypeScript, using **Bun** as the runtime, package manager, and bundler, with **Tailwind CSS v4** for styling.

**Live sections**: Introduction, Experience, Featured Projects, Latest Posts, Skills, Certifications, Education, Contact

## Tech Stack

| Category | Technology |
|----------|------------|
| Runtime & Bundler | Bun 1.3+ |
| Framework | React 19 |
| Language | TypeScript 5.x |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |
| Particles | @tsparticles/react |
| Testing | Bun test runner + @testing-library/react |
| Formatting | Prettier |

## Quick Reference

### Commands

```bash
bun install          # Install dependencies
bun run start        # Start dev server (port 3000)
bun run build        # Production build → ./build/
bun test             # Run tests
bun run format       # Format code with Prettier
bun run lint         # Check formatting
```

### Key Paths

```
src/index.tsx              # Application entry point
src/pages/app/App.tsx      # Home page (contains all sections)
src/content/               # Page content: profile.ts, projects.ts, blog/*.md
src/components/            # Reusable components
src/components/ui/         # Shared UI components (Button, Chip, Drawer, IconLink)
src/styles/globals.css     # Tailwind entry point with theme config
scripts/build.ts           # Production build script
scripts/pages.tsx          # Prerenders every page and the sitemap
scripts/dev.ts             # Development server script
public/index.html          # HTML template
build/                     # Git submodule → github.com/SpasZahariev/spas-zahariev (GitHub Pages)
awesome-cv/                # Git submodule for generating the LaTeX resume
```

## Project Structure

```
├── src/
│   ├── index.tsx                    # Entry point, hydrates the prerendered page
│   ├── styles/
│   │   └── globals.css              # Tailwind CSS with theme configuration
│   ├── pages/app/
│   │   ├── App.tsx                  # Main app component (all Tailwind)
│   │   └── App.test.tsx             # App tests
│   └── components/
│       ├── ui/                      # Shared UI components
│       │   ├── Button.tsx           # Custom button component
│       │   ├── Chip.tsx             # Technology badge component
│       │   ├── Drawer.tsx           # Mobile drawer component
│       │   ├── IconLink.tsx         # Icon link wrapper
│       │   └── index.ts             # Barrel export
│       ├── common/                  # Shared components
│       │   ├── FadeInSection/       # Scroll-triggered animations
│       │   └── MobileMenu/  # Mobile nav drawer
│       ├── navbar/                  # Navigation bar
│       ├── ProjectCard/             # Card for every project
│       ├── SystemsPanel/            # Work figures in the hero
│       └── ParticlesBackground/     # Lazy-loaded decorative background
├── scripts/
│   ├── build.ts                     # Bun + Tailwind build
│   └── dev.ts                       # Dev server with Tailwind
├── public/                          # Static assets
├── optimised-images/                # Build-time image source
├── test/
│   └── setup.ts                     # Test setup (jest-dom)
├── postcss.config.js                # PostCSS configuration
├── build/                           # Production output (git submodule: spas-zahariev)
└── awesome-cv/                      # LaTeX resume source (git submodule)
```

### Submodule Notes

- `build/` is a git submodule that stores production-ready website assets intended for deployment.
- `awesome-cv/` is a git submodule used to build and maintain the LaTeX resume.

## Tailwind CSS Configuration

This project uses **Tailwind CSS v4** with theme configuration in `src/styles/globals.css`:

The palette is Catppuccin Macchiato. Use the theme names as `text-{color}`, `bg-{color}`, etc.:

- Backgrounds: `base`, `mantle`, `crust`; borders: `surface0`, `surface1`, `surface2`
- Text: `text` for headings, `subtext1` for body, `subtext0` for secondary
- Accents: `pink` for actions, `mauve` for labels

`font-sans` is Open Sans and `font-mono` is JetBrains Mono, both self-hosted in `public/fonts/`.

## Component Patterns

### Creating Components (React 19 + TypeScript)

```typescript
import { useState, useCallback } from 'react';

interface Props {
  title: string;
  onAction: () => void;
}

function ComponentName({ title, onAction }: Props) {
  const [state, setState] = useState(false);
  
  const handleClick = useCallback(() => {
    onAction();
  }, [onAction]);

  return (
    <div className="p-4 bg-base">
      <h2 className="text-xl text-text font-semibold">{title}</h2>
    </div>
  );
}

export default ComponentName;
```

### Using Shared UI Components

```tsx
import { Button, Chip, IconLink } from '../ui';
import { Github, ExternalLink } from 'lucide-react';

// Button variants
<Button variant="primary">Primary</Button>
<Button variant="outline" href="mailto:...">Contact</Button>
<Button variant="ghost">Ghost</Button>

// Chip for technology badges
<Chip label="React" />
<Chip label="TypeScript" variant="outlined" />

// Icon links
<IconLink href="https://github.com/..." target="_blank" label="GitHub">
  <Github size={24} />
</IconLink>
```

## Build System

### Development (`bun run start`)

- Runs `scripts/dev.ts`
- Builds Tailwind CSS to `.dev-build/styles.css`
- Builds JS bundle to `.dev-build/myMegaBundle.js` and `.dev-build/chunks/`
- Prerenders the pages into `.dev-build/`
- Serves on `http://localhost:3000`
- Watches for file changes and rebuilds both CSS and JS

### Production (`bun run build`)

- Runs `scripts/build.ts`
- Builds minified Tailwind CSS to `build/styles.css`
- Builds minified JS bundle to `build/myMegaBundle.js`, with one chunk per page in `build/chunks/`
- Copies images, fonts, and PDF to `build/`
- Prerenders the home and blog pages, and writes `sitemap.xml` (`scripts/pages.tsx`)
- Clears `build/` contents but **never removes `build/.git`** so `build/` stays a **git submodule** of [spas-zahariev](https://github.com/SpasZahariev/spas-zahariev) (live site: `https://spaszahariev.github.io/spas-zahariev/`). After building, commit and push **inside `build/`** to publish.

**Submodule setup (once):** `git submodule update --init --recursive` after clone; or `git submodule add https://github.com/SpasZahariev/spas-zahariev.git build` if not present.

## Testing

### Running Tests

```bash
bun test                    # Run all tests
bun test --watch            # Watch mode
bun test src/pages/app/     # Run specific tests
```

### Writing Tests

```typescript
import { render, screen } from '@testing-library/react';
import ComponentName from './ComponentName';

test('describes what it tests', () => {
  render(<ComponentName />);
  expect(screen.getByText(/expected text/i)).toBeInTheDocument();
});
```

## Common Tasks

### Adding a New Section

1. Put its content in `src/content/profile.ts`
2. Add a `<Section>` in `App.tsx`; it handles the heading and the scroll animation
3. Use Tailwind classes for all styling
4. Markup must render the same on the server and in the browser: read `window` only in effects

### Adding a Project

1. Add an entry to `FEATURED_PROJECTS` or `MORE_PROJECTS` in `src/content/projects.ts`
2. Add each screenshot (16:9) to `public/images/projects/<project>/` as `<name>-480.webp`, `<name>-800.webp` and `<name>-1600.webp`

### Adding a Blog Post

1. Create `src/content/blog/<slug>.md` with `title`, `date` (YYYY-MM-DD), `description` and optional comma-separated `tags` in the frontmatter
2. Put images and SVG diagrams in `public/images/blog/` and embed them with `![alt text](../../images/blog/<name>.svg)`
3. Optional: a 1200x630 social card at `public/images/blog/cards/<slug>.png`
4. `bun run build` generates `/blog/<slug>/` with its own metadata (`scripts/pages.tsx`)

### Adding Dependencies

```bash
bun add package-name          # Runtime dependency
bun add -d package-name       # Dev dependency
```

## Important Notes

### React 19 Patterns

- Uses `hydrateRoot` on prerendered HTML
- Functional components only
- Use `useCallback` for stable function references
- Use proper TypeScript interfaces (not `type Props = {}`)

### Tailwind v4 Specifics

- Theme configured in CSS file (`src/styles/globals.css`) using `@theme`
- Custom colors defined as CSS variables (`--color-*`)
- There is no `tailwind.config.ts`

### Bun-Specific Behavior

- TypeScript transpiled by Bun, not tsc
- Tailwind CSS built via `@tailwindcss/cli`
- No Webpack or Babel needed

## File Locations Quick Reference

| What | Where |
|------|-------|
| Entry point | `src/index.tsx` |
| Main component | `src/pages/app/App.tsx` |
| Tailwind config | `src/styles/globals.css` |
| UI components | `src/components/ui/` |
| Build script | `scripts/build.ts` |
| Dev server | `scripts/dev.ts` |
| HTML template | `public/index.html` |
| Resume PDF | `public/Spas-Zahariev-CV.pdf` |

## Debugging

### Build Issues

- Check Tailwind theme configuration in `src/styles/globals.css`
- Verify color names match the `@theme` block
- Check `@theme` block for proper CSS variable format

### Dev Server Issues

- Default port is 3000 (changed from 4000)
- Check `.dev-build/` for generated files
- Kill process on port if "EADDRINUSE" error

### Type Errors

- Run `bunx tsc --noEmit` to check types
- Ensure React 19 types are installed (`@types/react@^19`)

## Do Not Modify

- `bun.lock` - Managed by Bun
- `build/*` (except `.git`) - Regenerated by `bun run build`; publish by committing inside the `build/` submodule
- `.dev-build/` - Generated during development
- `node_modules/` - Managed by Bun
