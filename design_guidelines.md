# Design Guidelines: Online Doctor Appointment Booking System

## Design Approach

**Selected Approach**: Design System with Healthcare Platform Inspiration

Drawing from established healthcare booking platforms (Zocdoc, Doctolib) and Material Design principles. The design prioritizes trust, clarity, and efficiency while maintaining a modern, approachable aesthetic suitable for diverse user groups (patients, doctors, administrators).

## Core Design Principles

1. **Trust & Professionalism**: Clean layouts, generous whitespace, credible visual language
2. **Clarity First**: Clear information hierarchy, obvious CTAs, minimal cognitive load
3. **Efficient Workflows**: Streamlined forms, smart defaults, contextual guidance
4. **Role-Appropriate Interfaces**: Tailored experiences for patients, doctors, and admins

## Typography

**Font Family**: 
- Primary: Inter or DM Sans (via Google Fonts)
- Headings: 600-700 weight
- Body: 400-500 weight
- UI Elements: 500 weight

**Scale**:
- Hero Headlines: text-5xl to text-6xl (bold)
- Page Titles: text-3xl to text-4xl (semibold)
- Section Headers: text-2xl (semibold)
- Card Titles: text-lg to text-xl (medium to semibold)
- Body Text: text-base (normal line-height: leading-relaxed)
- Small Text/Labels: text-sm
- Micro Text: text-xs

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Tight spacing: p-2, gap-2
- Standard spacing: p-4, gap-4, mb-6
- Section spacing: py-12 to py-20, mb-8
- Component padding: p-6, p-8

**Container Structure**:
- Max-width containers: max-w-7xl for main content
- Forms/Cards: max-w-2xl to max-w-4xl
- Dashboard grids: grid with proper gaps (gap-6)

**Grid Systems**:
- Doctor cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Dashboard widgets: grid-cols-1 md:grid-cols-2 xl:grid-cols-4
- Appointment tables: Full-width responsive tables with horizontal scroll on mobile

## Component Library

### Navigation
- **Header**: Fixed/sticky navbar with logo left, navigation center, auth/profile right
- Height: h-16 to h-20
- Contains: Logo, main nav links, search (on home), user menu dropdown
- Shadow: subtle shadow-sm on scroll

### Hero Section (Home Page)
- **Layout**: Two-column split on desktop (60/40 or 50/50)
- Left: Headline (text-5xl), subheading (text-xl), search bar, primary CTAs
- Right: Hero image showing doctor-patient interaction or medical professional
- Background: Subtle gradient or solid with accent color overlay
- Padding: py-20 to py-32

### Cards
**Doctor Profile Cards**:
- Rounded corners: rounded-xl
- Border: subtle border or shadow-md
- Padding: p-6
- Contains: Doctor image (rounded-full, w-20 h-20), name, specialty, rating stars, experience, fee, "Book Appointment" button
- Hover: subtle shadow-lg transition

**Dashboard Cards**:
- Clean white background
- Padding: p-6
- Header with icon and title
- Content area with appropriate data display
- Border or shadow: border or shadow-sm

### Forms & Inputs
**Input Fields**:
- Height: h-12 for text inputs
- Padding: px-4
- Border: border with rounded-lg
- Focus state: ring-2 with accent color
- Labels: text-sm font-medium mb-2
- Error state: border-red-500 with text-red-600 message below

**Buttons**:
- Primary: Solid background, white text, px-6 py-3, rounded-lg, font-medium
- Secondary: Border style, px-6 py-3, rounded-lg
- Small: px-4 py-2, text-sm
- Icon buttons: Square or rounded-full, p-2 to p-3

### Modals
- Backdrop: Dark overlay with backdrop-blur-sm
- Modal: max-w-2xl, rounded-xl, shadow-2xl
- Padding: p-6 to p-8
- Header with close button (×)
- Footer with action buttons (Cancel, Confirm)

### Tables (Admin/Dashboards)
- Bordered or striped rows
- Header: font-semibold, background slightly darker
- Cell padding: px-4 py-3
- Responsive: horizontal scroll on mobile with min-w-full

### Time Slot Selector
- Grid layout: grid-cols-3 to grid-cols-4 for time slots
- Each slot: Border button style, py-2, rounded-md
- Selected state: Solid background with accent color
- Disabled state: Opacity reduced, cursor-not-allowed

### Status Badges
- Rounded: rounded-full
- Padding: px-3 py-1
- Font: text-xs to text-sm, font-medium
- States: Confirmed (green), Pending (yellow), Cancelled (red), Completed (blue)

## Page-Specific Layouts

### Home Page
1. Hero section with search functionality
2. Specialty cards grid (4-6 specialties, icon + title)
3. Featured doctors section (carousel or grid)
4. How it works (3-4 steps with icons)
5. Testimonials (optional, if have content)
6. CTA section before footer

### Doctor Listing
- Filters sidebar (left, sticky) or horizontal filters (top)
- Grid of doctor cards (3 columns on desktop)
- Pagination or infinite scroll
- Search bar at top

### Doctor Detail Page
- Two-column layout: Left (doctor info, about, reviews), Right (booking card sticky)
- Booking card: Date picker, time slots, book button
- Reviews section below
- Related doctors at bottom

### Dashboards (Patient/Doctor/Admin)
- Sidebar navigation (left, fixed)
- Main content area with page title
- Dashboard widgets in grid
- Tables for data lists
- Action buttons contextually placed

### Authentication Pages
- Centered form: max-w-md
- Logo at top
- Form fields with clear labels
- Primary CTA button
- Link to alternate action ("Don't have account? Sign up")
- Subtle background or illustration on side (optional)

## Images

**Hero Image**: Large, high-quality image of a professional, friendly doctor or doctor-patient consultation. Should convey trust and approachability. Position: Right side of hero section or full-width background with overlay.

**Doctor Profile Images**: Professional headshots, circular (rounded-full), consistent sizing (w-20 h-20 on cards, larger on detail page).

**Specialty Icons**: Use icon library (Heroicons or Lucide) for medical specialties throughout.

**Dashboard Illustrations**: Optional decorative illustrations for empty states ("No appointments yet").

## Interactions & States

- **Loading States**: Spinner or skeleton screens for async data
- **Hover States**: Subtle scale or shadow transitions on cards (transition-all duration-200)
- **Active States**: Slightly darker background on buttons
- **Disabled States**: Reduced opacity (opacity-50), cursor-not-allowed
- **Toast Notifications**: Top-right corner, slide-in animation, auto-dismiss

## Accessibility
- Proper heading hierarchy (h1, h2, h3)
- ARIA labels on interactive elements
- Keyboard navigation support
- Sufficient contrast ratios
- Focus indicators on all interactive elements

## Responsive Behavior
- Mobile: Single column, stacked layouts, hamburger menu
- Tablet: 2-column grids, condensed navigation
- Desktop: Full multi-column layouts, expanded navigation
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)