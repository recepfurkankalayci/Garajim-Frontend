import { useState } from 'react';
import { Link } from 'react-router-dom';

const navigationItems = [
  { id: 'overview', label: 'Genel Bakış', icon: 'grid', href: '#overview' },
  { id: 'my-car', label: 'Aracım', icon: 'car', href: '#my-car' },
  { id: 'maintenance', label: 'Bakım Kayıtları', icon: 'tool', href: '#maintenance' },
  { id: 'appointments', label: 'Randevular', icon: 'calendar', href: '#appointments' },
];

export function NavigationIcon({ name }) {
  const paths = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
    car: <><path d="m5 11 1.6-4.1A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.4L19 11" /><path d="M4 11h16v6H4z" /><path d="M7 17v2m10-2v2" /><circle cx="7.5" cy="14" r=".8" /><circle cx="16.5" cy="14" r=".8" /></>,
    tool: <><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3.5 17.5a2.1 2.1 0 0 0 3 3l4.8-4.8a5 5 0 0 0 6.4-6.4l-3 3-3.5-3.5 3.5-3.5Z" /></>,
    calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M7.5 3.5v3m8-3v3M3.5 9h17m-12 4h2m3 0h2m-7 3h2" /></>,
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function Sidebar() {
  const [activeSection, setActiveSection] = useState('overview');

  return (
    <aside className="home-sidebar">
      <Link className="home-brand" to="/home" aria-label="Garajım ana sayfa">
        <span className="home-brand-mark" aria-hidden="true">
          <NavigationIcon name="car" />
        </span>
        <span>GARAJ<span>IM</span></span>
      </Link>

      <div className="home-nav-caption">MENÜ</div>
      <nav className="home-navigation" aria-label="Ana gezinme">
        {navigationItems.map((item) => (
          <Link
            className={`home-nav-link${activeSection === item.id ? ' is-active' : ''}`}
            to={item.href}
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            aria-current={activeSection === item.id ? 'page' : undefined}
          >
            <NavigationIcon name={item.icon} />
            <span>{item.label}</span>
            {item.id === 'appointments' && <span className="home-nav-count">2</span>}
          </Link>
        ))}
      </nav>

      <div className="home-sidebar-bottom">
        <div className="home-help-card">
          <span className="home-help-icon" aria-hidden="true">?</span>
          <strong>Yardıma mı ihtiyacınız var?</strong>
          <span>Size yardımcı olmak için buradayız.</span>
          <a href="mailto:destek@garajim.com">Destek ekibine ulaşın <span aria-hidden="true">↗</span></a>
        </div>
        <Link className="home-logout" to="/" onClick={() => {
          localStorage.removeItem('token');
          localStorage.removeItem('demoUser');
        }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>
          <span>Çıkış Yap</span>
        </Link>
        <span className="home-version">GARAJIM · 1.0.0</span>
      </div>
    </aside>
  );
}

export default Sidebar;
