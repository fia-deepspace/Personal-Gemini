import { Document } from '../types/chat';

export const documentsDatabase: Record<string, Document> = {
  'nextjs-app-router': {
    id: 'nextjs-app-router',
    title: 'Next.js App Router Architecture',
    category: 'Framework Architecture',
    readTime: '6 min read',
    author: 'Vercel Architecture Team',
    lastUpdated: 'May 2026',
    content: `# Next.js App Router Architecture Guide

The Next.js App Router introduces a revolutionary model for building modern React applications using React Server Components (RSC). This guide highlights the key design paradigms, performance characteristics, and structure guidelines.

## 1. Core Paradigms

### Server Components vs. Client Components
By default, all components in the \`app\` directory are React Server Components. This keeps the bundle size of client-side Javascript near zero since rendering happens entirely on the server.

*   **Server Components (\`RSC\`):** Great for fetching data, accessing databases, and heavy processing. They compile HTML on the server and stream it to the client.
*   **Client Components (\`use client\`):** Required when adding client-side interactivity, using event listeners (\`onClick\`, \`onChange\`), and React hooks (\`useState\`, \`useEffect\`).

### Streaming & Suspense
Next.js supports incremental rendering, letting you stream content as it's prepared by the server. Using \`loading.tsx\` or wrapping slow-loading components in \`<Suspense>\` keeps the initial page load fast and interactive.

\`\`\`tsx
import { Suspense } from 'react';
import { HeavyDashboardComponent } from './HeavyDashboard';
import { SkeletonLoader } from '@/components/ui';

export default function Page() {
  return (
    <section>
      <h1>Analytics Console</h1>
      <Suspense fallback={<SkeletonLoader />}>
        <HeavyDashboardComponent />
      </Suspense>
    </section>
  );
}
\`\`\`

## 2. Dynamic Routing & Layouts
Routing in the App Router is file-system based and structured using folders:
*   \`layout.tsx\`: Preserves state and remains interactive across navigations. Excellent for sidebars and persistent navigation.
*   \`page.tsx\`: The unique leaf component representing the route.
*   \`template.tsx\`: Similar to layouts, but creates a new instance on every navigation (triggering mount animations).

## 3. Recommended Optimization Strategies
1.  **Server Actions:** Leverage server-side mutations directly inside forms without building explicit REST APIs.
2.  **Route Segment Config:** Set options like \`revalidate = 3600\` to cache dynamic server pages statically for an hour.
3.  **Client/Server Interleaving:** Always keep client component trees leaf-level to maximize the amount of code executed solely on the server.
`
  },
  'css-architecture': {
    id: 'css-architecture',
    title: 'Advanced CSS Design Tokens',
    category: 'Design Engineering',
    readTime: '5 min read',
    author: 'Design Tokens Group',
    lastUpdated: 'May 2026',
    content: `# Advanced CSS Design Tokens & Architecture

Vanilla CSS custom properties (variables) represent the state of the art in flexible design systems. When engineered properly, they offer dynamic, run-time theme modifications without CSS re-compilation or heavy JavaScript overhead.

## 1. Custom Property HSL Scaling
Instead of defining static hex codes for colors, define HSL components. This allows you to construct transparent variations, shades, and tints on the fly.

\`\`\`css
:root {
  /* HSL Color Tokens */
  --primary-h: 263;
  --primary-s: 85%;
  --primary-l: 55%;
  
  /* Compound Base Colors */
  --primary: hsl(var(--primary-h), var(--primary-s), var(--primary-l));
  
  /* Generated Transparent Variations */
  --primary-hover: hsl(var(--primary-h), var(--primary-s), calc(var(--primary-l) - 10%));
  --primary-glow: hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.15);
}
\`\`\`

## 2. Semantic Theme Layering
Never bind layout classes directly to visual primitives. Instead, map layout properties to semantic custom variables:

| Visual Token | Light Theme | Dark Theme |
| :--- | :--- | :--- |
| \`--bg-primary\` | \`#ffffff\` | \`#090d16\` |
| \`--text-primary\` | \`#1a1a1a\` | \`#ffffff\` |
| \`--border-subtle\` | \`rgba(0,0,0,0.08)\` | \`rgba(255,255,255,0.08)\` |

## 3. Glassmorphic UI Engineering
Modern, premium interfaces rely heavily on glassmorphism to establish a luxurious sense of depth. This is achieved through backdrops, thin translucent borders, and subtle radial gradient overlays:

\`\`\`css
.glass-panel {
  background: rgba(17, 25, 40, 0.7);
  backdrop-filter: blur(12px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  border-radius: 12px;
}
\`\`\`
`
  },
  'agentic-coding': {
    id: 'agentic-coding',
    title: 'Agentic Coding & Automation Protocol',
    category: 'AI Systems',
    readTime: '4 min read',
    author: 'DeepMind Advanced Coding Group',
    lastUpdated: 'May 2026',
    content: `# fia-deepspace  Agentic Coding Protocol (v2.1)

This protocol outlines the cognitive architecture governing AI pair-programming systems. It focuses on clean abstractions, modular ownership of logic, and non-destructive code modifications.

## 1. The Principle of Architectural Guardrails
Before writing any executable script or modifying source code, an agentic system must evaluate current workspace guidelines to prevent visual drift, structure fragmentation, and overlapping dependencies.

### Key Rules
*   **Encapsulation:** Keep UI component style sheets locally nested (\`Component.module.css\`).
*   **Pure Abstractions:** Keep logic in decoupled custom React hooks rather than inline functions.
*   **Composition Over Patching:** Build reusable structures rather than nesting conditions in monoliths.

## 2. Multi-Step Execution Flow
\`\`\`mermaid
graph TD
    A[Understand Intent] --> B[Map Architecture]
    B --> C[Establish Pure Tokens]
    C --> D[Develop Encapsulated Blocks]
    D --> E[Simulate & Validate]
\`\`\`

## 3. Visual Standard Guidelines
All agent-generated projects must look high-end. This means avoiding standard browser-default elements, incorporating rich color-harmony palettes, offering elegant responsive states, and maintaining dark-mode-first designs.
`
  },
  'ux-principles': {
    id: 'ux-principles',
    title: 'Premium UX Design & Micro-animations',
    category: 'Design Systems',
    readTime: '5 min read',
    author: 'UX/UI Guild',
    lastUpdated: 'May 2026',
    content: `# Premium UX Design & Micro-animations Guidelines

Visual excellence sets professional platforms apart. Dynamic response signals, fluid layout transitions, and high-contrast accessibility are critical elements of high-end frontend architecture.

## 1. Interactive States Checklist
All interactive components must support six key states:
1.  **Rest/Default:** Clean, proportional, readable.
2.  **Hover:** Subtle scale increase (\`1.02x\`), glow addition, color shift.
3.  **Active/Pressed:** Visual sink effect (\`0.98x\` scale, shadow reduction).
4.  **Focused:** Clear outline or ring, crucial for keyboard accessibility.
5.  **Disabled:** De-saturated, low-opacity, and \`cursor: not-allowed\`.
6.  **Loading:** Non-blocking spinner or shimmering state placeholder.

## 2. Animation Physics
Avoid linear movements. Modern web design utilizes **cubic-bezier** easing curves to replicate natural physical momentum:

\`\`\`css
/* High-end snapping enter transitions */
--transition-spring: transform 450ms cubic-bezier(0.34, 1.56, 0.64, 1);
--transition-smooth: all 250ms cubic-bezier(0.4, 0, 0.2, 1);
\`\`\`

## 3. Typography Sizing Scale
Maintain strict visual hierarchies. Use a standard **Major Third** size scale for perfect ratios:
*   \`H1\` (Dashboard Title): \`32px\` (Font-weight: 700)
*   \`H2\` (Panel Heading): \`24px\` (Font-weight: 600)
*   \`H3\` (Widget Title): \`18px\` (Font-weight: 600)
*   \`Body Text\`: \`15px\` (Font-weight: 400, Line-height: 1.6)
*   \`Caption/Labels\`: \`12px\` (Font-weight: 500, Letter-spacing: 0.05em)
`
  }
};
