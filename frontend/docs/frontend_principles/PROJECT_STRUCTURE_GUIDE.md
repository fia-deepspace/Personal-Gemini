# Project Structure, Building & Maintenance Guide

## Table of Contents
1. Project Directory Structure
2. File Organization Patterns
3. Code Splitting & Modularity
4. Build Optimization
5. Performance Best Practices
6. Maintainability Patterns
7. Testing Strategy
8. Documentation Standards
9. Development Workflow
10. Deployment & Monitoring

---

## 1. Project Directory Structure

### Recommended Project Layout (Next.js/React)

```
my-app/
├── public/                          # Static assets
│   ├── images/
│   │   ├── logo.svg
│   │   ├── hero.png
│   │   └── icons/
│   ├── fonts/                       # Self-hosted fonts
│   │   ├── inter-regular.woff2
│   │   └── inter-bold.woff2
│   └── favicon.ico
│
├── src/
│   ├── app/                         # App router (Next.js 13+)
│   │   ├── layout.tsx               # Root layout
│   │   ├── page.tsx                 # Home page
│   │   ├── globals.css              # Global styles
│   │   └── (auth)/                  # Route groups
│   │       ├── login/
│   │       │   └── page.tsx
│   │       └── signup/
│   │           └── page.tsx
│   │
│   ├── components/                  # Reusable components
│   │   ├── common/                  # Used everywhere
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Navigation.tsx
│   │   │
│   │   ├── ui/                      # Design system components
│   │   │   ├── Button/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Button.module.css
│   │   │   │   └── index.ts
│   │   │   ├── Card/
│   │   │   ├── Input/
│   │   │   ├── Modal/
│   │   │   └── index.ts             # Barrel export
│   │   │
│   │   ├── sections/                # Page sections (not reused)
│   │   │   ├── HeroSection.tsx
│   │   │   ├── FeaturesSection.tsx
│   │   │   └── PricingSection.tsx
│   │   │
│   │   └── index.ts                 # Barrel export all
│   │
│   ├── hooks/                       # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useFetch.ts
│   │   ├── useLocalStorage.ts
│   │   ├── useDebounce.ts
│   │   ├── useWindowSize.ts
│   │   └── index.ts
│   │
│   ├── utils/                       # Utility functions
│   │   ├── api.ts                   # API/fetch calls
│   │   ├── formatting.ts            # Format dates, currency, etc.
│   │   ├── validation.ts            # Input validation
│   │   ├── constants.ts             # App constants
│   │   ├── helpers.ts               # Helper functions
│   │   └── index.ts
│   │
│   ├── types/                       # TypeScript types
│   │   ├── api.ts
│   │   ├── user.ts
│   │   ├── common.ts
│   │   └── index.ts
│   │
│   ├── styles/                      # Global & shared styles
│   │   ├── globals.css              # Global CSS
│   │   ├── variables.css            # CSS custom properties
│   │   ├── animations.css           # Keyframe animations
│   │   └── responsive.css           # Media queries
│   │
│   ├── context/                     # React Context (if not using Redux)
│   │   ├── AuthContext.tsx
│   │   ├── ThemeContext.tsx
│   │   └── index.ts
│   │
│   ├── middleware.ts                # Middleware (auth, logging, etc.)
│   ├── env.ts                       # Environment variables
│   └── config.ts                    # App configuration
│
├── tests/                           # Test files
│   ├── unit/
│   │   ├── utils.test.ts
│   │   └── helpers.test.ts
│   ├── components/
│   │   ├── Button.test.tsx
│   │   └── Card.test.tsx
│   ├── integration/
│   │   └── auth.test.ts
│   └── setup.ts
│
├── .github/                         # GitHub workflows
│   └── workflows/
│       ├── test.yml                 # Run tests on push
│       ├── deploy.yml               # Deploy on main branch
│       └── lint.yml                 # Lint on PR
│
├── .env.local                       # Local environment variables
├── .env.example                     # Example environment variables
├── .eslintrc.json                   # Linting rules
├── .prettierrc                      # Code formatting
├── tailwind.config.ts               # Tailwind configuration
├── tsconfig.json                    # TypeScript configuration
├── next.config.js                   # Next.js configuration
├── package.json                     # Dependencies
├── package-lock.json                # Locked versions
└── README.md                        # Project documentation
```

