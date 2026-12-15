import type { RefObject } from 'react';
import { Link } from 'react-router-dom';
import './Header.css';

interface HeaderProps {
  area: string;
  inicio: string;
  menuId: string;
  menuAbierto: boolean;
  onToggleMenu: () => void;
  botonMenuRef: RefObject<HTMLButtonElement | null>;
}

export default function Header({ area, inicio, menuId, menuAbierto, onToggleMenu, botonMenuRef }: HeaderProps) {
  return (
    <header className="header">
      <button
        ref={botonMenuRef}
        type="button"
        className="header__menu"
        aria-controls={menuId}
        aria-expanded={menuAbierto}
        aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
        onClick={onToggleMenu}
      >
        <span aria-hidden="true">{menuAbierto ? '✕' : '☰'}</span>
      </button>
      <Link to={inicio} className="header__logo">
        <span className="header__logo-nombre">UMBRAL</span>
        <span className="header__logo-bajada">INMOBILIARIA</span>
      </Link>
      <span className="header__area">{area}</span>
    </header>
  );
}
