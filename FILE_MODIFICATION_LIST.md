# STAY HUB - File Modification List for Homepage Transformation

## Files to Modify (7 files total)

### 1. `frontend/src/pages/HomePage.jsx` ✏️
**Purpose**: Transform homepage hero and property discovery section  
**Status**: Ready for modification after other files  
**Changes**:
- Update hero content styling with premium typography
- Add decorative elements matching new brand
- Enhance property grid interactions
- Maintain all search functionality and filtering logic
- Improve responsive behavior
**Preserves**: All useState, useEffect, fetchProperties, normalizeProperty, search params, filtering, sorting, PropertyGrid, PropertyCard rendering

---

### 2. `frontend/src/styles/global.css` ✏️
**Purpose**: Update design system variables for premium identity  
**Status**: First file to modify (foundation)  
**Changes**:
- Update `--primary`, `--primary-dark`, `--primary-light` variables
- Enhance `--text`, `--muted` for better readability
- Update `--background`, `--white` for warmer neutrals
- Add refined `--radius` values (18px → softer, 23px → premium)
- Improve `--shadow` values for depth (0 15px 50px → 0 20px 60px)
- Add new design tokens for premium feel
- Update existing component styles to match new palette
**Preserves**: All existing responsive rules, all @media breakpoints, all existing component classes, animation defaults

---

### 3. `frontend/src/styles/properties.css` ✏️
**Purpose**: Upgrade property browsing section  
**Status**: Ready after global.css  
**Changes**:
- Enhance `.property-grid` transitions and hover
- Improve `.property-card` hover transformations (scale + shadow)
- Elevate `.search-wrapper` styling (deeper background, refined borders)
- Enhance `.demo-notice` to feel premium (not demo-like)
- Update section spacing and dividers
- Refine responsive breakpoints for smoother transitions
**Preserves**: All grid column counts at major breakpoints, all existing component classes, all hover transitions, all demo notice text

---

### 4. `frontend/src/components/layout/Navbar.jsx` ✏️
**Purpose**: Enhance navigation for premium feel  
**Status**: Ready after CSS foundation  
**Changes**:
- Update brand typography and styling (keep "STAY HUB")
- Enhance hover animations on nav items
- Mobile menu divider and signup button premium styling
- Add subtle background transitions
- Preserve all existing links, auth state, and navigation logic
**Preserves**: All useState (menuOpen, isAuthenticated, user), all useNavigate, useAuth integration, all Link/NavLink destinations, all event handlers (handleLogout, closeMenu), mobile menu toggle logic

---

### 5. `frontend/src/components/properties/PropertyCard.jsx` ✏️
**Purpose**: Premium property card makeover  
**Status**: Ready after Navbar  
**Changes**:
- Enhance image container with softer border-radius and transition
- Update property-badge with premium appearance (softer corners, better typography)
- Improve title-link font settings (letter-spacing, line-height)
- Upgrade property-meta layout (better spacing, refined colors)
- Enhance property-price display (larger premium typography)
- Premium wishlist heart styling (strokeWidth, color transitions)
- Add smooth hover transformations (scale, shadow, lift)
- Preserve all props (property), all onClick handlers, all Link to paths, all badge conditions
**Preserves**: formatPrice function, all img src/alt, all Link destinations, all property badge logic, all wishlist Link, all heart icon, all arrow icon

---

### 6. `frontend/src/components/search/SearchBar.jsx` ✏️
**Purpose**: Premium search form elevation  
**Status**: Ready after PropertyCard  
**Changes**:
- Update search-wrapper with premium background/border-radius
- Enhance search-field inputs (refined padding, better focus states)
- Improve search-submit button (premium styling, hover)
- Better error state styling
- Preserve all validation, date checking, guest counting, onSubmit
**Preserves**: All useState (destination, checkIn, checkOut, guests, error), all useEffect for initialValues, all date validation logic, all guest count validation, all onSearch callback, all form structure and labels

---

### 7. `frontend/src/components/properties/PropertyGrid.jsx` ✏️
**Purpose**: Minor updates for grid consistency  
**Status**: Final touch  
**Changes**:
- Enhance empty state styling (premium typography, spacing)
- Update padding/margins for better rhythm
- Preserve all mapping logic and prop handling
**Preserves**: All properties prop, onClearFilters callback, all PropertyCard rendering, all empty state text, all button handlers

---

## Files NOT to Modify (Preserve Exactly)

