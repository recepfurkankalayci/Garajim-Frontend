import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarDays,
  CarFront,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Fuel,
  Gauge,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  Settings,
  ShieldCheck,
  Sun,
  UserRound,
  Wrench,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { garageVehicles } from '../data/vehicles';
import { maintenanceRecords as initialMaintenanceRecords } from '../data/maintenance';
import ChatbotWidget from '../components/ChatbotWidget';
import MaintenanceCalendar from '../components/MaintenanceCalendar';
import MaintenancePage from './MaintenancePage';
import ProfilePage from './ProfilePage';
import SettingsPage from './SettingsPage';
import VehiclesPage from './VehiclesPage';
import './Dashboard.css';

const navigationItems = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard, href: '#overview' },
  { id: 'profile', label: 'Profil', icon: UserRound, href: '#profile' },
  { id: 'vehicles', label: 'Araçlar', icon: CarFront, href: '#vehicles' },
  { id: 'maintenance', label: 'Bakımlar', icon: Wrench, href: '#maintenance' },
];

const quickActions = [
  { label: 'Araçlarımı Görüntüle', icon: CarFront, href: '#vehicles' },
  { label: 'Bakım Kaydı Ekle', icon: ClipboardList, href: '#maintenance' },
  { label: 'Randevu Oluştur', icon: Plus, href: '#maintenance' },
  { label: 'Profilimi Düzenle', icon: UserRound, href: '#profile' },
];

function getDemoUser() {
  const savedUser = localStorage.getItem('demoUser');
  const parsedUser = savedUser ? JSON.parse(savedUser) : null;
  const userData = parsedUser && typeof parsedUser === 'object' ? parsedUser : {};
  const name = typeof userData.name === 'string' && userData.name.trim()
    ? userData.name.trim()
    : 'Mehmet Kaya';
  const nameParts = name.split(/\s+/);
  const initials = nameParts.length > 1
    ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
    : nameParts[0].slice(0, 2);

  return {
    name,
    firstName: nameParts[0],
    initials: initials.toLocaleUpperCase('tr-TR'),
    avatarUrl: typeof userData.avatarUrl === 'string' && userData.avatarUrl.trim()
      ? userData.avatarUrl
      : null,
    phoneNumber: typeof userData.phoneNumber === 'string' ? userData.phoneNumber : '',
    email: typeof userData.email === 'string' ? userData.email : '',
    city: typeof userData.city === 'string' ? userData.city : '',
    preferredContact: typeof userData.preferredContact === 'string'
      ? userData.preferredContact
      : 'E-posta',
    maintenanceReminders: typeof userData.maintenanceReminders === 'boolean'
      ? userData.maintenanceReminders
      : true,
  };
}

