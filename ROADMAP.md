# STAY HUB - Prioritized Roadmap

Based on the complete audit, here is the prioritized roadmap for completing STAY HUB as a full Airbnb clone.

---

## PHASE 1: Foundation & Stability
*Goal: Fix security issues, stabilize APIs, ensure baseline functionality*

### Tasks
1. **Fix CSRF dependency on JWT_SECRET**
   - Current issue: `csrfProtection.js` requires `JWT_SECRET` with min length 32
   - Solution: Generate separate CSRF secret or make it optional
   - Files: `backend/src/middleware/csrfProtection.js`

2. **Fix MySQL SSL certificate path**
   - Current: `DB_SSL_CA_PATH=./private/mysql-ca.pem` must exist
   - Solution: Either create the cert or make SSL optional
   - Files: `backend/src/config/database.js`

3. **Add missing API routes**
   - Host property creation endpoint
   - Property image upload endpoint
   - User profile update endpoint
   - Files: `backend/src/routes/propertyRoutes.js`, `authRoutes.js`

4. **Add pagination to property listings**
   - Current: LIMIT 50 only, no pagination params
   - Solution: Add `page` and `limit` query parameters
   - Files: `backend/src/controllers/propertyController.js`, `propertyModel.js`

### Dependencies
- None new

### Expected Outcome
- Backend starts without errors
- CSRF works without JWT_SECRET
- Properties can be listed with pagination

---

## PHASE 2: Payment Integration
*Goal: Enable real booking payments*

### Tasks
1. **Integrate payment gateway** (recommended: Stripe or Razorpay for INR)
   - Create payment intent per booking
   - Handle payment confirmation webhooks
   - Update booking status based on payment

2. **Update payments table usage**
   - Remove `is_simulated DEFAULT TRUE`
   - Add payment status tracking
   - Store provider reference numbers

3. **Create payment UI**
   - Payment form on booking confirmation
   - Loading states and error handling
   - Receipt generation

4. **Update booking flow**
   - After successful payment → booking status 'confirmed'
   - Failed payment → booking status 'cancelled' or 'failed'

### Files Involved
- `backend/src/services/paymentService.js` (new)
- `backend/src/controllers/bookingController.js` (modify)
- `frontend/src/pages/PropertyDetailsPage.jsx` (add payment UI)
- `frontend/src/services/bookingService.js` (add payment methods)

### Dependencies
- `stripe` or `razorpay` npm package
- Payment gateway API keys (environment variables)

### Expected Outcome
- Users can pay for bookings
- Bookings auto-confirm on payment
- Payment records in database

---

## PHASE 3: Review System
*Goal: Enable property reviews and ratings*

### Tasks
1. **Create review submission API**
   - POST `/api/reviews` with property_id, booking_id, rating, comment
   - Validate user already booked the property
   - Enforce one review per booking

2. **Create review fetching API**
   - GET `/api/properties/:id/reviews` with pagination

3. **Update property model**
   - Include average rating in property details
   - Include review count

4. **Update UI**
   - Review form on PropertyDetailsPage
   - Display reviews list
   - Star rating component

### Files Involved
- `backend/src/models/reviewModel.js` (new)
- `backend/src/controllers/reviewController.js` (new)
- `backend/src/routes/reviewRoutes.js` (new)
- `backend/src/models/propertyModel.js` (modify attachDetails)
- `frontend/src/pages/PropertyDetailsPage.jsx` (add review form)
- `frontend/src/components/properties/PropertyCard.jsx` (add rating display)

### Dependencies
- None new (existing database schema supports reviews)

### Expected Outcome
- Users can submit reviews after booking
- Properties display average rating and review count
- Review moderation possible

---

## PHASE 4: Wishlist & Saved Properties
*Goal: Allow users to save favorite properties*

### Tasks
1. **Create wishlist API endpoints**
   - GET `/api/wishlists` - user's wishlist
   - POST `/api/wishlists` - add property
   - DELETE `/api/wishlists/:property_id` - remove property

2. **Update wishlist model** (already exists in schema, just need API)

3. **Update UI**
   - Heart icon toggle on PropertyCard and PropertyDetails
   - Wishlist page/dashboard
   - Badge showing count of saved properties

### Files Involved
- `backend/src/controllers/wishlistController.js` (new)
- `backend/src/routes/wishlistRoutes.js` (new)
- `frontend/src/components/properties/PropertyCard.jsx` (toggle wishlist)
- `frontend/src/pages/MyBookingsPage.jsx` or new WishlistPage

### Dependencies
- Existing database schema (wishlists table already created)

### Expected Outcome
- Users can save/unsave properties
- Wishlist accessible from account page

---

## PHASE 5: Host Dashboard
*Goal: Enable property hosting functionality*

### Tasks
1. **Create host property creation API**
   - POST `/api/properties` with full property data
   - Image upload via Cloudinary
   - Status management (draft → published)

2. **Create host property listing API**
   - GET `/api/my-properties` - host's properties
   - GET `/api/properties/:id` - with host ownership check

3. **Update property controller**
   - Filter by host_id automatically
   - Add host-only fields

4. **Create host UI**
   - Property form (add property page)
   - My properties dashboard
   - Property editing interface

5. **Update Navbar**
   - "Become a host" → host onboarding flow
   - Host navigation items

