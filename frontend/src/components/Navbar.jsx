import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const titles = { '/projects': 'Projects', '/resources': 'Resources', '/dependencies': 'Dependencies', '/risk-assessment': 'Risk Assessment' };

export default function Navbar({ onMenu }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  return (
    <header className="navbar">
      <button className="icon-btn only-mobile" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
      <h1>{titles[pathname] || 'MigrateSafe'}</h1>
      <div className="user">
        <span className="avatar">{(user?.name || '?')[0].toUpperCase()}</span>
        <span className="user-name">{user?.name}</span>
      </div>
    </header>
  );
}
