import { NavLink } from 'react-router-dom';
import { SITIO_PUBLICO_URL } from '../config/env';
import './Sidebar.css';

export interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

interface SidebarProps {
  id: string;
  label: string;
  items: NavItem[];
  abierto: boolean;
  onNavigate: () => void;
}

export default function Sidebar({ id, label, items, abierto, onNavigate }: SidebarProps) {
  return (
    <nav id={id} aria-label={label} className={abierto ? 'sidebar sidebar--abierto' : 'sidebar'}>
      <ul className="sidebar__lista">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) => (isActive ? 'sidebar__link sidebar__link--activo' : 'sidebar__link')}
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
      <a href={SITIO_PUBLICO_URL} className="sidebar__sitio">
        Ver sitio público
      </a>
    </nav>
  );
}
