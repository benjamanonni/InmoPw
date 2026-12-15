import { useEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar, { type NavItem } from '../components/Sidebar';
import { useAuth } from '../features/auth/useAuth';
import './AppLayout.css';

const MENU_ID = 'menu-principal';
const CONTENIDO_ID = 'contenido';

interface AppLayoutProps {
  area: string;
  inicio: string;
  menu: NavItem[];
}

export default function AppLayout({ area, inicio, menu }: AppLayoutProps) {
  const { user, logout } = useAuth();
  const nombreUsuario = user ? `${user.nombre} ${user.apellido}` : '';
  const [menuAbierto, setMenuAbierto] = useState(false);
  const botonMenuRef = useRef<HTMLButtonElement>(null);
  const contenidoRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuAbierto) {
      return;
    }
    function cerrarConEscape(evento: KeyboardEvent) {
      if (evento.key === 'Escape') {
        setMenuAbierto(false);
        botonMenuRef.current?.focus();
      }
    }
    document.addEventListener('keydown', cerrarConEscape);
    return () => document.removeEventListener('keydown', cerrarConEscape);
  }, [menuAbierto]);

  function cerrarAlNavegar() {
    setMenuAbierto(false);
    contenidoRef.current?.focus();
  }

  return (
    <div className="app-layout">
      <a href={`#${CONTENIDO_ID}`} className="app-layout__saltar">
        Saltar al contenido
      </a>
      <Header
        area={area}
        inicio={inicio}
        menuId={MENU_ID}
        menuAbierto={menuAbierto}
        onToggleMenu={() => setMenuAbierto((abierto) => !abierto)}
        botonMenuRef={botonMenuRef}
        usuario={nombreUsuario}
        onCerrarSesion={logout}
      />
      {menuAbierto && <div className="app-layout__fondo" aria-hidden="true" onClick={() => setMenuAbierto(false)} />}
      <Sidebar id={MENU_ID} label={`Menú de ${area}`} items={menu} abierto={menuAbierto} onNavigate={cerrarAlNavegar} />
      <main id={CONTENIDO_ID} ref={contenidoRef} tabIndex={-1} className="app-layout__contenido">
        <Outlet />
      </main>
    </div>
  );
}
