import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  BookOpen,
  Users,
  ArrowLeftRight,
  History,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/books', label: 'Book Catalog', icon: BookOpen },
  { to: '/members', label: 'Members', icon: Users },
  { to: '/issue-return', label: 'Issue / Return', icon: ArrowLeftRight },
  { to: '/transactions', label: 'Loan History', icon: History },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'LB';

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="mark">A</div>
        <div>
          <div className="name">Athenaeum</div>
          <span className="tag">Library Register</span>
        </div>
      </div>

      <div className="side-label">Catalog</div>
      {links.slice(0, 2).map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}
        >
          <Icon /> {label}
        </NavLink>
      ))}

      <div className="side-label">Circulation</div>
      {links.slice(2).map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}
        >
          <Icon /> {label}
        </NavLink>
      ))}

      <div className="sidebar-foot">
        <div className="sidebar-user">
          <div className="avatar">{initials}</div>
          <div className="who">
            <div className="n">{user?.name}</div>
            <div className="r">{user?.role}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={logout}>
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}
