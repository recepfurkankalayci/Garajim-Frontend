import { Route, Routes } from 'react-router-dom';
import Home from '../Home';
import Login from '../Login';
import ProtectedRoute from '../ProtectedRoute';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default AppRoutes;
