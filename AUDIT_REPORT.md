# STAY HUB - Complete Code Audit Report

## Project Overview
STAY HUB is an Airbnb clone built with React (Vite) frontend and Express + MySQL backend. The project appears to be in an intermediate development state with some features working and many marked as "coming in future phases."

---

## 1. Frontend Architecture & Components

### Structure
- **Pages** (8): HomePage, PropertyDetailsPage, MyBookingsPage, AccountPage, LoginPage, RegisterPage, StatusPage, FeaturePage
- **Components** (25+): Navbar, Footer, PropertyCard, PropertyGallery, PropertyGrid, SearchBar, BookingCard, etc.
- **Context**: AuthContext for session management
- **Services**: API service via Axios with cookies (withCredentials: true)
- **Routes**: AppRoutes.jsx with ProtectedRoute for auth-required pages

### Working Features
- ✅ Home page with property listings
- ✅ Property details page with gallery
- ✅ My bookings dashboard with cancellation
- ✅ User authentication (login/logout/register)
- ✅ Navbar with responsive mobile menu
- ✅ Footer with navigation links
- ✅ Search bar with date validation
- ✅ Property filtering (category, guests, sort by price/rating)
- ✅ Feature page (placeholder with future-phase messages)

### Incomplete Features
- ⚠️ Property image lazy loading not optimized
- ⚠️ No wishlist implementation (UI exists but no backend API integration)
- ⚠️ "Become a host" link navigates to preview but no host dashboard
- ⚠️ No saved search persistence

### Backup Phases
- `phase1-backup`: Oldest version (AppRoutes.jsx, HomePage.jsx, global.css)
- `phase2-backup`: Intermediate state
- `phase3-backup`: Most recent before current
- Current code appears to be the latest merged version

---

## 2. Backend Architecture & APIs

### Structure
- **Entry points**: `server.js` → `app.js`
- **Routes**: authRoutes, propertyRoutes, bookingRoutes, sessionRoutes, healthRoutes
- **Controllers**: authController, bookingController, propertyController, sessionController
- **Models**: userModel, propertyModel, bookingModel, sessionModel
- **Middleware**: authLimiter, verifyOrigin, requireSession, csrfProtection
- **Config**: database.js, cloudinary.js