### Alternative: Astro Project Layout

```
astro-site/
├── public/
│   ├── images/
│   ├── fonts/
│   └── favicon.svg
│
├── src/
│   ├── layouts/
│   │   ├── Layout.astro             # Main layout wrapper
│   │   └── BlogLayout.astro
│   │
│   ├── pages/
│   │   ├── index.astro              # Home page
│   │   ├── about.astro
│   │   ├── blog/
│   │   │   ├── index.astro
│   │   │   └── [slug].astro         # Dynamic routes
│   │   └── 404.astro
│   │
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── BlogCard.astro
│   │   └── common/
│   │
│   ├── content/                     # Content collections
│   │   ├── blog/
│   │   │   └── post-1.md
│   │   └── config.ts
│   │
│   ├── styles/
│   │   ├── global.css
│   │   └── variables.css
│   │
│   ├── utils/
│   │   ├── api.ts
│   │   └── formatting.ts
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   └── env.d.ts
│
├── astro.config.mjs
├── tsconfig.json
└── package.json
```

---

## 2. File Organization Patterns

### Pattern 1: Barrel Exports (Index.ts)

Make imports cleaner by grouping exports:

```typescript
// components/ui/index.ts
export { Button } from './Button';
export { Card } from './Card';
export { Input } from './Input';
export { Modal } from './Modal';
export type { ButtonProps, CardProps } from './types';

// Usage: Instead of...
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

// ...you can do:
import { Button, Card } from '@/components/ui';
```

### Pattern 2: Component Folder Structure

Keep component files together:

```
components/Button/
├── Button.tsx              # Component
├── Button.module.css       # Styles
├── Button.test.tsx         # Tests
├── index.ts               # Exports
└── types.ts               # Props types (optional)
```

**Don't scatter related files across the project.**

### Pattern 3: Atomic Design (Optional)

For complex UIs, organize by level of abstraction:

```
components/
├── atoms/                  # Smallest, independent components
│   ├── Button.tsx
│   ├── Label.tsx
│   ├── Input.tsx
│   └── Icon.tsx
│
├── molecules/              # Combinations of atoms
│   ├── FormField.tsx       # Input + Label
│   ├── SearchBox.tsx       # Input + Button
│   └── UserCard.tsx        # Multiple atoms
│
├── organisms/              # Complex combinations
│   ├── Header.tsx
│   ├── Navigation.tsx
│   ├── AuthForm.tsx
│   └── ProductGrid.tsx
│
└── templates/              # Page layouts
    ├── PageLayout.tsx
    ├── AuthLayout.tsx
    └── BlogLayout.tsx
```

**Benefit**: Clear hierarchy, easy to find components by complexity

### Pattern 4: Feature-Based Organization

Group files by feature instead of type:

```
features/
├── auth/
│   ├── components/
│   │   ├── LoginForm.tsx
│   │   ├── SignupForm.tsx
│   │   └── LogoutButton.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useLogin.ts
│   ├── utils/
│   │   └── authValidation.ts
│   ├── types/
│   │   └── auth.ts
│   └── index.ts
│
├── dashboard/
│   ├── components/
│   ├── hooks/
│   ├── utils/
│   └── index.ts
│
└── blog/
    ├── components/
    ├── hooks/
    └── utils/
```

**Benefit**: Self-contained features, easy to remove/refactor

---

## 3. Code Splitting & Modularity

### Strategy 1: Route-Based Code Splitting

Load JavaScript only for the current route:

```typescript
// Next.js automatically code-splits at pages
// Each route gets its own chunk
export default function Dashboard() {
  return <div>Dashboard content</div>;
}
```

### Strategy 2: Component-Based Code Splitting

Lazy load heavy components:

```typescript
import dynamic from 'next/dynamic';

// Heavy component loaded only when needed
const DataVisualization = dynamic(() => import('./DataViz'), {
  loading: () => <div>Loading chart...</div>,
  ssr: false, // Don't render on server
});

export default function Dashboard() {
  const [showChart, setShowChart] = useState(false);

  return (
    <div>
      <button onClick={() => setShowChart(true)}>Show Chart</button>
      {showChart && <DataVisualization />}
    </div>
  );
}
```

