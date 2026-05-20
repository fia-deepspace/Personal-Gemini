# Color Palette Guide

## Table of Contents
1. Color Theory Fundamentals
2. Palette Structures
3. Pre-Built Palette Collections
4. Creating Your Own Palette
5. Color Application Patterns
6. Light & Dark Mode Palettes
7. Accessibility & Contrast
8. CSS Implementation
9. Real-World Examples
10. Tools & Resources

---

## 1. Color Theory Fundamentals

### Color Properties

**Hue**: The actual color (red, blue, green, etc.)
- Measured in degrees (0-360°) on the color wheel
- Red: 0°, Yellow: 60°, Green: 120°, Cyan: 180°, Blue: 240°, Magenta: 300°

**Saturation**: How pure/vivid the color is
- 0% = Gray (no color)
- 100% = Full color (pure hue)
- Professional designs often use 60-80% saturation
- Muted designs use 20-40% saturation

**Lightness/Value**: How bright or dark the color is
- 0% = Black
- 50% = Full saturation
- 100% = White
- Readable text: Lightness difference of 50%+ between text and background

### Color Wheel Relationships

**Complementary**: Opposite colors (e.g., blue and orange)
- High contrast, vibrant, can be overwhelming
- Use one as dominant, one as accent

**Analogous**: Colors next to each other (e.g., blue, cyan, green)
- Harmonious, calm, less contrast
- Good for nature/peaceful themes

**Triadic**: Three colors equally spaced (e.g., red, yellow, blue)
- Balanced, vibrant, playful
- Use one dominant, others as accents

**Split-Complementary**: One color + two adjacent to its complement
- Vibrant but less jarring than complementary
- Good for modern designs

---

## 2. Palette Structures

### Monochromatic Palette
Single hue with varying lightness/saturation

**Example: Blue Monochromatic**
```
#003d99 - Dark (text on light)
#0052cc - Primary (buttons, links)
#3b82f6 - Light (backgrounds)
#93c5fd - Very Light (subtle backgrounds)
#dbeafe - Ultra Light (containers)
```

**Best for**: Professional, cohesive, calming
**Challenges**: Limited visual interest without accent color

---

### Complementary Palette
Two colors opposite on the color wheel

**Example: Blue & Orange**
```
Primary Color - Blue
#0052cc - Deep blue (primary actions)
#3b82f6 - Medium blue (secondary)
#dbeafe - Light blue (backgrounds)

Accent Color - Orange
#f59e0b - Warm orange (highlights, alerts)
#fbbf24 - Light orange (accents)

Neutrals
#1a1a1a - Text
#f5f5f5 - Backgrounds
#e0e0e0 - Borders
```

**Best for**: High contrast, modern, dynamic
**Usage**: Blue for primary interface, orange for CTAs and highlights

---

### Analogous Palette
Colors next to each other on the wheel

**Example: Blue, Teal, Green**
```
Primary - Blue
#0052cc - Deep blue
#3b82f6 - Medium blue

Secondary - Teal
#06b6d4 - Vibrant teal
#22d3ee - Light cyan

Tertiary - Green
#10b981 - Success green
#34d399 - Light green

Neutrals
#1a1a1a - Charcoal
#f9fafb - Off-white
#e5e7eb - Gray border
```

**Best for**: Natural, harmonious, calming
**Usage**: Each color for different sections or data categories

---

### Split-Complementary Palette
One color + two adjacent to its opposite

**Example: Purple with Yellow-Orange & Orange-Red**
```
Primary - Purple
#7c3aed - Deep purple
#a78bfa - Medium purple
#f3e8ff - Light purple

Accent 1 - Yellow-Orange
#fbbf24 - Golden yellow
#fcd34d - Light yellow

Accent 2 - Orange-Red
#dc2626 - Deep red
#f87171 - Light red

Neutrals
#1f2937 - Dark gray
#f9fafb - Light gray
#d1d5db - Medium gray
```

**Best for**: Creative, dynamic, balanced contrast
**Usage**: Purple dominant, yellow and red for warnings/highlights

---

### Cool Palette (Blues, Teals, Purples)

```
Primary Brand
#003d99 - Deep blue
#0052cc - True blue
#0ea5e9 - Sky blue
#06b6d4 - Cyan

Secondary
#7c3aed - Purple
#8b5cf6 - Light purple
#0891b2 - Teal

Neutrals
#0f172a - Dark slate
#1e293b - Navy
#f8fafc - Off-white
#cbd5e1 - Gray
```

**Vibe**: Calm, professional, trustworthy
**Good for**: Tech, finance, healthcare, corporate

---

