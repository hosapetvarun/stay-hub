import {
  Routes,
  Route,
  Navigate,
  useLocation
} from "react-router";

import HomePage from "../pages/HomePage";
import StatusPage from "../pages/StatusPage";
import FeaturePage from "../pages/FeaturePage";
import PropertyDetailsPage from "../pages/PropertyDetailsPage";
import PropertyDetailsModal from "../components/properties/PropertyDetailsModal";

import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import AccountPage from "../pages/AccountPage";
import MyBookingsPage from "../pages/MyBookingsPage";
import WishlistPage from "../pages/WishlistPage";
import HostPage from "../pages/HostPage";
import HostDashboardPage from "../pages/HostDashboardPage";
import MessagesPage from "../pages/MessagesPage";
import NotificationsPage from "../pages/NotificationsPage";
import ExperiencesPage from "../pages/ExperiencesPage";

import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const {
    isAuthenticated,
    initializing
  } = useAuth();

  const location = useLocation();

  if (initializing) {
    return (
      <div
        role="status"
        style={{
          padding: "100px 20px",
          textAlign: "center"
        }}
      >
        Restoring your session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  return children;
}

function AppRoutes() {
  const location = useLocation();
  const state = location.state;
  const backgroundLocation = state?.backgroundLocation;

  return (
    <>
      <Routes location={backgroundLocation || location}>
        <Route
          path="/"
          element={<HomePage />}
        />

        <Route
          path="/properties/:propertyId"
          element={<PropertyDetailsPage />}
        />

        <Route
          path="/status"
          element={<StatusPage />}
        />

        <Route
          path="/preview/:feature"
          element={<FeaturePage />}
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookingsPage />
            </ProtectedRoute>
          }
        />

        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/host" element={<HostPage />} />
        <Route path="/host/dashboard" element={<HostDashboardPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/experiences" element={<ExperiencesPage />} />

        <Route
          path="*"
          element={
            <Navigate to="/" replace />
          }
        />
      </Routes>

      {backgroundLocation && (
        <Routes>
          <Route
            path="/properties/:propertyId"
            element={<PropertyDetailsModal />}
          />
        </Routes>
      )}
    </>
  );
}

export default AppRoutes;