### Strategy 3: Library Code Splitting

Separate third-party libraries from app code:

```javascript
// next.config.js
module.exports = {
  webpack: (config, { isServer }) => {
    config.optimization.splitChunks.cacheGroups = {
      react: {
        test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
        name: 'react-vendors',
        priority: 10,
      },
      ui: {
        test: /[\\/]node_modules[\\/](@headlessui|@radix-ui)[\\/]/,
        name: 'ui-vendors',
        priority: 9,
      },
      common: {
        minChunks: 2,
        priority: 8,
        reuseExistingChunk: true,
      },
    };
    return config;
  },
};
```

### Strategy 4: Keep Utilities Pure

Make utilities independent and tree-shakeable:

```typescript
// ✅ GOOD - Each function is independent
// utils/formatting.ts
export const formatDate = (date: Date): string => {
  return date.toLocaleDateString();
};

export const formatCurrency = (amount: number): string => {
  return `$${amount.toFixed(2)}`;
};

export const formatPercent = (value: number): string => {
  return `${(value * 100).toFixed(1)}%`;
};

// Only imports what's used
import { formatDate } from '@/utils/formatting';

// ❌ BAD - Forces importing entire file
export default {
  formatDate: () => {},
  formatCurrency: () => {},
  formatPercent: () => {},
};
```

---

## 4. Build Optimization

### Image Optimization

```typescript
import Image from 'next/image';

// Optimizes, lazy loads, respects viewport
<Image
  src="/image.jpg"
  alt="Description"
  width={400}
  height={300}
  priority={false}           // Only true for above-fold images
  quality={75}               // Compress to 75% quality
  placeholder="blur"         // Show blur while loading
  blurDataURL="data:image..."
/>
```

### CSS Optimization

```javascript
// next.config.js - Use Tailwind (auto-purges unused CSS)
module.exports = {
  experimental: {
    optimizePackageImports: ['@headlessui/react'],
  },
};
```

**Tailwind automatically removes unused CSS in production:**
- Input: 100KB of Tailwind utilities
- Output: 10-20KB of actual used classes

### Font Optimization

```typescript
// app/layout.tsx
import { Inter, Playfair_Display } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], weight: ['400', '600'] });
const playfair = Playfair_Display({ subsets: ['latin'], weight: '700' });

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Fonts are optimized: preloaded, inline critical CSS */}
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
```

### Bundle Analysis

```bash
# Install analyzer
npm install --save-dev @next/bundle-analyzer

# Analyze bundle
npm run analyze
```

```javascript
// next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer({});
```

---

## 5. Performance Best Practices

### Web Vitals Optimization

```typescript
// pages/_app.tsx
import { useReportWebVitals } from 'next/web-vitals';

export default function App() {
  useReportWebVitals((metric) => {
    console.log(`${metric.name}: ${metric.value}ms`);
    
    // Send to analytics
    if (metric.value > 3000) {
      // Alert on slow metrics
      console.warn(`Slow ${metric.name}`);
    }
  });

  return <div>App</div>;
}
```

### Avoid Common Bottlenecks

```typescript
// ❌ BAD - Re-fetches on every render
const Component = () => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    fetch('/api/data').then(setData); // Runs every render!
  }); // Missing dependency array
};

// ✅ GOOD - Fetches once on mount
const Component = () => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    fetch('/api/data').then(setData);
  }, []); // Empty array = run once
};

// ✅ BETTER - Use SWR for caching
import useSWR from 'swr';

const Component = () => {
  const { data } = useSWR('/api/data', fetch);
};
```

### Memoization Strategy

```typescript
// Only memoize if component re-renders often with same props
const ExpensiveComponent = React.memo(({ data }) => {
  // Only re-renders if `data` changes
  return <div>{renderComplexUI(data)}</div>;
}, (prevProps, nextProps) => {
  // Custom comparison
  return prevProps.data.id === nextProps.data.id;
});

// Memoize callbacks to prevent child re-renders
const Parent = () => {
  const [count, setCount] = useState(0);
  
  const handleClick = useCallback(() => {
    setCount(c => c + 1);
  }, []); // Empty = never changes
  
  return <Child onClick={handleClick} />; // Child doesn't re-render
};
```

---