### Warm Palette (Oranges, Reds, Yellows)

```
Primary Brand
#b45309 - Rust brown
#d97706 - Deep orange
#f59e0b - Warm orange
#fbbf24 - Golden

Secondary
#dc2626 - Red
#f87171 - Light red
#ea580c - Terracotta

Neutrals
#78350f - Dark brown
#1f1f1f - Near-black
#fef3c7 - Cream
#d1d5db - Gray
```

**Vibe**: Energetic, warm, inviting
**Good for**: Food, lifestyle, hospitality, creative

---

### Muted/Pastel Palette

```
Primary
#8b7bde - Muted purple
#94a3b8 - Muted gray-blue

Secondary
#c4b5fd - Soft purple
#fce7f3 - Soft pink
#c7d2fe - Soft blue

Tertiary
#e0d5ff - Very light purple
#fbf1f6 - Very light pink
#e8effd - Very light blue

Neutrals
#64748b - Muted text
#f1f5f9 - Light background
#cbd5e1 - Subtle border
```

**Vibe**: Soft, minimal, sophisticated
**Good for**: Fashion, lifestyle, luxury brands

---

## 3. Pre-Built Palette Collections

### Classic Professional (Blue + Gray)
```css
--primary-dark:    #003366;  /* Dark navy */
--primary-main:    #0052cc;  /* True blue */
--primary-light:   #5b9fef;  /* Light blue */
--primary-bg:      #f0f5ff;  /* Very light blue */

--gray-dark:       #1a1a1a;  /* Nearly black, text */
--gray-main:       #666666;  /* Medium gray */
--gray-light:      #e0e0e0;  /* Light gray, borders */
--gray-bg:         #f5f5f5;  /* Very light gray */

--white:           #ffffff;  /* Pure white */
--black:           #000000;  /* Pure black */

--success:         #10b981;  /* Green for success */
--warning:         #f59e0b;  /* Amber for warnings */
--error:           #ef4444;  /* Red for errors */
--info:            #0ea5e9;  /* Cyan for info */
```

---

### Modern Minimal (Neutral + Single Accent)
```css
--gray-50:         #fafafa;
--gray-100:        #f5f5f5;
--gray-200:        #e5e5e5;
--gray-400:        #a3a3a3;
--gray-600:        #525252;
--gray-800:        #262626;
--gray-900:        #0a0a0a;

--accent:          #ec4899;  /* Single pop of color (pink) */
--accent-light:    #f9a8d4;
--accent-dark:     #be185d;

--white:           #ffffff;
--black:           #000000;
```

---

### Vibrant Creative
```css
--purple:          #7c3aed;
--purple-light:    #c084fc;
--purple-dark:     #4c0519;

--teal:            #06b6d4;
--teal-light:      #67e8f9;
--teal-dark:       #164e63;

--coral:           #ff6b6b;
--coral-light:     #ffa8a8;
--coral-dark:      #a92626;

--yellow:          #fbbf24;
--yellow-light:    #fcd34d;
--yellow-dark:     #b45309;

--gray-dark:       #1f2937;
--gray-light:      #f3f4f6;
```

---

### Nature-Inspired (Greens + Browns)
```css
--forest:          #1b4332;
--forest-light:    #40916c;
--forest-lighter:  #a7c957;

--earth:           #8b5e3c;
--earth-light:     #b4846c;

--sky:             #6a8caf;
--sky-light:       #a8dadc;

--accent-warm:     #d4a574;

--cream:           #f5f5f0;
--black-dark:      #1a1a1a;
```

---

## 4. Creating Your Own Palette

### Step 1: Choose Your Primary Color

Pick a color that represents your brand/purpose:
- Professional: Blues, dark grays
- Creative: Purples, teals
- Energetic: Oranges, reds
- Friendly: Greens, warm colors

**Tool**: Use Hue to start (e.g., 220° for blue family)

### Step 2: Generate Tints & Shades

From your primary color, create 5-7 variations:

```
100% Saturation, Full Hue → #0052cc (Primary)
100% Saturation, +50% Light → #5b9fef (Light)
80% Saturation, -30% Light → #003d99 (Dark)
20% Saturation, +80% Light → #dbeafe (Very Light)
```

Use tools like:
- **Accessible Colors**: https://accessible-colors.com/
- **ColorBox**: https://www.colorbox.io/
- **Chroma**: https://chroma.js.org/

### Step 3: Add Complementary Accent (Optional)

If primary is blue (220°), complementary is orange (40°):

```
Orange Primary:    #f59e0b
Orange Light:      #fcd34d
Orange Dark:       #b45309
```

