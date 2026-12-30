import { Route, Routes, Navigate } from 'react-router-dom';

export default function LegalCaseManagementRoutes() {
  return (
    <Routes>
      <Route
        index
        element={
          <Navigate to="/home/sub-menu/legal-case-management-system" replace />
        }
      />
    </Routes>
  );
}
