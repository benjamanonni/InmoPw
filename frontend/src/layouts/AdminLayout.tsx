import AppLayout from './AppLayout';
import type { NavItem } from '../components/Sidebar';

const MENU_ADMIN: NavItem[] = [
  { to: '/admin', label: 'Panel', end: true },
  { to: '/admin/properties', label: 'Propiedades' },
  { to: '/admin/clients', label: 'Clientes' },
  { to: '/admin/operations', label: 'Operaciones' },
];

export default function AdminLayout() {
  return <AppLayout area="Administración" inicio="/admin" menu={MENU_ADMIN} />;
}