### Step 4: Create Semantic Colors

Add colors for states:
- Success: Green (#10b981)
- Warning: Amber (#f59e0b)
- Error: Red (#ef4444)
- Info: Cyan (#0ea5e9)

### Step 5: Neutral Scale (5-7 shades)

```
50:   #f9fafb  (Lightest - backgrounds)
100:  #f3f4f6  (Light - surfaces)
200:  #e5e7eb  (Light borders)
400:  #9ca3af  (Medium - disabled text)
600:  #4b5563  (Dark - secondary text)
800:  #1f2937  (Darker - secondary headers)
900:  #111827  (Darkest - primary text)
```

### Step 6: Test for Contrast

Use WCAG AA standard (4.5:1 for normal text):
- Dark text on light backgrounds
- Light text on dark backgrounds

---

## 5. Color Application Patterns

### Pattern 1: Dominant Color + Accent

Use primary color for 70% of interface:
- Headers, navigation, buttons
- Backgrounds for key sections

Use accent for 20% (CTAs, highlights):
- Primary action buttons
- Important links
- Alerts and notifications

Use neutral for 10% (borders, subtle elements):
- Dividers
- Disabled states
- Secondary text

### Pattern 2: Color-Coded Categories

Use different colors for different data types:
```
Blue: Information
Green: Success, Completed
Yellow/Amber: Warning, In Progress
Red: Error, Blocked
Purple: Custom, Special
Gray: Neutral, Uncategorized
```

Example: Status badges
- Blue badge: "Pending Review"
- Green badge: "Approved"
- Yellow badge: "On Hold"
- Red badge: "Rejected"

### Pattern 3: Saturation Hierarchy

Full saturation: Primary actions
- Deep blue: CTA buttons
- Vibrant green: Success indicators

Medium saturation: Secondary elements
- Muted gray: Secondary buttons
- Muted purple: Secondary labels

Low saturation: Backgrounds/subtle
- Light gray: Background surfaces
- Very light blue: Container backgrounds

### Pattern 4: Dark Mode Color Mapping

Light mode → Dark mode conversion:
```
Light background (#f5f5f5) → Dark background (#1a1a1a)
Dark text (#1a1a1a) → Light text (#f5f5f5)
Muted gray (#999999) → Bright gray (#cccccc)
Bright accent (#0052cc) → Lighter accent (#5b9fef)
```

Test every color combination in both modes.

---

## 6. Light & Dark Mode Palettes

### Light Mode Base
```css
--bg-primary:        #ffffff;    /* Main background */
--bg-secondary:      #f5f5f5;    /* Surface/card background */
--bg-tertiary:       #eeeeee;    /* Hover state background */

--text-primary:      #1a1a1a;    /* Main text, headings */
--text-secondary:    #666666;    /* Secondary text, metadata */
--text-tertiary:     #999999;    /* Disabled, hints */

--border:            #e0e0e0;    /* Default borders */
--border-light:      #f0f0f0;    /* Subtle borders */
--border-dark:       #cccccc;    /* Stronger borders */

--shadow-sm:         rgba(0,0,0,0.05);
--shadow-md:         rgba(0,0,0,0.1);
--shadow-lg:         rgba(0,0,0,0.15);
```

### Dark Mode Conversion
```css
--bg-primary:        #1a1a1a;    /* Very dark gray */
--bg-secondary:      #2d2d2d;    /* Dark gray */
--bg-tertiary:       #3d3d3d;    /* Slightly lighter dark */

--text-primary:      #f5f5f5;    /* Off-white */
--text-secondary:    #b0b0b0;    /* Medium gray */
--text-tertiary:     #808080;    /* Muted gray */

--border:            #404040;    /* Dark borders */
--border-light:      #2d2d2d;    /* Subtle dark borders */
--border-dark:       #595959;    /* Strong dark borders */

--shadow-sm:         rgba(0,0,0,0.2);
--shadow-md:         rgba(0,0,0,0.3);
--shadow-lg:         rgba(0,0,0,0.4);
```

### Semantic Color in Dark Mode

Keep semantic meaning but adjust brightness:

```
Light Mode              Dark Mode
Success: #10b981  →    #34d399  (lighter green)
Error:   #ef4444  →    #f87171  (lighter red)
Warning: #f59e0b  →    #fbbf24  (lighter orange)
Info:    #0ea5e9  →    #06b6d4  (lighter cyan)
```

### CSS Implementation

```css
:root {
  /* Light mode (default) */
  --bg-primary: #ffffff;
  --text-primary: #1a1a1a;
  --color-primary: #0052cc;
}

@media (prefers-color-scheme: dark) {
  :root {
    /* Dark mode */
    --bg-primary: #1a1a1a;
    --text-primary: #f5f5f5;
    --color-primary: #5b9fef;
  }
}

/* Apply variables */
body {
  background-color: var(--bg-primary);
  color: var(--text-primary);
}

button {
  background-color: var(--color-primary);
}
```

---

## 7. Accessibility & Contrast

### WCAG Contrast Requirements

**Level AA (Recommended)**
- Normal text (< 18px): 4.5:1 contrast ratio
- Large text (≥ 18px bold or ≥ 24px): 3:1 contrast ratio
- UI components: 3:1 contrast ratio

**Level AAA (Highest)**
- Normal text: 7:1 contrast ratio
- Large text: 4.5:1 contrast ratio

### Checking Contrast

Use the formula:
```
L1 = (R × 0.299 + G × 0.587 + B × 0.114) / 255

Contrast Ratio = (L1_lighter + 0.05) / (L1_darker + 0.05)
```

Tools:
- WebAIM Contrast Checker: https://webaim.org/resources/contrastchecker/
- WAVE Browser Extension
- Color Oracle (simulate colorblindness)
- Stark (Figma plugin)

### Safe Color Combinations

**Always Safe** (Text on background)
- Dark text (#1a1a1a) on light backgrounds (#ffffff, #f5f5f5)
- Light text (#f5f5f5) on dark backgrounds (#1a1a1a, #2d2d2d)

**Usually Safe**
- Dark blue text on light gray background
- Light gray text on dark background
- Contrast ratio: Test with tool

**Always Risky** (Avoid)
- Gray text on gray background
- Light yellow on white
- Light text on light background
- Colors with similar brightness values

### Colorblindness Considerations

- **Protanopia** (Red-blind): Avoid red/green combinations alone
- **Deuteranopia** (Green-blind): Avoid red/green combinations alone
- **Tritanopia** (Blue-blind): Avoid blue/yellow combinations alone

**Solution**: Pair color with patterns, icons, or text labels.

Example: Don't just use red for errors. Add an "✗" icon or "Error:" label.

---

## 8. CSS Implementation

### CSS Variables (Custom Properties)

```css
:root {
  /* Primary Colors */
  --color-primary-900: #003d99;
  --color-primary-700: #0052cc;
  --color-primary-500: #3b82f6;
  --color-primary-300: #93c5fd;
  --color-primary-100: #dbeafe;

  /* Semantic Colors */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
  --color-info: #0ea5e9;

  /* Neutral Scale */
  --color-gray-900: #111827;
  --color-gray-700: #374151;
  --color-gray-500: #6b7280;
  --color-gray-300: #d1d5db;
  --color-gray-100: #f3f4f6;
  --color-gray-50: #f9fafb;

  /* Text Colors */
  --color-text-primary: #1a1a1a;
  --color-text-secondary: #666666;
  --color-text-tertiary: #999999;
  --color-text-inverted: #ffffff;

  /* Background Colors */
  --color-bg-primary: #ffffff;
  --color-bg-secondary: #f5f5f5;
  --color-bg-surface: #eeeeee;

  /* Borders */
  --color-border: #e0e0e0;
  --color-border-light: #f0f0f0;
  --color-border-dark: #cccccc;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-text-primary: #f5f5f5;
    --color-text-secondary: #b0b0b0;
    --color-text-tertiary: #808080;
    --color-bg-primary: #1a1a1a;
    --color-bg-secondary: #2d2d2d;
    --color-bg-surface: #3d3d3d;
    --color-border: #404040;
  }
}
```

### Using Variables in Components

```css
/* Button */
.button {
  background-color: var(--color-primary-700);
  color: var(--color-text-inverted);
  border: 2px solid var(--color-primary-700);
  transition: background-color 200ms;
}

.button:hover {
  background-color: var(--color-primary-900);
  border-color: var(--color-primary-900);
}

/* Card */
.card {
  background-color: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: 8px;
}

/* Text */
.text-primary {
  color: var(--color-text-primary);
}

.text-secondary {
  color: var(--color-text-secondary);
}

.text-muted {
  color: var(--color-text-tertiary);
}

/* Success/Warning/Error States */
.input-success {
  border-color: var(--color-success);
  background-color: rgba(16, 185, 129, 0.05);
}

.input-error {
  border-color: var(--color-error);
  background-color: rgba(239, 68, 68, 0.05);
}
```

---

## 9. Real-World Examples

### Example 1: SaaS Dashboard (Professional)

```css
:root {
  --primary: #0052cc;
  --primary-light: #5b9fef;
  --primary-dark: #003d99;

  --success: #10b981;
  --warning: #f59e0b;
  --error: #ef4444;

  --bg-primary: #ffffff;
  --bg-surface: #f5f5f5;
  --text-primary: #1a1a1a;
  --text-secondary: #666666;
  --border: #e0e0e0;
}

/* Header */
.header {
  background-color: var(--primary);
  color: white;
}

/* Sidebar */
.sidebar {
  background-color: var(--bg-surface);
  border-right: 1px solid var(--border);
}

/* Cards */
.card {
  background-color: var(--bg-primary);
  border: 1px solid var(--border);
}

/* Metrics */
.metric-good { color: var(--success); }
.metric-bad { color: var(--error); }
.metric-warning { color: var(--warning); }
```

### Example 2: Creative Agency (Vibrant)

```css
:root {
  --primary: #7c3aed;    /* Purple */
  --secondary: #06b6d4;  /* Cyan */
  --accent: #ff6b6b;     /* Coral */

  --bg-dark: #0f0f1e;
  --bg-light: #f5f3ff;
  --text: #1a0033;
}

/* Hero Section */
.hero {
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  color: white;
}

/* CTA Button */
.button-cta {
  background-color: var(--accent);
  color: white;
  transform: scale(1);
  transition: transform 200ms;
}

.button-cta:hover {
  transform: scale(1.05);
}
```

### Example 3: Health/Wellness (Natural)

```css
:root {
  --green-dark: #1b4332;
  --green-light: #40916c;
  --earth: #8b5e3c;
  --sky: #6a8caf;
  --cream: #f5f5f0;
}

/* Calming background */
body {
  background-color: var(--cream);
  color: var(--green-dark);
}

/* Progress indicator */
.progress { background-color: var(--green-light); }
```

---

## 10. Tools & Resources

### Color Palette Generators

- **Coolors**: https://coolors.co/ (Random, lock colors, export)
- **Adobe Color**: https://color.adobe.com/ (Harmony rules)
- **Chroma.js**: https://chroma.js.org/ (Programmatic)
- **Huey**: https://huey.design/ (AI-powered)
- **Color Hunt**: https://colorhunt.co/ (Community palettes)

### Contrast Checking

- **WebAIM Contrast Checker**: https://webaim.org/resources/contrastchecker/
- **WAVE**: https://wave.webaim.org/ (Accessibility auditor)
- **Accessible Colors**: https://accessible-colors.com/ (Generate accessible palettes)
- **Color Oracle**: Free tool to simulate colorblindness
- **Stark**: Figma plugin for contrast checking

### Color Libraries

- **Tailwind Colors**: https://tailwindcss.com/docs/customizing-colors
- **Material Design Colors**: https://material.io/design/color/
- **Ant Design Colors**: https://ant.design/docs/spec/colors
- **Radix Colors**: https://www.radix-ui.com/docs/colors/getting-started/installation

### Learning Resources

- **Color Theory Basics**: https://www.interaction-design.org/literature/article/color-theory
- **Colorblindness Simulator**: https://www.color-blindness.com/coblis-color-blindness-simulator/
- **WCAG Accessibility Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/
- **Material Design Color System**: https://material.io/design/color/the-color-system.html

---

## Quick Palette Reference

### Copy-Paste Palettes

**Modern Blue (Professional)**
```css
--color-primary: #0052cc;
--color-primary-light: #5b9fef;
--color-primary-dark: #003d99;
--color-secondary: #666666;
--color-success: #10b981;
--color-warning: #f59e0b;
--color-error: #ef4444;
--color-bg: #ffffff;
--color-surface: #f5f5f5;
--color-text: #1a1a1a;
--color-border: #e0e0e0;
```

**Dark Theme (Elegant)**
```css
--color-primary: #5b9fef;
--color-primary-dark: #3b82f6;
--color-secondary: #cccccc;
--color-success: #34d399;
--color-warning: #fbbf24;
--color-error: #f87171;
--color-bg: #1a1a1a;
--color-surface: #2d2d2d;
--color-text: #f5f5f5;
--color-border: #404040;
```

**Warm Creative (Inviting)**
```css
--color-primary: #d97706;
--color-primary-light: #f59e0b;
--color-accent: #dc2626;
--color-success: #10b981;
--color-bg: #fef3c7;
--color-surface: #fef9e7;
--color-text: #78350f;
--color-border: #f59e0b;
```

---

**Remember**: A great color palette is one where:
1. Colors have clear purpose
2. Contrast meets accessibility standards
3. Works in both light and dark mode
4. Feels cohesive across all applications
5. Colors support the overall design intent
