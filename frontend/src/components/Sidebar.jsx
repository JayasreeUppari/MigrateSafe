import { NavLink, useNavigate } from 'react-router-dom';
import { FolderKanban, Server, Network, ShieldAlert, LogOut, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/resources', label: 'Resources', icon: Server },
  { to: '/dependencies', label: 'Dependencies', icon: Network },
  { to: '/risk-assessment', label: 'Risk Assessment', icon: ShieldAlert },
];

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      {open && <div className="scrim" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <ShieldCheck size={22} /> <span>MigrateSafe</span>
          <button className="icon-btn only-mobile" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <button className="nav-link logout" onClick={() => { logout(); navigate('/login'); }}>
          <LogOut size={18} /> Log out
        </button>
      </aside>
    </>
  );
}