## 6. Maintainability Patterns

### Naming Conventions

**Be Explicit**
```typescript
// ❌ BAD
const h = () => {};
const fn = (x) => x * 2;
const d = new Date();

// ✅ GOOD
const calculateTotalPrice = () => {};
const doubleValue = (x) => x * 2;
const currentDate = new Date();
```

**Function Naming by Type**
```typescript
// Fetchers
const fetchUsers = async () => {};
const getUserById = async (id) => {};

// Handlers
const handleClick = () => {};
const handleSubmit = (e) => {};
const onUserSelect = (userId) => {};

// Checkers
const isUserLoggedIn = (user) => {};
const hasPermission = (user, action) => {};
const validateEmail = (email) => {};

// Getters/Setters
const getPrice = () => {};
const setPrice = () => {};
```

### Error Handling Pattern

```typescript
type Result<T> = 
  | { success: true; data: T }
  | { success: false; error: string };

// Instead of throw/catch, return Result
const fetchUser = async (id: string): Promise<Result<User>> => {
  try {
    const response = await fetch(`/api/users/${id}`);
    if (!response.ok) {
      return { success: false, error: 'User not found' };
    }
    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: 'Network error' };
  }
};

// Usage
const result = await fetchUser('123');
if (result.success) {
  console.log(result.data.name);
} else {
  console.error(result.error);
}
```

### Constants & Configuration

```typescript
// constants.ts
export const API_TIMEOUT = 5000;
export const MAX_RETRIES = 3;
export const CACHE_DURATION = 1000 * 60 * 5; // 5 minutes

export const API_ENDPOINTS = {
  USERS: '/api/users',
  POSTS: '/api/posts',
  COMMENTS: '/api/comments',
} as const;

export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  GUEST: 'guest',
} as const;

// Usage
const endpoint = API_ENDPOINTS.USERS;
const isAdmin = role === USER_ROLES.ADMIN;
```

### Avoid Magic Numbers

```typescript
// ❌ BAD
if (items.length > 10) { ... }
const timeout = 5000;

// ✅ GOOD
const MAX_ITEMS_PER_PAGE = 10;
const API_TIMEOUT_MS = 5000;

if (items.length > MAX_ITEMS_PER_PAGE) { ... }
const timeout = API_TIMEOUT_MS;
```

---

## 7. Testing Strategy

### Test Structure

```typescript
// Button.test.tsx
import { render, screen } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders text correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Click</Button>);
    screen.getByText('Click').click();
    expect(onClick).toHaveBeenCalled();
  });

  it('is disabled when prop is true', () => {
    render(<Button disabled>Click</Button>);
    expect(screen.getByText('Click')).toBeDisabled();
  });
});
```

### Test Types

**Unit Tests** - Test single function/component
```typescript
const add = (a, b) => a + b;
test('adds 1 + 2 to equal 3', () => {
  expect(add(1, 2)).toBe(3);
});
```

**Integration Tests** - Test components working together
```typescript
test('user can login and see dashboard', () => {
  render(<App />);
  const input = screen.getByRole('textbox');
  userEvent.type(input, 'password');
  screen.getByRole('button').click();
  expect(screen.getByText('Dashboard')).toBeInTheDocument();
});
```

**E2E Tests** - Test full user flows (Playwright/Cypress)
```typescript
test('user signup and receives confirmation email', async ({ page }) => {
  await page.goto('https://app.com/signup');
  await page.fill('input[name="email"]', 'test@example.com');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/confirm-email');
});
```

---

## 8. Documentation Standards

### README.md Template

```markdown
# Project Name

Brief description of what the project does.

## Features

- Feature 1
- Feature 2
- Feature 3

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

\`\`\`bash
npm install
npm run dev
\`\`\`

## Project Structure

```
src/
├── components/  # Reusable components
├── pages/       # Page components
├── utils/       # Utility functions
└── styles/      # Global styles
```

## Development

\`\`\`bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run test     # Run tests
npm run lint     # Run linter
\`\`\`

## Deployment

Deploy to Vercel:

\`\`\`bash
npm install -g vercel
vercel
\`\`\`

## Contributing

1. Create feature branch
2. Make changes
3. Run tests
4. Submit pull request

## License

MIT
\`\`\`

### Code Comments

```typescript
// ✅ GOOD - Explains WHY, not WHAT
// Use debounce to avoid excessive API calls during typing
const handleSearch = useCallback(
  debounce(async (query: string) => {
    const results = await searchAPI(query);
    setResults(results);
  }, 300),
  []
);