### API Endpoints (Working)

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/api/health` | GET | None | Health check |
| `/api/auth/register` | POST | Origin verify | User registration |
| `/api/auth/login` | POST | Origin verify | User login (session-based) |
| `/api/session/me` | GET | Require session | Get current user |
| `/api/session/logout` | POST | Require session | User logout |
| `/api/properties` | GET | None | List published properties |
| `/api/properties/:id` | GET | None | Get property by ID |
| `/api/bookings` | POST | Require session | Create booking |
| `/api/bookings/my` | GET | Require session | Get user bookings |
| `/api/bookings/:id` | GET | Require session | Get booking details |
| `/api/bookings/:id/cancel` | PATCH | Require session | Cancel booking |

### Missing API Endpoints
- ❌ No host property creation endpoint
- ❌ No review submission endpoint
- ❌ No wishlist API endpoints
- ❌ No payment gateway endpoints
- ❌ No user profile update endpoint

---

## 3. Database Schema & Relationships

### Complete Schema (from remaining_tables.sql)

#### Tables Created:
1. **users** - id, full_name, email, password_hash, role (guest/host/admin), created_at
2. **properties** - id, host_id, title, description, location, city, country, category, property_type, nightly_price, max_guests, bedrooms, beds, bathrooms, check_in_time, check_out_time, house_rules, status (draft/published/archived), is_demo, featured, created_at, updated_at
3. **property_images** - id, property_id, image_url, cloudinary_public_id, is_cover, display_order, created_at
4. **amenities** - id, name, icon_name, created_at
5. **property_amenities** - property_id, amenity_id (junction table)
6. **bookings** - id, property_id, guest_id, check_in, check_out, guests, nightly_price, subtotal, service_fee, total_amount, status (pending/confirmed/cancelled/completed), created_at, updated_at
7. **wishlists** - id, user_id, property_id, created_at (UNIQUE user_id+property_id)
8. **reviews** - id, property_id, user_id, booking_id, rating (1-5), comment, created_at
9. **payments** - id, booking_id, amount, currency, payment_method, provider_reference, is_simulated, status (pending/simulated/paid/failed/refunded), created_at

### Relationships
- **users → properties** (host_id, ON DELETE RESTRICT)
- **properties → property_images** (property_id, ON DELETE CASCADE)
- **properties → property_amenities** (property_id, ON DELETE CASCADE)
- **properties → bookings** (property_id, ON DELETE RESTRICT)
- **users → bookings** (guest_id, ON DELETE RESTRICT)
- **users → wishlists** (user_id, ON DELETE CASCADE)
- **properties → wishlists** (property_id, ON DELETE CASCADE)
- **properties → reviews** (property_id, ON DELETE RESTRICT)
- **users → reviews** (user_id, ON DELETE RESTRICT)
- **bookings → reviews** (booking_id, ON DELETE RESTRICT)
- **bookings → payments** (booking_id, ON DELETE RESTRICT)

### Schema Issues
- ⚠️ No `amenities` data seeded - table exists but likely empty
- ⚠️ Payments table has `is_simulated BOOLEAN DEFAULT TRUE` - no real payment gateway
- ⚠️ Reviews require `booking_id UNIQUE` - each user can only review once per booking
- ❌ No `payments` table data seeding visible
- ❌ MySQL SSL configuration requires `./private/mysql-ca.pem` which may not exist

---

## 4. Authentication & Authorization

### Authentication Flow
1. **Register** → `/api/auth/register` → Creates user with role='guest'
2. **Login** → `/api/session/login` → Verifies password via bcrypt, creates session token
3. **Session** → Cookie `stayhub_session` holds token, validated on protected routes
4. **Refresh** → `/api/session/me` restores session from cookie
5. **Logout** → `/api/session/logout` revokes session and clears cookie

### Authorization
- **requireSession middleware** - validates session cookie, attaches `req.user`
- **Role system** - ENUM('guest', 'host', 'admin') in users table
- **Currently**: Only guest/host distinction visible; admin not enforced in routes
- **CSRF** - Token-based protection on booking and session routes

### Security Assessment
- ✅ bcrypt password hashing (cost 12)
- ✅ Rate limiting on login (10 attempts/15min) and register (5 attempts/60min)
- ✅ Helmet middleware for security headers
- ✅ CORS configured with credentials
- ✅ Origin verification on auth routes
- ✅ CSRF token validation for state-changing operations
- ✅ Cookie httpOnly, secure (in production), sameSite=lax
- ⚠️ JWT_SECRET in .env is empty - but no JWT used (session-based)
- ⚠️ No password complexity enforcement on login (only on register)
- ⚠️ No account lockout after failed attempts (beyond rate limiter)

---

## 5. Property Listings & Search

### Working Features
- ✅ Fetch all published properties (limited to 50)
- ✅ Fetch property by ID with images and amenities
- ✅ Search by destination (client-side filtering)
- ✅ Category filtering
- ✅ Guest count filtering
- ✅ Sort by: recommended, price-low, price-high, rating
- ✅ Featured property highlighting

### Search Limitations
- ❌ No backend search API - all filtering runs in browser
- ❌ No price range filtering
- ❌ No date availability checking
- ❌ No map integration
- ❌ Search bar validates dates locally but doesn't query backend

### Property Model Data
- Title, description, location, city, country
- Category, property_type (apartment, house, etc.)
- nightly_price, max_guests, bedrooms, beds, bathrooms
- check_in_time (14:00), check_out_time (11:00)
- house_rules, status (draft/published/archived)
- is_demo, featured flags

---

## 6. Booking & Reservation Workflow

### Working Flow
1. User clicks "Book" on property details page
2. BookingCard component shows date/guest inputs
3. Frontend validates dates via `validateBookingDates()`
4. CSRF token retrieved from `/api/session/csrf`
5. POST `/api/bookings` with propertyId, checkIn, checkOut, guests
6. Backend creates booking with status='pending'
7. User can view bookings via `/api/bookings/my`
8. User can cancel booking via PATCH `/api/bookings/:id/cancel` (if pending/confirmed and check-in is in future)

### Booking Service Logic
- ✅ Transaction support (begin/commit/rollback)
- ✅ Property locking for booking (SELECT FOR UPDATE)
- ✅ Overlapping booking detection
- ✅ Cancellation before check-in date
- ✅ Booking estimate calculation (nightly_price × nights + service_fee)

### Missing in Booking Workflow
- ❌ No payment integration (payments table is simulated)
- ❌ No availability calendar
- ❌ No instant booking vs host approval flow
- ❌ No security deposit handling
- ❌ No booking confirmation email
- ❌ No partial refunds

### Bug/Edge Cases
- ⚠️ `BookingError` class used but may not cover all cases
- ⚠️ `parseId` function validates positive integers but could be stricter
- ⚠️ No validation for check-out being too far in future
- ⚠️ Service fee rate is 0 (`SERVICE_FEE_RATE = 0` in bookingUtils)

---

## 7. Payment Integration

### Current State
- **Payments table exists** with columns: id, booking_id, amount, currency (INR), payment_method, provider_reference, is_simulated, status
- **is_simulated BOOLEAN DEFAULT TRUE** - no real payment processing
- **SERVICE_FEE_RATE = 0** in bookingUtils - no service fee calculated
- **No gateway integration** (Stripe, PayPal, Razorpay, etc.)

### Payment Flow (Non-existent)
1. User confirms booking
2. Redirect to payment gateway
3. Payment callback
4. Update booking status to 'confirmed'
5. Create payment record

### What's Missing
- ❌ No Stripe/PayPal SDK integration
- ❌ No payment intent creation
- ❌ No webhook handlers
- ❌ No payment confirmation UI
- ❌ No "paid" status bookings

---

## 8. User Profiles & Dashboards

### Account Page
- ✅ Displays user info (name, email, role)
- ✅ Logout functionality
- ✅ Link to My Bookings
- ⚠️ No edit profile functionality
- ⚠️ No password change
- ⚠️ No booking history detail view (just links to property)

### Navbar User State
- ✅ Shows user name when authenticated
- ✅ Shows login/register when not authenticated
- ✅ Mobile responsive

### Missing Profile Features
- ❌ No user avatar/upload
- ❌ No address/saved payment methods
- ❌ No booking history with details
- ❌ No host earnings/dashboard (if host)
- ❌ No notification settings

---

## 9. Admin Functionality

### What Exists
- ✅ **Role ENUM** includes 'admin' in users table
- ⚠️ No admin routes or endpoints
- ⚠️ No admin dashboard UI
- ⚠️ No admin-specific API routes

### Admin Capabilities (Not Implemented)
- ❌ User management (ban/unban, role changes)
- ❌ Property verification/publishing
- ❌ Review moderation
- ❌ System settings
- ❌ Analytics/reporting

---

## 10. Responsive Design & UI/UX

### Working UI
- ✅ Navbar with desktop and mobile navigation
- ✅ Responsive property grid
- ✅ Search form with date inputs
- ✅ Property cards with images, prices, metadata
- ✅ Property details page layout
- ✅ My bookings dashboard with tabs
- ✅ Authentication pages (login/register)
- ✅ Footer with social links

### Design System
- **Icons**: lucide-react (House, Heart, Star, MapPin, etc.)
- **Colors**: CSS variables likely in global.css
- **Typography**: Intl.NumberFormat for INR currency
- **Components**: Cards, badges, modals, forms

### UX Issues
- ⚠️ "Booking availability will be introduced in Phase 7" notice on home page
- ⚠️ Feature page describes features as "Coming in a future phase"
- ⚠️ Wishlist link in navbar but no functionality
- ⚠️ Demo properties noted throughout
- ⚠️ No success/toast notifications for actions
- ⚠️ Loading states present but could be improved

### Accessibility
- ✅ ARIA labels on navigation buttons
- ✅ Skip links where appropriate
- ⚠️ Color contrast not verified
- ⚠️ Focus states may be minimal

---

## 11. Security Vulnerabilities

### Critical
1. **No password hashing verification on login** beyond bcrypt compare - generally secure
2. **Session fixation potential** - session token generated server-side, good
3. **CSRF token depends on JWT_SECRET** - if secret is empty/missing, CSRF protection fails
4. **MySQL SSL requires physical certificate file** - `./private/mysql-ca.pem` must exist

### High
5. **Origin verification is simple string comparison** - could be spoofed
6. **No input length limits on some fields** in database (TEXT without limit)
7. **Error messages may expose stack traces** in development mode

### Medium
8. **Rate limits are reasonable** but could be tuned
9. **No Content Security Policy** beyond Helmet
10. **No rate limiting on booking endpoints** (only auth)

### Low
11. **X-powered-by disabled** - good
12. **Helmet configured** - good
13. **Database queries use parameterized statements** - good

---

## 12. Performance & Code Quality

### Performance
- ⚠️ **No pagination** on property listings (LIMIT 50 only)
- ⚠️ **N+1 query risk** in property details (attachDetails does separate queries for images/amenities)
- ⚠️ **Large CSS files** not analyzed
- ⚠️ **No code splitting** beyond route-based
- ⚠️ **Image optimization** - supplementary images are hardcoded Unsplash URLs

### Code Quality
- ✅ **Consistent naming** (STAY HUB convention)
- ✅ **JSDoc comments** in many files
- ✅ **Error handling** try/catch blocks throughout
- ✅ **Custom error classes** (BookingError)
- ✅ **Transaction management** for bookings
- ✅ **Environment variable** configuration
- ✅ **Modular architecture** (separate routes/controllers/models/services)

### Technical Debt
- ⚠️ **Duplicate code** between phase backups
- ⚠️ **Commented-out code** or "coming soon" messages scattered throughout
- ⚠️ **Hardcoded values** (service fee rate = 0, demo properties)
- ⚠️ **No testing infrastructure** visible beyond one security test
- ⚠️ **Type safety** - JavaScript with runtime checks, no TypeScript
- ⚠️ **CSS** appears to be in global.css (not fully read)

### Dependencies
- **Backend**: express, mysql2, bcrypt, cloudinary, dotenv, helmet, cors, express-rate-limit, multer
- **Frontend**: react, react-dom, react-router, axios, lucide-react, vite, @vitejs/plugin-react

---

## Summary of Findings

### Features That Work
1. Core CRUD for users, properties, bookings
2. Authentication with sessions and CSRF protection
3. Property listing and details view
4. Basic search and filtering (client-side)
5. Booking creation and cancellation
6. Health check and API structure

### Features That Are Incomplete
1. Payment integration (completely missing)
2. Review system (table exists but no API or UI)
3. Host dashboard/functionality (links but no implementation)
4. Wishlist (table exists but no API or full UI)
5. Admin functionality (role exists but no endpoints)
6. Backend search API (all filtering is client-side)
7. Real availability calendar
8. Email notifications

### Broken Functionality
- None critically broken, but many features not connected
- CSRF may fail if JWT_SECRET not configured properly
- MySQL SSL may fail if certificate file missing

### Missing Airbnb-like Features
1. ✅ Property listings with photos and details
2. ✅ Search and filtering
3. ✅ Booking system with dates and guests
4. ✅ User accounts and authentication
5. ❌ Payment processing
6. ❌ Review system
7. ❌ Host dashboard and property management
8. ❌ Wishlist/saving properties
9. ❌ Message/communication system
10. ❌ Geolocation/mapping
11. ❌ Price calculation with taxes/service fees
12. ❌ Instant booking vs. host approval
13. ❌ Security deposit handling

### Duplicate/Unnecessary Code
- Phase backup directories (phase1-backup, phase2-backup, phase3-backup) contain old versions
- Some commented patterns and "coming soon" messages

### Security & Performance Priorities
1. Configure JWT_SECRET or adjust CSRF to not depend on it
2. Add pagination to property listings
3. Implement real payment gateway integration
4. Add review API endpoints
5. Fix MySQL SSL certificate path
6. Add backend search API
7. Implement host functionality