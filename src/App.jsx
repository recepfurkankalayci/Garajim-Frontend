import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { DASHBOARD_ROUTES } from './constants/routes';
import Login from './pages/auth/LoginPage';
import Home from './pages/Home';
import OverviewPage from './pages/dashboard/OverviewPage';
import ProfilePage from './pages/dashboard/ProfilePage';
import VehiclesPage from './pages/dashboard/VehiclesPage';
import MaintenancePage from './pages/dashboard/MaintenancePage';
import SettingsPage from './pages/dashboard/SettingsPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Navigate to={DASHBOARD_ROUTES.overview} replace />} />
          <Route path={DASHBOARD_ROUTES.overview} element={<OverviewPage />} />
          <Route path={DASHBOARD_ROUTES.profile} element={<ProfilePage />} />
          <Route path={DASHBOARD_ROUTES.vehicles} element={<VehiclesPage />} />
          <Route path={DASHBOARD_ROUTES.maintenance} element={<MaintenancePage />} />
          <Route path={DASHBOARD_ROUTES.settings} element={<SettingsPage />} />
          <Route path="*" element={<Navigate to={DASHBOARD_ROUTES.overview} replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;