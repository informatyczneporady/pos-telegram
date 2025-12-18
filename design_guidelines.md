# POS System Design Guidelines

## Architecture Decisions

### Authentication & Authorization
**Multi-level Security System:**
1. **Employee Login** (Required):
   - PIN-based authentication (4-6 digit) for quick access
   - Optional username/password for management
   - No SSO needed - this is a business-internal system
   - Auto-logout after 15 minutes of inactivity
   - Quick PIN re-entry to resume

2. **Role-Based Access:**
   - Manager: Full access to all features
   - Cashier: Sales, basic customer lookup, limited reports
   - Store permission profiles in local storage

3. **Action-Specific PINs:**
   - PIN 1312: Force sale when out of stock
   - Configurable PIN: Open/close cash register
   - Configurable PIN: Accept deliveries
   - Configurable PIN: Edit product prices
   - All PIN entries show numeric keypad modal with masked input

### Navigation Architecture
**Drawer + Stack Hybrid:**
- **Main Sales Screen** (default/home): Full-screen POS interface with no tab bar
- **Drawer Menu** (swipe from left or hamburger icon):
  - Sales (home icon) - returns to main POS
  - Products & Inventory (box icon)
  - Customers (users icon)
  - Orders (calendar icon)
  - Reports (bar-chart icon)
  - Suppliers (truck icon)
  - Cash Register (dollar-sign icon)
  - Settings (settings icon)

**Rationale:** POS systems need the sales interface to dominate the screen. Drawer keeps secondary features accessible without cluttering the main workspace.

## Screen Specifications

### 1. Main Sales Screen (POS Interface)
**Purpose:** Primary sales transaction interface

**Layout:**
- **Header** (non-transparent, height: 60px):
  - Left: Hamburger menu icon
  - Center: Store name + current date/time
  - Right: Current cashier name + active order count badge
  - No search bar (products searched in content area)
- **Main Content** (non-scrollable, split view):
  - **Left Panel (60% width):** Product grid/list with search bar at top
  - **Right Panel (40% width):** Shopping cart with line items
- **Bottom Fixed Bar** (height: 80px, elevated with shadow):
  - Subtotal, Discount, Tax, Total (large, bold)
  - Primary CTA button "Zakończ Sprzedaż" (full width, accent color)
- **Safe Area Insets:**
  - Top: insets.top (covered by header)
  - Bottom: insets.bottom + 80px (bottom bar)

**Components:**
- Product card: Image, name, price, stock indicator (green/yellow/red dot)
- Search bar with barcode scanner icon
- Cart line item: Product name, quantity stepper, price, remove icon
- Quick action buttons: New Customer, Loyalty Lookup
- Floating "Zamówienie Telefoniczne" button (bottom-left, above bottom bar)

### 2. Payment Modal (Full-screen Modal)
**Purpose:** Complete transaction with payment selection

**Layout:**
- **Header:** "Płatność" with X close button (left)
- **Content** (scrollable):
  - Order summary card (white/elevated)
  - Total amount (extra large, bold)
  - Amount saved badge (if discount applied)
  - Payment method selector (radio buttons):
    - Gotówka, BLIK, Karta, Przelew, Punkty Lojalnościowe
  - Split payment toggle
  - If cash: "Otrzymano" input + calculated change display
  - If loyalty points: Available points + amount to redeem
- **Bottom:** "Potwierdź Płatność" button (full width, green)
- **Safe Area Insets:**
  - Top: insets.top + 16px
  - Bottom: insets.bottom + 16px

### 3. Products & Inventory Screen
**Purpose:** Manage products, categories, stock levels

**Layout:**
- **Header** (transparent):
  - Title: "Produkty"
  - Right: Add Product button (+)
  - Integrated search bar below title
- **Content** (scrollable list):
  - Category filters (horizontal scroll chips at top)
  - Product list items: Image, name, price, stock level, supplier
  - Stock alerts badge (red) if inventory low
- **Safe Area Insets:**
  - Top: headerHeight + 16px
  - Bottom: insets.bottom + 16px

### 4. Customer Management Screen
**Purpose:** View/edit customer profiles and loyalty

**Layout:**
- **Header** (transparent):
  - Title: "Klienci"
  - Right: Add Customer button
  - Search bar integrated
- **Content** (scrollable list):
  - Customer cards: Avatar, name, phone, loyalty points badge, last purchase date
- **Safe Area Insets:**
  - Top: headerHeight + 16px
  - Bottom: insets.bottom + 16px

### 5. Customer Detail Screen
**Purpose:** Full customer profile with purchase history

**Layout:**
- **Header** (default navigation with back button):
  - Title: Customer name
  - Right: Edit button
- **Content** (scrollable):
  - Profile section: Avatar, contact info, loyalty points (large card)
  - Purchase history list (chronological)
  - Tabs: "Historia" | "Punkty Lojalnościowe"
- **Safe Area Insets:**
  - Top: 16px
  - Bottom: insets.bottom + 16px

### 6. Orders Screen
**Purpose:** Manage future/phone orders

**Layout:**
- **Header** (transparent):
  - Title: "Zamówienia"
  - Right: Create Order button
  - Filter chips: Dzisiaj | Jutro | Przyszłe | Zrealizowane
- **Content** (scrollable list):
  - Order cards: Customer name, delivery date, status badge, total, delivery address
- **Safe Area Insets:**
  - Top: headerHeight + 16px
  - Bottom: insets.bottom + 16px

### 7. Delivery Configuration (within Order Creation)
**Purpose:** Set delivery details and pricing