// ❌ BAD - Redundant, explains obvious code
// Increment i
i++;

// Set user data
setUser(userData);
```

---

## 9. Development Workflow

### Git Branching Strategy

```
main                    # Production
  └── dev             # Development
      ├── feature/auth-login
      ├── feature/user-dashboard
      ├── bugfix/header-mobile
      └── refactor/component-simplify
```

### Commit Message Convention

```
type(scope): subject

feat(auth): add login form validation
fix(nav): mobile menu not closing on click
refactor(utils): simplify date formatting
docs(readme): update installation instructions
style(button): adjust padding and colors
test(api): add unit tests for user endpoint
```

### PR Checklist

- [ ] Code follows project style
- [ ] No console errors
- [ ] Tests pass
- [ ] No unnecessary dependencies added
- [ ] Accessibility checked
- [ ] Performance impact considered
- [ ] Documentation updated

### Code Review Checklist

1. **Correctness**: Does it work as intended?
2. **Maintainability**: Will others understand it?
3. **Performance**: Any bottlenecks or memory leaks?
4. **Security**: Any vulnerabilities?
5. **Testing**: Adequate test coverage?
6. **Style**: Follows project conventions?

---

## 10. Deployment & Monitoring

### Pre-Deploy Checklist

```bash
# Run tests
npm run test

# Run linter
npm run lint

# Build for production
npm run build

# Check bundle size
npm run analyze

# Run accessibility audit
npm run audit:a11y

# Run performance audit
npm run audit:lighthouse
```

### Environment Variables

```
# .env.example - Commit this
NEXT_PUBLIC_API_URL=https://api.example.com
DATABASE_URL=<keep-secret>
STRIPE_SECRET_KEY=<keep-secret>

# .env.local - Don't commit this
NEXT_PUBLIC_API_URL=https://api.example.com
DATABASE_URL=postgresql://...
STRIPE_SECRET_KEY=sk_...
```

### Deployment Platforms

**Vercel** (Best for Next.js)
```bash
npm run build
vercel
```

**Netlify** (Great for Astro/static)
```bash
npm run build
netlify deploy --prod --dir dist
```

**Docker** (Any framework)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start"]
```

### Monitoring & Analytics

```typescript
// Track performance metrics
import { reportWebVitals } from 'web-vitals';

reportWebVitals((metric) => {
  // Send to analytics service
  analytics.track('web_vital', {
    name: metric.name,
    value: metric.value,
  });
});

// Track errors
window.addEventListener('error', (event) => {
  logger.error('Unhandled error', {
    message: event.message,
    stack: event.error?.stack,
  });
});

// Track unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  logger.error('Unhandled rejection', {
    reason: event.reason,
  });
});
```

---

## Quick Reference: Project Setup Command

```bash
# Create new Next.js project
npx create-next-app@latest my-app --typescript --tailwind

# Install common dependencies
npm install react-query axios zustand date-fns

# Install dev dependencies
npm install -D vitest @testing-library/react @testing-library/jest-dom

# Add linting
npm install -D eslint eslint-config-next prettier

# Create folder structure
mkdir -p src/{components/{ui,sections},pages,utils,hooks,types,styles}

# Initialize git
git init
git add .
git commit -m "initial commit"
```

---

## Summary: Fast, Clean, Maintainable Code

**Fast**:
- Code splitting by routes and components
- Image and font optimization
- Lazy load non-critical content
- Minimize bundle size (tree-shaking)

**Clean**:
- Organized folder structure
- Clear naming conventions
- Single responsibility per file
- DRY (Don't Repeat Yourself) principles

**Maintainable**:
- Self-documenting code
- Test coverage
- Consistent patterns
- Easy to find and modify

**Dynamic**:
- Modular components
- Reusable utilities
- Feature-based organization
- Configuration-driven options

**Easy to Edit**:
- Clear file organization
- Obvious where to add features
- Barrel exports for cleaner imports
- Consistent conventions across codebase
