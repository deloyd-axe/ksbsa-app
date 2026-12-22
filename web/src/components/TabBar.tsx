import { Link, useLocation } from 'react-router-dom';
import { House, LibraryBig, ListChecks, UserRound } from 'lucide-react';
import { ICON_STROKE } from '../lib/icons';

const TABS = [
  { to: '/', label: 'Home', icon: House },
  { to: '/library', label: 'Library', icon: LibraryBig },
  { to: '/quizzes', label: 'Quizzes', icon: ListChecks },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

export function TabBar() {
  const { pathname } = useLocation();

  return (
    <nav className="tab-bar" aria-label="Primary">
      {TABS.map((tab) => {
        const active = tab.to === '/' ? pathname === '/' : pathname.startsWith(tab.to);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className="tab-item"
            aria-current={active ? 'page' : undefined}
          >
            <span className={`tab-icon ${active ? 'is-active' : ''}`}>
              <Icon size={22} strokeWidth={ICON_STROKE} aria-hidden="true" />
            </span>
            <span className={`tab-label ${active ? 'is-active' : ''}`}>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
