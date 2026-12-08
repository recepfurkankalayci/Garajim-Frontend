import { useState } from 'react';
import { maintenanceRecords as initialMaintenanceRecords } from '../data/maintenance';
import { getStoredUser, logout } from '../services/authService';
import { buildUserProfile } from '../utils/userHelpers';
import { useCars } from '../hooks/useCars';
import ChatbotWidget from '../components/ChatbotWidget';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import MaintenancePage from './MaintenancePage';
import OverviewPage from './OverviewPage';
import ProfilePage from './ProfilePage';
import SettingsPage from './SettingsPage';
import VehiclesPage from './VehiclesPage';
import './Dashboard.css';

const PAGE_LABELS = {
  overview: 'Genel Bakış',
  vehicles: 'Araçlar',
  maintenance: 'Bakımlar',
  profile: 'Profil',
  settings: 'Ayarlar',
};

function Home() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [activeSection, setActiveSection] = useState('overview');
  const [user, setUser] = useState(buildUserProfile);
  const [maintenanceRecords, setMaintenanceRecords] = useState(initialMaintenanceRecords);
  const {
    cars: vehicles,
    loading: loadingVehicles,
    error: vehiclesError,
    handleAddCar: handleAddVehicle,
  } = useCars();

  const currentPageLabel = PAGE_LABELS[activeSection] || 'Genel Bakış';

  function handleProfileSave(profile) {
    const existing = getStoredUser() || {};
    localStorage.setItem('user', JSON.stringify({
      ...existing,
      name: profile.name.trim(),
      telephone: profile.phoneNumber.trim(),
      phoneNumber: profile.phoneNumber.trim(),
      email: profile.email.trim(),
      city: profile.city.trim(),
      preferredContact: profile.preferredContact,
      maintenanceReminders: profile.maintenanceReminders,
      avatarUrl: user.avatarUrl,
    }));
    setUser(buildUserProfile());
  }

  function handleLogout() {
    logout();
    localStorage.removeItem('demoUser');
  }

  return (
    <div className="dashboard-shell flex min-h-screen" data-theme={theme}>
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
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
          {activeSection === 'settings' ? (
            <SettingsPage />
          ) : activeSection === 'profile' ? (
            <ProfilePage
              user={user}
              vehicleCount={vehicles.length}
              onSave={handleProfileSave}
            />
          ) : activeSection === 'vehicles' ? (
            <VehiclesPage
              vehicles={vehicles}
              onAddVehicle={handleAddVehicle}
            />
          ) : activeSection === 'maintenance' ? (
            <MaintenancePage
              vehicles={vehicles}
              maintenanceRecords={maintenanceRecords}
              onAddMaintenance={(record) => {
                setMaintenanceRecords((currentRecords) => [record, ...currentRecords]);
              }}
            />
          ) : (
            <OverviewPage
              user={user}
              vehicles={vehicles}
              loadingVehicles={loadingVehicles}
              vehiclesError={vehiclesError}
              maintenanceRecords={maintenanceRecords}
              onNavigate={setActiveSection}
            />
          )}
        </main>
      </div>
      <ChatbotWidget />
    </div>
  );
}

export default Home;