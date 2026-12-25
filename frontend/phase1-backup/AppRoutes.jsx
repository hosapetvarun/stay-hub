import {
  Routes,
  Route,
  Navigate
} from "react-router";

import HomePage from "../pages/HomePage.jsx";
import StatusPage from "../pages/StatusPage.jsx";

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={<HomePage />}
      />

      <Route
        path="/status"
        element={<StatusPage />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default AppRoutes;
