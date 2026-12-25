import { useEffect, useState } from 'react';
import { useLocation,Outlet, useNavigate } from 'react-router-dom';
import { buildUserProfile } from '../utils/userHelpers';
import { useCars } from '../hooks/useCars';
import { useMaintenance } from '../hooks/useMaintenance';
import { useAuth } from '../context/AuthContext';
import { DASHBOARD_ROUTES } from '../constants/routes';
import ChatbotWidget from '../components/features/ChatbotWidget';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import './Dashboard.css';

const PAGE_LABELS = {
  overview: 'Genel Bakış',
  vehicles: 'Araçlar',
  maintenance: 'Bakımlar',
  profile: 'Profil',
  settings: 'Ayarlar',
};

function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState('dark');
  const { user: authUser, logout, updateUser } = useAuth();
  const user = buildUserProfile(authUser);
  const {
    cars: vehicles,
    loading: loadingVehicles,
    error: vehiclesError,
    refetch: refetchVehicles,
    handleAddVehicle,
    handleUpdateVehicle,
    handleDeleteVehicle,
  } = useCars();
  const {
    maintenances: maintenanceRecords,
    loading: loadingMaintenances,
    error: maintenancesError,
    refetch: refetchMaintenances,
    handleFilterMaintenance,
    handleAddMaintenance,
    handleUpdateMaintenance,
    handleDeleteMaintenance,
  } = useMaintenance();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    return () => document.documentElement.removeAttribute('data-theme');
  }, [theme]);

  const activeSection =
    Object.keys(DASHBOARD_ROUTES).find(
      (section) => DASHBOARD_ROUTES[section] === location.pathname,
    ) || 'overview';

  const currentPageLabel = PAGE_LABELS[activeSection] || 'Genel Bakış';

  function navigateToSection(section) {
    navigate(DASHBOARD_ROUTES[section]);
  }

  function handleProfileSave(profile) {
    updateUser({
      name: profile.name.trim(),
      telephone: profile.phoneNumber.trim(),
      phoneNumber: profile.phoneNumber.trim(),
      email: profile.email.trim(),
      city: profile.city.trim(),
      preferredContact: profile.preferredContact,
      maintenanceReminders: profile.maintenanceReminders,
      avatarUrl: user.avatarUrl,
    });
  }

  function handleLogout() {
    logout();
  }

  const outletContext = {
    user,
    onNavigate: navigateToSection,
    onProfileSave: handleProfileSave,
    vehicles,
    loadingVehicles,
    vehiclesError,
    refetchVehicles,
    onAddVehicle: handleAddVehicle,
    onUpdateVehicle: handleUpdateVehicle,
    onDeleteVehicle: handleDeleteVehicle,
    maintenanceRecords,
    loadingMaintenances,
    maintenancesError,
    refetchMaintenances,
    onFilterMaintenance: handleFilterMaintenance,
    onAddMaintenance: handleAddMaintenance,
    onUpdateMaintenance: handleUpdateMaintenance,
    onDeleteMaintenance: handleDeleteMaintenance,
  };

  return (
    <div className="dashboard-shell flex min-h-screen" data-theme={theme}>
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
        activeSection={activeSection}
      />

      <div className="dashboard-content min-w-0 flex-1">
        <Topbar
          pageLabel={currentPageLabel}
          theme={theme}
          onToggleTheme={() => setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))}
          user={user}
          onLogout={handleLogout}
        />

        <main id="overview" className="dashboard-main mx-auto w-full max-w-6xl px-5 py-8 md:px-10 md:py-11">
          <Outlet context={outletContext} />
        </main>
      </div>
      <ChatbotWidget />
    </div>
  );
}

export default Home;