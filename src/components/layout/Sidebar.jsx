import { Link } from 'react-router-dom';
import {
  CarFront,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Settings,
  UserRound,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const navigationItems = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard, href: '#overview' },
  { id: 'profile', label: 'Profil', icon: UserRound, href: '#profile' },
  { id: 'vehicles', label: 'Araçlar', icon: CarFront, href: '#vehicles' },
  { id: 'maintenance', label: 'Bakımlar', icon: Wrench, href: '#maintenance' },
];

function Sidebar({ collapsed, onToggleCollapse, activeSection, onSelectSection }) {
  return (
    <aside
      className={`dashboard-sidebar ${collapsed ? '' : 'dashboard-sidebar-expanded'} sticky top-0 flex h-screen shrink-0 self-start flex-col border-r border-[var(--home-border)] bg-[var(--home-surface)] transition-[width] duration-200 ${
        collapsed ? 'w-[76px]' : 'w-64 max-md:w-[76px]'
      }`}
    >
      <div className={`mb-10 flex items-center ${collapsed ? 'justify-center' : 'justify-between max-md:justify-center'}`}>
        <Link
          to="/home#overview"
          onClick={() => onSelectSection('overview')}
          className={`flex items-center gap-3 text-[var(--home-foreground)] no-underline ${
            collapsed ? 'hidden' : 'max-md:hidden'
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
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
          title={collapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
          className="text-[var(--home-muted)] hover:bg-[var(--home-soft)] hover:text-[var(--home-foreground)]"
        >
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </Button>
      </div>

      <nav className="grid gap-1" aria-label="Ana gezinme">
        {navigationItems.map(({ id, label, icon: Icon, href }) => (
          <a
            key={id}
            href={href}
            onClick={() => onSelectSection(id)}
            aria-current={activeSection === id ? 'page' : undefined}
            title={label}
            className={`dashboard-nav-link flex min-h-11 items-center justify-center gap-3 rounded-lg px-4 text-sm no-underline transition-colors ${
              activeSection === id
                ? 'bg-[var(--home-accent-soft)] font-medium text-[var(--home-accent)]'
                : 'text-[var(--home-muted)] hover:bg-[var(--home-soft)] hover:text-[var(--home-foreground)]'
            } ${collapsed ? 'px-0' : 'max-md:px-0'}`}
          >
            <span className="dashboard-nav-content">
              <Icon className="size-[18px] shrink-0" aria-hidden="true" />
              <span className={`dashboard-nav-label ${collapsed ? 'hidden' : 'max-md:hidden'}`}>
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
        onClick={() => onSelectSection('settings')}
        aria-current={activeSection === 'settings' ? 'page' : undefined}
        title={collapsed ? 'Ayarlar' : undefined}
        className={`dashboard-nav-link flex min-h-11 items-center justify-center gap-3 rounded-lg px-4 text-sm no-underline transition-colors ${
          activeSection === 'settings'
            ? 'bg-[var(--home-accent-soft)] font-medium text-[var(--home-accent)]'
            : 'text-[var(--home-muted)] hover:bg-[var(--home-soft)] hover:text-[var(--home-foreground)]'
        } ${collapsed ? 'px-0' : 'max-md:px-0'}`}
      >
        <span className="dashboard-nav-content">
          <Settings className="size-[18px] shrink-0" aria-hidden="true" />
          <span className={`dashboard-nav-label ${collapsed ? 'hidden' : 'max-md:hidden'}`}>
            Ayarlar
          </span>
        </span>
      </a>
    </aside>
  );
}

export default Sidebar;