### Files Involved
- `backend/src/controllers/propertyController.js` (modify for host creation)
- `backend/src/routes/propertyRoutes.js` (add host routes)
- `frontend/src/pages/FeaturePage.jsx` → host section
- `frontend/src/components/layout/Navbar.jsx` (host link)
- `frontend/src/services/propertyService.js` (add createProperty)

### Dependencies
- Cloudinary configuration (already in place)
- Image upload handling

### Expected Outcome
- Hosts can create and manage properties
- Separate property listings for hosts and guests

---

## PHASE 6: Backend Search & Availability
*Goal: Replace client-side filtering with backend API*

### Tasks
1. **Create search API endpoint**
   - GET `/api/properties/search` with query params
   - Support: destination, check-in/out dates, guests, category, price range, sort

2. **Implement date availability check**
   - Query bookings overlapping dates
   - Return available properties only

3. **Update property service**
   - Replace fetchProperties with searchProperties

4. **Update UI**
   - Pass search params to backend API
   - Handle availability states

### Files Involved
- `backend/src/models/propertyModel.js` (modify getAllProperties → searchProperties)
- `backend/src/controllers/propertyController.js` (add search handler)
- `frontend/src/services/propertyService.js` (modify fetchProperties)
- `frontend/src/pages/HomePage.jsx` (update search flow)

### Dependencies
- Existing database indexes should support search queries

### Expected Outcome
- Server-side search with date availability
- Better performance with large property lists

---

## PHASE 7: Admin Functionality
*Goal: Admin user capabilities*

### Tasks
1. **Create admin API routes**
   - GET `/api/admin/users` - list users (filter by role)
   - PATCH `/api/admin/users/:id` - update user role/status
   - GET `/api/admin/analytics` - booking/revenue stats

2. **Add admin middleware**
   - `requireRole('admin')` middleware

3. **Update AuthContext**
   - Check for admin role
   - Hide/show admin features accordingly

### Files Involved
- `backend/src/middleware/authMiddleware.js` (add role checking)
- `backend/src/routes/adminRoutes.js` (new)
- `frontend/src/context/AuthContext.jsx` (add isAdmin)
- `frontend/src/pages/FeaturePage.jsx` (admin section)

### Dependencies
- Role ENUM already in users table

### Expected Outcome
- Admins can manage users and view analytics
- Regular users cannot access admin endpoints

---

## PHASE 8: Polish & UX
*Goal: Polish UI, fix edge cases, improve performance*

### Tasks
1. **Add loading and error states** throughout
2. **Implement toast notifications** for actions (booking created, payment success, etc.)
3. **Optimize property image loading** with lazy loading and placeholders
4. **Add responsive improvements** for mobile property grid
5. **Improve accessibility** (ARIA labels, color contrast, focus states)
6. **Add unit tests** for booking service and validation
7. **Fix duplicate backup directories** cleanup

### Files Involved
- Multiple frontend components
- `frontend/src/utils/bookingUtils.js` (improve calculations)
- `backend/src/tests/` (add more tests)

### Dependencies
- `react-hot-toast` or similar for notifications
- `lazyload` or native loading attributes

### Expected Outcome
- Professional polish and finish
- Better performance and reliability

---

## ROADMAP OVERVIEW TABLE

| Phase | Focus | Key Files | Estimated Effort |
|-------|-------|-----------|-----------------|
| 1 | Foundation & Stability | middleware, config, routes | 2-3 days |
| 2 | Payment Integration | paymentService, bookingController, UI | 3-5 days |
| 3 | Review System | reviewModel, reviewController, PropertyDetailsPage | 2-3 days |
| 4 | Wishlist | wishlistController, routes, PropertyCard | 2 days |
| 5 | Host Dashboard | propertyController, routes, host UI | 3-4 days |
| 6 | Backend Search | propertyModel, propertyService, HomePage | 3-4 days |
| 7 | Admin Functionality | adminRoutes, authMiddleware, Analytics | 2-3 days |
| 8 | Polish & UX | components, utils, tests, performance | 3-5 days |

**Total Estimated Effort: ~20-30 days of development**

---

## RISKS & MITIGATION

### Risk 1: MySQL SSL Certificate Missing
- **Mitigation**: Make SSL optional in database.js or provide sample cert

### Risk 2: Payment gateway costs/monthly fees
- **Mitigation**: Use test mode initially; Stripe/Razorpay have free tiers

### Risk 3: Scope creep
- **Mitigation**: Follow the phased roadmap strictly; each phase must be complete before next

### Risk 4: Database migration issues
- **Mitigation**: Test schema changes on separate database before production

### Risk 5: CSRF/JWT_SECRET conflicts
- **Mitigation**: Generate separate CSRF secret; don't depend on JWT_SECRET

---

## SUCCESS METRICS

After completing all phases, STAY HUB should have:
- ✅ Property listings with full details and images
- ✅ Search with date availability and filtering
- ✅ User registration, login, and session management
- ✅ Booking creation with payment processing
- ✅ Review and rating system
- ✅ Wishlist/saved properties
- ✅ Host dashboard for property management
- ✅ Admin user management and analytics
- ✅ Responsive design working on mobile/desktop
- ✅ Security best practices (rate limiting, CSRF, helmet)
- ✅ Performance optimized (pagination, lazy loading)