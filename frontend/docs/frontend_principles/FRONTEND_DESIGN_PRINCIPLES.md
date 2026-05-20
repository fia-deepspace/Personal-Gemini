# Frontend Design Principles & Guidelines

## Table of Contents
1. Design Fundamentals
2. Visual Hierarchy
3. Typography
4. Layout & Spacing
5. Color & Contrast
6. Interactive States
7. Accessibility
8. Performance & UX
9. Responsive Design
10. Best Practices Checklist

---

## 1. Design Fundamentals

### Core Design Principles

#### Clarity
- Every design decision should serve a purpose
- Remove anything that doesn't contribute to the user's goal
- Make it obvious where users should look and click next
- Information should be scannable at a glance

#### Consistency
- Use the same patterns, colors, and typography throughout
- Establish a design system and stick to it
- Consistent interactions build user trust and reduce cognitive load
- Visual language should feel unified across all screens

#### Hierarchy
- Size, color, position, and weight guide attention
- Most important elements should be largest, brightest, or most prominent
- Secondary information should be visually de-emphasized
- Create clear relationships between related elements

#### Simplicity
- Minimize complexity—every feature should earn its place
- Whitespace is your friend, not wasted space
- One clear action per screen/section reduces decision paralysis
- Complexity emerges from many simple, well-organized parts

#### Intentionality
- Every visual choice should be deliberate
- Avoid "because it looks good"—design decisions should have reasoning
- Question every element: does this serve the user?
- Design with purpose, not decoration

---

## 2. Visual Hierarchy

### Using Size

**Font Size Scale**
```
H1 (Headlines): 32-48px - Main page title
H2 (Subheadings): 24-32px - Section headers
H3 (Labels): 18-24px - Subsection headers
Body Text: 16px - Primary content
Small Text: 14px - Secondary info, captions
Extra Small: 12px - Metadata, hints
```

**Element Sizing**
- Primary CTA buttons: Large, prominent (48-56px height)
- Secondary buttons: Medium (40-44px height)
- Tertiary actions: Small (32-36px height)
- Icons: 16-20px inline, 24-32px standalone

### Using Color & Contrast

- Primary content: High contrast, bold color or dark text on light background
- Secondary content: Medium contrast, muted colors
- Tertiary/supporting: Low contrast, light gray or subtle shades
- Active/focused states: Use saturated, bright colors
- Disabled states: Low contrast, desaturated colors

### Using Position & Movement

- Most important element: Top-left (Western reading pattern) or center
- Secondary elements: Right of primary
- Actions: Bottom or floating on bottom-right (mobile patterns)
- Progressive disclosure: Hide complex options, show simple ones first

### Using Weight & Density

- Bold/heavy fonts: Headings, important labels
- Medium weight: Secondary headings, active states
- Regular weight: Body text, default state
- Generous spacing: Premium, calm feeling
- Dense spacing: Utilitarian, focused feeling

---

## 3. Typography

### Font Pairing Strategy

#### Minimalist Professional
- Heading: Inter, Roboto, or System fonts (sans-serif)
- Body: Inter, Roboto, or Open Sans (sans-serif)
- Max 1 font family for ultra-minimal sites

#### Modern + Elegant
- Heading: Poppins, Montserrat, or DM Sans (sans-serif, distinctive)
- Body: Inter, Lato, or Raleway (sans-serif, readable)

#### Editorial/Premium
- Heading: Playfair Display, Cormorant Garamond, or Lora (serif, elegant)
- Body: Inter, Raleway, or Lato (sans-serif, refined)

#### Playful/Contemporary
- Heading: Caveat, Fredoka, or Quicksand (rounded sans-serif, personality)
- Body: Poppins or DM Sans (sans-serif, friendly)

### Font Size & Line Height

```
Component                Font Size    Font Weight    Line Height
Large Heading (H1)       32-48px      600-700        1.2-1.3
Heading (H2)             24-32px      600            1.3-1.4
Subheading (H3)          18-24px      600            1.4-1.5
Body Text                16px         400            1.5-1.6
Small Text               14px         400            1.5-1.6
Button Text              14-16px      500-600        1.4
Caption/Meta             12px         400            1.4
```

### Typography Best Practices