### ✅ Backend Files (DO NOT TOUCH)
- `backend/src/app.js`, `backend/src/server.js`
- `backend/src/routes/*.js` (all 5 routes)
- `backend/src/controllers/*.js` (all 4 controllers)
- `backend/src/models/*.js` (all 4 models)
- `backend/src/middleware/*.js` (all 4 middleware)
- `backend/src/config/*.js`
- `backend/database/*.sql`
- `backend/package.json`
- All test files

### ✅ Frontware Core Files (DO NOT TOUCH)
- `frontend/src/main.jsx`
- `frontend/src/AppRoutes.jsx`
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/services/api.js`
- `frontend/src/services/propertyService.js`
- `frontend/src/services/authService.js`
- `frontend/src/services/bookingService.js`
- `frontend/src/utils/bookingUtils.js`
- `frontend/package.json`
- `frontend/vite.config.js`

### ✅ Other Components (DO NOT TOUCH - Preserve As-Is)
- `frontend/src/components/layout/Footer.jsx`
- `frontend/src/components/common/` (empty)
- `frontend/src/components/categories/` - Check if CategoryBar exists in src vs backup
- `frontend/src/pages/FeaturePage.jsx`
- `frontend/src/pages/StatusPage.jsx`
- `frontend/src/pages/AccountPage.jsx`
- `frontend/src/pages/LoginPage.jsx`
- `frontend/src/pages/RegisterPage.jsx`
- `frontend/src/pages/MyBookingsPage.jsx`
- `frontend/src/pages/PropertyDetailsPage.jsx`
- `frontend/src/components/common/` 
- `frontend/src/components/layout/Navbar.jsx` - MODIFY (listed above)
- `frontend/src/components/properties/PropertyCard.jsx` - MODIFY (listed above)
- `frontend/src/components/properties/PropertyGrid.jsx` - MODIFY (listed above)
- `frontend/src/components/search/SearchBar.jsx` - MODIFY (listed above)
- `frontend/src/pages/HomePage.jsx` - MODIFY (listed above)
- `frontend/src/styles/global.css` - MODIFY (listed above)
- `frontend/src/styles/properties.css` - MODIFY (listed above)

---

## MODIFICATION SEQUENCE

### Recommended Order (to keep project runnable at all times):

**Step 1**: Modify `frontend/src/styles/global.css`
- Update design variables
- Test: `npm run dev` should start

**Step 2**: Modify `frontend/src/components/layout/Navbar.jsx`
- Update brand/styling
- Test navigation still works

**Step 3**: Modify `frontend/src/components/properties/PropertyCard.jsx`
- Update card visuals
- Test property grid renders

**Step 4**: Modify `frontend/src/components/search/SearchBar.jsx`
- Update search form
- Test search functionality

**Step 5**: Modify `frontend/src/styles/properties.css`
- Update property section styles
- Test property browsing

**Step 6**: Modify `frontend/src/pages/HomePage.jsx`
- Compose all elements with new styles
- Test full homepage

**Step 7**: Modify `frontend/src/components/properties/PropertyGrid.jsx`
- Final touches on empty state/spacing
- Test everything integrates

---

## VISUAL BEFORE/AFTER CONCEPTS

### Current Homepage (Before)
- Hero: White background, large pink accent text, standard image
- Search: Pink-bordered grid with date inputs
- Properties: Standard cards with basic hover (scale up)
- Categories: Scrollable with transparent background
- Overall: Airbnb-clone aesthetic, functional but basic

### Target Homepage (After)
- Hero: Layered typography, sophisticated accents, subtle decorative elements
- Search: Elevated form with premium inputs, transformed state on scroll
- Properties: Cards with premium hover (scale + shadow + color shift), better spacing
- Categories: refined pill styling with active state
- Overall: Premium travel discovery platform, not Airbnb clone

---

## DEPENDENCY CHECK

**No new dependencies needed**:
- All modifications use existing CSS variables
- All React components preserve existing props and state
- No new npm packages required
- No architecture changes
- All existing APIs remain intact

---

## RUNTIME PRESERVATION CHECKLIST

After each modification, verify:
- [ ] `npm run dev` starts without errors
- [ ] Homepage loads properties from backend
- [ ] Search form functions (destination, dates, guests)
- [ ] Category filtering works
- [ ] Sort options work (recommended/price-low/price-high/rating)
- [ ] Navbar login/logout works
- [ ] PropertyCard clicks navigate to details
- [ ] No console errors in browser
- [ ] All existing pages accessible via routes
- [ ] Mobile responsive behavior intact