function Home() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [activeSection, setActiveSection] = useState('overview');
  const [user, setUser] = useState(getDemoUser);
  const [vehicles, setVehicles] = useState(garageVehicles);
  const [maintenanceRecords, setMaintenanceRecords] = useState(initialMaintenanceRecords);
  const activeVehicle = vehicles[0] ?? garageVehicles[0];
  const currentPageLabel = activeSection === 'vehicles'
    ? 'Araçlar'
    : activeSection === 'maintenance'
      ? 'Bakımlar'
      : activeSection === 'profile'
        ? 'Profil'
        : activeSection === 'settings'
          ? 'Ayarlar'
          : 'Genel Bakış';

  function handleProfileSave(profile) {
    localStorage.setItem('demoUser', JSON.stringify({
      name: profile.name.trim(),
      phoneNumber: profile.phoneNumber.trim(),
      email: profile.email.trim(),
      city: profile.city.trim(),
      preferredContact: profile.preferredContact,
      maintenanceReminders: profile.maintenanceReminders,
      avatarUrl: user.avatarUrl,
    }));
    setUser(getDemoUser());
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('demoUser');
  }

  return (
    <div className="dashboard-shell flex min-h-screen" data-theme={theme}>
      <aside
        className={`dashboard-sidebar ${sidebarCollapsed ? '' : 'dashboard-sidebar-expanded'} sticky top-0 flex h-screen shrink-0 self-start flex-col border-r border-[var(--home-border)] bg-[var(--home-surface)] transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-64 max-md:w-[76px]'
        }`}
      >
        <div className={`mb-10 flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between max-md:justify-center'}`}>
          <Link
            to="/home#overview"
            onClick={() => setActiveSection('overview')}
            className={`flex items-center gap-3 text-[var(--home-foreground)] no-underline ${
              sidebarCollapsed ? 'hidden' : 'max-md:hidden'
            }`}
            aria-label="Garajım ana sayfa"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-[var(--home-accent-soft)] text-[var(--home-accent)]">
              <CarFront className="size-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-[0.12em]">
              GARAJ<span className="text-[var(--home-accent)]">IM</span>
            </span>
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
            aria-label={sidebarCollapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
            title={sidebarCollapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
            className="text-[var(--home-muted)] hover:bg-[var(--home-soft)] hover:text-[var(--home-foreground)]"
          >
            {sidebarCollapsed ? <ChevronRight /> : <ChevronLeft />}
          </Button>
        </div>

        <nav className="grid gap-1" aria-label="Ana gezinme">
          {navigationItems.map(({ id, label, icon: Icon, href }) => (
            <a
              key={id}
              href={href}
              onClick={() => setActiveSection(id)}
              aria-current={activeSection === id ? 'page' : undefined}
              title={label}
              className={`dashboard-nav-link flex min-h-11 items-center justify-center gap-3 rounded-lg px-4 text-sm no-underline transition-colors ${
                activeSection === id
                  ? 'bg-[var(--home-accent-soft)] font-medium text-[var(--home-accent)]'
                  : 'text-[var(--home-muted)] hover:bg-[var(--home-soft)] hover:text-[var(--home-foreground)]'
              } ${sidebarCollapsed ? 'px-0' : 'max-md:px-0'}`}
            >
              <span className="dashboard-nav-content">
                <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                <span className={`dashboard-nav-label ${sidebarCollapsed ? 'hidden' : 'max-md:hidden'}`}>
                  {label}
                </span>
              </span>
            </a>
          ))}
        </nav>

        <div className="dashboard-sidebar-spacer" aria-hidden="true" />
        <Separator className="dashboard-sidebar-separator bg-[var(--home-border)]" />

        <a
          href="#settings"
          onClick={() => setActiveSection('settings')}
          aria-current={activeSection === 'settings' ? 'page' : undefined}
          title={sidebarCollapsed ? 'Ayarlar' : undefined}
          className={`dashboard-nav-link flex min-h-11 items-center justify-center gap-3 rounded-lg px-4 text-sm no-underline transition-colors ${
            activeSection === 'settings'
              ? 'bg-[var(--home-accent-soft)] font-medium text-[var(--home-accent)]'
              : 'text-[var(--home-muted)] hover:bg-[var(--home-soft)] hover:text-[var(--home-foreground)]'
          } ${
            sidebarCollapsed ? 'px-0' : 'max-md:px-0'
          }`}
        >
          <span className="dashboard-nav-content">
            <Settings className="size-[18px] shrink-0" aria-hidden="true" />
            <span className={`dashboard-nav-label ${sidebarCollapsed ? 'hidden' : 'max-md:hidden'}`}>
              Ayarlar
            </span>
          </span>
        </a>
      </aside>

      <div className="dashboard-content min-w-0 flex-1">
        <header className="dashboard-topbar flex h-[76px] items-center justify-between border-b border-[var(--home-border)] bg-[var(--home-surface)]">
          <div className="text-sm text-[var(--home-muted)]">
            Garajım <span className="mx-2 text-[var(--home-border)]">/</span>
            <span className="font-medium capitalize text-[var(--home-foreground)]">{currentPageLabel}</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç'}
              title={theme === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç'}
              className="text-[var(--home-muted)] hover:bg-[var(--home-soft)] hover:text-[var(--home-foreground)]"
            >
              {theme === 'light' ? <Moon /> : <Sun />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-auto gap-3 rounded-xl px-2 py-1.5 text-[var(--home-foreground)] hover:bg-[var(--home-soft)]"
                >
                  <Avatar className="size-9 ring-2 ring-[var(--home-border)]">
                    {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                    <AvatarFallback className="bg-[var(--home-accent-soft)] font-medium text-[var(--home-accent)]">
                      {user.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden text-left sm:block">
                    <span className="block text-sm font-medium leading-5">{user.name}</span>
                    <span className="block text-xs leading-4 text-[var(--home-muted)]">Araç sahibi</span>
                  </span>
                  <ChevronRight className="hidden size-4 rotate-90 text-[var(--home-muted)] sm:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="dashboard-logout-menu w-44 border-[var(--home-border)] bg-[var(--home-surface)] text-[var(--home-foreground)]"
              >
                <DropdownMenuItem
                  asChild
                  className="dashboard-logout-item cursor-pointer"
                >
                  <Link to="/" onClick={handleLogout} className="no-underline">
                    <LogOut className="size-4" aria-hidden="true" />
                    <span>Çıkış Yap</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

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
              onAddVehicle={(vehicle) => setVehicles((currentVehicles) => [...currentVehicles, vehicle])}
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
            <>
          <div className="dashboard-welcome">
            <div className="dashboard-welcome-copy">
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--home-foreground)] md:text-4xl">
                Hoş geldin, {user.firstName}
              </h1>
              <p className="mt-2 text-sm text-[var(--home-muted)]">
                Garajındaki araç ve bakım bilgilerine hızlıca göz at.
              </p>
            </div>
          </div>

          <Card className="dashboard-summary-card gap-0 overflow-hidden rounded-2xl border-[var(--home-border)] bg-[var(--home-surface)] py-0 text-[var(--home-foreground)] shadow-[var(--home-shadow)]">
            <CardHeader className="dashboard-summary-header gap-2 border-b border-[var(--home-border)] px-6 py-6 md:px-8">
              <CardTitle className="text-xl font-semibold">Özet</CardTitle>
              <CardDescription className="text-[var(--home-muted)]">
                Araçların ve yaklaşan bakımın tek bakışta.
              </CardDescription>
            </CardHeader>
            <CardContent className="dashboard-summary-content grid gap-6 px-6 py-6 md:px-8 md:py-8">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="dashboard-summary-stat rounded-xl border border-[var(--home-border)] bg-[var(--home-soft)] p-4">
                  <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-[var(--home-accent-soft)] text-[var(--home-accent)]">
                    <CarFront className="size-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm text-[var(--home-muted)]">Garajımdaki araç</p>
                  <p className="mt-1 text-lg font-semibold">{vehicles.length} araç</p>
                </div>
                <div className="dashboard-summary-stat rounded-xl border border-[var(--home-border)] bg-[var(--home-soft)] p-4">
                  <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-amber-500/10 text-[var(--home-warning)]">
                    <Wrench className="size-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm text-[var(--home-muted)]">Sonraki bakım</p>
                  <p className="mt-1 text-lg font-semibold">
                    {activeVehicle.nextMaintenanceKm.toLocaleString('tr-TR')} km sonra
                  </p>
                </div>
                <div className="dashboard-summary-stat rounded-xl border border-[var(--home-border)] bg-[var(--home-soft)] p-4">
                  <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-[var(--home-success)]">
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm text-[var(--home-muted)]">Araç durumu</p>
                  <p className="mt-1 text-lg font-semibold">{activeVehicle.condition}</p>
                </div>
              </div>

              <div
                id="vehicles"
                className="dashboard-vehicle-panel flex flex-col gap-5 rounded-xl border border-[var(--home-border)] p-5 sm:flex-row sm:items-center sm:justify-between md:p-6"
              >
                <div className="flex items-center gap-4">
                  <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-[var(--home-accent-soft)] text-[var(--home-accent)]">
                    <CarFront className="size-7" aria-hidden="true" />
                  </div>
                  <div className="dashboard-vehicle-copy">
                    <p className="text-xs font-medium uppercase tracking-wide text-[var(--home-muted)]">Öne çıkan araç</p>
                    <h2 className="mt-1 text-lg font-semibold">
                      {activeVehicle.brand} {activeVehicle.model}
                    </h2>
                    <p className="mt-1 text-sm text-[var(--home-muted)]">
                      {activeVehicle.year} <span className="mx-1">·</span> {activeVehicle.licensePlate}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[var(--home-muted)]">
                  <span className="inline-flex items-center gap-2">
                    <Fuel className="size-4 text-[var(--home-accent)]" aria-hidden="true" />
                    {activeVehicle.fuelType}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Gauge className="size-4 text-[var(--home-accent)]" aria-hidden="true" />
                    {activeVehicle.bodyType}
                  </span>
                </div>
              </div>

              <div
                id="maintenance"
                className="dashboard-maintenance-banner flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 size-5 shrink-0 text-[var(--home-warning)]" aria-hidden="true" />
                  <div className="dashboard-maintenance-copy">
                    <p className="text-sm font-medium">Periyodik bakımını planlamayı unutma</p>
                    <p className="mt-1 text-sm text-[var(--home-muted)]">
                      Bakımına {activeVehicle.nextMaintenanceKm.toLocaleString('tr-TR')} km kaldı.
                    </p>
                  </div>
                </div>
                <Button
                  asChild
                  variant="outline"
                  className="dashboard-maintenance-action w-fit border-[var(--home-border)] bg-[var(--home-surface)] text-[var(--home-foreground)] hover:bg-[var(--home-soft)]"
                >
                  <a href="#quick-actions">Bakımları görüntüle <ArrowUpRight /></a>
                </Button>
              </div>
            </CardContent>
          </Card>

          <section id="quick-actions" className="dashboard-quick-actions mt-9" aria-labelledby="quick-actions-heading">
            <div className="dashboard-section-heading mb-4">
              <h2 id="quick-actions-heading" className="text-xl font-semibold text-[var(--home-foreground)]">
                Hızlı İşlemler
              </h2>
              <p className="mt-1 text-sm text-[var(--home-muted)]">Sık kullandığın işlemlere kolayca ulaş.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {quickActions.map(({ label, icon: Icon, href }) => (
                <Button
                  key={label}
                  asChild
                  variant="outline"
                  className="dashboard-action-button h-auto min-h-[76px] justify-between rounded-xl border-[var(--home-border)] bg-[var(--home-surface)] px-4 py-4 text-left text-[var(--home-foreground)] shadow-sm hover:border-[var(--home-accent)]/30 hover:bg-[var(--home-soft)]"
                >
                  <a href={href}>
                    <span className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-lg bg-[var(--home-accent-soft)] text-[var(--home-accent)]">
                        <Icon className="size-[18px]" aria-hidden="true" />
                      </span>
                      <span className="whitespace-normal">{label}</span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-[var(--home-muted)]" aria-hidden="true" />
                  </a>
                </Button>
              ))}
            </div>
          </section>
          <MaintenanceCalendar vehicles={vehicles} maintenanceRecords={maintenanceRecords} />
            </>
          )}
        </main>
      </div>
      <ChatbotWidget />
    </div>
  );
}

export default Home;
