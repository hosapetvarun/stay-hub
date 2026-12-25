import { Routes, Route, Navigate } from "react-router";

import HomePage from "../pages/HomePage";
import StatusPage from "../pages/StatusPage";
import FeaturePage from "../pages/FeaturePage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/status" element={<StatusPage />} />
      <Route path="/preview/:feature" element={<FeaturePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;