1. **Limit to 2 font families** - One for headings, one for body
2. **Use font weight variation** instead of multiple fonts
3. **Adequate line spacing** - More whitespace = more readable
4. **Contrast between sizes** - Large headlines with small body text creates hierarchy
5. **Avoid thin fonts (<400)** - Hard to read at body text sizes
6. **Letter spacing for emphasis** - Increase letter-spacing on all-caps labels
7. **Text alignment** - Left or center (avoid right-aligned except in special cases)
8. **Character count per line** - 50-75 characters for optimal readability

### Font Loading

```css
/* Self-host for best performance */
@font-face {
  font-family: 'Inter';
  src: url('/fonts/inter-regular.woff2') format('woff2');
  font-weight: 400;
  font-display: swap; /* Show fallback while loading */
}

@font-face {
  font-family: 'Inter';
  src: url('/fonts/inter-bold.woff2') format('woff2');
  font-weight: 600;
  font-display: swap;
}
```

---

## 4. Layout & Spacing

### The 8px Grid System

Establish a base unit and use multiples throughout:
- Base: 8px
- Small spacing: 8px
- Medium spacing: 16px
- Large spacing: 24px
- Extra large: 32px

All spacing should be `8 × n` (e.g., 8, 16, 24, 32, 40, 48, 56, 64)

```css
/* Define spacing variables */
--spacing-xs: 4px;
--spacing-sm: 8px;
--spacing-md: 16px;
--spacing-lg: 24px;
--spacing-xl: 32px;
--spacing-2xl: 48px;
```

### Common Spacing Values

```
Component Padding:      16-24px (inside component)
Section Padding:        32-48px (horizontal)
Section Gap:            32-48px (vertical between sections)
Card Padding:           16-24px
Button Padding:         12-16px vertical, 24-32px horizontal
Border Radius:          4-8px (buttons/inputs), 8-12px (cards)
```

### Layout Patterns

#### Single Column (Best for readability)
- Max width: 600-800px for body text
- Centered on screen
- Generous margins on sides

#### Two Column (Content + Sidebar)
- Main content: 60-70%
- Sidebar: 30-40%
- Gutter between: 24-32px

#### Three Column (Dashboard)
- Equal widths: ~33% each
- Or: 20% | 60% | 20% (sidebar | main | sidebar)
- Gutters: 24px between columns

#### Card Grid
- 1 column: Mobile
- 2 columns: Tablet (600px+)
- 3-4 columns: Desktop
- Gap: 16-24px between cards

### Whitespace (Negative Space)

- **Premium/Luxury Feel**: More whitespace around elements
- **Data-Heavy/Utilitarian**: Tighter spacing, denser layouts
- **Readability**: At least 1.5× font-size of whitespace around text blocks
- **Focus**: More whitespace draws attention
- **Breathing Room**: Content shouldn't touch viewport edges (at least 16px padding)

---

## 5. Color & Contrast

### Color Palette Structure

**Foundation**
- 1-2 primary colors (brand colors, CTAs)
- 1-2 secondary colors (supporting actions, highlights)
- 5-7 neutral colors (blacks, grays, whites)
- Semantic colors (success green, error red, warning amber, info blue)

**60-30-10 Rule**
- 60% primary/background color
- 30% secondary color
- 10% accent color for CTAs and highlights

### WCAG Contrast Requirements

- **Normal text** (14px+): 4.5:1 contrast ratio minimum (AA standard)
- **Large text** (18px+ bold or 24px+): 3:1 contrast ratio minimum
- **UI components**: 3:1 contrast minimum

Use tools like WebAIM Contrast Checker to verify.

### Color Psychology

- **Blue**: Trust, calm, professional (finance, tech)
- **Green**: Growth, health, positive action (success, CTA)
- **Red**: Urgency, error, attention (warnings, errors)
- **Orange/Amber**: Energy, caution (warnings, loading)
- **Purple**: Creative, premium, luxury
- **Black/Gray**: Neutral, professional, serious
- **White**: Clean, minimal, space

### Color Application

```css
/* Define color palette as CSS variables */
--color-primary: #0052cc;
--color-primary-light: #3b82f6;
--color-primary-dark: #003d99;

--color-success: #10b981;
--color-warning: #f59e0b;
--color-error: #ef4444;
--color-info: #0ea5e9;

--color-gray-50: #f9fafb;
--color-gray-100: #f3f4f6;
--color-gray-200: #e5e7eb;
--color-gray-600: #4b5563;
--color-gray-900: #111827;

--color-text-primary: #1a1a1a;
--color-text-secondary: #666666;
--color-text-tertiary: #999999;
--color-background: #ffffff;
--color-surface: #f5f5f5;
--color-border: #e0e0e0;
```

