# STAY HUB

<p align="center">
  <img
    src="./frontend/public/branding/stayhub-logo.png"
    alt="STAY HUB official logo"
    width="420"
  />
</p>

STAY HUB is a full-stack accommodation discovery and booking project built with React, Vite, Express, and MySQL. It includes property browsing, search and filtering, secure authentication, booking management, wishlists, property details, host tooling, and placeholder states for backend features that are not yet connected.

Repository: https://github.com/hosapetvarun/stay-hub

## Verified Features

- Responsive React homepage with property search, categories, and sorting
- Destination, date, guest, price, bedroom, amenity, and rating URL filters
- Database-backed property listings and property detail pages
- Existing Cloudinary property images plus local category-aware fallbacks
- Official STAY HUB logo and favicon assets
- Session-based registration, login, logout, and protected routes
- Authenticated bookings with server-calculated pricing
- Booking cancellation and My Bookings dashboard
- Guest localStorage wishlist with authenticated merge support
- Host dashboard and unpublished local listing drafts
- Backend host listing creation and ownership checks
- Genuine review API with completed-booking eligibility
- Empty and unavailable states for unconnected messaging and notification features
- Health, property, session, booking, wishlist, host, and review API endpoints

## Technology Stack

### Frontend

- React 19
- Vite 8
- React Router
- Axios
- Lucide React
- CSS

### Backend

- Node.js
- Express 5
- MySQL with `mysql2/promise`
- bcrypt password hashing
- Cookie-based sessions
- CSRF and origin validation middleware
- Helmet security headers
- Cloudinary integration

### Database

- MySQL
- Existing schema and seed scripts
- SSL certificate configuration

## Project Structure

```text
stay-hub/
├── frontend/
│   ├── public/
│   │   ├── branding/
│   │   ├── favicon.ico
│   │   └── favicon-*.png
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── index.html
│   └── package.json
├── backend/
│   ├── database/
│   ├── private/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed/
│   │   └── services/
│   ├── tests/
│   └── package.json
└── stayhub-high-resolution-logo.png
```

## Prerequisites

- Node.js and npm
- MySQL
- A MySQL user with permission to access the configured database
- A MySQL SSL CA file if required by the existing database configuration
- Optional Cloudinary credentials for property image uploads

## Installation

Clone the repository and install frontend and backend dependencies:

```bash
git clone https://github.com/hosapetvarun/stay-hub.git
cd stay-hub

cd frontend
npm install

cd ../backend
npm install
```

## Environment Configuration

Copy the example environment files:

```bash
cd backend
cp .env.example .env

cd ../frontend
cp .env.example .env
```

Configure `backend/.env` without committing real secrets:

```text
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=stay_hub
DB_SSL_CA_PATH=private/mysql-ca.pem

JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

The frontend example is:

```text
VITE_API_URL=/api
```

Do not commit `.env` files or database credentials.

## MySQL Setup

The backend database configuration is in `backend/src/config/database.js`. It requires SSL CA certificate configuration through `DB_SSL_CA_PATH`.

Apply the existing database scripts with a suitably privileged database account:

```bash
# Run this only with the database account and backup strategy approved for the environment
mysql -u root -p < backend/database/schema.sql
mysql -u root -p < backend/database/remaining_tables.sql
```

The additional migration for host profiles, conversations, messages, and notifications is:

```text
backend/database/20261225_fullstack_tables.sql
```

Do not apply it with an application account that does not have `CREATE TABLE` permission. The migration does not delete existing database records.

## Running the Project

Start the backend:

```bash
cd backend
npm start
```

Backend health endpoint:

```text
http://localhost:5000/api/health
```

Start the frontend in a separate terminal:

```bash
cd frontend
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

The Vite configuration proxies `/api` requests to `http://127.0.0.1:5000`.

## Build and Test Commands

Frontend production build:

```bash
cd frontend
npm run build
```

Frontend preview build:

```bash
cd frontend
npm run preview
```

Backend tests:

```bash
cd backend
npm test
```

Backend syntax checks:

```bash
cd backend
node --check src/app.js
node --check src/server.js
```

## Main Routes

- `/` — Property discovery homepage
- `/properties/:propertyId` — Property details
- `/login` — Login
- `/register` — Registration
- `/account` — Protected account page
- `/my-bookings` — Protected booking dashboard
- `/wishlist` — Local or authenticated wishlist
- `/host` — Host listing drafts
- `/host/dashboard` — Host dashboard
- `/messages` — Messaging interface
- `/notifications` — Notification center
- `/experiences` — Experience availability page
- `/status` — Backend health status

## Booking Behavior

The booking API:

- Requires authentication
- Calculates totals on the server
- Validates date ranges and guest counts
- Prevents overlapping pending or confirmed bookings
- Uses database transactions for concurrent booking protection
- Allows cancellation only for eligible bookings

The frontend does not invent availability or payment confirmation.

## Incomplete or Backend-Dependent Features

- Messaging requires the migration tables to exist.
- Notifications require the migration tables to exist.
- Host listing publishing requires an authorized database account and complete listing data.
- Real review submission requires an eligible completed or confirmed past booking.
- Experiences do not yet have a connected catalogue API.
- Earnings and live financial dashboards are not available.
- Payments are not implemented.
- The two treehouse listings remain clearly labeled demonstration listings.

## Logo and Favicon

The official logo is stored in:

```text
stayhub-high-resolution-logo.png
```

Web branding assets are generated in:

```text
frontend/public/branding/
```

The original logo file is preserved and is not rewritten by the application.

## Deployment Notes

- Keep `NODE_ENV=production` on the deployed backend.
- Set `FRONTEND_URL` to the deployed frontend origin.
- Configure production HTTPS and secure cookies.
- Keep database credentials and JWT secrets outside source control.
- Apply database migrations with an authorized database account.
- Back up the database before schema changes.
- Build the frontend before hosting it behind a static server.