**Layout:**
- Section in order form (scrollable form)
- District selector (radio list):
  - Kraków Centrum (+20 PLN)
  - Nowa Huta (+25 PLN)
  - Południe (+30 PLN)
  - Inne (+35 PLN)
- Address text input (multiline)
- Phone number input
- Estimated delivery time picker
- Delivery fee auto-calculated and added to total

### 8. Cash Register Screen
**Purpose:** Open/close register with cash count

**Layout:**
- **Header** (default):
  - Title: "Kasa"
- **Content** (scrollable form):
  - Current status badge (Otwarta/Zamknięta)
  - If closed: "Otwórz Kasę" button → PIN modal → starting cash input
  - If open: Current session info card (opened by, time, starting cash)
  - "Zamknij Kasę" button → PIN modal → ending cash count form
  - Session summary (total sales, payment methods breakdown)
- **Safe Area Insets:**
  - Top: 16px
  - Bottom: insets.bottom + 16px
- Submit/Cancel buttons below form

### 9. Reports Screen
**Purpose:** View sales and profit analytics

**Layout:**
- **Header** (transparent):
  - Title: "Raporty"
  - Date range filter (right icon)
- **Content** (scrollable):
  - Summary cards: Total sales, transactions count, average transaction, profit margin
  - Chart: Sales over time (bar/line chart)
  - Filter chips: Wszystkie | Produkty | Dostawcy
  - Detailed breakdown list
- **Safe Area Insets:**
  - Top: headerHeight + 16px
  - Bottom: insets.bottom + 16px

### 10. Suppliers Screen
**Purpose:** Manage supplier information

**Layout:**
- **Header** (transparent):
  - Title: "Dostawcy"
  - Right: Add Supplier button
- **Content** (scrollable list):
  - Supplier cards: Name, contact, product count, total purchases
- **Safe Area Insets:**
  - Top: headerHeight + 16px
  - Bottom: insets.bottom + 16px

### 11. Settings Screen
**Purpose:** Configure POS system

**Layout:**
- **Header** (default):
  - Title: "Ustawienia"
- **Content** (scrollable form sections):
  - Store Info: Name, logo, address
  - Theme: Light/Dark toggle + accent color picker
  - Tax Settings: Tax rate input
  - PIN Configuration: Change PINs for various actions
  - Company Details: NIP, REGON
- **Safe Area Insets:**
  - Top: 16px
  - Bottom: insets.bottom + 16px

## Design System

### Color Palette
**Primary Brand Colors:**
- Primary: #2563EB (Blue) - Main actions, links
- Secondary: #10B981 (Green) - Success, complete purchase
- Accent: #F59E0B (Amber) - Highlights, discounts

**Semantic Colors:**
- Success: #10B981 (In stock, completed)
- Warning: #F59E0B (Low stock)
- Error: #EF4444 (Out of stock, critical)
- Info: #3B82F6

**Neutral Palette:**
- Background Light: #F9FAFB
- Background Dark: #111827
- Surface Light: #FFFFFF
- Surface Dark: #1F2937
- Text Primary Light: #111827
- Text Primary Dark: #F9FAFB
- Text Secondary Light: #6B7280
- Text Secondary Dark: #9CA3AF
- Border Light: #E5E7EB
- Border Dark: #374151

### Typography
- **Headers:** SF Pro Display / Roboto (700 Bold)
  - H1: 32px
  - H2: 24px
  - H3: 20px
- **Body:** SF Pro Text / Roboto (400 Regular, 500 Medium)
  - Large: 18px (prices, totals)
  - Body: 16px
  - Small: 14px
  - Caption: 12px
- **Monospace** (for prices): SF Mono / Roboto Mono

### Visual Design Principles
1. **Touch-Friendly:**
   - Minimum button size: 48x48px
   - Generous padding on interactive elements
   - Large, clear touch targets for POS speed

2. **Elevation & Depth:**
   - Cards: Subtle border (1px) instead of heavy shadows
   - Bottom bars: Shadow (offset: 0,2 | opacity: 0.1 | radius: 8)
   - Modals: Shadow (offset: 0,4 | opacity: 0.15 | radius: 16)
   - Floating buttons: Shadow (offset: 0,2 | opacity: 0.10 | radius: 2)

3. **Visual Feedback:**
   - All touchables: Scale 0.98 on press
   - Buttons: Darken 10% on press
   - List items: Background color change on press

4. **Icons:**
   - Use Feather icons from @expo/vector-icons
   - Size: 20-24px for most UI, 32px for primary actions
   - Never use emojis

5. **Status Indicators:**
   - Stock levels: Colored dots (green/yellow/red) with count
   - Order status: Colored badges with text
   - Payment status: Icons with color coding

### Critical Assets
1. **Store Logo Placeholder:** Generic shop icon (can be customized in settings)
2. **Product Placeholder:** Generic box icon for products without images
3. **Payment Method Icons:** 
   - Cash (banknote icon)
   - Card (credit-card icon)
   - BLIK (smartphone icon)
   - Transfer (send icon)
   - Loyalty (star icon)
4. **Category Icons:** 8-12 common retail category icons (food, drinks, electronics, etc.)

**No custom illustrations or decorative graphics needed** - focus on functional, clean interface optimized for speed and clarity in retail environment.

### Accessibility Requirements
- Minimum contrast ratio: 4.5:1 for all text
- Support for system font scaling
- VoiceOver/TalkBack labels on all interactive elements
- Form inputs with clear labels and error states
- PIN entry with haptic feedback on iOS
- Support for landscape orientation on tablets