### Dark Mode Considerations

- Invert brightness: Light colors become dark backgrounds
- Reduce saturation in dark mode (bright colors can be harsh)
- Use slightly lighter text in dark mode (avoid pure white on black)
- Test all color combinations in both light and dark mode

---

## 6. Interactive States

### Button States

```
Default/Rest:     Base color, full opacity
Hover:            Slightly darker, subtle shadow
Active/Pressed:   Darker shade, slight inset effect
Disabled:         Desaturated, lower opacity, no cursor
Focus:            Outline or ring for keyboard navigation
Loading:          Show spinner or progress indicator
```

### Input/Form States

```
Default:          Border, light background
Focused:          Primary color border, light shadow
Filled:           Slightly darker background, cursor
Error:            Red border, error message below
Success:          Green checkmark, success message
Disabled:         Gray background, no interaction
```

### Link States

```
Default:          Primary color, underline or no underline
Hover:            Darker shade, underline if not present
Active/Visited:   Secondary color or darker shade
Focus:            Outline for accessibility
```

### Hover & Focus Effects

- Hover: Change color, add shadow, scale slightly (transform: scale(1.02))
- Focus: Add visible outline or ring (outline: 2px solid var(--color-primary))
- Transition: 200-300ms for smooth feel
- Cursor: Change to `pointer` for interactive elements

### Micro-interactions

Keep animations subtle and purposeful:

```css
/* Smooth transitions (not too fast, not too slow) */
transition: background-color 200ms ease, 
            color 200ms ease, 
            transform 200ms ease;

/* Scale on hover (subtle, 2-5% increase) */
&:hover {
  transform: scale(1.03);
}

/* Smooth enter animation */
animation: slideIn 300ms ease-out;

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

---

## 7. Accessibility

### Keyboard Navigation

- All interactive elements must be reachable via Tab key
- Focus order should follow visual reading order (top to bottom, left to right)
- Focus visible: Always show focus state with outline or ring
- Skip links: Provide way to skip navigation and go to main content

### Color Alone

- Don't use color as the only way to communicate information
- Pair color with icons, text, or patterns
- Example: Don't just make required fields red—also add `*` or label text

### Text & Contrast

- Minimum 16px font size for body text
- Line height minimum 1.5 for readability
- Contrast ratio 4.5:1 for normal text, 3:1 for large text
- Test with tools: WebAIM Contrast Checker, axe DevTools

### Images & Icons

- All images need alt text describing content
- Icon-only buttons need aria-label
- Use semantic icons that are clear without labels

### Forms

- Label every input with `<label for="input-id">`
- Group related inputs with `<fieldset>` and `<legend>`
- Error messages should be associated with inputs
- Placeholder text is not a label replacement

### ARIA Attributes

```html
<!-- Icon-only button -->
<button aria-label="Close menu">×</button>

<!-- Live region for dynamic content -->
<div aria-live="polite" aria-atomic="true" role="status">
  Item added to cart
</div>

<!-- Hide decorative elements from screen readers -->
<span aria-hidden="true">→</span>

<!-- Custom widgets need proper roles -->
<div role="dialog" aria-labelledby="dialog-title">
  <h2 id="dialog-title">Confirm Action</h2>
</div>
```

---

## 8. Performance & UX

### Page Load Performance

- **Lazy load images**: Use `loading="lazy"` or Intersection Observer
- **Optimize images**: Use WebP, compress, right size for device
- **Code splitting**: Load JavaScript only for visible components
- **Minimize CSS/JS**: Remove unused code, minify production builds
- **Use CDN**: Serve static assets from edge locations
- **Cache strategy**: Browser caching, service workers

### Core Web Vitals

- **Largest Contentful Paint (LCP)**: Load main content in <2.5s
- **First Input Delay (FID)**: Respond to input in <100ms
- **Cumulative Layout Shift (CLS)**: Minimize unexpected layout changes

### UX Performance

- **Feedback**: Show loading states, success/error messages
- **Responsiveness**: Animations should be 60fps smooth
- **Predictability**: Interactions should behave consistently
- **Error recovery**: Easy to fix mistakes, clear error messages
- **Confirmation**: Important actions should be reversible or require confirmation

### Progressive Enhancement

- Core functionality works without JavaScript
- Enhance with JavaScript for better experience
- Fallbacks for missing images/fonts
- Graceful degradation for older browsers

---

## 9. Responsive Design

### Mobile-First Approach

Design for small screens first, then add complexity for larger screens:

```css
/* Mobile: 320px+ */
.container {
  padding: 16px;
  font-size: 14px;
}

/* Tablet: 640px+ */
@media (min-width: 640px) {
  .container {
    padding: 24px;
    font-size: 16px;
  }
}

/* Desktop: 1024px+ */
@media (min-width: 1024px) {
  .container {
    padding: 32px;
    max-width: 1200px;
    margin: 0 auto;
  }
}
```

### Breakpoints

```
Mobile:        320px - 639px
Tablet:        640px - 1023px
Desktop:       1024px - 1279px
Large Desktop: 1280px+
```

### Responsive Elements

- **Images**: Use `max-width: 100%` and srcset
- **Text**: Scale font sizes with viewport (but not less than 14px)
- **Layout**: Single column mobile → multi-column desktop
- **Touch targets**: Minimum 44×44px for mobile, 40px for desktop
- **Spacing**: Reduce padding/margins on mobile

### Viewport Meta Tag

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

---

## 10. Best Practices Checklist

### Before Launch

- [ ] Typography is readable (16px minimum body text)
- [ ] Color contrast meets WCAG AA standard (4.5:1 for normal text)
- [ ] Spacing is consistent (using 8px grid)
- [ ] Only 2 font families used
- [ ] 4-5 colors maximum total (including neutrals)
- [ ] Whitespace feels intentional
- [ ] Buttons are obviously clickable (44px+ height, clear CTA)
- [ ] No unnecessary decorations or animations
- [ ] Clear visual hierarchy (where should eyes go?)
- [ ] Links are underlined or clearly distinguished
- [ ] Focus states visible with Tab key navigation
- [ ] All images have alt text
- [ ] Form labels are associated with inputs
- [ ] Error messages are clear and helpful
- [ ] Success states are communicated
- [ ] Works on mobile, tablet, desktop
- [ ] Works without JavaScript (graceful degradation)
- [ ] Lighthouse score 90+ (Performance, Accessibility, Best Practices)
- [ ] No console errors
- [ ] Load time under 3 seconds

### Design System Components

Document these for consistency:

- [ ] Button styles (primary, secondary, tertiary, disabled)
- [ ] Input field states (default, focused, filled, error)
- [ ] Card layouts and spacing
- [ ] Modal/dialog patterns
- [ ] Navigation patterns (top bar, sidebar, breadcrumbs)
- [ ] Color palette with usage guidelines
- [ ] Typography scale and pairing
- [ ] Spacing scale (8px multiples)
- [ ] Icons and iconography
- [ ] Loading states and animations
- [ ] Error and success messaging
- [ ] Empty states

---

## Quick Reference: Design System Template

```css
/* Colors */
--color-primary: #0052cc;
--color-secondary: #666666;
--color-success: #10b981;
--color-warning: #f59e0b;
--color-error: #ef4444;
--color-bg: #ffffff;
--color-surface: #f5f5f5;
--color-text-primary: #1a1a1a;
--color-text-secondary: #666666;
--color-border: #e0e0e0;

/* Typography */
--font-heading: 'Poppins', sans-serif;
--font-body: 'Inter', sans-serif;
--font-mono: 'Fira Code', monospace;

/* Spacing */
--spacing-xs: 4px;
--spacing-sm: 8px;
--spacing-md: 16px;
--spacing-lg: 24px;
--spacing-xl: 32px;
--spacing-2xl: 48px;

/* Border Radius */
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 12px;
--radius-full: 9999px;

/* Shadows */
--shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
--shadow-md: 0 4px 6px rgba(0,0,0,0.1);
--shadow-lg: 0 10px 15px rgba(0,0,0,0.1);

/* Transitions */
--transition-fast: 150ms ease;
--transition-base: 200ms ease;
--transition-slow: 300ms ease;
```

---

## Resources

- **Color Tools**: Coolors.co, Adobe Color, ColorHexa
- **Contrast Checker**: WebAIM Contrast Checker, WAVE
- **Typography**: Google Fonts, Font Pairing resources
- **Icons**: Tabler Icons, Feather Icons, Heroicons
- **Accessibility**: WCAG 2.1 Guidelines, Inclusive Components
- **Design Systems**: Material Design, Tailwind UI, shadcn/ui
- **Performance**: Google Lighthouse, WebPageTest
